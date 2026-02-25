/**
 * Route Optimizer — uses 2-opt improvement + constraint satisfaction
 *
 * Algorithms:
 *   1. Build initial route via greedy nearest-neighbour (with score weighting)
 *   2. Improve with 2-opt local search (swaps edges to reduce total distance)
 *   3. Assign to days respecting: time budget, pace constraints, locked positions
 *   4. Generate human-readable reasoning for each decision
 *
 * Distance:
 *   - Primary: OSRM (real road distance via free public API)
 *   - Fallback: Haversine × 1.4 correction factor (approximates road distance)
 */

import { haversineKm, travelMinutes } from './haversine';
import { scorePoi } from './scoring';
import type { PoiCandidate, GenerationInput, GeneratedItem, DayBreakdown } from './generator';

// ───── Types ─────

export interface OptimizeInput {
  /** Items already in the itinerary (with their POI data) */
  items: OptimizeItem[];
  /** Trip preferences */
  preferences: GenerationInput;
  /** Items whose position (day + order) is frozen */
  lockedItemIds: string[];
}

export interface OptimizeItem {
  itemId: string;       // itinerary item ID
  poiId: string;
  title: string;
  lat: number;
  lng: number;
  durationMin: number;
  priceLevel: string;
  categorySlug: string;
  tags: string[];
  bestTime?: string;
  images?: string[];
  shortDesc?: string;
  description?: string;
  /** Current assignment (can be 0 / undefined if unassigned) */
  currentDay?: number;
  currentSortOrder?: number;
}

export interface OptimizeResult {
  assignments: DayAssignment[];
  totalDistanceKm: number;
  totalTravelMin: number;
  reasoning: OptimizeReasoning;
  dayBreakdown: DayBreakdown[];
}

export interface DayAssignment {
  itemId: string;
  poiId: string;
  title: string;
  dayNumber: number;
  sortOrder: number;
  timeBlock: 'MORNING' | 'AFTERNOON' | 'EVENING';
  travelFromPrevKm: number;
  travelFromPrevMin: number;
  durationMin: number;
  score: number;
  reason: string;
  lat: number;
  lng: number;
  locked: boolean;
}

export interface OptimizeReasoning {
  algorithm: string;
  steps: string[];
  improvements: string[];
  constraints: string[];
}

export interface SuggestInput {
  /** POIs already in the trip */
  existingPoiIds: string[];
  /** All available candidates */
  allCandidates: PoiCandidate[];
  /** User preferences */
  preferences: GenerationInput;
  /** How many suggestions to return */
  limit: number;
}

export interface SuggestedPoi {
  poi: PoiCandidate;
  score: number;
  reason: string;
  complementsExisting: string;
}

// ───── Config ─────

const PACE_SLOTS: Record<string, number> = {
  RELAXED: 2,
  MODERATE: 3,
  ACTIVE: 4,
};

const TIME_BLOCKS: ('MORNING' | 'AFTERNOON' | 'EVENING')[] = ['MORNING', 'AFTERNOON', 'EVENING'];
const MAX_DAY_MINUTES = 540; // 9am-6pm
const BUDGET_MAP: Record<string, number> = { FREE: 0, LOW: 1, MEDIUM: 2, HIGH: 3 };
const CATEGORY_TO_PREF: Record<string, string[]> = {
  heritage: ['heritage', 'culture'],
  beach: ['beach', 'beaches'],
  nature: ['nature', 'hiking'],
  activities: ['adventure', 'activities', 'surfing', 'diving'],
};

// OSRM public demo server (free, rate-limited)
const OSRM_BASE_URL = 'https://router.project-osrm.org';

// ───── Distance Matrix ─────

/** Cache for distance lookups */
const distanceCache = new Map<string, { km: number; min: number }>();

function cacheKey(lat1: number, lng1: number, lat2: number, lng2: number): string {
  return `${lat1.toFixed(5)},${lng1.toFixed(5)}-${lat2.toFixed(5)},${lng2.toFixed(5)}`;
}

