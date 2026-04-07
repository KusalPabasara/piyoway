import { haversineKm, travelMinutes } from './haversine';
import { scorePoi, type ScoreInput } from './scoring';

// ───── Types ─────

export interface PoiCandidate {
  id: string;
  title: string;
  lat: number;
  lng: number;
  durationMin: number;
  priceLevel: 'FREE' | 'LOW' | 'MEDIUM' | 'HIGH';
  categorySlug: string;
  tags: string[];
  bestTime?: string;
  description?: string;
  shortDesc?: string;
  images?: string[];
}

export interface GenerationInput {
  daysCount: number;
  travelStyle: 'SOLO' | 'COUPLE' | 'GROUP' | 'FAMILY';
  preferences: string[];   // e.g. ["heritage","beach","nature","adventure","food"]
  budget: 'LOW' | 'MEDIUM' | 'HIGH';
  travelPace: 'RELAXED' | 'MODERATE' | 'ACTIVE';
  startLat?: number;
  startLng?: number;
  endLat?: number;
  endLng?: number;
}

export interface GeneratedItem {
  poiId: string;
  title: string;
  dayNumber: number;
  timeBlock: 'MORNING' | 'AFTERNOON' | 'EVENING';
  sortOrder: number;
  durationMin: number;
  travelFromPrevMin: number;
  distFromPrevKm: number;
  score: number;
  reason: string;
  lat: number;
  lng: number;
  categorySlug: string;
  description?: string;
  shortDesc?: string;
  images?: string[];
}

export interface GenerationResult {
  items: GeneratedItem[];
  totalDistanceKm: number;
  summary: string;
  dayBreakdown: DayBreakdown[];
}

export interface DayBreakdown {
  day: number;
  items: GeneratedItem[];
  totalDistKm: number;
  totalTimeMin: number;
  totalTravelMin?: number;
  startTransferKm?: number;
  startTransferMin?: number;
  endTransferKm?: number;
  endTransferMin?: number;
  transferNotes?: string[];
}

// ───── Config ─────

const PACE_SLOTS: Record<string, number> = {
  RELAXED: 2,    // 2 activities per day
  MODERATE: 3,   // 3 activities per day
  ACTIVE: 4,     // 4+ activities per day
};

const TIME_BLOCKS: ('MORNING' | 'AFTERNOON' | 'EVENING')[] = ['MORNING', 'AFTERNOON', 'EVENING'];

/** Max useful minutes per day (9am - 6pm ~ 540 min). */
const MAX_DAY_MINUTES = 540;

/** Budget compatibility scores. */
const BUDGET_MAP: Record<string, number> = { FREE: 0, LOW: 1, MEDIUM: 2, HIGH: 3 };

const CATEGORY_TO_PREF: Record<string, string[]> = {
  heritage: ['heritage', 'culture'],
  beach: ['beach', 'beaches'],
  nature: ['nature', 'hiking'],
  activities: ['adventure', 'activities', 'surfing', 'diving'],
};

// ───── Scoring ─────

