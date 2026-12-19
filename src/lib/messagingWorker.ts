/** A dedicated push scope cannot replace the offline app-shell worker. */
export const PUSH_SCOPE = "/noor-web-push/";
export const registerMessagingWorker = () => navigator.serviceWorker.register(
  "/noor-push-sw.js", { scope: PUSH_SCOPE }
);
export async function retireLegacyMessagingWorker() {
  const registrations = await navigator.serviceWorker.getRegistrations();
  for (const reg of registrations) {
    const script = reg.active?.scriptURL || reg.waiting?.scriptURL || reg.installing?.scriptURL;
    if (script && new URL(script).pathname === "/firebase-messaging-sw.js") await reg.unregister();
  }
}
