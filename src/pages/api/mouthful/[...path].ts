import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

import { YEAR } from "@/lib/constants";
import { proxy } from "@/lib/utils/proxy";

export const ALL: APIRoute = async ({
  params: { path = "" },
  url: { search },
  request,
  cache,
}) => {
  const MOUTHFUL_URL = env.MOUTHFUL_URL;
  if (!MOUTHFUL_URL)
    return new Response("MOUTHFUL_URL is not defined", { status: 500 });
  try {
    const input = new URL(path + search, MOUTHFUL_URL);
    const res = await proxy(input, request);
    if (request.method === "GET") {
      res.headers.delete("cache-control");
      if (path === "v1/client/config")
        cache.set({ maxAge: YEAR, tags: ["mouthful-config"] });
      const uri = input.searchParams.get("uri");
      if (uri)
        cache.set({
          maxAge: YEAR,
          tags: [`mouthful-uri:${uri}`],
        });
    } else cache.set(false);
    return res;
  } catch (error) {
    console.error(error);
    return new Response("Failed to fetch from Mouthful", { status: 502 });
  }
};
