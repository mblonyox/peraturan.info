const baseUrls = import.meta.env.DEV
  ? ["http://localhost:8000/"]
  : [
      "https://raw.githubusercontent.com/mblonyox/data-peraturan/main/",
      "https://cdn.staticdelivr.com/gh/mblonyox/data-peraturan/main/",
      "https://cdn.jsdelivr.net/gh/mblonyox/data-peraturan@main/",
      "https://raw.githack.com/mblonyox/data-peraturan/main/",
    ];

function isDegraded(res: Response) {
  return [403, 429, 503].includes(res.status);
}

async function getDataResponse(path: string, method?: Request["method"]) {
  for (const baseUrl of baseUrls) {
    const url = new URL(path, baseUrl);
    const response = await fetch(url, { method });
    if (response.ok) return response;
    if (response.status === 404) return null;
    if (isDegraded(response)) continue;

    throw new Error(`HttpError: ${response.status} ${response.statusText}`);
  }
  throw new Error("Cannot get data from any Data's Base URLs.");
}

export async function getDataText(path: string): Promise<string | null> {
  const response = await getDataResponse(path);
  return response?.text() ?? null;
}

export async function getDataBytes(path: string): Promise<Uint8Array | null> {
  const response = await getDataResponse(path);
  return response?.bytes() ?? null;
}

export async function isDataExists(path: string): Promise<boolean> {
  const response = await getDataResponse(path, "HEAD");
  return !!response;
}

export async function revalidateData(path: string) {
  const promises = baseUrls.map(async (baseUrl) => {
    const url = new URL(path, baseUrl);
    await fetch(url, { cache: "no-cache" });
  });
  return await Promise.allSettled(promises);
}
