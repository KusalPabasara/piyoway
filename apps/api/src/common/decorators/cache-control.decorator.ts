import { SetMetadata } from "@nestjs/common";

export const CACHE_CONTROL_KEY = "cache-control";

/**
 * Sets the Cache-Control response header for browser / CDN caching.
 * @example @CacheControl("public, max-age=300, stale-while-revalidate=600")
 */
export const CacheControl = (value: string) =>
  SetMetadata(CACHE_CONTROL_KEY, value);
