import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Website privacy | Squircle.js",
  description:
    "How Quassum handles Squircle.js website analytics and documentation feedback.",
  alternates: { canonical: "https://squircle.js.org/privacy" },
  robots: { index: false },
};

export default function Privacy() {
  return (
    <>
      <main className="mx-auto max-w-2xl space-y-5 px-6 py-12 leading-7 [&_a]:underline [&_h2]:pt-3 [&_h2]:font-semibold [&_h2]:text-xl">
        <Link href="/">← Squircle.js</Link>
        <h1 className="font-bold text-3xl">Website privacy</h1>
        <p>Last updated December 29, 2026</p>
        <p>
          Quassum MB operates squircle.js.org. The Squircle.js component
          packages do not send us telemetry. This notice covers the website,
          including its demos, documentation and blog.
        </p>
        <h2>How to control analytics</h2>
        <p>
          Vercel estimates your country from your connection’s IP address. Our
          website uses that estimate to choose a default. If your connection
          appears to be in the United States, analytics start automatically
          unless you have declined. Elsewhere, including when we cannot
          determine your country, we ask before starting analytics. A VPN can
          affect this estimate. We turn off both analytics tools when we detect
          Global Privacy Control.
        </p>
        <p>
          Use Analytics settings at the bottom of any page to decline or allow
          analytics. We save your explicit choice in this browser’s local
          storage until you change it or clear site data. Declining stops future
          measurement. All features work without analytics. We added reading
          milestones on December 29, 2026. Before we introduced these controls,
          analytics loaded automatically.
        </p>
        <h2>What analytics measure</h2>
        <p>
          We use our Umami installation at analytics.quassum.com to understand
          which pages help readers. It receives page URLs, referring pages,
          browser, device, language and screen information. URLs may include
          query parameters. Umami uses network and browser information,
          including your IP address, to estimate location and distinguish
          visits.
        </p>
        <p>
          We count when a focused page becomes visible and reaches 10, 30, 60,
          120 and 300 active seconds. The timer pauses in hidden or unfocused
          tabs and after 30 seconds without interaction. Your browser checks for
          scrolling, touches, pointer activity and key presses locally. Our
          tracker sends milestones, without the keys you pressed or pointer
          coordinates.
        </p>
        <p>
          We record when the viewport reaches 25%, 50%, 75%, 90% and the end of
          a page or article. We estimate completion when someone reaches the end
          and spends enough active time for the word count at 220 words per
          minute. These are estimates of engagement.
        </p>
        <p>
          We count code copies and clicks on selected article, GitHub, npm,
          author, licence and product links. The copy event contains no copied
          text. We review totals by page in our private dashboard. You can
          inspect the{" "}
          <a href="https://github.com/bring-shrubbery/squircle-js/blob/main/apps/web/components/monitor-page.ts">
            event code
          </a>
          .
        </p>
        <p>
          <a href="https://vercel.com/docs/speed-insights/privacy-policy">
            Vercel Speed Insights
          </a>{" "}
          also receives page URLs, device information and performance
          measurements such as loading speed and responsiveness to help us
          improve the site.
        </p>
        <h2>Hosting and feedback</h2>
        <p>
          Vercel hosts this website and processes requests including IP
          addresses, requested URLs and browser information. Documentation pages
          contact FutureBase to load the feedback form, which exposes connection
          information such as your IP address. If you send feedback, FutureBase
          receives your message and the documentation path. Please leave out
          secrets and personal details.
        </p>
        <p>
          We rely on our legitimate interests in delivering and securing the
          website and responding to feedback for these functions. They work
          independently of analytics.
        </p>
        <h2>Retention and your rights</h2>
        <p>
          We keep analytics and logs for as long as needed to compare traffic,
          diagnose issues and maintain security. We keep feedback while we
          assess and address the issue. The dashboard’s date filters do not
          delete underlying records. Providers may process data outside the EEA.
          Our{" "}
          <a href="https://www.quassum.com/privacy">company privacy policy</a>{" "}
          describes international transfers, safeguards and your rights.
        </p>
        <p>
          To request access, correction, erasure, restriction or portability, or
          to object to processing based on legitimate interests, contact Quassum
          MB, Algirdo 18-11, LT-03218 Vilnius, Lithuania, at{" "}
          <a href="mailto:info@quassum.com">info@quassum.com</a>. You can
          complain to your local data protection authority or Lithuania’s{" "}
          <a href="https://vdai.lrv.lt/en/">
            State Data Protection Inspectorate
          </a>
          .
        </p>
      </main>
      <SiteFooter className="max-w-2xl" />
    </>
  );
}
