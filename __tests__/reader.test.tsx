import {
  render,
  screen,
  waitFor,
  fireEvent,
  act,
} from "@testing-library/react-native";
import { Alert, AppState, type AppStateStatus } from "react-native";
import Reader from "../src/app/song/[slug]";
import { APIError, song } from "../src/lib/api";
import { useSaved } from "../src/lib/saved";
import { fixture } from "./fixtures";

jest.mock("expo-router", () => ({
  Stack: { Screen: () => null },
  router: { push: jest.fn() },
  useLocalSearchParams: () => ({ slug: "original-practice" }),
  useFocusEffect: (callback: () => void) =>
    require("react").useEffect(callback, [callback]),
}));
jest.mock("../src/lib/api", () => ({
  ...jest.requireActual("../src/lib/api"),
  song: jest.fn(),
}));
jest.mock("../src/lib/saved", () => ({ useSaved: jest.fn() }));
const remove = jest.fn().mockResolvedValue(undefined);
const toggle = jest.fn().mockResolvedValue(undefined);
beforeEach(() => {
  jest.mocked(useSaved).mockReturnValue({
    items: [fixture],
    ready: true,
    error: "",
    toggle,
    remove,
  });
});
test("offline failures keep an explicitly labelled saved copy", async () => {
  jest.mocked(song).mockRejectedValue(new APIError("Disconnected"));
  await render(<Reader />);
  expect(await screen.findByText("Original Practice")).toBeTruthy();
  expect(screen.getByText(/Versi tersimpan/)).toBeTruthy();
  expect(remove).not.toHaveBeenCalled();
});
test("a definitive online 404 removes the saved copy and never displays it as a valid song", async () => {
  jest
    .mocked(song)
    .mockRejectedValue(
      new APIError("Lagu atau artis ini sudah tidak tersedia.", 404),
    );
  await render(<Reader />);
  await waitFor(() =>
    expect(screen.queryByText("Original Practice")).toBeNull(),
  );
  expect(screen.getByText("Chord belum bisa dibuka")).toBeTruthy();
  expect(remove).toHaveBeenCalledWith(fixture.slug);
});
test("save errors are shown without a false success and backgrounding stops autoscroll", async () => {
  jest.mocked(song).mockResolvedValue(fixture);
  jest
    .mocked(useSaved)
    .mockReturnValue({ items: [], ready: true, error: "", toggle, remove });
  toggle.mockRejectedValueOnce(Error("disk full"));
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  let handler: ((state: AppStateStatus) => void) | undefined;
  jest.spyOn(AppState, "addEventListener").mockImplementation((_, callback) => {
    handler = callback;
    return { remove: jest.fn() };
  });
  await render(<Reader />);
  await screen.findByText("Original Practice");
  await fireEvent.press(screen.getByText("♡ Simpan"));
  await waitFor(() =>
    expect(alert).toHaveBeenCalledWith("Belum tersimpan", "disk full"),
  );
  await fireEvent.press(screen.getByText("▶ Autoscroll"));
  await fireEvent.press(screen.getByText("Ⅱ Jeda"));
  await fireEvent.press(screen.getByText("▶ Autoscroll"));
  await act(async () => {
    handler?.("background");
  });
  expect(screen.getByText("▶ Autoscroll")).toBeTruthy();
  alert.mockRestore();
});
test("transpose uses chart shapes, accepts a full octave and resets", async () => {
  jest.mocked(song).mockResolvedValue({ ...fixture, genre: "" });
  await render(<Reader />);
  expect(
    await screen.findByText(`Kunci bagan awal ${fixture.musical_key}`, {
      exact: false,
    }),
  ).toBeTruthy();
  expect(screen.queryByText(/^ \/ /)).toBeNull();
  const increase = screen.getByRole("button", {
    name: "Naikkan bentuk akor satu semiton",
  });
  await fireEvent.press(increase);
  expect(
    screen.queryByLabelText(`Bentuk akor ${fixture.musical_key}`),
  ).toBeNull();
  for (let step = 1; step < 12; step++) await fireEvent.press(increase);
  expect(
    screen.getByLabelText(`Bentuk akor ${fixture.musical_key}`),
  ).toBeTruthy();
  await fireEvent.press(increase);
  await fireEvent.press(screen.getByText("Reset bagan"));
  expect(
    screen.getByLabelText(`Bentuk akor ${fixture.musical_key}`),
  ).toBeTruthy();
});
test("reader defaults to the web 0.2 speed and exposes labelled adjustments", async () => {
  jest.mocked(song).mockResolvedValue(fixture);
  await render(<Reader />);
  await screen.findByText("Original Practice");
  expect(screen.getByLabelText("Kecepatan autoscroll 0.2")).toBeTruthy();
  await fireEvent.press(
    screen.getByRole("button", { name: "Tambah kecepatan autoscroll" }),
  );
  expect(screen.getByLabelText("Kecepatan autoscroll 0.25")).toBeTruthy();
  for (let i = 0; i < 8; i++)
    await fireEvent.press(
      screen.getByRole("button", { name: "Kurangi kecepatan autoscroll" }),
    );
  expect(screen.getByLabelText("Kecepatan autoscroll 0.05")).toBeTruthy();
  expect(
    screen.getByRole("button", { name: "Kurangi kecepatan autoscroll" }),
  ).toBeDisabled();
});
