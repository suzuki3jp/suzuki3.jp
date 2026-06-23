type FontOption = {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 700;
  style: "normal";
};

async function fetchFont(weight: 400 | 700): Promise<FontOption | null> {
  // Use curl UA so Google Fonts returns a single TTF file — Satori doesn't support woff2
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@${weight}&display=swap`,
    { headers: { "User-Agent": "curl/7.64.1" } },
  ).then((r) => r.text());

  const match = css.match(/src: url\((.+?)\) format\('truetype'\)/);
  if (!match) return null;

  const data = await fetch(match[1]).then((r) => r.arrayBuffer());
  return { name: "Noto Sans JP", data, weight, style: "normal" };
}

export async function loadFontsForOG(): Promise<FontOption[]> {
  try {
    const [regular, bold] = await Promise.all([
      fetchFont(400),
      fetchFont(700),
    ]);
    return [regular, bold].filter(Boolean) as FontOption[];
  } catch {
    return [];
  }
}