/**
 * Get road distance/duration between two points.
 * Uses OSRM table API for batch queries, falls back to haversine × 1.4.
 */
export async function getRoadDistance(
  lat1: number, lng1: number,
  lat2: number, lng2: number,
): Promise<{ km: number; min: number }> {
  const key = cacheKey(lat1, lng1, lat2, lng2);
  if (distanceCache.has(key)) return distanceCache.get(key)!;

  try {
    const url = `${OSRM_BASE_URL}/route/v1/driving/${lng1},${lat1};${lng2},${lat2}?overview=false`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      if (data.code === 'Ok' && data.routes?.[0]) {
        const route = data.routes[0];
        const result = {
          km: Math.round((route.distance / 1000) * 10) / 10,
          min: Math.round(route.duration / 60),
        };
        distanceCache.set(key, result);
        return result;
      }
    }
  } catch {
    // OSRM unavailable — fall through to haversine
  }

  // Fallback: haversine × 1.4 (road factor for Sri Lankan roads)
  const straightKm = haversineKm(lat1, lng1, lat2, lng2);
  const roadKm = Math.round(straightKm * 1.4 * 10) / 10;
  const result = { km: roadKm, min: travelMinutes(roadKm) };
  distanceCache.set(key, result);
  return result;
}

/**
 * Build a full distance matrix for a set of points.
 * Tries OSRM table API first (single request for all pairs), falls back to individual lookups.
 */
export async function buildDistanceMatrix(
  points: { lat: number; lng: number }[],
): Promise<{ km: number[][]; min: number[][] }> {
  const n = points.length;
  const kmMatrix: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  const minMatrix: number[][] = Array.from({ length: n }, () => Array(n).fill(0));

  if (n <= 1) return { km: kmMatrix, min: minMatrix };

  // Try OSRM table API (up to ~100 points)
  try {
    const coords = points.map(p => `${p.lng},${p.lat}`).join(';');
    const url = `${OSRM_BASE_URL}/table/v1/driving/${coords}?annotations=distance,duration`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      if (data.code === 'Ok' && data.distances && data.durations) {
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < n; j++) {
            kmMatrix[i][j] = Math.round((data.distances[i][j] / 1000) * 10) / 10;
            minMatrix[i][j] = Math.round(data.durations[i][j] / 60);
          }
        }
        return { km: kmMatrix, min: minMatrix };
      }
    }
  } catch {
    // OSRM table unavailable
  }

  // Fallback: haversine × 1.4 for each pair
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const straight = haversineKm(points[i].lat, points[i].lng, points[j].lat, points[j].lng);
      kmMatrix[i][j] = Math.round(straight * 1.4 * 10) / 10;
      minMatrix[i][j] = travelMinutes(kmMatrix[i][j]);
    }
  }

  return { km: kmMatrix, min: minMatrix };
}

// ───── 2-Opt Improvement ─────

/**
 * 2-opt local search: repeatedly reverses segments to reduce total distance.
 * Time complexity: O(n² × iterations). Good up to ~50 points.
 */
function twoOptImprove(
  order: number[],
  distKm: number[][],
  lockedPositions: Set<number>, // indices in `order` that cannot move
  maxIterations = 100,
): { order: number[]; improved: boolean; savings: number } {
  let best = [...order];
  let bestCost = routeCost(best, distKm);
  let improved = false;
  let totalSavings = 0;

  for (let iter = 0; iter < maxIterations; iter++) {
    let foundImprovement = false;

    for (let i = 1; i < best.length - 1; i++) {
      if (lockedPositions.has(i)) continue;

      for (let j = i + 1; j < best.length; j++) {
        if (lockedPositions.has(j)) continue;

        // Check if any locked position falls within the reversal range
        let hasLockedBetween = false;
        for (let k = i; k <= j; k++) {
          if (lockedPositions.has(k)) { hasLockedBetween = true; break; }
        }
        if (hasLockedBetween) continue;

        // Try reversing the segment [i..j]
        const newOrder = [...best];
        const segment = newOrder.slice(i, j + 1).reverse();
        newOrder.splice(i, segment.length, ...segment);

        const newCost = routeCost(newOrder, distKm);
        if (newCost < bestCost - 0.01) {
          const saving = bestCost - newCost;
          best = newOrder;
          bestCost = newCost;
          totalSavings += saving;
          improved = true;
          foundImprovement = true;
        }
      }
    }

    if (!foundImprovement) break;
  }

  return { order: best, improved, savings: Math.round(totalSavings * 10) / 10 };
}

