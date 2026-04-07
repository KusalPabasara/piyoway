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
 *   - Optional: Google Routes API (when configured)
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
  overflow: OverflowItem[];
}

export interface OverflowItem {
  itemId: string;
  poiId: string;
  title: string;
  reason: string;
  locked: boolean;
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

const MAX_DAY_TRAVEL_MIN: Record<string, number> = {
  RELAXED: 180,
  MODERATE: 300,
  ACTIVE: 420,
};

const MAX_DAY_DISTANCE_KM: Record<string, number> = {
  RELAXED: 140,
  MODERATE: 220,
  ACTIVE: 320,
};

const MAX_INTER_ITEM_TRAVEL_MIN: Record<string, number> = {
  RELAXED: 120,
  MODERATE: 170,
  ACTIVE: 240,
};

const COLOCATION_RADIUS_KM = 25;

// Max distance (km) between any two items on the same day, by pace
const MAX_INTER_ITEM_KM: Record<string, number> = {
  RELAXED: 25,
  MODERATE: 40,
  ACTIVE: 70,
};

// Hard limit: no two items on the same day can be further than this (any pace)
const ABSOLUTE_MAX_DAY_KM = 80;
const MAX_SUGGESTION_DISTANCE_KM: Record<string, number> = {
  RELAXED: 90,
  MODERATE: 140,
  ACTIVE: 200,
};
const CATEGORY_TO_PREF: Record<string, string[]> = {
  heritage: ['heritage', 'culture'],
  beach: ['beach', 'beaches'],
  nature: ['nature', 'hiking'],
  activities: ['adventure', 'activities', 'surfing', 'diving'],
};

// OSRM public demo server (free, rate-limited)
const OSRM_BASE_URL = 'https://router.project-osrm.org';
const GOOGLE_ROUTES_BASE_URL = 'https://routes.googleapis.com/directions/v2:computeRoutes';
const GOOGLE_MATRIX_MAX_POINTS = 18;
const GOOGLE_REFINEMENT_THRESHOLD_KM = 100;

type RoutingProvider = 'AUTO' | 'OSRM' | 'GOOGLE';

function getRoutingProvider(): RoutingProvider {
  const raw = (process.env.ROUTING_PROVIDER || 'AUTO').trim().toUpperCase();
  if (raw === 'OSRM') return 'OSRM';
  if (raw === 'GOOGLE') return 'GOOGLE';
  return 'AUTO';
}

function getGoogleMapsApiKey(): string | undefined {
  const key = process.env.GOOGLE_MAPS_API_KEY?.trim();
  return key ? key : undefined;
}

// ───── Well-known Sri Lankan POI Coordinates ─────
// Fallback when DB matching fails and no snapshotLat/snapshotLng
const KNOWN_COORDINATES: Record<string, { lat: number; lng: number }> = {
  'sigiriya': { lat: 7.9570, lng: 80.7603 },
  'sigiriya lion rock': { lat: 7.9570, lng: 80.7603 },
  'sigiriya rock fortress': { lat: 7.9570, lng: 80.7603 },
  'yala national park': { lat: 6.3798, lng: 81.5167 },
  'yala safari': { lat: 6.3696, lng: 81.5140 },
  'ella': { lat: 6.8667, lng: 81.0500 },
  'nine arch bridge': { lat: 6.8788, lng: 81.0590 },
  'tea hill train journey': { lat: 6.8667, lng: 81.0500 },
  'kandy': { lat: 7.2906, lng: 80.6337 },
  'temple of the tooth': { lat: 7.2936, lng: 80.6413 },
  'nuwara eliya': { lat: 6.9497, lng: 80.7891 },
  'adam\'s peak': { lat: 6.8096, lng: 80.4994 },
  'dambulla cave temple': { lat: 7.8566, lng: 80.6494 },
  'polonnaruwa': { lat: 7.9403, lng: 81.0188 },
  'anuradhapura': { lat: 8.3114, lng: 80.4037 },
  'mirissa': { lat: 5.9483, lng: 80.4528 },
  'mirissa beach': { lat: 5.9483, lng: 80.4528 },
  'trincomalee': { lat: 8.5874, lng: 81.2152 },
  'jaffna': { lat: 9.6615, lng: 80.0255 },
  'arugam bay': { lat: 6.8405, lng: 81.8363 },
  'horton plains': { lat: 6.8017, lng: 80.8000 },
  'world\'s end': { lat: 6.7900, lng: 80.7986 },
  'pinnawala elephant orphanage': { lat: 7.3008, lng: 80.3850 },
  'galle fort': { lat: 6.0267, lng: 80.2170 },
  'unawatuna beach': { lat: 6.0174, lng: 80.2497 },
  'hikkaduwa': { lat: 6.1333, lng: 80.1000 },
  'colombo': { lat: 6.9271, lng: 79.8612 },
  'bentota': { lat: 6.4213, lng: 79.9986 },
  'weligama': { lat: 5.9720, lng: 80.4277 },
};

export function lookupKnownCoordinates(title: string): { lat: number; lng: number } | null {
  const lower = title.toLowerCase().trim();
  // Exact match
  if (KNOWN_COORDINATES[lower]) return KNOWN_COORDINATES[lower];
  // Starts-with match (e.g. "Yala National Park Safari (day trip)" matches "yala national park")
  for (const [key, coords] of Object.entries(KNOWN_COORDINATES)) {
    if (lower.startsWith(key) || key.startsWith(lower)) return coords;
  }
  // Contains match
  for (const [key, coords] of Object.entries(KNOWN_COORDINATES)) {
    if (lower.includes(key) || key.includes(lower)) return coords;
  }
  return null;
}

// ───── Distance Matrix ─────

/** Cache for distance lookups */
const distanceCache = new Map<string, { km: number; min: number }>();

function cacheKey(lat1: number, lng1: number, lat2: number, lng2: number): string {
  const safe = (value: number) => (Number.isFinite(value) ? value : 0).toFixed(5);
  return `${safe(lat1)},${safe(lng1)}-${safe(lat2)},${safe(lng2)}`;
}

function setDistanceCacheBothWays(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
  value: { km: number; min: number },
) {
  distanceCache.set(cacheKey(lat1, lng1, lat2, lng2), value);
  distanceCache.set(cacheKey(lat2, lng2, lat1, lng1), value);
}

function fallbackRoadEstimate(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): { km: number; min: number } {
  const straightKm = haversineKm(lat1, lng1, lat2, lng2);
  const roadKm = Math.round(straightKm * 1.4 * 10) / 10;
  return { km: roadKm, min: travelMinutes(roadKm) };
}

async function tryGoogleRouteDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): Promise<{ km: number; min: number } | null> {
  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) return null;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(GOOGLE_ROUTES_BASE_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'routes.distanceMeters,routes.duration',
      },
      body: JSON.stringify({
        origin: { location: { latLng: { latitude: lat1, longitude: lng1 } } },
        destination: { location: { latLng: { latitude: lat2, longitude: lng2 } } },
        travelMode: 'DRIVE',
        routingPreference: 'TRAFFIC_UNAWARE',
      }),
    });

    clearTimeout(timeout);

    if (!res.ok) return null;
    const data = await res.json();
    const route = data?.routes?.[0];
    if (!route || typeof route.distanceMeters !== 'number' || typeof route.duration !== 'string') {
      return null;
    }

    const durationSec = Number(String(route.duration).replace('s', ''));
    if (!Number.isFinite(durationSec)) return null;

    return {
      km: Math.round((route.distanceMeters / 1000) * 10) / 10,
      min: Math.round(durationSec / 60),
    };
  } catch {
    return null;
  }
}