function scoreSingle(poi: PoiCandidate, input: GenerationInput, usedCategories: Set<string>): number {
  // Interest match: how well POI tags/category match user preferences
  const prefSet = new Set(input.preferences.map(p => p.toLowerCase()));
  const poiInterests = [
    ...poi.tags,
    poi.categorySlug,
    ...(CATEGORY_TO_PREF[poi.categorySlug] || []),
  ].map(t => t.toLowerCase());

  const matchCount = poiInterests.filter(t => prefSet.has(t)).length;
  const interestMatch = Math.min(matchCount / Math.max(prefSet.size, 1), 1);

  // Budget fit
  const poiBudget = BUDGET_MAP[poi.priceLevel] ?? 1;
  const userBudget = BUDGET_MAP[input.budget] ?? 2;
  const budgetFit = poiBudget <= userBudget ? 1 : Math.max(0, 1 - (poiBudget - userBudget) * 0.4);

  // Diversity bonus — reward unseen categories
  const diversityBonus = usedCategories.has(poi.categorySlug) ? 0.2 : 0.8;

  // Duration fit — penalize very long items for RELAXED pace, reward for ACTIVE
  const idealDurationMin = input.travelPace === 'ACTIVE' ? 90 : input.travelPace === 'MODERATE' ? 120 : 150;
  const durationFit = Math.max(0, 1 - Math.abs(poi.durationMin - idealDurationMin) / 200);

  // Family-friendly bonus
  let constraintPenalty = 0;
  if (input.travelStyle === 'FAMILY') {
    if (poi.durationMin > 240) constraintPenalty += 0.3;
    if (poi.priceLevel === 'HIGH') constraintPenalty += 0.2;
  }

  const scoreInput: ScoreInput = {
    interestMatch,
    budgetFit,
    constraintPenalty,
    diversityBonus,
    durationFit,
  };

  return scorePoi(scoreInput);
}

function generateReason(poi: PoiCandidate, input: GenerationInput, score: number): string {
  const reasons: string[] = [];
  const prefSet = new Set(input.preferences.map(p => p.toLowerCase()));
  const poiTags = [...poi.tags, poi.categorySlug].map(t => t.toLowerCase());
  const matches = poiTags.filter(t => prefSet.has(t));

  if (matches.length > 0) {
    reasons.push(`Matches your interest in ${matches.join(', ')}`);
  }

  if (poi.priceLevel === 'FREE') {
    reasons.push('Free entry — great for any budget');
  } else if (BUDGET_MAP[poi.priceLevel] <= BUDGET_MAP[input.budget]) {
    reasons.push(`Within your ${input.budget.toLowerCase()} budget`);
  }

  if (poi.bestTime) {
    reasons.push(`Best visited: ${poi.bestTime}`);
  }

  if (score > 0.7) {
    reasons.push('Highly recommended for your trip profile');
  }

  return reasons.length > 0 ? reasons.join('. ') + '.' : 'A popular destination in the region.';
}

// ───── Route Building (Greedy Nearest-Neighbour with scoring) ─────

