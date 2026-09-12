# desfetch

A tiny type-safe `fetch` wrapper for destructured { data, error } results, with automatic JSON parsing, custom parsers, and no `try/catch`.

## Features

- Automatically parses JSON responses
- Supports custom response and error parsers
- Typed `{ status, statusText, body, message }` errors
- Returns `{ data, error }` instead of throwing
- Uses the native `fetch` API
- Allows passing a custom `fetch` implementation
- Zero dependencies

## Installation

```bash
pnpm add desfetch
```

Or with npm:

```bash
npm install desfetch
```

## Usage

### Basic usage

By default, `desfetch` parses the response as JSON:

```ts
import desfetch from "desfetch";

const { data, error } = await desfetch<User>("/api/user");

if (error) {
  console.error(error);
  return;
}

console.log(data.name);
```

### POST request

`desfetch` accepts all standard `RequestInit` options:

```ts
const { data, error } = await desfetch<User>("/api/user", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    name: "John",
  }),
});
```

### Custom parsing

You can provide your own parser when the response isn't JSON.

For example, parsing plain text:

```ts
const { data, error } = await desfetch<string>("/api/message", {
  parse: (response) => response.text(),
});

console.log(data);
```

Or parsing a `Blob`:

```ts
const { data, error } = await desfetch<Blob>("/api/file", {
  parse: (response) => response.blob(),
});
```

### Custom error parsing

Pass a second type argument to type `error.body`. By default, failed responses are parsed as JSON, same as success:

```ts
const { data, error } = await desfetch<User, ApiError>("/api/user");

if (error) {
  console.error(error.status, error.body);
  return;
}
```

Override with `parseError` when the error body isn't JSON:

```ts
const { data, error } = await desfetch<User, string>("/api/user", {
  parseError: (response) => response.text(),
});
```

### Custom `fetch`

The third argument allows you to provide a custom `fetch` implementation:

```ts
const { data, error } = await desfetch<User>("/api/user", {}, customFetch);
```

This can be useful with frameworks that provide their own `fetch` implementation:

```ts
const { data, error } = await desfetch<User>("/api/user", {}, fetch);
```

## Error handling

`desfetch` never throws. It returns one of these shapes:

```ts
{
  data: T;
  error: null;
}
```

or:

```ts
{
  data: null;
  error: DesFetchError<E>;
}
```

`error` is a plain object, not an `Error` instance:

```ts
type DesFetchError<E = unknown> = {
  status: number | null;
  statusText: string | null;
  body: E | null;
  message: string;
};
```

For example:

```ts
const { data, error } = await desfetch<User, ApiError>("/api/user");

if (error) {
  console.error(error.status, error.message, error.body);
  return;
}

console.log(data.name);
```

| Failure                 | `status` / `statusText` | `body`                  | `message`                    |
| ----------------------- | ----------------------- | ----------------------- | ---------------------------- |
| HTTP outside `2xx`      | from the response       | parsed via `parseError` | `HTTP 404: Not Found`        |
| `parseError` throws     | from the response       | `null`                  | same HTTP message            |
| `parse` throws on `2xx` | from the response       | `null`                  | original parse error message |
| network / abort         | `null`                  | `null`                  | original error message       |

## API

```ts
type DesFetchError<E = unknown> = {
  status: number | null;
  statusText: string | null;
  body: E | null;
  message: string;
};

type DesFetchOptions<T, E = unknown> = RequestInit & {
  parse?: (response: Response) => Promise<T>;
  parseError?: (response: Response) => Promise<E>;
};

type DesFetchResult<T, E = unknown> =
  | { data: T; error: null }
  | { data: null; error: DesFetchError<E> };

const desfetch = async <T = unknown, E = unknown>(
  url: string | URL,
  options?: DesFetchOptions<T, E>,
  fetchInstance?: typeof globalThis.fetch,
): Promise<DesFetchResult<T, E>>;
```

### `url`

The URL to request.

Accepts either a `string` or `URL`.

### `options`

All standard `RequestInit` options are supported, plus:

#### `parse`

A function responsible for converting a successful `Response` into the desired type.

The default parser is:

```ts
(response) => response.json();
```

#### `parseError`

A function responsible for converting a failed `Response` into `error.body`.

Defaults to the same JSON parser as `parse`. If it throws, `error.body` is `null` and HTTP `status` / `statusText` / `message` are still set.

### `fetchInstance`

Optional custom `fetch` implementation.

Defaults to:

```ts
globalThis.fetch;
```

Simple fetch, typed data, explicit errors.

## Source Code

Since this lib is MIT licensed, you can also contribute to it at it's repo on [GitHub](https://github.com/yspoof/desfetch)
