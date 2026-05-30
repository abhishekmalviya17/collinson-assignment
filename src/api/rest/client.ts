/**
 * Thin typed fetch wrapper. The single place HTTP concerns live:
 * query-string building, network/HTTP error normalization, JSON parsing.
 */

/** Error thrown for any non-2xx response or network failure. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export type QueryValue = string | number | boolean | undefined | null;
export type QueryParams = Record<string, QueryValue>;

/** Serialize params into a query string, dropping null/undefined values. */
function buildQuery(params: QueryParams): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      search.append(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

/** GET a JSON resource, returning the parsed body typed as `T`. */
export async function fetchJson<T>(
  baseUrl: string,
  params: QueryParams = {},
  init?: RequestInit,
): Promise<T> {
  const url = `${baseUrl}${buildQuery(params)}`;

  const response = await fetch(url, init).catch(() => {
    throw new ApiError(
      'Network request failed. Check your connection and try again.',
    );
  });

  if (!response.ok) {
    throw new ApiError(
      `Request failed with status ${response.status}.`,
      response.status,
    );
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError('Received an invalid response from the server.');
  }
}
