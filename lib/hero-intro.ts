// Runs inline before first paint: the title never flashes before the intro hides it, and the journey of the home page
// takes its full height at once.
export const HERO_INTRO_BOOTSTRAP = `try {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.dataset.journey = "live";
    if (!sessionStorage.getItem("hero-intro-seen")) {
      sessionStorage.setItem("hero-intro-seen", "1");
      document.documentElement.dataset.heroIntro = "pending";
    }
  }
} catch {}`;
