"use client";

import { Fragment, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { revealWords } from "@/lib/motion";

interface ManifestoProps {
  text: string;
}

export function Manifesto({ text }: ManifestoProps) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      revealWords(".reveal-word", { trigger: root, start: "top 45%", end: "center 45%" });

    }, root);

    return () => media.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      className="manifesto relative flex items-center justify-center px-[var(--page-margin)]"
    >
      <p className="relative max-w-[48rem] text-center">
        {text.split(" ").map((word, index) => (
          <Fragment key={index}>
            <span className="manifesto-word reveal-word">{word}</span>{" "}
          </Fragment>
        ))}
      </p>
    </section>
  );
}
