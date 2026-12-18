/**
 * Paylaşım ve widget bağlantılarında kullanılan genel adres.
 * window.location.origin kullanılmaz: Android (Capacitor) kabuğunda origin
 * "https://localhost" olur ve paylaşılan bağlantı çalışmaz.
 */
export const SITE_URL = "https://iftarsaati.netlify.app";

export function buildWidgetEmbedCode(cityName: string): string {
  return `<iframe src="${SITE_URL}/widget?city=${encodeURIComponent(cityName)}" width="300" height="220" frameborder="0" style="border:none; overflow:hidden;" scrolling="no" title="Vakt-i Şerif iftar sayacı"></iframe>`;
}