export function generateItinerary(
  candidates: PoiCandidate[],
  input: GenerationInput,
): GenerationResult {
  const slotsPerDay = PACE_SLOTS[input.travelPace] || 3;
  const totalSlots = input.daysCount * slotsPerDay;

  // Default start point: Galle Fort area
  const startLat = input.startLat ?? 6.0267;
  const startLng = input.startLng ?? 80.2170;

  // 1. Score all candidates
  const usedCategories = new Set<string>();
  const scored = candidates.map(poi => ({
    poi,
    score: scoreSingle(poi, input, usedCategories),
  }));

  // Sort by score descending and take top candidates (more than needed for routing flexibility)
  scored.sort((a, b) => b.score - a.score);
  const pool = scored.slice(0, Math.min(totalSlots * 2, scored.length));

  // 2. Greedy nearest-neighbour with score weighting
  const selected: { poi: PoiCandidate; score: number }[] = [];
  const usedIds = new Set<string>();
  let currentLat = startLat;
  let currentLng = startLng;

  for (let i = 0; i < totalSlots && pool.length > 0; i++) {
    let bestIdx = -1;
    let bestCombined = -Infinity;

    for (let j = 0; j < pool.length; j++) {
      if (usedIds.has(pool[j].poi.id)) continue;

      const dist = haversineKm(currentLat, currentLng, pool[j].poi.lat, pool[j].poi.lng);
      // Combined: high score is good, short distance is good
      // Normalize: distance penalty (max ~50km in Galle region → penalty ≤ 1)
      const distPenalty = Math.min(dist / 50, 1) * 0.4;
      const combined = pool[j].score - distPenalty;

      if (combined > bestCombined) {
        bestCombined = combined;
        bestIdx = j;
      }
    }

    if (bestIdx === -1) break;

    const chosen = pool[bestIdx];
    usedIds.add(chosen.poi.id);
    usedCategories.add(chosen.poi.categorySlug);
    selected.push(chosen);
    currentLat = chosen.poi.lat;
    currentLng = chosen.poi.lng;

    // Re-score remaining to update diversity bonus
    for (const item of pool) {
      if (!usedIds.has(item.poi.id)) {
        item.score = scoreSingle(item.poi, input, usedCategories);
      }
    }
  }

  // 3. Assign to days and time blocks
  const items: GeneratedItem[] = [];
  let prevLat = startLat;
  let prevLng = startLng;
  let globalSort = 0;
  let totalDistanceKm = 0;

  const dayBreakdown: DayBreakdown[] = [];

  for (let day = 1; day <= input.daysCount; day++) {
    const dayItems: GeneratedItem[] = [];
    let dayDist = 0;
    let dayTime = 0;

    for (let slot = 0; slot < slotsPerDay; slot++) {
      const idx = (day - 1) * slotsPerDay + slot;
      if (idx >= selected.length) break;

      const { poi, score } = selected[idx];
      const dist = haversineKm(prevLat, prevLng, poi.lat, poi.lng);
      const travelMin = travelMinutes(dist);

      const timeBlock = TIME_BLOCKS[Math.min(slot, TIME_BLOCKS.length - 1)];

      // Check if adding this exceeds day limit
      if (dayTime + travelMin + poi.durationMin > MAX_DAY_MINUTES && slot > 0) {
        // Skip — too much for this day
        continue;
      }

      const item: GeneratedItem = {
        poiId: poi.id,
        title: poi.title,
        dayNumber: day,
        timeBlock,
        sortOrder: globalSort++,
        durationMin: poi.durationMin,
        travelFromPrevMin: travelMin,
        distFromPrevKm: Math.round(dist * 10) / 10,
        score,
        reason: generateReason(poi, input, score),
        lat: poi.lat,
        lng: poi.lng,
        categorySlug: poi.categorySlug,
        description: poi.description,
        shortDesc: poi.shortDesc,
        images: poi.images,
      };

      items.push(item);
      dayItems.push(item);
      dayDist += dist;
      dayTime += travelMin + poi.durationMin;
      totalDistanceKm += dist;
      prevLat = poi.lat;
      prevLng = poi.lng;
    }

    dayBreakdown.push({
      day,
      items: dayItems,
      totalDistKm: Math.round(dayDist * 10) / 10,
      totalTimeMin: Math.round(dayTime),
    });
  }

  totalDistanceKm = Math.round(totalDistanceKm * 10) / 10;

  const summary = buildSummary(items, input, totalDistanceKm);

  return { items, totalDistanceKm, summary, dayBreakdown };
}

// ───── Recalculate with locked items ─────

export interface RecalculateInput {
  lockedItems: { poiId: string; dayNumber: number; sortOrder: number }[];
  input: GenerationInput;
  allCandidates: PoiCandidate[];
}

