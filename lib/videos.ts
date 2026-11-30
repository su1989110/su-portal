// 小節教學影片。key 為「課程/單元/小節」，值為 YouTube 或 Vimeo 網址（建議設為「不公開」）。
// 例："skin/1/2": "https://youtu.be/xxxxxxxxxxx"
export const videos: Record<string, string> = {};

export function embedUrl(url: string): string | null {
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`;
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}${vm[2] ? `?h=${vm[2]}` : ""}`;
  return null;
}
