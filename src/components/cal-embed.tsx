"use client";

import { useEffect, useRef, useState } from "react";

type CalApi = ((...args: unknown[]) => void) & {
  loaded?: boolean;
  ns: Record<string, (...args: unknown[]) => void>;
  q?: unknown[];
};

declare global {
  interface Window {
    Cal?: CalApi;
  }
}

const NAMESPACE = "yeipi";
const BRAND = "#0870f9";

// Cal.com's official loader: queues calls until embed.js arrives.
function loadCal() {
  if (window.Cal) return window.Cal;
  /* eslint-disable */
  (function (C: any, A: string, L: string) {
    const p = function (a: any, ar: any) {
      a.q.push(ar);
    };
    const d = C.document;
    C.Cal =
      C.Cal ||
      function () {
        const cal = C.Cal;
        const ar = arguments;
        if (!cal.loaded) {
          cal.ns = {};
          cal.q = cal.q || [];
          d.head.appendChild(d.createElement("script")).src = A;
          cal.loaded = true;
        }
        if (ar[0] === L) {
          const api: any = function () {
            p(api, arguments);
          };
          const namespace = ar[1];
          api.q = api.q || [];
          if (typeof namespace === "string") {
            cal.ns[namespace] = cal.ns[namespace] || api;
            p(cal.ns[namespace], ar);
            p(cal, ["initNamespace", namespace]);
          } else p(cal, ar);
          return;
        }
        p(cal, ar);
      };
  })(window, "https://app.cal.com/embed/embed.js", "init");
  /* eslint-enable */
  window.Cal!("init", NAMESPACE, { origin: "https://app.cal.com" });
  window.Cal!.ns[NAMESPACE]("ui", {
    theme: "dark",
    cssVarsPerTheme: { dark: { "cal-brand": BRAND }, light: { "cal-brand": BRAND } },
    hideEventTypeDetails: false,
    layout: "month_view",
  });
  return window.Cal!;
}

/**
 * Inline Cal.com scheduler. It only loads once the visitor gets close to it,
 * and `notes` pre-fills the booking with the service they picked.
 */
export function CalEmbed({ calLink, notes }: { calLink: string; notes?: string }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!near || !wrapper) return;

    // A fresh mount point each time, so a new pre-fill replaces the old calendar.
    wrapper.replaceChildren();
    const target = document.createElement("div");
    target.className = "cal-embed-target";
    wrapper.appendChild(target);
    setReady(false);

    const cal = loadCal();
    cal.ns[NAMESPACE]("inline", {
      elementOrSelector: target,
      calLink,
      config: { layout: "month_view", theme: "dark", ...(notes ? { notes } : {}) },
    });
    cal.ns[NAMESPACE]("on", {
      action: "linkReady",
      callback: () => setReady(true),
    });
  }, [near, calLink, notes]);

  return (
    <div className="cal-embed" data-ready={ready ? "" : undefined}>
      {!ready && (
        <div aria-hidden="true" className="cal-embed-skeleton">
          <span />
          <span />
          <span />
        </div>
      )}
      <div className="cal-embed-mount" ref={wrapperRef} />
    </div>
  );
}
