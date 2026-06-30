export async function fetchData<T>(path: string, token?: string | null): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}${path}`, { headers });
  if (!res.ok) throw new ApiError(res.status, path);
  return res.json();
}

export class ApiError extends Error {
  constructor(public status: number, public path: string) {
    super(`${status} ${path}`);
  }
}