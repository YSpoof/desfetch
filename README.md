# desfetch

A tiny type-safe `fetch` wrapper for destructured { data, error } results, with automatic JSON parsing, custom parsers, and no `try/catch`.

## Features

- Automatically parses JSON responses
- Supports custom response parsers
- TypeScript-friendly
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

### Custom `fetch`

The third argument allows you to provide a custom `fetch` implementation:

```ts
const { data, error } = await desfetch<User>(
  "/api/user",
  {},
  customFetch,
);
```

This can be useful with frameworks that provide their own `fetch` implementation:

```ts
const { data, error } = await desfetch<User>("/api/user", {}, fetch);
```

## Error handling

`desfetch` never throws instead, it returns one of these shapes:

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
  error: Error;
}
```

For example:

```ts
const { data, error } = await desfetch<User>("/api/user");

if (error) {
  console.error("Request failed:", error);
  return;
}

console.log(data.name);
```

HTTP responses outside the `2xx` range are treated as errors:

```text
HTTP 404: Not Found
HTTP 500: Internal Server Error
```

## API

```ts
type DesFetchOptions<T> = RequestInit & {
  parse?: (response: Response) => Promise<T>;
};

const desfetch = async <T = unknown>(
  url: string | URL,
  options?: DesFetchOptions<T>,
  fetchInstance?: typeof globalThis.fetch,
): Promise<
  | { data: T; error: null }
  | { data: null; error: Error }
>;
```

### `url`

The URL to request.

Accepts either a `string` or `URL`.

### `options`

All standard `RequestInit` options are supported, plus:

#### `parse`

A function responsible for converting the `Response` into the desired type.

The default parser is:

```ts
(response) => response.json();
```

### `fetchInstance`

Optional custom `fetch` implementation.

Defaults to:

```ts
globalThis.fetch
```

Simple fetch, typed data, explicit errors.

## Source Code

Since this lib is MIT licensed, you can also contribute to it at it's repo on [GitHub](https://github.com/yspoof/desfetch)