"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Installs the service worker, and switches to a new version only on the home screen,
 * so a child is never interrupted in the middle of a game.
 */
export function AppUpdater() {
  const pathname = usePathname();
  const atHome = useRef(false);
  const outdated = useRef(false);
  const registration = useRef<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const { serviceWorker } = navigator;
    // The very first install also takes control of the page, but there is nothing old to replace.
    let replacing = serviceWorker.controller !== null;

    const activateWaiting = () => {
      if (atHome.current) registration.current?.waiting?.postMessage("activate-new-version");
    };
    const onControllerChange = () => {
      if (!replacing) {
        replacing = true;
        return;
      }
      outdated.current = true;
      if (atHome.current) window.location.reload();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void registration.current?.update().catch(() => {});
    };
    serviceWorker.addEventListener("controllerchange", onControllerChange);
    document.addEventListener("visibilitychange", onVisible);
    serviceWorker
      .register("/sw.js")
      .then((found) => {
        registration.current = found;
        activateWaiting();
        found.addEventListener("updatefound", () => {
          found.installing?.addEventListener("statechange", activateWaiting);
        });
      })
      .catch(() => {
        // No offline mode, for example in a private window. The app still works online.
      });

    // An installed app may ask the browser not to clear its data when space runs low.
    if (window.matchMedia("(display-mode: standalone)").matches) void navigator.storage?.persist?.().catch(() => {});

    return () => {
      serviceWorker.removeEventListener("controllerchange", onControllerChange);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  useEffect(() => {
    atHome.current = pathname === "/";
    if (!atHome.current) return;
    if (outdated.current) window.location.reload();
    else registration.current?.waiting?.postMessage("activate-new-version");
  }, [pathname]);

  return null;
}
