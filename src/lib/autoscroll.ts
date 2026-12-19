// Same labelled range and half-speed pace as gumchord.com/public/assets/site.mjs.
export const DEFAULT_SCROLL_SPEED = 20;
export const MIN_SCROLL_SPEED = 5;
export const MAX_SCROLL_SPEED = 100;
export function changeScrollSpeed(value: number, direction: -1 | 1) {
  return Math.max(
    MIN_SCROLL_SPEED,
    Math.min(MAX_SCROLL_SPEED, value + direction * 5),
  );
}
export function scrollSpeedLabel(value: number) {
  return (value / 100).toFixed(2).replace(/0$/, "");
}
export function scrollDistance(value: number, seconds: number) {
  return (value / 2) * seconds;
}
