import {
  apiBase,
  APIError,
  detailSchema,
  query,
  request,
  safeWebsiteURL,
  songPageSchema,
} from "../src/lib/api";
import { fixture, page } from "./fixtures";
function response(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (key: string) =>
        ({ "Content-Type": "application/json", ...headers })[key] ?? null,
    },
    json: async () => body,
  } as Response;
}
test("HTTPS base URL and safe external links exclude credentials and executable schemes", () => {
  expect(apiBase()).toBe("https://gumchord.com/api/v1");
  for (const bad of [
    "http://gumchord.com/api/v1",
    "https://user:pass@gumchord.com/api/v1",
    "https://gumchord.com/api/v1?x=1",
    "https://gumchord.com/admin",
  ])
    expect(() => apiBase(bad)).toThrow();
  for (const bad of [
    "javascript:alert(1)",
    "data:text/html,x",
    "http://example.com",
    "https://user:pass@example.com",
  ])
    expect(safeWebsiteURL(bad)).toBeNull();
  expect(safeWebsiteURL("https://gumchord.com/kontak")).toBe(
    "https://gumchord.com/kontak",
  );
});
test("filters are encoded once and requests carry no login credentials", async () => {
  expect(query({ q: "Bali & A/B", artist: "studio", page: 2 })).toBe(
    "?q=Bali+%26+A%2FB&artist=studio&page=2",
  );
  const fetcher = jest.fn().mockResolvedValue(response(page()));
  await expect(
    request("/songs", songPageSchema, undefined, fetcher),
  ).resolves.toEqual(songPageSchema.parse(page()));
  expect(fetcher).toHaveBeenCalledWith(
    "https://gumchord.com/api/v1/songs",
    expect.objectContaining({
      credentials: "omit",
      headers: { Accept: "application/json" },
      signal: expect.any(AbortSignal),
    }),
  );
});
test("server failures and rate limits stay explicit and never retry themselves", async () => {
  for (const status of [404, 429, 500]) {
    const fetcher = jest
      .fn()
      .mockResolvedValue(response({}, status, { "Retry-After": "25" }));
    try {
      await request("/songs", songPageSchema, undefined, fetcher);
      throw Error("must fail");
    } catch (e) {
      expect(e).toBeInstanceOf(APIError);
      expect((e as APIError).status).toBe(status);
      expect((e as APIError).retryAfter).toBe(25);
    }
    expect(fetcher).toHaveBeenCalledTimes(1);
  }
});
test("HTML challenges and malformed API contracts never become a fake empty catalogue", async () => {
  for (const bad of [
    response({}, 200),
    response(page(), 200, { "Content-Type": "text/html" }),
    response({ data: null, meta: page().meta }),
    response({ ...fixture, lines: [{}] }),
  ]) {
    await expect(
      request(
        "/songs",
        songPageSchema,
        undefined,
        jest.fn().mockResolvedValue(bad),
      ),
    ).rejects.toBeInstanceOf(APIError);
  }
  expect(detailSchema.parse(fixture).lines[0].segments).toEqual([]);
});
test("request timeouts abort the fetch and offer a retry rather than hanging", async () => {
  jest.useFakeTimers();
  const fetcher = jest.fn(
    (_: string | URL | Request, options?: RequestInit) =>
      new Promise<Response>((_, reject) =>
        options?.signal?.addEventListener("abort", () =>
          reject(new Error("aborted")),
        ),
      ),
  );
  const pending = request("/songs", songPageSchema, undefined, fetcher);
  const check = expect(pending).rejects.toThrow("Koneksi terlalu lama");
  await jest.advanceTimersByTimeAsync(12000);
  await check;
  jest.useRealTimers();
});
test("caller cancellation reaches the transport", async () => {
  const controller = new AbortController();
  const fetcher = jest.fn(
    (_: string | URL | Request, options?: RequestInit) =>
      new Promise<Response>((_, reject) =>
        options?.signal?.addEventListener("abort", () =>
          reject(new Error("cancelled")),
        ),
      ),
  );
  const pending = request("/songs", songPageSchema, controller.signal, fetcher);
  controller.abort();
  await expect(pending).rejects.toThrow("cancelled");
});
