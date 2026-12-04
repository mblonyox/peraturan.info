import type { APIRoute } from "astro";
import { cache as fontCache, GoogleFont, ImageResponse } from "cf-workers-og";
import { z } from "zod";

import PartialsOgImage from "@/components/partials/OgImage";
import { YEAR } from "@/lib/constants";
import { getPeraturan } from "@/lib/db";
import { marked, type PeraturanToken } from "@/lib/marked";
import { getDataText } from "@/lib/utils/data";
import { handlerPartials } from "@/lib/utils/partials";
import { $peraturanPaths } from "@/lib/utils/validate";

export const GET: APIRoute = async ({
  cache,
  params,
  rewrite,
  site,
  locals,
}) => {
  fontCache.setExecutionContext(locals.cfContext);
  const paths = await $peraturanPaths
    .extend({ partials: z.string() })
    .safeParseAsync(params);
  if (!paths.success) return rewrite("/404");
  const { jenis, tahun, nomor, partials } = paths.data;
  const peraturan = await getPeraturan({ jenis, tahun, nomor });
  if (!peraturan) return rewrite("/404");
  const path = `${jenis}/${tahun}/${nomor}/fulltext.md`;
  const md = await getDataText(path);
  if (!md) return rewrite("/404");
  const rootTokens = marked.lexer(md) as PeraturanToken[];
  const data = handlerPartials(partials, rootTokens);
  if (!data) return rewrite("/404");

  if (
    partials === "isi" ||
    partials === "pembukaan" ||
    partials === "batang-tubuh"
  )
    data.tokens.splice(1);

  cache.set({
    maxAge: YEAR,
    tags: [`${jenis}/${tahun}/${nomor}`, "og-image"],
  });

  const url = new URL(peraturan.path + "/" + partials, site?.origin).href;
  const { tokens, title } = data;

  return ImageResponse.create(
    PartialsOgImage({
      title: `${title} ${peraturan.rujukPanjang}`,
      tokens,
      url,
    }),
    {
      fonts: [
        new GoogleFont("Plus Jakarta Sans"),
        new GoogleFont("EB Garamond", { weight: 400 }),
      ],
    },
  );
};