function routeCost(order: number[], distKm: number[][]): number {
  let cost = 0;
  for (let i = 0; i < order.length - 1; i++) {
    cost += distKm[order[i]][order[i + 1]];
  }
  return cost;
}

// ───── Scoring ─────

function scoreSingle(poi: PoiCandidate | OptimizeItem, input: GenerationInput, usedCategories: Set<string>): number {
  const prefSet = new Set(input.preferences.map(p => p.toLowerCase()));
  const tags = 'tags' in poi ? poi.tags : [];
  const poiInterests = [
    ...tags,
    poi.categorySlug,
    ...(CATEGORY_TO_PREF[poi.categorySlug] || []),
  ].map(t => t.toLowerCase());

  const matchCount = poiInterests.filter(t => prefSet.has(t)).length;
  const interestMatch = Math.min(matchCount / Math.max(prefSet.size, 1), 1);

  const poiBudget = BUDGET_MAP[poi.priceLevel] ?? 1;
  const userBudget = BUDGET_MAP[input.budget] ?? 2;
  const budgetFit = poiBudget <= userBudget ? 1 : Math.max(0, 1 - (poiBudget - userBudget) * 0.4);

  const diversityBonus = usedCategories.has(poi.categorySlug) ? 0.2 : 0.8;

  const idealDurationMin = input.travelPace === 'ACTIVE' ? 90 : input.travelPace === 'MODERATE' ? 120 : 150;
  const durationFit = Math.max(0, 1 - Math.abs(poi.durationMin - idealDurationMin) / 200);

  let constraintPenalty = 0;
  if (input.travelStyle === 'FAMILY') {
    if (poi.durationMin > 240) constraintPenalty += 0.3;
    if (poi.priceLevel === 'HIGH') constraintPenalty += 0.2;
  }

  return scorePoi({ interestMatch, budgetFit, constraintPenalty, diversityBonus, durationFit });
}

// ───── Reasoning Generator ─────

function generateItemReason(
  item: OptimizeItem,
  dayNum: number,
  position: number,
  input: GenerationInput,
  prevItem?: OptimizeItem,
  travelKm?: number,
): string {
  const reasons: string[] = [];
  const prefSet = new Set(input.preferences.map(p => p.toLowerCase()));
  const tags = item.tags || [];
  const poiTags = [...tags, item.categorySlug].map(t => t.toLowerCase());
  const matches = poiTags.filter(t => prefSet.has(t));

  if (matches.length > 0) {
    reasons.push(`Matches your interest in ${matches.join(', ')}`);
  }

  if (item.bestTime) {
    const timeBlock = TIME_BLOCKS[Math.min(position, 2)];
    if (
      (item.bestTime.toLowerCase().includes('morning') && timeBlock === 'MORNING') ||
      (item.bestTime.toLowerCase().includes('sunset') && timeBlock === 'EVENING') ||
      (item.bestTime.toLowerCase().includes('afternoon') && timeBlock === 'AFTERNOON')
    ) {
      reasons.push(`Scheduled at optimal time (${item.bestTime})`);
    }
  }

  if (prevItem && travelKm !== undefined) {
    if (travelKm < 5) {
      reasons.push(`Very close to ${prevItem.title} (${travelKm} km)`);
    } else if (travelKm < 15) {
      reasons.push(`Short drive from ${prevItem.title} (${travelKm} km)`);
    }
  }

  if (position === 0) {
    reasons.push(`First stop on Day ${dayNum} — start your day here`);
  }

  if (item.priceLevel === 'FREE') {
    reasons.push('Free entry');
  } else if (BUDGET_MAP[item.priceLevel] <= BUDGET_MAP[input.budget]) {
    reasons.push(`Within your ${input.budget.toLowerCase()} budget`);
  }

  return reasons.length > 0 ? reasons.join('. ') + '.' : 'A popular destination in the region.';
}

