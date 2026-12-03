const baseUrls = import.meta.env.DEV
  ? ["http://localhost:8000/"]
  : [
      "https://raw.githubusercontent.com/mblonyox/data-peraturan/main/",
      "https://cdn.staticdelivr.com/gh/mblonyox/data-peraturan/main/",
      "https://cdn.jsdelivr.net/gh/mblonyox/data-peraturan@main/",
      "https://raw.githack.com/mblonyox/data-peraturan/main/",
    ];

export async function getDataText(path: string): Promise<string | null> {
  for (const baseUrl of baseUrls) {
    const url = new URL(path, baseUrl);
    const response = await fetch(url);
    if (response.ok) return response.text();
    if (response.status === 404) return null;
    if (response.status === 429 || response.status === 403) continue;
    throw new Error(`HttpError: ${response.status} ${response.statusText}`);
  }
  throw new Error("Cannot get data from any base URL");
}

export async function getDataBytes(path: string): Promise<Uint8Array | null> {
  for (const baseUrl of baseUrls) {
    const url = new URL(path, baseUrl);
    const response = await fetch(url);
    if (response.ok) return response.bytes();
    if (response.status === 404) return null;
    if (response.status === 429 || response.status === 403) continue;
    throw new Error(`HttpError: ${response.status} ${response.statusText}`);
  }
  throw new Error("Cannot get data from any base URL");
}

export async function isDataExists(path: string): Promise<boolean> {
  for (const baseUrl of baseUrls) {
    const url = new URL(path, baseUrl);
    const response = await fetch(url, { method: "HEAD" });
    if (response.ok) return true;
    if (response.status === 404) return false;
    if (response.status === 429 || response.status === 403) continue;
    throw new Error(`HttpError: ${response.status} ${response.statusText}`);
  }
  throw new Error("Cannot get data from any base URL");
}

export function revalidateData(path: string) {
  const promises = baseUrls.map(async (baseUrl) => {
    const url = new URL(path, baseUrl);
    await fetch(url, { cache: "no-cache" });
  });
  return Promise.allSettled(promises);
}