async function tryOsrmRouteDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): Promise<{ km: number; min: number } | null> {
  try {
    const url = `${OSRM_BASE_URL}/route/v1/driving/${lng1},${lat1};${lng2},${lat2}?overview=false`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) return null;
    const data = await res.json();
    if (data.code !== 'Ok' || !data.routes?.[0]) return null;

    const route = data.routes[0];
    return {
      km: Math.round((route.distance / 1000) * 10) / 10,
      min: Math.round(route.duration / 60),
    };
  } catch {
    return null;
  }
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
  const provider = getRoutingProvider();
  const straightKm = haversineKm(lat1, lng1, lat2, lng2);
  const shouldTryGoogle = provider === 'GOOGLE'
    || (provider === 'AUTO' && !!getGoogleMapsApiKey() && straightKm >= GOOGLE_REFINEMENT_THRESHOLD_KM);

  let result: { km: number; min: number } | null = null;

  if (shouldTryGoogle) {
    result = await tryGoogleRouteDistance(lat1, lng1, lat2, lng2);
  }

  if (!result && provider !== 'GOOGLE') {
    result = await tryOsrmRouteDistance(lat1, lng1, lat2, lng2);
  }

  if (!result && provider === 'GOOGLE') {
    result = await tryOsrmRouteDistance(lat1, lng1, lat2, lng2);
  }

  if (!result) {
    result = fallbackRoadEstimate(lat1, lng1, lat2, lng2);
  }

  setDistanceCacheBothWays(lat1, lng1, lat2, lng2, result);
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
  const provider = getRoutingProvider();

  if (n <= 1) return { km: kmMatrix, min: minMatrix };

  const canUseOsrmTable = provider !== 'GOOGLE';
  let usedOsrmTable = false;

  if (canUseOsrmTable) {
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
              if (i !== j) {
                setDistanceCacheBothWays(
                  points[i].lat,
                  points[i].lng,
                  points[j].lat,
                  points[j].lng,
                  { km: kmMatrix[i][j], min: minMatrix[i][j] },
                );
              }
            }
          }
          usedOsrmTable = true;
        }
      }
    } catch {
      // OSRM table unavailable
    }
  }

  if (!usedOsrmTable) {
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const pair = await getRoadDistance(points[i].lat, points[i].lng, points[j].lat, points[j].lng);
        kmMatrix[i][j] = pair.km;
        kmMatrix[j][i] = pair.km;
        minMatrix[i][j] = pair.min;
        minMatrix[j][i] = pair.min;
      }
    }
    return { km: kmMatrix, min: minMatrix };
  }

  // Refine longer legs with Google when available (AUTO/GOOGLE mode) and matrix size is practical.
  const hasGoogle = !!getGoogleMapsApiKey();
  const shouldRefineWithGoogle = hasGoogle
    && n <= GOOGLE_MATRIX_MAX_POINTS
    && (provider === 'GOOGLE' || provider === 'AUTO');

  if (shouldRefineWithGoogle) {
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const shouldRefinePair = provider === 'GOOGLE' || kmMatrix[i][j] >= GOOGLE_REFINEMENT_THRESHOLD_KM;
        if (!shouldRefinePair) continue;

        const googlePair = await tryGoogleRouteDistance(
          points[i].lat,
          points[i].lng,
          points[j].lat,
          points[j].lng,
        );

        if (googlePair) {
          kmMatrix[i][j] = googlePair.km;
          kmMatrix[j][i] = googlePair.km;
          minMatrix[i][j] = googlePair.min;
          minMatrix[j][i] = googlePair.min;
          setDistanceCacheBothWays(points[i].lat, points[i].lng, points[j].lat, points[j].lng, googlePair);
        }
      }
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

