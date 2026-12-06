import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { z } from "zod";

import { revalidateData } from "@/lib/utils/data";

const payloadSchema = z.object({
  purgeEverything: z.literal(true).optional(),
  pathPrefixes: z.string().array().optional(),
  path: z.string().optional(),
  tags: z.string().array().optional(),
});

export const POST: APIRoute = async ({ cache, request, locals }) => {
  try {
    const apiKey = request.headers.get("x-api-key");
    if (apiKey !== env.ADMIN_API_KEY) {
      return Response.json(
        { ok: false, error: "Invalid API key" },
        { status: 401 },
      );
    }
    const json = await request.json();
    const { path, tags, pathPrefixes, purgeEverything } =
      await payloadSchema.parseAsync(json);
    if (purgeEverything) {
      await locals.cfContext.cache?.purge({ purgeEverything });
      return Response.json({ ok: true, message: "Purged everything." });
    }
    if (pathPrefixes) {
      await locals.cfContext.cache?.purge({ pathPrefixes });
      return Response.json({ ok: true, message: "Purged path prefixes." });
    }
    await cache.invalidate({ path, tags });
    const datas = await Promise.all(
      (tags ?? [])
        .filter((t) => /^\s+\/\d{4}\/\d+$/.test(t))
        .flatMap((t) => [
          revalidateData(t + "/fulltext.md"),
          revalidateData(t + "/thumbnail.png"),
        ]),
    );
    return Response.json({ ok: true, message: "Purged cache.", datas });
  } catch (error: unknown) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
};
