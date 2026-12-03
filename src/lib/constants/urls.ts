const DEFAULT_BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:4321"
    : "https://peraturan.info";

export const BASE_URL = process.env.BASE_URL ?? DEFAULT_BASE_URL;
