import { useEffect, useState } from "react";
import type { City } from "@/data/cities";
import {
  fetchPrayerTimes,
  fetchPrayerTimesForDate,
  fetchMonthlyPrayerTimes,
  type PrayerTimesWithMeta,
} from "@/lib/prayer-api";
import {
  addCalendarDays,
  msUntilNextTurkeyMidnight,
  turkeyDateKey,
  turkeyToday,
} from "@/lib/turkey-time";

type PrayerDay = {
  key: string;
  times: PrayerTimesWithMeta | null;
  tomorrowFajr: string | null;
};

/**
 * @param options.prefetchMonth Çevrimdışı kullanım için önümüzdeki 30 günü önbelleğe alır.
 *   Üçüncü taraf sitelere gömülen widget'ta kapatılır: her ziyaretçi için fazladan
 *   1-2 aylık takvim isteği atmak gereksiz yük ve kota tüketimidir.
 */
export function usePrayerDay(city: City, options: { prefetchMonth?: boolean } = {}) {
  const prefetchMonth = options.prefetchMonth ?? true;
  const [dateKey, setDateKey] = useState(() => turkeyDateKey());
  const [day, setDay] = useState<PrayerDay | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refreshDate = () => {
      const now = new Date();
      setDateKey(turkeyDateKey(now));
      timer = setTimeout(refreshDate, msUntilNextTurkeyMidnight(now));
    };
    const refreshWhenVisible = () => {
      if (!document.hidden) {
        clearTimeout(timer);
        refreshDate();
      }
    };
    refreshDate();
    document.addEventListener("visibilitychange", refreshWhenVisible);
    window.addEventListener("focus", refreshWhenVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.removeEventListener("focus", refreshWhenVisible);
    };
  }, []);

  const key = `${city.name}:${dateKey}`;
  useEffect(() => {
    let cancelled = false;
    const tomorrow = addCalendarDays(turkeyToday(), 1);

    Promise.all([fetchPrayerTimes(city), fetchPrayerTimesForDate(city, tomorrow)])
      .then(([times, nextDay]) => {
        if (!cancelled) {
          setDay({ key, times, tomorrowFajr: nextDay?.Fajr ?? null });
        }
      })
      .catch((error) => {
        console.error("Namaz vakitleri yüklenemedi:", error);
        if (!cancelled) setDay({ key, times: null, tomorrowFajr: null });
      });

    return () => { cancelled = true; };
  }, [city, dateKey, key]);

  useEffect(() => {
    if (!prefetchMonth) return;
    const start = turkeyToday();
    const end = addCalendarDays(start, 30);
    void fetchMonthlyPrayerTimes(city, start, end).catch((error) => {
      console.warn("Çevrimdışı takvim önbelleğe alınamadı:", error);
    });
  }, [city, dateKey, prefetchMonth]);

  const currentDay = day?.key === key ? day : null;
  return {
    dateKey,
    prayerTimes: currentDay?.times ?? null,
    tomorrowFajr: currentDay?.tomorrowFajr ?? null,
    isRamadan: currentDay?.times?.hijri?.isRamadan ?? false,
    loading: currentDay === null,
  };
}
