import type { MetadataRoute } from "next";
import { ICON_BACKGROUND } from "@/lib/pwa/icon";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GymTrack",
    short_name: "GymTrack",
    description: "Registra tus entrenamientos, peso y nutrición.",
    lang: "es",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: ICON_BACKGROUND,
    theme_color: ICON_BACKGROUND,
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png" },
      { src: "/icon/512", sizes: "512x512", type: "image/png" },
      {
        src: "/icon/maskable",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