function previousDayLastIndex(
  daySlots: OptimizeItem[][],
  dayIdx: number,
  allItems: OptimizeItem[],
): number {
  for (let d = dayIdx - 1; d >= 0; d--) {
    const dayItems = daySlots[d];
    if (dayItems.length > 0) {
      return allItems.indexOf(dayItems[dayItems.length - 1]) + 1;
    }
  }
  return 0;
}

function computeDayStats(
  daySlots: OptimizeItem[][],
  dayIdx: number,
  allItems: OptimizeItem[],
  distKm: number[][],
  distMin: number[][],
): { totalDistKm: number; totalTravelMin: number; totalActivityMin: number; totalTimeMin: number } {
  const dayItems = daySlots[dayIdx] ?? [];
  let totalDistKm = 0;
  let totalTravelMin = 0;
  let totalActivityMin = 0;

  // Treat each day as starting from base/accommodation location.
  let prevIdx = 0;
  for (const item of dayItems) {
    const itemIdx = allItems.indexOf(item) + 1;
    totalDistKm += distKm[prevIdx]?.[itemIdx] ?? 0;
    totalTravelMin += distMin[prevIdx]?.[itemIdx] ?? 0;
    totalActivityMin += item.durationMin;
    prevIdx = itemIdx;
  }

  return {
    totalDistKm: Math.round(totalDistKm * 10) / 10,
    totalTravelMin: Math.round(totalTravelMin),
    totalActivityMin: Math.round(totalActivityMin),
    totalTimeMin: Math.round(totalTravelMin + totalActivityMin),
  };
}

function dayOverflowScore(
  stats: { totalDistKm: number; totalTravelMin: number; totalTimeMin: number },
  pace: 'RELAXED' | 'MODERATE' | 'ACTIVE',
): number {
  const distLimit = MAX_DAY_DISTANCE_KM[pace] ?? MAX_DAY_DISTANCE_KM.MODERATE;
  const travelLimit = MAX_DAY_TRAVEL_MIN[pace] ?? MAX_DAY_TRAVEL_MIN.MODERATE;

  const distOver = Math.max(0, stats.totalDistKm - distLimit);
  const travelOver = Math.max(0, stats.totalTravelMin - travelLimit);
  const timeOver = Math.max(0, stats.totalTimeMin - MAX_DAY_MINUTES);

  return distOver + travelOver + timeOver;
}

