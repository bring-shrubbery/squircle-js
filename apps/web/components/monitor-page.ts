const WORD = /\S+/g;
const ARTICLE = /^\/blog\/[^/]+\/?$/;
const IDLE_MS = 30_000;

function track(name: string) {
  const { umami } = window as Window & {
    umami?: { track: (event: string) => Promise<unknown> | undefined };
  };
  try {
    umami?.track(`read-${name}`)?.catch(() => undefined);
  } catch {
    // A blocked tracker must never interfere with navigation.
  }
}

function linkAction(link: HTMLAnchorElement) {
  if (link.origin === location.origin && ARTICLE.test(link.pathname)) {
    return "article";
  }
  if (
    link.hostname === "github.com" &&
    link.pathname.startsWith("/bring-shrubbery/squircle-js")
  ) {
    return "github";
  }
  if (
    ["www.npmjs.com", "npmjs.com"].includes(link.hostname) &&
    link.pathname.startsWith("/package/@squircle-js/")
  ) {
    return "npm";
  }
  return null;
}

function codeSelected() {
  const selection = window.getSelection();
  return (
    selection &&
    !selection.isCollapsed &&
    selection.anchorNode?.parentElement?.closest("pre,code")
  );
}

export function monitorPage(path: string) {
  const sent = new Set<string>();
  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  const emit = (name: string) => {
    if (location.pathname !== path || sent.has(name) || document.hidden) {
      return;
    }
    if (name !== "start" && !sent.has("start")) {
      return;
    }
    sent.add(name);
    track(name);
  };
  const articlePage =
    ARTICLE.test(path) || path === "/docs" || path.startsWith("/docs/");
  let readingMs = 0;
  let active = 0;
  let previous = performance.now();
  let lastInput = previous;

  function depth() {
    const content = articlePage
      ? document.querySelector<HTMLElement>("[data-reading-content]")
      : document.documentElement;
    if (!content) {
      return;
    }
    const { top, height } = content.getBoundingClientRect();
    if (!height) {
      return;
    }
    if (articlePage && !readingMs) {
      readingMs = ((content.innerText.match(WORD)?.length ?? 0) / 220) * 60_000;
    }
    const progress = (window.innerHeight - top) / height;
    for (const mark of [25, 50, 75, 90, 100]) {
      if (progress >= mark / 100) {
        emit(`depth-${mark}`);
      }
    }
    if (readingMs && active >= readingMs && sent.has("depth-100")) {
      emit("complete");
    }
  }

  function tick() {
    const now = performance.now();
    const elapsed = Math.min(now, lastInput + IDLE_MS) - previous;
    previous = now;
    if (document.hidden || !document.hasFocus() || location.pathname !== path) {
      return;
    }
    emit("start");
    active += Math.max(0, Math.min(elapsed, 1500));
    for (const seconds of [10, 30, 60, 120, 300]) {
      if (active >= seconds * 1000) {
        emit(`active-${seconds}`);
      }
    }
    depth();
  }

  function resume() {
    previous = performance.now();
    lastInput = previous;
    tick();
  }
  function input() {
    const now = performance.now();
    if (now - lastInput > IDLE_MS) {
      previous = now;
    }
    lastInput = now;
  }
  for (const event of [
    "pointerdown",
    "pointermove",
    "keydown",
    "scroll",
    "touchstart",
  ]) {
    window.addEventListener(event, input, options);
  }
  document.addEventListener("visibilitychange", resume, options);
  window.addEventListener("focus", resume, options);
  document.addEventListener("code-copied", () => emit("copy"), options);
  document.addEventListener(
    "copy",
    () => {
      if (codeSelected()) {
        emit("copy");
      }
    },
    options
  );
  document.addEventListener(
    "click",
    (event) => {
      const link = event.target instanceof Element && event.target.closest("a");
      const action = link && linkAction(link);
      if (action) {
        emit(action);
      }
    },
    { ...options, capture: true }
  );
  tick();
  const timer = window.setInterval(tick, 1000);
  return () => {
    controller.abort();
    window.clearInterval(timer);
  };
}
