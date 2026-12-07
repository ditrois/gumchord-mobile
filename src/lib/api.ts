import { z } from "zod";

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const artistRef = z.object({ name: z.string(), slug });
export const songSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  slug,
  musical_key: z.string(),
  genre: z.string(),
  difficulty: z.string(),
  featured: z.boolean(),
  artist: artistRef,
  url: z.url(),
});
export const artistSchema = artistRef.extend({
  id: z.number().int().positive(),
  song_count: z.number().int().nonnegative(),
});
export const artistDetailSchema = artistSchema.extend({
  summary: z.string(),
  biography: z.string(),
  influences: z.string(),
  discography: z.string(),
  official_url: z.string(),
});
export const detailSchema = songSchema.extend({
  lines: z.array(
    z.object({
      label: z.string(),
      instrumental: z.boolean(),
      segments: z.array(z.object({ chord: z.string(), text: z.string() })),
    }),
  ),
  summary: z.string(),
  background: z.string(),
  playing_notes: z.string(),
  credits: z.string(),
  rights_note: z.string(),
  source_url: z.string(),
  demo_url: z.string(),
  reviewer: z.string(),
  reviewed_on: z.string(),
  release_year: z.number().int(),
  bpm: z.number().int(),
  capo: z.number().int(),
});
const metaSchema = z.object({
  page: z.number().int().positive(),
  per_page: z.literal(24),
  total: z.number().int().nonnegative(),
  last_page: z.number().int().positive(),
  has_more: z.boolean(),
});
export const songPageSchema = z.object({
  data: z.array(songSchema).max(24),
  meta: metaSchema,
});
export const artistPageSchema = z.object({
  data: z.array(artistSchema).max(24),
  meta: metaSchema,
});
export type Song = z.infer<typeof songSchema>;
export type SongDetail = z.infer<typeof detailSchema>;
export type Artist = z.infer<typeof artistSchema>;
export type ArtistDetail = z.infer<typeof artistDetailSchema>;
export type Page<T> = { data: T[]; meta: z.infer<typeof metaSchema> };
export type Line = SongDetail["lines"][number];
export type Filters = {
  q?: string;
  genre?: string;
  artist?: string;
  page?: number;
};

export class APIError extends Error {
  constructor(
    message: string,
    public status = 0,
    public retryAfter: number | null = null,
  ) {
    super(message);
    this.name = "APIError";
  }
}
export function apiBase(
  value = process.env.EXPO_PUBLIC_API_URL ?? "https://gumchord.com/api/v1",
) {
  const parsed = new URL(value);
  if (
    parsed.protocol !== "https:" ||
    parsed.username ||
    parsed.password ||
    parsed.search ||
    parsed.hash ||
    !parsed.pathname.endsWith("/api/v1")
  )
    throw new Error("API URL must use HTTPS and end in /api/v1");
  return value.replace(/\/$/, "");
}
export function safeWebsiteURL(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}
export async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  signal?: AbortSignal,
  fetcher: typeof fetch = fetch,
): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener("abort", abort);
  const timer = setTimeout(abort, 12000);
  try {
    const response = await fetcher(apiBase() + path, {
      headers: { Accept: "application/json" },
      credentials: "omit",
      signal: controller.signal,
    });
    if (!response.ok) {
      const raw = response.headers.get("Retry-After");
      const delay = raw && /^\d+$/.test(raw) ? Number(raw) : null;
      const message =
        response.status === 404
          ? "Lagu atau artis ini sudah tidak tersedia."
          : response.status === 429
            ? "Terlalu banyak permintaan. Coba lagi sebentar."
            : "Server belum bisa dihubungi. Coba lagi.";
      throw new APIError(message, response.status, delay);
    }
    if (!response.headers.get("Content-Type")?.includes("application/json"))
      throw new APIError("Respons server tidak sesuai. Coba lagi nanti.");
    const result = schema.safeParse(await response.json());
    if (!result.success)
      throw new APIError(
        "Versi data belum didukung. Perbarui aplikasi atau coba lagi nanti.",
      );
    return result.data;
  } catch (error) {
    if (signal?.aborted) throw error;
    if (controller.signal.aborted)
      throw new APIError(
        "Koneksi terlalu lama. Periksa internet dan coba lagi.",
      );
    if (error instanceof APIError) throw error;
    throw new APIError("Tidak ada koneksi. Periksa internet dan coba lagi.");
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}
export function query(filters: Filters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters))
    if (value !== undefined && value !== "") params.set(key, String(value));
  return params.size ? "?" + params.toString() : "";
}
export const songs = (f: Filters = {}, signal?: AbortSignal) =>
  request("/songs" + query(f), songPageSchema, signal);
export const artists = (f: Filters = {}, signal?: AbortSignal) =>
  request("/artists" + query(f), artistPageSchema, signal);
export const song = (slug: string, signal?: AbortSignal) =>
  request(
    "/songs/" + encodeURIComponent(slug),
    z.object({ data: detailSchema }),
    signal,
  ).then((x) => x.data);
export const artist = (slug: string, signal?: AbortSignal) =>
  request(
    "/artists/" + encodeURIComponent(slug),
    z.object({ data: artistDetailSchema }),
    signal,
  ).then((x) => x.data);
