import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import {
  decodeSaved,
  SAVED_KEY,
  SavedProvider,
  useSaved,
} from "../src/lib/saved";
import { fixture } from "./fixtures";
beforeEach(async () => {
  await AsyncStorage.clear();
});
test("save, restart, and remove persist the complete offline chord sheet", async () => {
  const hook = await renderHook(() => useSaved(), { wrapper: SavedProvider });
  await waitFor(() => expect(hook.result.current.ready).toBe(true));
  await act(async () => hook.result.current.toggle(fixture));
  expect(hook.result.current.items[0].lines).toEqual(fixture.lines);
  await hook.unmount();
  const again = await renderHook(() => useSaved(), { wrapper: SavedProvider });
  await waitFor(() => expect(again.result.current.items).toHaveLength(1));
  await act(async () => again.result.current.remove(fixture.slug));
  expect(again.result.current.items).toHaveLength(0);
  expect(await AsyncStorage.getItem(SAVED_KEY)).toBe("[]");
});
test("corrupt storage is reported and is never silently overwritten", async () => {
  await AsyncStorage.setItem(SAVED_KEY, "broken JSON");
  const hook = await renderHook(() => useSaved(), { wrapper: SavedProvider });
  await waitFor(() => expect(hook.result.current.ready).toBe(true));
  expect(hook.result.current.error).toContain("Data asli tidak ditimpa");
  await expect(hook.result.current.toggle(fixture)).rejects.toThrow();
  expect(await AsyncStorage.getItem(SAVED_KEY)).toBe("broken JSON");
});
test("a failed save does not pretend the song was saved", async () => {
  const hook = await renderHook(() => useSaved(), { wrapper: SavedProvider });
  await waitFor(() => expect(hook.result.current.ready).toBe(true));
  jest.spyOn(AsyncStorage, "setItem").mockRejectedValueOnce(Error("disk full"));
  await act(async () => {
    await expect(hook.result.current.toggle(fixture)).rejects.toThrow(
      "disk full",
    );
  });
  expect(hook.result.current.items).toHaveLength(0);
});
test("saved content is validated and duplicate slugs collapse", () => {
  expect(decodeSaved(JSON.stringify([fixture, fixture]))).toHaveLength(1);
  expect(() => decodeSaved('[{"slug":"broken"}]')).toThrow();
});
