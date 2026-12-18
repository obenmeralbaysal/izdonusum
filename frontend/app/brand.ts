import { cache } from "react";

export type Brand = { name: string; primary: string; accent: string; logo: string | null; favicon: string | null };
export const initialBrand: Brand = { name: "İz Bütüncül", primary: "#694326", accent: "#c5a17a", logo: null, favicon: null };

// Only the original paper mockup needs the offset and feathered edges.
export const paperLogo = "/api/marka/logo/ebd97862e6058112920adf8d19fd3d50a6dce2d70a6cc8a9a7dc8827e3be629c";

export function onColor(hex: string) {
  const channels = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722 > .179 ? "#000000" : "#ffffff";
}

export const getBrand = cache(async (): Promise<Brand> => {
  try {
    const res = await fetch("http://api/api/marka", { cache: "no-store", signal: AbortSignal.timeout(3500) });
    if (res.ok) return await res.json();
  } catch { /* Keep the public landing readable during API maintenance. */ }
  return initialBrand;
});