function cohesionScoreForDay(
  candidate: OptimizeItem,
  candidateIdx: number,
  targetDayIdx: number,
  daySlots: OptimizeItem[][],
  allItems: OptimizeItem[],
  distKm: number[][],
): number {
  const targetDayItems = daySlots[targetDayIdx] ?? [];
  let nearInTargetDay = 0;
  for (const dayItem of targetDayItems) {
    const dayItemIdx = allItems.indexOf(dayItem) + 1;
    if (dayItemIdx > 0 && distKm[candidateIdx]?.[dayItemIdx] <= COLOCATION_RADIUS_KM) {
      nearInTargetDay++;
    }
  }

  let nearInOtherDays = 0;
  for (let d = 0; d < daySlots.length; d++) {
    if (d === targetDayIdx) continue;
    for (const dayItem of daySlots[d]) {
      const dayItemIdx = allItems.indexOf(dayItem) + 1;
      if (dayItemIdx > 0 && distKm[candidateIdx]?.[dayItemIdx] <= COLOCATION_RADIUS_KM) {
        nearInOtherDays++;
      }
    }
  }

  return nearInTargetDay * 0.9 - nearInOtherDays * 0.8;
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
      overflow: [],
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
    `Max day travel: ${MAX_DAY_TRAVEL_MIN[preferences.travelPace] ?? MAX_DAY_TRAVEL_MIN.MODERATE} min`,
    `Max day distance: ${MAX_DAY_DISTANCE_KM[preferences.travelPace] ?? MAX_DAY_DISTANCE_KM.MODERATE} km`,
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

  // ── Step 2: Determine optimization mode ──

  const usedCategories = new Set<string>();
  // Note: Don't pre-fill usedCategories — let greedy build diversity incrementally
  // scores used as fallback for Mode A which doesn't do incremental scoring
  const scores = items.map(item => scoreSingle(item, preferences, usedCategories));
  void scores; // used in Mode A logging; suppress lint

  // Check if most items have user-assigned days (user has organized their trip)
  const itemsWithDays = items.filter(i => i.currentDay && i.currentDay > 0);
  const hasUserDayAssignments = itemsWithDays.length >= Math.ceil(items.length * 0.5);
  const maxInterItemKm = MAX_INTER_ITEM_KM[preferences.travelPace] || 60;
  const maxInterItemTravelMin = MAX_INTER_ITEM_TRAVEL_MIN[preferences.travelPace] || MAX_INTER_ITEM_TRAVEL_MIN.MODERATE;

  // ── Step 3: Build day assignments ──

  const daySlots: OptimizeItem[][] = [];
  for (let d = 0; d < preferences.daysCount; d++) {
    daySlots.push([]);
  }

  if (hasUserDayAssignments) {
    // ═══ MODE A: Respect user day assignments, optimize order within days ═══
    reasoning.steps.push('Respecting your day assignments — optimizing visit order within each day...');

    const placedItemIds = new Set<string>();

    // Place items with user day assignments (locked OR user-assigned)
    for (const item of items) {
      const hasUserDay = item.currentDay && item.currentDay > 0 && item.currentDay <= preferences.daysCount;
      if (hasUserDay) {
        const dayIdx = item.currentDay! - 1;
        if (daySlots[dayIdx].length < slotsPerDay) {
          daySlots[dayIdx].push(item);
          placedItemIds.add(item.itemId);
        }
      }
    }

    // Place remaining unassigned items to nearest-fit day
    const unassigned = items.filter(i => !placedItemIds.has(i.itemId));
    for (const item of unassigned) {
      let bestDay = -1;
      let bestScore = -Infinity;
      const itemIdx = items.indexOf(item) + 1;

      for (let d = 0; d < daySlots.length; d++) {
        if (daySlots[d].length >= slotsPerDay) continue;
        const dayItems = daySlots[d];

        // Check distance constraint
        let maxDist = 0;
        let maxLegMin = 0;
        for (const di of dayItems) {
          const diIdx = items.indexOf(di) + 1;
          maxDist = Math.max(maxDist, distKm[itemIdx][diIdx]);
          maxLegMin = Math.max(maxLegMin, distMin[itemIdx][diIdx]);
        }
        if (dayItems.length > 0 && maxDist > maxInterItemKm) continue;
        if (dayItems.length > 0 && maxLegMin > maxInterItemTravelMin) continue;

        // Prefer closest + nearby-place cohesion; avoid splitting neighborhoods across days
        const emptyDaysRemaining = daySlots.filter(ds => ds.length === 0).length;
        const proximity = dayItems.length > 0 ? -maxDist : 0;
        const cohesion = cohesionScoreForDay(item, itemIdx, d, daySlots, items, distKm);
        const emptyDayBonus = dayItems.length === 0 && emptyDaysRemaining > 0 && cohesion <= 0 ? 0.2 : 0;
        const avoidPackingPenalty = dayItems.length > 0 && emptyDaysRemaining > 0 ? -0.15 : 0;
        const score = proximity + cohesion + emptyDayBonus + avoidPackingPenalty;

        if (score > bestScore) { bestScore = score; bestDay = d; }
      }

      if (bestDay < 0) {
        // Fallback: first day with space
        bestDay = daySlots.findIndex(ds => ds.length < slotsPerDay);
      }
      if (bestDay >= 0) daySlots[bestDay].push(item);
    }

    reasoning.steps.push(`Placed ${placedItemIds.size} items on their chosen days, ${unassigned.length} items auto-assigned`);

  } else {
    // ═══ MODE B: No user groupings — distance-aware day clustering ═══
    reasoning.steps.push('Building route via greedy nearest-neighbour with score weighting...');

    // Build greedy nearest-neighbour route
    // Distance penalty is exponential — nearby items strongly preferred
    const indices: number[] = [0];
    const used = new Set<number>([0]);
    const greedyUsedCats = new Set<string>();
    for (let step = 0; step < items.length; step++) {
      let bestIdx = -1;
      let bestValue = -Infinity;
      const currentIdx = indices[indices.length - 1];
      for (let j = 1; j <= items.length; j++) {
        if (used.has(j)) continue;
        const dist = distKm[currentIdx][j];
        const item = items[j - 1];
        // Rescore with current diversity context
        const score = scoreSingle(item, preferences, greedyUsedCats);
        // Exponential distance penalty: 5km → 0.06, 30km → 0.35, 60km → 0.63, 120km → 0.86
        const distPenalty = (1 - Math.exp(-dist / 40)) * 0.9;
        const value = score - distPenalty;
        if (value > bestValue) { bestValue = value; bestIdx = j; }
      }
      if (bestIdx === -1) break;
      indices.push(bestIdx);
      used.add(bestIdx);
      greedyUsedCats.add(items[bestIdx - 1].categorySlug);
    }

    reasoning.steps.push(`Initial route total: ${Math.round(routeCost(indices, distKm) * 10) / 10} km`);

    // 2-opt improvement on the full route
    reasoning.steps.push('Applying 2-opt local search...');
    const lockedPositions = new Set<number>([0]);
    for (let pos = 1; pos < indices.length; pos++) {
      const iIdx = indices[pos] - 1;
      if (iIdx >= 0 && lockedSet.has(items[iIdx].itemId)) lockedPositions.add(pos);
    }

    const { order: optimizedOrder, improved, savings } = twoOptImprove(indices, distKm, lockedPositions, 200);
    if (improved) {
      reasoning.improvements.push(`2-opt saved ${savings} km of travel distance`);
    }

    // Assign to days with distance + time constraints
    reasoning.steps.push('Assigning destinations to days (distance + time aware)...');
    const orderedItems = optimizedOrder.filter(idx => idx > 0).map(idx => items[idx - 1]);

    // First: place locked items on their day
    const placedIds = new Set<string>();
    for (const item of orderedItems) {
      if (lockedSet.has(item.itemId) && item.currentDay && item.currentDay > 0 && item.currentDay <= preferences.daysCount) {
        const dayIdx = item.currentDay - 1;
        if (daySlots[dayIdx].length < slotsPerDay) {
          daySlots[dayIdx].push(item);
          placedIds.add(item.itemId);
        }
      }
    }

    // Second: place remaining items using distance + time constraints
    const remaining = orderedItems.filter(it => !placedIds.has(it.itemId));
    for (const item of remaining) {
      let bestDay = -1;
      let bestScore = -Infinity;
      const itemIdx = items.indexOf(item) + 1;

      for (let d = 0; d < daySlots.length; d++) {
        if (daySlots[d].length >= slotsPerDay) continue;
        const dayItems = daySlots[d];

        // Distance constraint: check max distance to any existing item on this day
        let maxDist = 0;
        let maxLegMin = 0;
        for (const di of dayItems) {
          const diIdx = items.indexOf(di) + 1;
          maxDist = Math.max(maxDist, distKm[itemIdx][diIdx]);
          maxLegMin = Math.max(maxLegMin, distMin[itemIdx][diIdx]);
        }
        if (dayItems.length > 0 && maxDist > maxInterItemKm) continue;
        if (dayItems.length > 0 && maxLegMin > maxInterItemTravelMin) continue;

        // Time constraint
        const dayDuration = dayItems.reduce((sum, di) => sum + di.durationMin, 0);
        const travelEst = dayItems.length > 0
          ? dayItems.reduce((sum, di) => sum + travelMinutes(distKm[items.indexOf(di) + 1][itemIdx]), 0) / dayItems.length
          : 0;
        if (dayDuration + travelEst + item.durationMin > MAX_DAY_MINUTES) continue;

        // Score: prefer proximity, slightly prefer filling existing days
        const emptyDaysRemaining = daySlots.filter(ds => ds.length === 0).length;
        const proximity = dayItems.length > 0 ? -maxDist : 0;
        const cohesion = cohesionScoreForDay(item, itemIdx, d, daySlots, items, distKm);
        const fillBonus = dayItems.length * 0.05;
        const emptyDayBonus = dayItems.length === 0 && emptyDaysRemaining > 0 && cohesion <= 0 ? 0.2 : 0;
        const avoidPackingPenalty = dayItems.length > 0 && emptyDaysRemaining > 0 ? -0.15 : 0;
        const score = proximity + cohesion + fillBonus + emptyDayBonus + avoidPackingPenalty;
        if (score > bestScore) { bestScore = score; bestDay = d; }
      }

      if (bestDay < 0) {
        bestDay = daySlots.findIndex(ds => ds.length < slotsPerDay);
      }
      if (bestDay >= 0) daySlots[bestDay].push(item);
    }
  }

  // ── Step 4: Within-day 2-opt (optimize visit order per day) ──
  reasoning.steps.push('Optimizing visit order within each day...');

  for (let d = 0; d < daySlots.length; d++) {
    const dayItems = daySlots[d];
    if (dayItems.length <= 2) continue;

    // Build mini-route indices: [startPoint, item1, item2, ...]
    const miniOrder = [0, ...dayItems.map(it => items.indexOf(it) + 1)];
    const lockedMiniPos = new Set<number>([0]);
    for (let pos = 1; pos < miniOrder.length; pos++) {
      const iIdx = miniOrder[pos] - 1;
      if (iIdx >= 0 && lockedSet.has(items[iIdx].itemId)) lockedMiniPos.add(pos);
    }

    const { order: optimizedMini } = twoOptImprove(miniOrder, distKm, lockedMiniPos, 50);
    daySlots[d] = optimizedMini.filter(idx => idx > 0).map(idx => items[idx - 1]);
  }

  // ── Step 4.5: Hard distance validation — split impossible day groupings ──
  reasoning.steps.push('Validating geographic feasibility of each day...');
  let movedCount = 0;

  for (let d = 0; d < daySlots.length; d++) {
    const dayItems = daySlots[d];
    if (dayItems.length <= 1) continue;

    // Find the item furthest from the day's centroid
    let needsRecheck = true;
    while (needsRecheck && daySlots[d].length > 1) {
      needsRecheck = false;
      const current = daySlots[d];

      // Check all pairwise distances
      let worstPair: [number, number] = [-1, -1];
      let worstDist = 0;
      for (let i = 0; i < current.length; i++) {
        for (let j = i + 1; j < current.length; j++) {
          const iIdx = items.indexOf(current[i]) + 1;
          const jIdx = items.indexOf(current[j]) + 1;
          const dist = distKm[iIdx][jIdx];
          if (dist > worstDist) {
            worstDist = dist;
            worstPair = [i, j];
          }
        }
      }

      // If worst pair exceeds hard limit, evict the outlier
      if (worstDist > ABSOLUTE_MAX_DAY_KM && worstPair[0] >= 0) {
        // Determine which item is the outlier (farther from the rest of the day)
        const [a, b] = worstPair;
        const avgDistA = current.reduce((sum, it, idx) => {
          if (idx === a) return sum;
          return sum + distKm[items.indexOf(current[a]) + 1][items.indexOf(it) + 1];
        }, 0) / Math.max(current.length - 1, 1);
        const avgDistB = current.reduce((sum, it, idx) => {
          if (idx === b) return sum;
          return sum + distKm[items.indexOf(current[b]) + 1][items.indexOf(it) + 1];
        }, 0) / Math.max(current.length - 1, 1);

        const outlierIdx = avgDistA > avgDistB ? a : b;
        const outlierItem = current[outlierIdx];

        // Don't move locked items
        if (lockedSet.has(outlierItem.itemId)) continue;

        // Find a better day for the outlier
        let targetDay = -1;
        let targetScore = -Infinity;
        const oIdx = items.indexOf(outlierItem) + 1;
        for (let td = 0; td < daySlots.length; td++) {
          if (td === d) continue;
          if (daySlots[td].length >= slotsPerDay) continue;
          const tdItems = daySlots[td];
          // Check distance to all items on target day
          let maxD = 0;
          for (const tdi of tdItems) {
            maxD = Math.max(maxD, distKm[oIdx][items.indexOf(tdi) + 1]);
          }
          if (tdItems.length > 0 && maxD > ABSOLUTE_MAX_DAY_KM) continue;
          const prox = tdItems.length > 0 ? -maxD : -500;
          if (prox > targetScore) { targetScore = prox; targetDay = td; }
        }
        if (targetDay < 0) {
          // Try empty days
          targetDay = daySlots.findIndex((ds, idx) => idx !== d && ds.length < slotsPerDay);
        }
        if (targetDay >= 0) {
          daySlots[d].splice(outlierIdx, 1);
          daySlots[targetDay].push(outlierItem);
          movedCount++;
          needsRecheck = true;
          reasoning.improvements.push(
            `Moved "${outlierItem.title}" from Day ${d + 1} to Day ${targetDay + 1} (was ${Math.round(worstDist)} km from nearest — different region)`,
          );
        }
      }
    }
  }
  if (movedCount > 0) {
    reasoning.steps.push(`Relocated ${movedCount} item(s) to geographically feasible days`);
  }

  // ── Step 4.6: Enforce per-day travel/time limits with rebalancing ──
  reasoning.steps.push('Enforcing realistic per-day travel and exploration limits...');
  let rebalancedCount = 0;
  const pace = preferences.travelPace;

  for (let d = 0; d < daySlots.length; d++) {
    let guard = 0;
    while (guard < 20) {
      guard++;
      const currentStats = computeDayStats(daySlots, d, items, distKm, distMin);
      const currentOverflow = dayOverflowScore(currentStats, pace);
      if (currentOverflow <= 0) break;

      const movable = daySlots[d].filter(item => !lockedSet.has(item.itemId));
      if (movable.length === 0) {
        reasoning.improvements.push(
          `Day ${d + 1} is still heavy (${currentStats.totalDistKm} km, ${currentStats.totalTimeMin} min) because all items are locked`,
        );
        break;
      }

      let bestMove: { item: OptimizeItem; toDay: number; score: number } | null = null;

      for (const candidate of movable) {
        const fromItems = daySlots[d].filter(it => it.itemId !== candidate.itemId);

        for (let td = 0; td < daySlots.length; td++) {
          if (td === d) continue;
          if (daySlots[td].length >= slotsPerDay) continue;

          const tempSlots = daySlots.map(ds => [...ds]);
          tempSlots[d] = fromItems;
          tempSlots[td] = [...tempSlots[td], candidate];

          const fromStats = computeDayStats(tempSlots, d, items, distKm, distMin);
          const toStats = computeDayStats(tempSlots, td, items, distKm, distMin);
          const combinedOverflow = dayOverflowScore(fromStats, pace) + dayOverflowScore(toStats, pace);

          if (!bestMove || combinedOverflow < bestMove.score) {
            bestMove = { item: candidate, toDay: td, score: combinedOverflow };
          }
        }
      }

      if (!bestMove) break;

      daySlots[d] = daySlots[d].filter(it => it.itemId !== bestMove.item.itemId);
      daySlots[bestMove.toDay].push(bestMove.item);
      rebalancedCount++;
      reasoning.improvements.push(
        `Moved "${bestMove.item.title}" from Day ${d + 1} to Day ${bestMove.toDay + 1} to satisfy day travel limits`,
      );
    }
  }

  if (rebalancedCount > 0) {
    reasoning.steps.push(`Rebalanced ${rebalancedCount} item(s) to keep day plans realistic`);
  }

  // ── Step 4.7: If a day is still infeasible, trim worst-fit items to overflow ──
  reasoning.steps.push('Trimming infeasible day overload into overflow when required...');
  const overflowReasonByItemId = new Map<string, string>();
  let trimmedToOverflow = 0;

  for (let d = 0; d < daySlots.length; d++) {
    let guard = 0;
    while (guard < 20) {
      guard++;
      const beforeStats = computeDayStats(daySlots, d, items, distKm, distMin);
      const beforeOverflow = dayOverflowScore(beforeStats, pace);
      if (beforeOverflow <= 0) break;

      const removable = daySlots[d].filter(item => !lockedSet.has(item.itemId));
      if (removable.length === 0) {
        reasoning.improvements.push(
          `Day ${d + 1} remains infeasible (${beforeStats.totalDistKm} km, ${beforeStats.totalTimeMin} min) because all items are locked`,
        );
        break;
      }

      let bestCandidate: OptimizeItem | null = null;
      let bestGain = -Infinity;

      for (const candidate of removable) {
        const tempSlots = daySlots.map(ds => [...ds]);
        tempSlots[d] = tempSlots[d].filter(it => it.itemId !== candidate.itemId);

        const afterStats = computeDayStats(tempSlots, d, items, distKm, distMin);
        const afterOverflow = dayOverflowScore(afterStats, pace);
        const overflowReduction = beforeOverflow - afterOverflow;

        // Prefer removals that reduce infeasibility the most; tie-break by longer activity duration.
        const gain = overflowReduction + candidate.durationMin / 1000;
        if (gain > bestGain) {
          bestGain = gain;
          bestCandidate = candidate;
        }
      }

      if (!bestCandidate) break;

      daySlots[d] = daySlots[d].filter(it => it.itemId !== bestCandidate.itemId);
      trimmedToOverflow++;
      overflowReasonByItemId.set(
        bestCandidate.itemId,
        `Removed from Day ${d + 1}: not feasible within travel/time limits for selected pace.`,
      );
      reasoning.improvements.push(
        `Moved "${bestCandidate.title}" to overflow from Day ${d + 1} to keep plan realistic`,
      );
    }
  }

  if (trimmedToOverflow > 0) {
    reasoning.steps.push(`Trimmed ${trimmedToOverflow} item(s) to overflow due to hard feasibility limits`);
  }

  // ── Step 5: Build final assignments with distances and reasoning ──
  reasoning.steps.push('Computing travel distances and generating reasoning...');

  const assignments: DayAssignment[] = [];
  let totalDistanceKm = 0;
  let totalTravelMin = 0;
  const dayBreakdown: DayBreakdown[] = [];

  for (let d = 0; d < daySlots.length; d++) {
    const dayNum = d + 1;
    const dayItems = daySlots[d];
    const dayGeneratedItems: GeneratedItem[] = [];
    let dayDistKm = 0;
    let dayTimeMin = 0;
    let prevItem: OptimizeItem | undefined;
    let prevGlobalIdx = 0;

    for (let pos = 0; pos < dayItems.length; pos++) {
      const item = dayItems[pos];
      const itemGlobalIdx = items.indexOf(item) + 1;
      const fromIdx = pos === 0
        ? prevGlobalIdx
        : items.indexOf(dayItems[pos - 1]) + 1;

      const travelKm = distKm[fromIdx]?.[itemGlobalIdx] ?? 0;
      const travelMin = distMin[fromIdx]?.[itemGlobalIdx] ?? 0;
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
      prevGlobalIdx = itemGlobalIdx;
    }

    dayBreakdown.push({
      day: dayNum,
      items: dayGeneratedItems,
      totalDistKm: Math.round(dayDistKm * 10) / 10,
      totalTimeMin: Math.round(dayTimeMin),
    });
  }

  totalDistanceKm = Math.round(totalDistanceKm * 10) / 10;

  const assignedItemIds = new Set(assignments.map(a => a.itemId));
  const overflow: OverflowItem[] = items
    .filter(item => !assignedItemIds.has(item.itemId))
    .map(item => ({
      itemId: item.itemId,
      poiId: item.poiId,
      title: item.title,
      locked: lockedSet.has(item.itemId),
      reason: overflowReasonByItemId.get(item.itemId) || (lockedSet.has(item.itemId)
        ? 'Locked item could not be scheduled within current day/time limits.'
        : 'Not feasible within selected days and pace. Remove this place or increase days.'),
    }));

  if (overflow.length > 0) {
    reasoning.improvements.push(
      `${overflow.length} place(s) left unscheduled because they are not feasible within current constraints`,
    );
  }

  reasoning.steps.push(
    `Final route: ${totalDistanceKm} km total, ${assignments.length} destinations across ${preferences.daysCount} days`,
  );

  return {
    assignments,
    totalDistanceKm,
    totalTravelMin: Math.round(totalTravelMin),
    reasoning,
    dayBreakdown,
    overflow,
  };
}

