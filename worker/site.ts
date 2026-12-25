import { withRanges } from "./range.ts";

/** The files of the build, see "assets" in wrangler.jsonc. */
type Env = { ASSETS: { fetch(request: Request): Promise<Response> } };

/** Runs for films only ("run_worker_first" in wrangler.jsonc); Cloudflare serves everything else without it. */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return withRanges(request, await env.ASSETS.fetch(request));
  },
};
