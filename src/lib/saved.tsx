import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { z } from "zod";
import { detailSchema, SongDetail } from "./api";

export const SAVED_KEY = "gumchord:saved:v1";
export const MAX_SAVED = 100;
const savedSchema = z.array(detailSchema).max(MAX_SAVED);
export function decodeSaved(raw: string | null): SongDetail[] {
  if (!raw) return [];
  const result = savedSchema.safeParse(JSON.parse(raw));
  if (!result.success)
    throw new Error("Data lagu tersimpan tidak bisa dibaca.");
  return [...new Map(result.data.map((s) => [s.slug, s])).values()];
}
type SavedContext = {
  items: SongDetail[];
  ready: boolean;
  error: string;
  toggle: (song: SongDetail) => Promise<void>;
  remove: (slug: string) => Promise<void>;
};
const Context = createContext<SavedContext | null>(null);
export function SavedProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<SongDetail[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const current = useRef<SongDetail[]>([]);
  const pending = useRef(false);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(SAVED_KEY)
      .then((raw) => {
        if (!active) return;
        const next = decodeSaved(raw);
        current.current = next;
        setItems(next);
      })
      .catch(() => {
        if (active)
          setError("Gagal membaca lagu tersimpan. Data asli tidak ditimpa.");
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);
  const persist = async (next: SongDetail[]) => {
    await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next));
    current.current = next;
    setItems(next);
    setError("");
  };
  const change = async (make: (old: SongDetail[]) => SongDetail[]) => {
    if (!ready || pending.current || error)
      throw new Error(error || "Penyimpanan belum siap. Coba lagi.");
    pending.current = true;
    try {
      await persist(make(current.current));
    } finally {
      pending.current = false;
    }
  };
  const toggle = (song: SongDetail) =>
    change((old) => {
      if (old.some((x) => x.slug === song.slug))
        return old.filter((x) => x.slug !== song.slug);
      if (old.length >= MAX_SAVED)
        throw new Error(
          "Maksimal 100 lagu. Hapus satu lagu tersimpan terlebih dahulu.",
        );
      return [song, ...old];
    });
  const remove = (slug: string) =>
    change((old) => old.filter((x) => x.slug !== slug));
  return (
    <Context.Provider value={{ items, ready, error, toggle, remove }}>
      {children}
    </Context.Provider>
  );
}
export function useSaved() {
  const value = useContext(Context);
  if (!value) throw new Error("SavedProvider missing");
  return value;
}
