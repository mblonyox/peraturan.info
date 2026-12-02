import { DATA_URL } from "@/lib/constants";

interface Options {
  format?: "bool" | "text" | "binary";
  cache?: RequestCache;
}

export function getData(
  path: string,
  options: { format: "bool"; cache?: RequestCache },
): Promise<boolean>;
export function getData(
  path: string,
  options: { format: "text"; cache?: RequestCache },
): Promise<string | null>;
export function getData(
  path: string,
  options?: { format?: "binary"; cache?: RequestCache },
): Promise<ArrayBuffer | null>;
export async function getData(path: string, options?: Options) {
  const url = new URL(path, DATA_URL);
  const response = await fetch(url.href, {
    method: options?.format === "bool" ? "HEAD" : "GET",
    cache: options?.cache,
  }).then((response) => {
    if (response.ok) return response;
    if (response.status === 404) return null;
    throw new Error("HttpResponse not OK: " + response.statusText);
  });
  if (options?.format === "bool") return !!response;
  if (response)
    return options?.format === "text"
      ? response.text()
      : response.arrayBuffer();
  return null;
}
