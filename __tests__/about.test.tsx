import { render, screen } from "@testing-library/react-native";
import About from "../src/app/(tabs)/about";
test("reviewers and users can find privacy, storage scope and help without an account", async () => {
  await render(<About />);
  expect(screen.getByText("Tentang aplikasi")).toBeTruthy();
  expect(screen.getByText(/tanpa enkripsi/)).toBeTruthy();
  expect(screen.getByText(/alamat IP/)).toBeTruthy();
  expect(
    screen.getByRole("link", { name: /Kebijakan privasi website/ }),
  ).toBeTruthy();
  expect(
    screen.getByRole("link", { name: /Bantuan, koreksi dan hak cipta/ }),
  ).toBeTruthy();
});
