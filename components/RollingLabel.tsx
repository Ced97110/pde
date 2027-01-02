import type { CSSProperties } from "react";

interface RollingLabelProps {
  text: string;
}

// The letters roll one after another when the link or button around them is pointed at or focused: all in
// app/globals.css, so that a page with nothing else to animate does not download an animation library.
export function RollingLabel({ text }: RollingLabelProps) {
  return (
    <span className="roll">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {Array.from(text).map((char, index) => (
          <span key={index} className="roll-letter" style={{ "--i": index } as CSSProperties}>
            {char}
            <span>{char}</span>
          </span>
        ))}
      </span>
    </span>
  );
}
