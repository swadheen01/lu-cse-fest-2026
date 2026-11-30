// OpenNext adapter config for Cloudflare Workers (free plan friendly — no R2 needed).
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import d1NextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";

export default defineCloudflareConfig({
  // Cached pages & fetch() results (site content, team lists) → Workers KV
  incrementalCache: kvIncrementalCache,
  // revalidateTag / revalidatePath bookkeeping → D1 (strongly consistent)
  tagCache: d1NextTagCache,
  // Background ISR regeneration via the worker's self-reference binding
  queue: memoryQueue,
});
