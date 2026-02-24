export * from './regions';
export * from './attractions';
export * from './home';
export * from './categories';
export * from './guides';
export * from './routes';
export * from './experiences';
export * from './culture';
export * from './cuisine';
export * from './events';
export * from './types';

import { CULTURE_ITEMS } from './culture';
import { EXPERIENCE_ITEMS } from './experiences';
import { CUISINE_ITEMS } from './cuisine';
import { EVENT_ITEMS } from './events';
import { POIS } from './attractions';

/**
 * Aggregated content for search and discovery across the site.
 */
export const DISCOVER_CONTENT = [
    ...CULTURE_ITEMS,
    ...EXPERIENCE_ITEMS,
    ...CUISINE_ITEMS,
    ...EVENT_ITEMS,
    ...POIS
];

export { EVENT_ITEMS as CULTURAL_EVENTS } from './events';
export { CUISINE_ITEMS as SRI_LANKAN_CUISINE } from './cuisine';
