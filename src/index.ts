type DesFetchOptions<T> = RequestInit & {
  parse?: (response: Response) => Promise<T>;
};

const defaultParse = async <T>(response: Response) => (await response.json()) as T;

const desfetch = async <T = unknown>(
  url: string | URL,
  { parse = defaultParse, ...options }: DesFetchOptions<T> = {},
  fetchInstance: typeof globalThis.fetch = globalThis.fetch,
) => {
  try {
    const response = await fetchInstance(url, options);

    if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);

    return { data: await parse(response), error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error(String(error)),
    };
  }
};

export default desfetch;
