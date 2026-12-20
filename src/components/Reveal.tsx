import { useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { useInView } from "@/lib/motion";

type Variant = "rise" | "mask" | "lines" | "tilt" | "stagger";

/**
 * Shows its children as they scroll into view.
 * rise  – fades up a little
 * mask  – uncovered from the bottom, like a print being pulled
 * lines – each child line slides up out of a mask (for headings)
 * tilt  – swings up from lying back in 3D, like a print being stood up
 * stagger – each child slides in a moment after the one before (set --i on children)
 */
const Reveal = ({
  as: Tag = "div",
  variant = "rise",
  delay = 0,
  className = "",
  children,
  ...rest
}: {
  as?: ElementType;
  variant?: Variant;
  delay?: number;
  className?: string;
  children: ReactNode;
  id?: string;
}) => {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const cls = { rise: "reveal", mask: "reveal-mask", lines: "reveal-lines", tilt: "reveal-tilt", stagger: "reveal-stagger" }[variant];
  return (
    <Tag ref={ref} className={`${cls} ${inView ? "is-in" : ""} ${className}`} style={{ "--d": `${delay}ms` } as CSSProperties} {...rest}>
      {children}
    </Tag>
  );
};

/** A heading whose lines rise out of a mask. Pass lines as an array. */
export const RevealHeading = ({
  as = "h2",
  lines,
  className = "",
  id,
}: {
  as?: ElementType;
  lines: ReactNode[];
  className?: string;
  id?: string;
}) => (
  <Reveal as={as} variant="lines" className={className} id={id}>
    {lines.map((l, i) => (
      <span key={i} className="line-mask">
        <span style={{ "--d": `${i * 110}ms` } as CSSProperties}>{l}</span>
      </span>
    ))}
  </Reveal>
);

export default Reveal;
