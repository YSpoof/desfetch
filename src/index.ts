export type DesFetchError<E = unknown> = {
  status: number | null;
  statusText: string | null;
  body: E | null;
  message: string;
};

export type DesFetchOptions<T, E = unknown> = RequestInit & {
  parse?: (response: Response) => Promise<T>;
  parseError?: (response: Response) => Promise<E>;
};

export type DesFetchResult<T, E = unknown> =
  | { data: T; error: null }
  | { data: null; error: DesFetchError<E> };

const defaultParse = async <T>(response: Response) => (await response.json()) as T;

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const desfetch = async <T = unknown, E = unknown>(
  url: string | URL,
  {
    parse = defaultParse,
    parseError = defaultParse,
    ...options
  }: DesFetchOptions<T, E> = {},
  fetchInstance: typeof globalThis.fetch = globalThis.fetch,
): Promise<DesFetchResult<T, E>> => {
  try {
    const response = await fetchInstance(url, options);

    if (!response.ok) {
      let body: E | null = null;

      try {
        body = await parseError(response);
      } catch {
        body = null;
      }

      return {
        data: null,
        error: {
          status: response.status,
          statusText: response.statusText,
          body,
          message: `HTTP ${response.status}: ${response.statusText}`,
        },
      };
    }

    try {
      return { data: await parse(response), error: null };
    } catch (error) {
      return {
        data: null,
        error: {
          status: response.status,
          statusText: response.statusText,
          body: null,
          message: errorMessage(error),
        },
      };
    }
  } catch (error) {
    return {
      data: null,
      error: {
        status: null,
        statusText: null,
        body: null,
        message: errorMessage(error),
      },
    };
  }
};

export default desfetch;
