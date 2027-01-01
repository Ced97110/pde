import type { ReactNode } from "react";

// One wave is 300 units long and ends as it begins, so that a strip of two slides by half its width without a seam.
// The curves are those of public/brand/logo-eaux-bleues.svg, with their right ends brought level with their left ends.
const SURFACE = "M130 270C165 252 195 280 230 268C262 257 290 282 325 270C360 258 395 288 430 270";
const MIDDLE = "M130 334C170 350 205 320 250 331C292 342 318 347 352 334C380 324 395 320 430 334V440H130Z";
const DEEP = "M130 372C165 354 195 382 230 370C262 359 290 384 325 372C360 360 395 390 430 372V440H130Z";

function Strip({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <svg className={`island-loader-strip ${className}`} viewBox="130 145 600 270" aria-hidden="true">
      {children}
      <g transform="translate(300)">{children}</g>
    </svg>
  );
}

// Shown until the 3D map draws: the logo in a turning ring, its sea moving. Every moving part is a flat layer that only
// slides or turns, so the browser paints each once and keeps them going while the scene is being built.
export function MapLoader({ label }: { label: string }) {
  return (
    <div className="island-loader" role="status">
      <svg className="island-loader-ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="49" opacity="0.25" />
        <circle cx="50" cy="50" r="49" pathLength="100" strokeDasharray="22 78" strokeLinecap="round" className="island-loader-arc" />
      </svg>
      <div className="island-loader-logo" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- the sun, the star, the feet and the letters: a small SVG, nothing to optimise */}
        <img src="/brand/logo-loader.svg" alt="" width={316} height={316} loading="lazy" />
        <div className="island-loader-sea">
          <Strip>
            <path d={`${SURFACE}V440H130Z`} fill="#14B8B4" />
          </Strip>
          <Strip className="island-loader-middle">
            <path d={MIDDLE} fill="#0E93BE" />
          </Strip>
          <Strip className="island-loader-deep">
            <path d={DEEP} fill="#0B6CA8" />
          </Strip>
          {/* The feet turn pale under water: a window in the shape of the wave slides, and the feet in it slide back as much. */}
          <div className="island-loader-strip island-loader-water">
            <svg className="island-loader-feet" viewBox="130 145 600 270">
              <g fill="#B4F1EA"><g transform="translate(246,262) scale(1.2) rotate(188)"><path d="M -19,-36 C -8,-44 12,-42 21,-32 C 24,-15 20,10 17,30 C 15,48 6,56 -3,56 C -14,56 -19,46 -18,32 C -17,18 -10,8 -11,-4 C -12,-16 -24,-26 -19,-36 Z"/><ellipse cx="-11" cy="-45" rx="9" ry="11"/><circle cx="1" cy="-47" r="6"/><circle cx="10.5" cy="-44.5" r="5.5"/><circle cx="17.5" cy="-38.5" r="5"/><circle cx="22" cy="-31" r="4"/></g><g transform="translate(314,262) scale(-1.2,1.2) rotate(188)"><path d="M -19,-36 C -8,-44 12,-42 21,-32 C 24,-15 20,10 17,30 C 15,48 6,56 -3,56 C -14,56 -19,46 -18,32 C -17,18 -10,8 -11,-4 C -12,-16 -24,-26 -19,-36 Z"/><ellipse cx="-11" cy="-45" rx="9" ry="11"/><circle cx="1" cy="-47" r="6"/><circle cx="10.5" cy="-44.5" r="5.5"/><circle cx="17.5" cy="-38.5" r="5"/><circle cx="22" cy="-31" r="4"/></g></g>
            </svg>
          </div>
          <Strip>
            <path d={SURFACE} fill="none" stroke="#FFFBEF" strokeWidth="5" />
          </Strip>
        </div>
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
