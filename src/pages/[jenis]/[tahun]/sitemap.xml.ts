import { Readable } from "node:stream";

import type { APIRoute } from "astro";
import { EnumChangefreq, type SitemapItemLoose, SitemapStream } from "sitemap";

import { YEAR } from "@/lib/constants";
import { getListPeraturan } from "@/lib/db";
import { marked, type PeraturanToken } from "@/lib/marked";
import { getDataText } from "@/lib/utils/data";
import { $peraturanPaths } from "@/lib/utils/validate";

export const GET: APIRoute = async ({ params, site, cache, rewrite }) => {
  const paths = await $peraturanPaths
    .omit({ nomor: true })
    .safeParseAsync(params);
  if (!paths.success) return rewrite("/404");
  const { jenis, tahun } = paths.data;
  const smStream = new SitemapStream({ hostname: site?.origin });
  const stream = Readable.from(generateItems(jenis, tahun)).pipe(smStream);
  const body = Readable.toWeb(stream) as ReadableStream;
  cache.set({
    maxAge: YEAR,
    tags: [`jenis-${jenis}`, `tahun-${tahun}`, "sitemap"],
  });
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};

async function* generateItems(
  jenis: string,
  tahun: string,
): AsyncGenerator<SitemapItemLoose> {
  const { hasil } = await getListPeraturan({
    jenis,
    tahun,
    pageSize: 10000,
  });
  for (const p of hasil) {
    const lastmod = p.created_at;
    yield {
      url: p.path + "/info",
      img: p.path + "/thumbnail.png",
      lastmod: lastmod.toString(),
      changefreq: EnumChangefreq.YEARLY,
      priority: 0.5,
    };
    yield {
      url: p.path + "/terkait",
      lastmod: lastmod.toString(),
      changefreq: EnumChangefreq.YEARLY,
      priority: 0.5,
    };
    const path = `${jenis}/${tahun}/${p.nomor}/fulltext.md`;
    const md = await getDataText(path);
    if (md) {
      const paths = getPartialPaths(md);
      for await (const path of paths) {
        yield {
          url: p.path + path,
          changefreq: EnumChangefreq.YEARLY,
          priority: 1.0,
        };
      }
    }
  }
}

async function* getPartialPaths(md: string): AsyncGenerator<string> {
  const paths = ["/isi", "/pembukaan", "/batang-tubuh"];
  yield* paths;
  const rootTokens = [...marked.lexer(md)] as PeraturanToken[];
  yield* getSubPaths(rootTokens);
}

function* getSubPaths(tokens: PeraturanToken[], path = ""): Generator<string> {
  for (const token of tokens) {
    if (["judul", "konsideran", "dasar-hukum"].includes(token.type)) {
      yield "/" + token.type;
    }
    if (token.type === "butir-list" && path.startsWith("/pasal-")) {
      for (const item of token.items ?? []) {
        if (item.type === "butir-item" && /^\d+\.$/.test(item.marker)) {
          yield path + "/angka-" + item.marker.replace(".", "");
        }
      }
    }
    if (!token.nomor) continue;
    const slug = token.nomor
      .toLowerCase()
      .replaceAll(/[()]/g, "")
      .replaceAll(/\W/g, "-");
    if (["buku", "bab", "bagian", "paragraf"].includes(token.type)) {
      const subPath = path + "/" + slug;
      yield subPath;
      yield* getSubPaths(token.tokens ?? [], subPath);
    }
    if (token.type === "pasal") {
      const subPath = "/" + slug;
      yield subPath;
      yield* getSubPaths(token.tokens ?? [], subPath);
    }
    if (token.type === "ayat" && token.nomor) {
      yield path + "/ayat-" + slug;
    }
  }
}
