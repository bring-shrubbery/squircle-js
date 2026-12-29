"use client";

import { SpeedInsights } from "@vercel/speed-insights/next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  analyticsEnabled,
  type Choice,
  type Mode,
} from "@/lib/analytics-policy";
import { Engagement } from "./engagement";

const key = "squircle:analytics:v1";
const button =
  "rounded-md border border-current px-4 py-2 font-medium hover:bg-muted";
async function getMode(): Promise<Mode> {
  if (
    (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl
  ) {
    return "off";
  }
  try {
    const response = await fetch("/api/analytics-mode", { cache: "no-store" });
    if (response.ok) {
      const { mode } = await response.json();
      if (mode === "automatic" || mode === "off") {
        return mode;
      }
    }
  } catch {
    // A failed region check must never turn analytics on by default.
  }
  return "ask";
}

function readChoice(): Choice {
  try {
    const saved = localStorage.getItem(key);
    return saved === "allow" || saved === "decline" ? saved : null;
  } catch {
    return "decline";
  }
}

export function AnalyticsChoice() {
  const pathname = usePathname();
  const [mode, setMode] = useState<Mode>();
  const [choice, setChoice] = useState<Choice>(null);
  const [editing, setEditing] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (location.hostname !== "squircle.js.org") {
      return;
    }
    let disposed = false;
    getMode().then((result) => {
      if (!disposed) {
        setChoice(
          new URLSearchParams(location.search).get("analytics") === "off"
            ? "decline"
            : readChoice()
        );
        setMode(result);
      }
    });
    // Reload on withdrawal to remove listeners installed by both scripts.
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === null) {
        location.reload();
      }
    }
    function restore(event: PageTransitionEvent) {
      if (event.persisted) {
        location.reload();
      }
    }
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", restore);
    return () => {
      disposed = true;
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", restore);
    };
  }, []);

  if (!mode) {
    return null;
  }
  if (mode === "off") {
    return (
      <p className="pb-6 text-center text-sm">
        Analytics off · Global Privacy Control
      </p>
    );
  }
  const enabled = analyticsEnabled(mode, choice);
  function choose(next: Exclude<Choice, null>) {
    try {
      localStorage.setItem(key, next);
      setUnavailable(false);
    } catch {
      setUnavailable(true);
      if (enabled) {
        // Allow a refusal even if storage is full.
        location.replace("?analytics=off");
      }
      setChoice("decline");
      setEditing(false);
      return;
    }
    if (enabled && next === "decline") {
      location.reload();
      return;
    }
    setChoice(next);
    setEditing(false);
  }

  return (
    <>
      {enabled && (
        <>
          <Engagement />
          <SpeedInsights />
        </>
      )}
      <section
        aria-label="Website analytics"
        className="mx-auto max-w-3xl px-6 pb-6 text-sm"
      >
        {unavailable && (
          <output>
            Your browser couldn’t save your choice. Analytics are off for this
            page.
          </output>
        )}
        {(choice || mode === "automatic") && !editing ? (
          <button
            className="underline underline-offset-4"
            onClick={() => setEditing(true)}
            type="button"
          >
            Analytics settings · {enabled ? "On" : "Off"}
          </button>
        ) : (
          <div
            className={
              pathname === "/privacy"
                ? "border-t py-4"
                : "fixed inset-x-0 bottom-0 z-50 max-h-[50dvh] overflow-auto border-t bg-background p-4 shadow-lg"
            }
          >
            <div className="mx-auto max-w-3xl space-y-3">
              <p>
                May Quassum use Umami and Vercel Speed Insights to measure page
                visits, active reading time, scroll depth, code copies, link
                clicks and site speed? The site works either way.{" "}
                <Link className="underline" href="/privacy">
                  Privacy details
                </Link>
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  className={button}
                  onClick={() => choose("allow")}
                  type="button"
                >
                  Allow analytics
                </button>
                <button
                  className={button}
                  onClick={() => choose("decline")}
                  type="button"
                >
                  Decline analytics
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
