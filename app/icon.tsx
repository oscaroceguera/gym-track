import { appIcon } from "@/lib/pwa/icon";

const ICONS = {
  "192": { size: 192, scale: 0.7 },
  "512": { size: 512, scale: 0.7 },
  // Maskable: keep the drawing inside the central 80% safe zone.
  maskable: { size: 512, scale: 0.5 },
} as const;

type IconId = keyof typeof ICONS;

export function generateImageMetadata() {
  return Object.entries(ICONS).map(([id, { size }]) => ({
    id,
    size: { width: size, height: size },
    contentType: "image/png",
  }));
}

export default async function Icon({ id }: { id: Promise<string> }) {
  const { size, scale } = ICONS[(await id) as IconId];
  return appIcon(size, scale);
}
