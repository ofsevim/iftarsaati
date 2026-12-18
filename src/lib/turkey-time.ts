/**
 * Aladhan'dan gelen vakitler ("05:42" gibi) seçilen Türk şehrinin yerel saatidir.
 * Cihaz başka bir saat diliminde olabilir (yurt dışındaki kullanıcı, yanlış ayarlı telefon),
 * bu yüzden "bugün" ve "şu an saat kaç" sorularını cihazın değil Türkiye'nin saatine göre
 * cevaplamamız gerekir.
 *
 * Türkiye 2016'dan beri yaz saati uygulamadan sabit UTC+3 kullanıyor; sabit ofset,
 * Intl saat dilimi verisi eksik ortamlarda da (eski WebView'lar) doğru çalışır.
 *
 * Kural: "takvim günü" değerleri, cihazın yerel gece yarısındaki Date nesneleridir ve
 * getFullYear/getMonth/getDate o günü verir. Anlık zamanlar ise gerçek Date örnekleridir.
 */
const TURKEY_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function toTurkeyWallClock(now: Date): Date {
  // UTC alanları Türkiye'deki duvar saatini verir.
  return new Date(now.getTime() + TURKEY_OFFSET_MS);
}

/** Türkiye'de o an hangi takvim günüyse onu döndürür. */
export function turkeyToday(now: Date = new Date()): Date {
  const wall = toTurkeyWallClock(now);
  return new Date(wall.getUTCFullYear(), wall.getUTCMonth(), wall.getUTCDate());
}

export function addCalendarDays(day: Date, days: number): Date {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() + days);
}

/** Bir takvim günündeki Türkiye saatini (ör. 18:32) gerçek ana çevirir. */
export function turkeyWallTimeToDate(day: Date, hours: number, minutes: number): Date {
  return new Date(
    Date.UTC(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes) - TURKEY_OFFSET_MS
  );
}

/** Türkiye'de gece yarısından bu yana geçen dakika. */
export function turkeyMinutesOfDay(now: Date = new Date()): number {
  const wall = toTurkeyWallClock(now);
  return wall.getUTCHours() * 60 + wall.getUTCMinutes();
}

/** Türkiye'de bir sonraki gece yarısına kalan milisaniye (her zaman > 0). */
export function msUntilNextTurkeyMidnight(now: Date = new Date()): number {
  return DAY_MS - ((now.getTime() + TURKEY_OFFSET_MS) % DAY_MS);
}

/** Türkiye'deki bugünün "YYYY-MM-DD" anahtarı. */
export function turkeyDateKey(now: Date = new Date()): string {
  const day = turkeyToday(now);
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
}
