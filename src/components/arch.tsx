import { ARCH_TEETH, filledTeeth } from "@/lib/tasks";
import { cn } from "@/lib/utils";

// Tooth widths from the back molar to the front incisor, mirrored for the other side.
const HALF_WIDTHS = [21, 21, 19, 15, 15, 14, 12, 14];
const WIDTHS = [...HALF_WIDTHS, ...[...HALF_WIDTHS].reverse()];
const GAP = 2.5;
const RADIUS_X = 84;
const RADIUS_Y = 100;

type Tooth = { x: number; y: number; angle: number; width: number; depth: number };

/** Lays the teeth side by side along a half ellipse, spaced by arc length. */
function layOutTeeth(): Tooth[] {
  const steps = 720;
  const points: { x: number; y: number; length: number; theta: number }[] = [];
  let length = 0;
  for (let step = 0; step <= steps; step++) {
    const theta = Math.PI + (Math.PI * step) / steps;
    const x = RADIUS_X * Math.cos(theta);
    const y = RADIUS_Y * Math.sin(theta);
    const previous = points[points.length - 1];
    if (previous) length += Math.hypot(x - previous.x, y - previous.y);
    points.push({ x, y, length, theta });
  }

  const wanted = WIDTHS.reduce((sum, width) => sum + width + GAP, -GAP);
  const scale = length / wanted;
  let travelled = 0;
  return WIDTHS.map((width) => {
    const centre = (travelled + width / 2) * scale;
    travelled += width + GAP;
    const point = points.find((candidate) => candidate.length >= centre) ?? points[steps / 2]!;
    const normal = Math.atan2(Math.sin(point.theta) / RADIUS_Y, Math.cos(point.theta) / RADIUS_X);
    return {
      x: Number(point.x.toFixed(2)),
      y: Number(point.y.toFixed(2)),
      angle: Number(((normal * 180) / Math.PI + 90).toFixed(2)),
      width: Number((width * scale).toFixed(2)),
      depth: width > 18 ? 25 : 21,
    };
  });
}

const TEETH = layOutTeeth();

/** A dental arch that fills up, tooth by tooth, as items are ticked off. */
export function Arch({
  done,
  total,
  className,
}: {
  done: number;
  total: number;
  className?: string;
}) {
  const filled = filledTeeth(done, total);
  return (
    <svg viewBox="-102 -116 204 130" aria-hidden="true" className={cn("block", className)}>
      {TEETH.map((tooth, index) => (
        <rect
          key={index}
          x={-tooth.width / 2}
          y={-tooth.depth / 2}
          width={tooth.width}
          height={tooth.depth}
          rx={6}
          transform={`translate(${tooth.x} ${tooth.y}) rotate(${tooth.angle})`}
          strokeWidth={1.5}
          style={{ transitionDelay: `${(index * 240) / ARCH_TEETH}ms` }}
          className={cn(
            "transition-[fill,stroke] duration-300",
            index < filled
              ? "fill-done-bright stroke-done-bright"
              : "fill-transparent stroke-navy-line",
          )}
        />
      ))}
    </svg>
  );
}