// ───── Main Optimize Function ─────

export async function optimizeRoute(input: OptimizeInput): Promise<OptimizeResult> {
  const { items, preferences, lockedItemIds } = input;
  const reasoning: OptimizeReasoning = {
    algorithm: '2-opt Local Search with Constraint Satisfaction',
    steps: [],
    improvements: [],
    constraints: [],
  };

  if (items.length === 0) {
    return {
      assignments: [],
      totalDistanceKm: 0,
      totalTravelMin: 0,
      reasoning: { ...reasoning, steps: ['No items to optimize'] },
      dayBreakdown: [],
    };
  }

  const slotsPerDay = PACE_SLOTS[preferences.travelPace] || 3;
  const lockedSet = new Set(lockedItemIds);
  const startLat = preferences.startLat ?? 6.0267;
  const startLng = preferences.startLng ?? 80.2170;

  // Log constraints
  reasoning.constraints.push(
    `Pace: ${preferences.travelPace} (${slotsPerDay} activities/day)`,
    `Budget: ${preferences.budget}`,
    `Days: ${preferences.daysCount}`,
    `Max day time: ${MAX_DAY_MINUTES} min (9am-6pm)`,
    `Locked items: ${lockedItemIds.length}`,
  );

  // ── Step 1: Build distance matrix ──
  reasoning.steps.push('Building distance matrix using road distances (OSRM)...');

  const allPoints = [
    { lat: startLat, lng: startLng }, // index 0 = start point
    ...items.map(item => ({ lat: item.lat, lng: item.lng })),
  ];

  const { km: distKm, min: distMin } = await buildDistanceMatrix(allPoints);

  reasoning.steps.push(`Distance matrix computed for ${allPoints.length} points (${items.length} destinations + start)`);

  // ── Step 2: Initial ordering ──
  // If items already have day/order assignments (user has arranged them), use that
  // ordering as the starting point so 2-opt improves their arrangement.
  // Only fall back to greedy nearest-neighbour if items have no valid ordering.

  const usedCategories = new Set<string>();
  items.forEach(i => usedCategories.add(i.categorySlug));

  // Compute scores for all items
  const scores = items.map(item => scoreSingle(item, preferences, usedCategories));

  // Check if items have meaningful current ordering (at least some assigned to days > 0)
  const hasCurrentOrdering = items.some(i => i.currentDay && i.currentDay > 0 && i.currentSortOrder !== undefined);

  let indices: number[];

  if (hasCurrentOrdering) {
    // Use user's current arrangement as the starting route
    reasoning.steps.push('Using current item arrangement as starting route for optimization...');

    // Sort items by currentDay then currentSortOrder to get the user's intended visit order
    const sortedByUserOrder = items
      .map((item, idx) => ({ item, matrixIdx: idx + 1 }))
      .sort((a, b) => {
        const dayA = a.item.currentDay || 999;
        const dayB = b.item.currentDay || 999;
        if (dayA !== dayB) return dayA - dayB;
        return (a.item.currentSortOrder ?? 999) - (b.item.currentSortOrder ?? 999);
      });

    indices = [0, ...sortedByUserOrder.map(s => s.matrixIdx)];
  } else {
    // No existing ordering — build via greedy nearest-neighbour
    reasoning.steps.push('Building initial route via greedy nearest-neighbour with score weighting...');

    indices = [0]; // start from index 0 (start point)
    const used = new Set<number>([0]);

    for (let step = 0; step < items.length; step++) {
      let bestIdx = -1;
      let bestValue = -Infinity;
      const currentIdx = indices[indices.length - 1];

      for (let j = 1; j <= items.length; j++) {
        if (used.has(j)) continue;

        const dist = distKm[currentIdx][j];
        const score = scores[j - 1];
        // Combined metric: score weighted against distance penalty
        const distPenalty = Math.min(dist / 60, 1) * 0.35;
        const value = score - distPenalty;

        if (value > bestValue) {
          bestValue = value;
          bestIdx = j;
        }
      }

      if (bestIdx === -1) break;
      indices.push(bestIdx);
      used.add(bestIdx);
    }
  }

  const initialCost = routeCost(indices, distKm);
  reasoning.steps.push(`Initial route total: ${Math.round(initialCost * 10) / 10} km`);

  // ── Step 3: 2-opt improvement ──
  reasoning.steps.push('Applying 2-opt local search to minimize travel distance...');

  // Figure out which positions in the route are locked
  const lockedPositions = new Set<number>();
  lockedPositions.add(0); // Start point is always fixed

  // Map locked item IDs to their current positions in the ordering
  for (let pos = 1; pos < indices.length; pos++) {
    const itemIdx = indices[pos] - 1;
    if (itemIdx >= 0 && lockedSet.has(items[itemIdx].itemId)) {
      lockedPositions.add(pos);
    }
  }

  const { order: optimizedOrder, improved, savings } = twoOptImprove(
    indices,
    distKm,
    lockedPositions,
    200, // max iterations
  );

  if (improved) {
    reasoning.improvements.push(`2-opt saved ${savings} km of travel distance`);
    reasoning.steps.push(`Route improved by ${savings} km after 2-opt optimization`);
  } else {
    reasoning.steps.push('Route was already near-optimal, no 2-opt improvements found');
  }

  // ── Step 4: Assign to days with constraint satisfaction ──
  reasoning.steps.push('Assigning destinations to days with time & pace constraints...');

  // Build the ordered list of items (excluding start point)
  const orderedItems = optimizedOrder
    .filter(idx => idx > 0)
    .map(idx => items[idx - 1]);

  // Handle locked items: they stay in their assigned day/order
  const lockedAssignments = new Map<string, { day: number; order: number }>();
  for (const item of orderedItems) {
    if (lockedSet.has(item.itemId) && item.currentDay && item.currentDay > 0) {
      lockedAssignments.set(item.itemId, {
        day: item.currentDay,
        order: item.currentSortOrder ?? 0,
      });
    }
  }

  // First pass: place locked items
  const daySlots: (OptimizeItem | null)[][] = [];
  for (let d = 0; d < preferences.daysCount; d++) {
    daySlots.push(Array(slotsPerDay).fill(null));
  }

  for (const [itemId, assignment] of lockedAssignments.entries()) {
    const item = orderedItems.find(i => i.itemId === itemId);
    if (!item) continue;
    const dayIdx = assignment.day - 1;
    const slotIdx = Math.min(assignment.order, slotsPerDay - 1);
    if (dayIdx >= 0 && dayIdx < daySlots.length) {
      daySlots[dayIdx][slotIdx] = item;
    }
  }

  // Second pass: place unlocked items in optimized order
  const unlockedOrdered = orderedItems.filter(item => !lockedSet.has(item.itemId));

  for (const item of unlockedOrdered) {
    let placed = false;

    // Find the best empty slot respecting time constraints
    for (let d = 0; d < daySlots.length && !placed; d++) {
      for (let s = 0; s < slotsPerDay && !placed; s++) {
        if (daySlots[d][s] !== null) continue;

        // Check time constraint: sum of durations + travel for this day
        const dayItems = daySlots[d].filter(Boolean) as OptimizeItem[];
        const dayDuration = dayItems.reduce((sum, di) => sum + di.durationMin, 0);
        const estimatedTravel = dayItems.length > 0
          ? dayItems.reduce((sum, di) => {
              const dist = distKm[items.indexOf(di) + 1]?.[items.indexOf(item) + 1] ?? 0;
              return sum + travelMinutes(dist);
            }, 0) / dayItems.length * 0.5 // rough average
          : 0;

        if (dayDuration + estimatedTravel + item.durationMin <= MAX_DAY_MINUTES) {
          daySlots[d][s] = item;
          placed = true;
        }
      }
    }

    // If no slot found within time constraints, add to first available
    if (!placed) {
      for (let d = 0; d < daySlots.length && !placed; d++) {
        for (let s = 0; s < slotsPerDay && !placed; s++) {
          if (daySlots[d][s] === null) {
            daySlots[d][s] = item;
            placed = true;
          }
        }
      }
    }
  }

  // ── Step 5: Build final assignments with distances and reasoning ──
  reasoning.steps.push('Computing travel distances and generating reasoning...');

  const assignments: DayAssignment[] = [];
  let totalDistanceKm = 0;
  let totalTravelMin = 0;
  const dayBreakdown: DayBreakdown[] = [];

  for (let d = 0; d < daySlots.length; d++) {
    const dayNum = d + 1;
    const dayItems = daySlots[d].filter(Boolean) as OptimizeItem[];
    const dayGeneratedItems: GeneratedItem[] = [];
    let dayDistKm = 0;
    let dayTimeMin = 0;
    let prevItem: OptimizeItem | undefined;

    for (let pos = 0; pos < dayItems.length; pos++) {
      const item = dayItems[pos];
      const itemGlobalIdx = items.indexOf(item) + 1;
      const prevGlobalIdx = pos === 0
        ? 0
        : items.indexOf(dayItems[pos - 1]) + 1;

      const travelKm = distKm[prevGlobalIdx]?.[itemGlobalIdx] ?? 0;
      const travelMin = distMin[prevGlobalIdx]?.[itemGlobalIdx] ?? 0;
      const timeBlock = TIME_BLOCKS[Math.min(pos, TIME_BLOCKS.length - 1)];
      const score = scoreSingle(item, preferences, usedCategories);
      const isLocked = lockedSet.has(item.itemId);

      const reason = generateItemReason(item, dayNum, pos, preferences, prevItem, travelKm);

      assignments.push({
        itemId: item.itemId,
        poiId: item.poiId,
        title: item.title,
        dayNumber: dayNum,
        sortOrder: pos,
        timeBlock,
        travelFromPrevKm: travelKm,
        travelFromPrevMin: travelMin,
        durationMin: item.durationMin,
        score,
        reason,
        lat: item.lat,
        lng: item.lng,
        locked: isLocked,
      });

      dayGeneratedItems.push({
        poiId: item.poiId,
        title: item.title,
        dayNumber: dayNum,
        timeBlock,
        sortOrder: pos,
        durationMin: item.durationMin,
        travelFromPrevMin: travelMin,
        distFromPrevKm: travelKm,
        score,
        reason,
        lat: item.lat,
        lng: item.lng,
        categorySlug: item.categorySlug,
        description: item.description,
        shortDesc: item.shortDesc,
        images: item.images,
      });

      dayDistKm += travelKm;
      dayTimeMin += travelMin + item.durationMin;
      totalDistanceKm += travelKm;
      totalTravelMin += travelMin;
      prevItem = item;
    }

    dayBreakdown.push({
      day: dayNum,
      items: dayGeneratedItems,
      totalDistKm: Math.round(dayDistKm * 10) / 10,
      totalTimeMin: Math.round(dayTimeMin),
    });
  }

  totalDistanceKm = Math.round(totalDistanceKm * 10) / 10;
  reasoning.steps.push(
    `Final route: ${totalDistanceKm} km total, ${assignments.length} destinations across ${preferences.daysCount} days`,
  );

  return {
    assignments,
    totalDistanceKm,
    totalTravelMin: Math.round(totalTravelMin),
    reasoning,
    dayBreakdown,
  };
}

