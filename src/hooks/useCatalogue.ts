import { useEffect, useEffectEvent, useState } from "react";
import { Page } from "../lib/api";
export function useDebounce(value: string) {
  const [q, setQ] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setQ(value.trim()), 300);
    return () => clearTimeout(t);
  }, [value]);
  return q;
}
export function useCatalogue<T extends { slug: string }>(
  load: (page: number, signal: AbortSignal) => Promise<Page<T>>,
  key: string,
) {
  const loadPage = useEffectEvent(load);
  const [cursor, setCursor] = useState({ key, page: 1 });
  if (cursor.key !== key) setCursor({ key, page: 1 });
  const page = cursor.key === key ? cursor.page : 1;
  const [attempt, setAttempt] = useState(0);
  const requestKey = JSON.stringify([key, page, attempt]);
  const [state, setState] = useState({
    key,
    requestKey: "",
    data: [] as T[],
    loading: true,
    error: "",
    more: false,
    total: 0,
  });
  useEffect(() => {
    const controller = new AbortController();
    loadPage(page, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        if (result.meta.page !== page)
          throw new Error("Halaman server tidak sesuai. Coba lagi.");
        setState((old) => ({
          key,
          requestKey,
          data:
            page === 1
              ? result.data
              : [
                  ...new Map(
                    [...(old.key === key ? old.data : []), ...result.data].map(
                      (item) => [item.slug, item],
                    ),
                  ).values(),
                ],
          more: result.meta.has_more,
          total: result.meta.total,
          loading: false,
          error: "",
        }));
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          setState((old) => ({
            ...old,
            key,
            requestKey,
            data: old.key === key ? old.data : [],
            total: old.key === key ? old.total : 0,
            more: old.key === key && old.more,
            loading: false,
            error: e.message || "Gagal memuat data.",
          }));
      });
    return () => controller.abort();
  }, [key, page, attempt, requestKey]);
  const current = {
    ...(state.key === key
      ? state
      : { key, data: [] as T[], more: false, total: 0 }),
    loading: state.requestKey !== requestKey,
    error: state.requestKey === requestKey ? state.error : "",
  };
  return {
    ...current,
    next: () => {
      if (!current.loading && !current.error && current.more)
        setCursor({ key, page: page + 1 });
    },
    retry: () => setAttempt((x) => x + 1),
    refresh: () => {
      setCursor({ key, page: 1 });
      setAttempt((x) => x + 1);
    },
  };
}
