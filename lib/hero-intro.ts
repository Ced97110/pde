// Runs inline before first paint: the title never flashes before the intro hides it.
export const HERO_INTRO_BOOTSTRAP = `try {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (!sessionStorage.getItem("hero-intro-seen")) {
      sessionStorage.setItem("hero-intro-seen", "1");
      document.documentElement.dataset.heroIntro = "pending";
    }
  }
} catch {}`;
