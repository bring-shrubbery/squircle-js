"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useState } from "react";
import { monitorPage } from "./monitor-page";

export function Engagement() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready && pathname) {
      return monitorPage(pathname);
    }
  }, [pathname, ready]);

  return (
    <Script
      data-website-id="462285f6-d3c4-45ce-bb91-fe99a81c97cc"
      defer
      onReady={() => setReady(true)}
      src="https://analytics.quassum.com/script.js"
    />
  );
}
