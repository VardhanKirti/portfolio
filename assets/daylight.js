const themes = {
  morning: {
    name: "morning",
    image: "./assets/hero-morning.webp",
    alt: "Painted Himalayan valley at dawn with peach light and low river mist",
  },
  afternoon: {
    name: "afternoon",
    image: "./assets/hero-afternoon.webp",
    alt: "Painted Himalayan valley beneath a soft blue afternoon sky",
  },
  evening: {
    name: "evening",
    image: "./assets/hero-valley-CGsKm5e0.webp",
    alt: "Painted Himalayan valley at sunset",
  },
  night: {
    name: "night",
    image: "./assets/hero-night.webp",
    alt: "Painted Himalayan valley with a silver river under moonlight",
  },
};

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
