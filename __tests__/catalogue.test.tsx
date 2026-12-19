import { act, renderHook, waitFor } from "@testing-library/react-native";
import { useCatalogue } from "../src/hooks/useCatalogue";
import { fixture, page } from "./fixtures";
import { SongDetail } from "../src/lib/api";
test("search changes abort old requests and late results cannot replace current results", async () => {
  const pending: ((value: ReturnType<typeof page>) => void)[] = [];
  const signals: AbortSignal[] = [];
  const load = jest.fn((_: number, signal: AbortSignal) => {
    signals.push(signal);
    return new Promise<ReturnType<typeof page>>((resolve) =>
      pending.push(resolve),
    );
  });
  const hook = await renderHook(
    ({ q }: { q: string }) => useCatalogue<SongDetail>(load, q),
    { initialProps: { q: "old" } },
  );
  await hook.rerender({ q: "new" });
  expect(signals[0].aborted).toBe(true);
  await act(async () => {
    pending[1](page([{ ...fixture, title: "New result" }]));
  });
  await act(async () => {
    pending[0](page([{ ...fixture, title: "Old stale result" }]));
  });
  expect(hook.result.current.data[0].title).toBe("New result");
});
test("pagination deduplicates slugs, retries the same failed page, and refreshes from page 1", async () => {
  const second = { ...fixture, id: 2, slug: "another-original" };
  const load = jest
    .fn()
    .mockResolvedValueOnce(page([fixture], 1, true))
    .mockRejectedValueOnce(new Error("Disconnected"))
    .mockResolvedValueOnce(page([fixture, second], 2))
    .mockResolvedValueOnce(page([fixture], 1));
  const hook = await renderHook(() => useCatalogue<SongDetail>(load, "all"));
  await waitFor(() => expect(hook.result.current.loading).toBe(false));
  await act(() => hook.result.current.next());
  await waitFor(() => expect(hook.result.current.error).toBe("Disconnected"));
  expect(hook.result.current.data).toHaveLength(1);
  await act(() => hook.result.current.retry());
  await waitFor(() => expect(hook.result.current.data).toHaveLength(2));
  expect(load.mock.calls.map((x) => x[0])).toEqual([1, 2, 2]);
  await act(() => hook.result.current.refresh());
  await waitFor(() => expect(hook.result.current.loading).toBe(false));
  expect(load.mock.calls[3][0]).toBe(1);
  expect(hook.result.current.data).toHaveLength(1);
});
test("a new failed filter must not show the previous filter catalogue", async () => {
  const load = jest
    .fn()
    .mockResolvedValueOnce(page())
    .mockRejectedValueOnce(Error("New filter failed"));
  const hook = await renderHook(
    ({ q }: { q: string }) => useCatalogue<SongDetail>(load, q),
    { initialProps: { q: "old" } },
  );
  await waitFor(() => expect(hook.result.current.data).toHaveLength(1));
  await hook.rerender({ q: "new" });
  expect(hook.result.current.data).toHaveLength(0);
  await waitFor(() =>
    expect(hook.result.current.error).toBe("New filter failed"),
  );
  expect(hook.result.current.data).toHaveLength(0);
});
test("returning to a previous search starts at page one", async () => {
  const second = { ...fixture, id: 2, slug: "second-page" };
  const load = jest
    .fn()
    .mockResolvedValueOnce(page([fixture], 1, true))
    .mockResolvedValueOnce(page([second], 2))
    .mockResolvedValueOnce(page([], 1))
    .mockResolvedValueOnce(page([fixture], 1));
  const hook = await renderHook(
    ({ q }: { q: string }) => useCatalogue<SongDetail>(load, q),
    { initialProps: { q: "first" } },
  );
  await waitFor(() => expect(hook.result.current.loading).toBe(false));
  await act(() => hook.result.current.next());
  await waitFor(() => expect(hook.result.current.data).toHaveLength(2));
  await hook.rerender({ q: "another" });
  await waitFor(() => expect(hook.result.current.loading).toBe(false));
  await hook.rerender({ q: "first" });
  await waitFor(() => expect(hook.result.current.loading).toBe(false));
  expect(load.mock.calls.map((x) => x[0])).toEqual([1, 2, 1, 1]);
  expect(hook.result.current.data).toEqual([fixture]);
});
