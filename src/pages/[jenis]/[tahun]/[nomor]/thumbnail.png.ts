import type { APIRoute } from "astro";
import { cache as fontCache, GoogleFont, ImageResponse } from "cf-workers-og";
import { resize } from "pixl-resize";

import placeholder from "@/assets/placeholder.png?inline";
import Thumbnail from "@/components/Thumbnail";
import { YEAR } from "@/lib/constants";
import { getPeraturan, type Peraturan } from "@/lib/db";
import { getDataBytes } from "@/lib/utils/data";
import { $peraturanPaths } from "@/lib/utils/validate";

export async function getThumbnailBytes(
  peraturan: Peraturan,
  width?: number,
  height?: number,
) {
  const { jenis, tahun, nomor } = peraturan;
  const path = `${jenis}/${tahun}/${nomor}/thumbnail.png`;
  let thumbnail = await getDataBytes(path);
  if (!thumbnail) {
    try {
      const imageResponse = await ImageResponse.create(
        Thumbnail({
          jenis: peraturan.namaJenisPanjang,
          nomor: peraturan.nomorPanjang,
          judul: peraturan.judul,
        }),
        { width: 540, height: 890, fonts: [new GoogleFont("EB Garamond")] },
      );
      thumbnail = await imageResponse.bytes();
    } catch (error) {
      console.error(error);
    }
  }
  thumbnail ??= new Uint8Array(
    Buffer.from(placeholder.split(",")[1], "base64"),
  );
  if (width && height) {
    const input = Buffer.from(thumbnail);
    thumbnail = resize(input, { width, height });
  }
  return thumbnail;
}

export const GET: APIRoute = async ({
  params,
  cache,
  rewrite,
  url,
  locals,
}) => {
  fontCache.setExecutionContext(locals.cfContext);
  const paths = $peraturanPaths.safeParse(params);
  if (!paths.success) return rewrite("/404");
  const { jenis, tahun, nomor } = paths.data;
  const peraturan = await getPeraturan({ jenis, tahun, nomor });
  if (!peraturan) return rewrite("/404");
  cache.set({
    maxAge: YEAR,
    tags: [`${jenis}/${tahun}/${nomor}`, "thumbnail"],
  });
  const size = url.searchParams.get("size");
  let width, height;
  switch (size) {
    case "xs":
      width = 105;
      height = 165;
      break;
    case "sm":
      width = 210;
      height = 330;
      break;
  }
  const thumbnail = await getThumbnailBytes(peraturan, width, height);
  return new Response(Buffer.from(thumbnail), {
    headers: {
      "Content-Type": "image/png",
      "No-Vary-Search": 'key-order, params, except("size")',
    },
  });
};