// ───── AI Suggestions ─────

export function suggestPlaces(input: SuggestInput): SuggestedPoi[] {
  const { existingPoiIds, allCandidates, preferences, limit } = input;
  const existingSet = new Set(existingPoiIds);
  const usedCategories = new Set<string>();
  const existingPois: PoiCandidate[] = [];

  // Collect metadata about existing trip items
  for (const candidate of allCandidates) {
    if (existingSet.has(candidate.id)) {
      usedCategories.add(candidate.categorySlug);
      existingPois.push(candidate);
    }
  }

  // Score and rank candidates not already in the trip
  const candidates = allCandidates
    .filter(c => !existingSet.has(c.id))
    .map(candidate => {
      const score = scoreSingle(candidate, preferences, usedCategories);

      // Proximity bonus: closer to existing items = better complement
      let proximityBonus = 0;
      if (existingPois.length > 0) {
        const avgDist = existingPois.reduce(
          (sum, ep) => sum + haversineKm(candidate.lat, candidate.lng, ep.lat, ep.lng),
          0,
        ) / existingPois.length;
        // Bonus for being within reasonable distance (< 30km)
        proximityBonus = Math.max(0, 1 - avgDist / 30) * 0.15;
      }

      // Diversity bonus: reward categories not yet in the trip
      const diversityBonus = usedCategories.has(candidate.categorySlug) ? 0 : 0.1;

      return {
        candidate,
        totalScore: score + proximityBonus + diversityBonus,
      };
    })
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, limit);

  return candidates.map(({ candidate, totalScore }) => {
    const reason = buildSuggestionReason(candidate, preferences, existingPois, usedCategories);
    const complement = buildComplementReason(candidate, existingPois, usedCategories);

    return {
      poi: candidate,
      score: Math.round(totalScore * 100) / 100,
      reason,
      complementsExisting: complement,
    };
  });
}

