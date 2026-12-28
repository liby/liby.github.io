export const quotePath =
  "M7 1v2.5C5 4 4 5.25 4 7h3v6H1V8C1 4.5 3 2 7 1Zm2 14v-2.5C11 12 12 10.75 12 9H9V3h6v5c0 3.5-2 6-6 7Z";
export const iconInk = "#111216";

export const iconPath = (size: number) => `icons/icon-${size}x${size}`;
export const appIcons = [48, 72, 96, 144, 192, 256, 384, 512].map((size) => ({
  path: iconPath(size),
  size,
}));
