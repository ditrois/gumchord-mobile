import {
  changeScrollSpeed,
  DEFAULT_SCROLL_SPEED,
  scrollDistance,
  scrollSpeedLabel,
} from "../src/lib/autoscroll";
test("mobile matches the website default label and actual slower pace", () => {
  expect(scrollSpeedLabel(DEFAULT_SCROLL_SPEED)).toBe("0.2");
  expect(scrollDistance(DEFAULT_SCROLL_SPEED, 1)).toBe(10);
  expect(scrollDistance(5, 1)).toBe(2.5);
  expect(scrollSpeedLabel(5)).toBe("0.05");
  expect(scrollSpeedLabel(100)).toBe("1.0");
  expect(scrollDistance(50, 1)).toBe(25);
});
test("speed increments and endpoints match web without changing the label scale", () => {
  expect(changeScrollSpeed(20, 1)).toBe(25);
  expect(changeScrollSpeed(5, -1)).toBe(5);
  expect(changeScrollSpeed(100, 1)).toBe(100);
  let distance = 0;
  for (let tick = 0; tick < 20; tick++) distance += scrollDistance(20, 0.05);
  expect(distance).toBe(10);
});