// ───── AI Suggestions ─────

export function suggestPlaces(input: SuggestInput): SuggestedPoi[] {
  const { existingPoiIds, allCandidates, preferences, limit } = input;
  const existingSet = new Set(existingPoiIds);
  const usedCategories = new Set<string>();
  const existingPois: PoiCandidate[] = [];
  const prefSet = new Set(preferences.preferences.map(p => p.toLowerCase()));
  const suggestionMaxKm = MAX_SUGGESTION_DISTANCE_KM[preferences.travelPace] ?? MAX_SUGGESTION_DISTANCE_KM.MODERATE;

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
      const interestPool = [
        ...candidate.tags,
        candidate.categorySlug,
        ...(CATEGORY_TO_PREF[candidate.categorySlug] || []),
      ].map(t => t.toLowerCase());
      const preferenceMatches = interestPool.filter(tag => prefSet.has(tag));

      if (prefSet.size > 0 && preferenceMatches.length === 0) {
        return null;
      }

      let nearestDist = Infinity;
      if (existingPois.length > 0) {
        nearestDist = existingPois.reduce((min, ep) => {
          const dist = haversineKm(candidate.lat, candidate.lng, ep.lat, ep.lng);
          return Math.min(min, dist);
        }, Infinity);
      }

      if (existingPois.length > 0 && nearestDist > suggestionMaxKm) {
        return null;
      }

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
    .filter((entry): entry is { candidate: PoiCandidate; totalScore: number } => entry !== null)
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
