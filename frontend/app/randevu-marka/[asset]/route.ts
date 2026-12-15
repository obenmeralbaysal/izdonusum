import { getBrand, onColor } from "../../brand";

export const dynamic = "force-dynamic";
const noCache = { "Cache-Control": "no-store" };

function hsl(hex: string) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const light = (min + max) / 2;
  let hue = 0;
  if (delta) {
    if (max === r) hue = (g - b) / delta;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
  }
  const saturation = delta ? delta / (1 - Math.abs(2 * light - 1)) : 0;
  return `${(hue * 60 + 360) % 360} ${saturation * 100}% ${light * 100}%`;
}

export async function GET(_request: Request, context: { params: Promise<{ asset: string }> }) {
  const { asset } = await context.params;
  const brand = await getBrand();
  if (asset === "settings") {
    const upstream = await fetch("https://kactanerde.com/api/v1/settings/public", {
      cache: "no-store", signal: AbortSignal.timeout(5000),
    });
    if (!upstream.ok) return new Response(null, { status: 503 });
    return Response.json({
      ...await upstream.json(),
      site_name: brand.name, site_description: brand.name + " Randevu",
      logo: brand.logo || "/assets/img/logo.png", favicon: brand.favicon || "/favicon.ico",
    }, { headers: noCache });
  }

  if (asset === "theme.css") {
    const css = `
      :root, :root.dark {
        --primary: ${hsl(brand.primary)};
        --primary-foreground: ${hsl(onColor(brand.primary))};
        --ring: var(--primary);
        --accent: ${hsl(brand.accent)};
        --accent-foreground: ${hsl(onColor(brand.accent))};
      }
      p:has(> a[href="/register"]) { display: none; }
      main.bg-gradient-to-b.from-primary {
        background-image: linear-gradient(to bottom, hsl(var(--primary)), hsl(var(--accent)));
      }
    `;
    return new Response(css, { headers: { ...noCache, "Content-Type": "text/css; charset=utf-8" } });
  }

  if (asset !== "logo" && asset !== "favicon") return new Response(null, { status: 404 });
  const url = brand[asset];
  if (url) return new Response(null, { status: 302, headers: { ...noCache, Location: url } });
  const icon = asset === "favicon";
  const name = brand.name.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const width = icon ? 64 : Math.max(140, Array.from(name).length * 20);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="64">
    <rect width="100%" height="100%" rx="16" fill="${brand.primary}"/>
    <text x="50%" y="51%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif"
      font-size="26" font-weight="600" fill="${onColor(brand.primary)}">${icon ? "İz" : name}</text></svg>`;
  return new Response(svg, { headers: { ...noCache, "Content-Type": "image/svg+xml", "Content-Security-Policy": "default-src 'none'" } });
}

