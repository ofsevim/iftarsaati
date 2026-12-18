import { afterEach, describe, expect, it } from "vitest";
import { computeCountdown, parsePrayerTimeOnDate } from "@/lib/prayer-countdown";
import { getCurrentPrayer } from "@/lib/prayer-api";
import { msUntilNextTurkeyMidnight, turkeyDateKey, turkeyToday } from "@/lib/turkey-time";
import type { PrayerTimes } from "@/data/cities";

const times: PrayerTimes = {
  Fajr: "05:00",
  Sunrise: "06:30",
  Dhuhr: "12:30",
  Asr: "15:45",
  Maghrib: "18:30",
  Isha: "19:50",
};

const originalTz = process.env.TZ;
afterEach(() => {
  process.env.TZ = originalTz;
});

describe("Turkey time on a device in another timezone", () => {
  it("uses Turkey's calendar day, not the device's", () => {
    process.env.TZ = "America/New_York";
    // New York'ta 10 Mart 18:00, Türkiye'de 11 Mart 01:00.
    const now = new Date("2026-03-10T22:00:00Z");
    expect(turkeyDateKey(now)).toBe("2026-03-11");
    expect(turkeyToday(now).getDate()).toBe(11);
  });

  it("reads prayer times as Turkey wall-clock time", () => {
    process.env.TZ = "Asia/Tokyo";
    const maghrib = parsePrayerTimeOnDate(new Date(2026, 2, 10), "18:30");
    expect(maghrib?.toISOString()).toBe("2026-03-10T15:30:00.000Z");
  });

  it("counts down to the right prayer", () => {
    process.env.TZ = "America/New_York";
    const countdown = computeCountdown({
      now: new Date("2026-03-10T22:00:00Z"), // Türkiye 01:00
      prayerTimes: times,
      tomorrowFajr: "05:01",
      targetMode: "next_prayer",
    });
    expect(countdown.mode).toBe("Fajr");
    expect(countdown.hours).toBe(4);
    expect(countdown.minutes).toBe(0);
  });

  it("highlights the current prayer by Turkey time", () => {
    process.env.TZ = "America/New_York";
    expect(getCurrentPrayer(times, new Date("2026-03-10T11:00:00Z"))).toBe("Dhuhr");
  });

  it("rolls the day over at Turkey's midnight", () => {
    process.env.TZ = "Europe/Berlin";
    expect(msUntilNextTurkeyMidnight(new Date("2026-03-10T20:59:59Z"))).toBe(1000);
  });
});
