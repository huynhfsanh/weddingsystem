export const resolveApiBaseUrl = (configured: string | undefined, development: boolean, location: { protocol: string; hostname: string }) => {
  if (!development) return configured || "/api";
  const fallback = `${location.protocol}//${location.hostname}:4000/api`;
  if (!configured || configured.startsWith("/")) return fallback;
  const url = new URL(configured);
  if (["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) url.hostname = location.hostname;
  return url.toString().replace(/\/$/, "");
};
