import { afterEach, describe, expect, it, vi } from "vitest";
import { showWebNotification } from "@/lib/web-notification";

const originalServiceWorker = Object.getOwnPropertyDescriptor(navigator, "serviceWorker");

afterEach(() => {
  vi.unstubAllGlobals();
  if (originalServiceWorker) {
    Object.defineProperty(navigator, "serviceWorker", originalServiceWorker);
  } else {
    delete (navigator as unknown as Record<string, unknown>).serviceWorker;
  }
});

describe("showWebNotification", () => {
  it("uses the service worker registration when one exists (Android Chrome)", async () => {
    const showNotification = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: { getRegistration: vi.fn().mockResolvedValue({ showNotification }) },
    });
    const ctor = vi.fn();
    vi.stubGlobal("Notification", ctor);

    await showWebNotification("Başlık", { body: "Metin" });

    expect(showNotification).toHaveBeenCalledWith("Başlık", { body: "Metin" });
    expect(ctor).not.toHaveBeenCalled();
  });

  it("falls back to the Notification constructor without a registration", async () => {
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: { getRegistration: vi.fn().mockResolvedValue(undefined) },
    });
    const ctor = vi.fn();
    vi.stubGlobal("Notification", ctor);

    await showWebNotification("Başlık", { body: "Metin" });

    expect(ctor).toHaveBeenCalledWith("Başlık", { body: "Metin" });
  });
});
