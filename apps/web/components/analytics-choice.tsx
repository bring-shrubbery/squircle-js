"use client";

import { SpeedInsights } from "@vercel/speed-insights/next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Engagement } from "./engagement";

const key = "squircle:analytics:v1";
const button =
  "rounded-md border border-current px-4 py-2 font-medium hover:bg-muted";
type Choice = "allow" | "decline";

function readChoice() {
  try {
    const saved = localStorage.getItem(key);
    return saved === "allow" || saved === "decline" ? saved : null;
  } catch {
    return null;
  }
}

export function AnalyticsChoice() {
  const pathname = usePathname();
  const [choice, setChoice] = useState<Choice | null>();
  const [editing, setEditing] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (location.hostname !== "squircle.js.org") {
      return;
    }
    function sync() {
      const current = readChoice();
      // Removing script tags does not stop listeners already installed.
      if (choice === "allow" && current !== "allow") {
        location.reload();
        return;
      }
      setChoice(current);
    }
    if (choice === undefined) {
      sync();
    }
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, [choice]);

  function choose(next: Choice) {
    try {
      if (next === "decline") {
        localStorage.removeItem(key);
      }
      localStorage.setItem(key, next);
      setUnavailable(false);
    } catch {
      setUnavailable(true);
      if (choice === "allow") {
        location.reload();
      }
      setChoice("decline");
      setEditing(false);
      return;
    }
    if (choice === "allow" && next === "decline") {
      location.reload();
      return;
    }
    setChoice(next);
    setEditing(false);
  }

  if (choice === undefined) {
    return null;
  }
  return (
    <>
      {choice === "allow" && (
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
        {choice && !editing ? (
          <button
            className="underline underline-offset-4"
            onClick={() => setEditing(true)}
            type="button"
          >
            Analytics settings · {choice === "allow" ? "On" : "Off"}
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
