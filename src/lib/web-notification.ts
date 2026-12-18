/**
 * Android Chrome `new Notification()` çağrısını "Illegal constructor" hatasıyla reddeder;
 * orada bildirim yalnızca Service Worker kaydı üzerinden gösterilebilir.
 * Kayıt varsa onu kullan, yoksa (masaüstü / geliştirme ortamı) klasik yapıcıya düş.
 */
export async function showWebNotification(title: string, options: NotificationOptions): Promise<void> {
  try {
    if ("serviceWorker" in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration && typeof registration.showNotification === "function") {
        await registration.showNotification(title, options);
        return;
      }
    }
  } catch (error) {
    console.warn("Service Worker bildirimi gösterilemedi, klasik yönteme geçiliyor:", error);
  }
  new Notification(title, options);
}
