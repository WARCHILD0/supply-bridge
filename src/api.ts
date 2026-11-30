import type { NetworkState } from "./types";

export async function api<T>(
  path: string,
  method = "GET",
  body?: object,
): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json();
  if (!response.ok)
    throw new Error(result.detail || "The request could not be completed");
  return result as T;
}

export const loadNetwork = () => api<NetworkState>("/state");
