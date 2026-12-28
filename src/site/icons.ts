export const quotePath =
  "M7 1v2.5C5 4 4 5.25 4 7h3v6H1V8C1 4.5 3 2 7 1Zm2 14v-2.5C11 12 12 10.75 12 9H9V3h6v5c0 3.5-2 6-6 7Z";
// Keep the straight edges on whole pixels at 16 px and 32 px.
export const faviconPath =
  "M7 2v2C5.25 4.5 4.5 5.5 4.5 7H7v5H2V8C2 5 3.75 2.875 7 2ZM9 14v-2C10.75 11.5 11.5 10.5 11.5 9H9V4h5v4c0 3-1.75 5.125-5 6Z";
export const iconInk = "#111216";

export const iconPath = (size: number) => `icons/icon-${size}x${size}`;
export const appIcons = [48, 72, 96, 144, 192, 256, 384, 512].map((size) => ({
  path: iconPath(size),
  size,
}));
