export const themes = {
  morning: {
    name: "morning",
    title: "Peachlight Dawn",
    image: "./assets/hero-morning-river.png",
    alt: "Painterly morning riverbank with soft mist, stones, and distant hills",
  },
  afternoon: {
    name: "afternoon",
    title: "Sage Valley",
    image: "./assets/hero-afternoon-forest.png",
    alt: "Painterly green forest in filtered afternoon light",
  },
  evening: {
    name: "evening",
    title: "Amber Horizon",
    image: "./assets/hero-valley-CGsKm5e0.webp",
    alt: "Painted Himalayan valley at sunset",
  },
  night: {
    name: "night",
    title: "Silver Midnight",
    image: "./assets/hero-night.webp",
    alt: "Painted Himalayan valley with a silver river under moonlight",
  },
};

const localClock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export function formatLocalTime(date = new Date()) {
  return localClock.format(date);
}

export function observeLocalTime(onChange) {
  let timer;

  function tick() {
    window.clearTimeout(timer);
    if (document.hidden) return;
    const now = new Date();
    onChange(formatLocalTime(now));
    timer = window.setTimeout(tick, 1000 - (now.getTime() % 1000));
  }

  tick();
  document.addEventListener("visibilitychange", tick);
  window.addEventListener("focus", tick);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", tick);
    window.removeEventListener("focus", tick);
  };
}

export function daylightAt(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 6 && hour < 12) return themes.morning;
  if (hour >= 12 && hour < 16) return themes.afternoon;
  if (hour >= 16 && hour < 18) return themes.evening;
  return themes.night;
}

export function observeDaylight(initialTheme, onChange) {
  let current = initialTheme;
  let pending;
  let timer;
  let stopped = false;

  async function update() {
    window.clearTimeout(timer);
    const now = new Date();
    timer = window.setTimeout(update, 60_000 - (now.getTime() % 60_000));
    const next = daylightAt(now);
    if (next === current || next === pending) return;

    pending = next;
    const image = new Image();
    image.src = next.image;
    try {
      await image.decode();
      if (stopped || pending !== next || daylightAt() !== next) return;
      const previous = current;
      current = next;
      onChange({ current, previous });
    } catch {
      // Keep the current artwork if the next image cannot load. Retry on the next check.
    } finally {
      if (pending === next) pending = undefined;
    }
  }

  update();
  document.addEventListener("visibilitychange", update);
  window.addEventListener("focus", update);
  return () => {
    stopped = true;
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", update);
    window.removeEventListener("focus", update);
  };
}
