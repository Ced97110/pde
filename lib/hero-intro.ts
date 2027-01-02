// Runs inline before first paint: the title never flashes before the intro hides it, and the page knows
// that motion is allowed (html[data-motion] in app/globals.css). html[data-loading] holds back the pictures of the
// story until the page has loaded, or until the visitor starts to scroll.
export const HERO_INTRO_BOOTSTRAP = `(() => {
  const root = document.documentElement;
  const done = () => { delete root.dataset.loading; };
  root.dataset.loading = "";
  addEventListener("load", done, { once: true });
  addEventListener("scroll", done, { once: true, passive: true });
})();
try {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.dataset.motion = "live";
    if (!sessionStorage.getItem("hero-intro-seen")) {
      sessionStorage.setItem("hero-intro-seen", "1");
      document.documentElement.dataset.heroIntro = "pending";
    }
  }
} catch {}`;

// Runs inline right after the hero photograph, and again from components/HeroIntro.tsx for a visit that comes from
// another page: the photograph fades in once it is there whole, instead of popping in (app/globals.css).
export const HERO_PHOTO_FADE = `(() => {
  const media = document.querySelector(".hero-media");
  const image = media && media.querySelector("img");
  if (!image || "shown" in media.dataset) return;
  const show = () => { media.dataset.shown = ""; };
  const decode = () => image.decode().then(show, show);
  if (image.complete && image.currentSrc) decode();
  else {
    image.addEventListener("load", decode, { once: true });
    image.addEventListener("error", show, { once: true });
  }
})()`;