export function recalculateRoute(params: RecalculateInput): GenerationResult {
  const { lockedItems, input, allCandidates } = params;
  const slotsPerDay = PACE_SLOTS[input.travelPace] || 3;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _totalSlots = input.daysCount * slotsPerDay;

  const lockedIds = new Set(lockedItems.map(l => l.poiId));
  const freeCandidates = allCandidates.filter(c => !lockedIds.has(c.id));

  // Build a slot map: day → slot → locked item or null
  const slotMap = new Map<string, PoiCandidate>();
  for (const locked of lockedItems) {
    const key = `${locked.dayNumber}-${locked.sortOrder}`;
    const poi = allCandidates.find(c => c.id === locked.poiId);
    if (poi) slotMap.set(key, poi);
  }

  // Fill remaining slots with greedy nearest-neighbour from free candidates
  const usedIds = new Set(lockedIds);
  const usedCategories = new Set<string>();
  const startLat = input.startLat ?? 6.0267;
  const startLng = input.startLng ?? 80.2170;

  // Score free candidates
  const scored = freeCandidates.map(poi => ({
    poi,
    score: scoreSingle(poi, input, usedCategories),
  }));
  scored.sort((a, b) => b.score - a.score);

  const items: GeneratedItem[] = [];
  let prevLat = startLat;
  let prevLng = startLng;
  let globalSort = 0;
  let totalDistanceKm = 0;
  const dayBreakdown: DayBreakdown[] = [];

  for (let day = 1; day <= input.daysCount; day++) {
    const dayItems: GeneratedItem[] = [];
    let dayDist = 0;
    let dayTime = 0;

    for (let slot = 0; slot < slotsPerDay; slot++) {
      const key = `${day}-${slot}`;
      let poi: PoiCandidate | undefined;
      let score = 0;

      if (slotMap.has(key)) {
        poi = slotMap.get(key)!;
        score = scoreSingle(poi, input, usedCategories);
      } else {
        // Find best unused candidate near previous location
        let bestIdx = -1;
        let bestCombined = -Infinity;

        for (let j = 0; j < scored.length; j++) {
          if (usedIds.has(scored[j].poi.id)) continue;
          const dist = haversineKm(prevLat, prevLng, scored[j].poi.lat, scored[j].poi.lng);
          const distPenalty = Math.min(dist / 50, 1) * 0.4;
          const combined = scored[j].score - distPenalty;
          if (combined > bestCombined) {
            bestCombined = combined;
            bestIdx = j;
          }
        }

        if (bestIdx !== -1) {
          poi = scored[bestIdx].poi;
          score = scored[bestIdx].score;
          usedIds.add(poi.id);
        }
      }

      if (!poi) continue;

      usedCategories.add(poi.categorySlug);
      const dist = haversineKm(prevLat, prevLng, poi.lat, poi.lng);
      const travelMin = travelMinutes(dist);
      const timeBlock = TIME_BLOCKS[Math.min(slot, TIME_BLOCKS.length - 1)];

      const item: GeneratedItem = {
        poiId: poi.id,
        title: poi.title,
        dayNumber: day,
        timeBlock,
        sortOrder: globalSort++,
        durationMin: poi.durationMin,
        travelFromPrevMin: travelMin,
        distFromPrevKm: Math.round(dist * 10) / 10,
        score,
        reason: generateReason(poi, input, score),
        lat: poi.lat,
        lng: poi.lng,
        categorySlug: poi.categorySlug,
        description: poi.description,
        shortDesc: poi.shortDesc,
        images: poi.images,
      };

      items.push(item);
      dayItems.push(item);
      dayDist += dist;
      dayTime += travelMin + poi.durationMin;
      totalDistanceKm += dist;
      prevLat = poi.lat;
      prevLng = poi.lng;
    }

    dayBreakdown.push({
      day,
      items: dayItems,
      totalDistKm: Math.round(dayDist * 10) / 10,
      totalTimeMin: Math.round(dayTime),
    });
  }

  totalDistanceKm = Math.round(totalDistanceKm * 10) / 10;
  const summary = buildSummary(items, input, totalDistanceKm);

  return { items, totalDistanceKm, summary, dayBreakdown };
}

// ───── Summary builder ─────

function buildSummary(items: GeneratedItem[], input: GenerationInput, totalDistKm: number): string {
  const count = items.length;
  const cats = [...new Set(items.map(i => i.categorySlug))];
  const catStr = cats.join(', ');

  return `Your ${input.daysCount}-day ${input.travelPace.toLowerCase()} trip includes ${count} destinations covering ${totalDistKm} km. ` +
    `Categories: ${catStr}. ` +
    `Optimized for your ${input.budget.toLowerCase()} budget and ${input.preferences.join(', ')} interests.`;
}