function buildSuggestionReason(
  poi: PoiCandidate,
  input: GenerationInput,
  existingPois: PoiCandidate[],
  usedCategories: Set<string>,
): string {
  const reasons: string[] = [];
  const prefSet = new Set(input.preferences.map(p => p.toLowerCase()));
  const poiTags = [...poi.tags, poi.categorySlug, ...(CATEGORY_TO_PREF[poi.categorySlug] || [])].map(t => t.toLowerCase());
  const matches = poiTags.filter(t => prefSet.has(t));

  if (matches.length > 0) {
    reasons.push(`Matches your interest in ${matches.join(', ')}`);
  }

  if (!usedCategories.has(poi.categorySlug)) {
    reasons.push(`Adds ${poi.categorySlug} variety to your trip`);
  }

  if (poi.priceLevel === 'FREE') {
    reasons.push('Free entry');
  }

  if (poi.bestTime) {
    reasons.push(`Best time: ${poi.bestTime}`);
  }

  if (existingPois.length > 0) {
    const nearest = existingPois.reduce((min, ep) => {
      const dist = haversineKm(poi.lat, poi.lng, ep.lat, ep.lng);
      return dist < min.dist ? { dist, title: ep.title } : min;
    }, { dist: Infinity, title: '' });

    if (nearest.dist < 10) {
      reasons.push(`Close to ${nearest.title} (${Math.round(nearest.dist)} km)`);
    }
  }

  return reasons.length > 0 ? reasons.join('. ') + '.' : 'A popular destination in the Galle area.';
}

function buildComplementReason(
  poi: PoiCandidate,
  existingPois: PoiCandidate[],
  usedCategories: Set<string>,
): string {
  if (existingPois.length === 0) return 'Great starting point for your trip!';

  if (!usedCategories.has(poi.categorySlug)) {
    return `Adds a ${poi.categorySlug} experience you don't have yet`;
  }

  const nearest = existingPois.reduce((min, ep) => {
    const dist = haversineKm(poi.lat, poi.lng, ep.lat, ep.lng);
    return dist < min.dist ? { dist, title: ep.title } : min;
  }, { dist: Infinity, title: '' });

  if (nearest.dist < 5) {
    return `Pairs well with ${nearest.title} — walkable distance`;
  }

  return `Complements your existing ${existingPois.length} destinations`;
}
