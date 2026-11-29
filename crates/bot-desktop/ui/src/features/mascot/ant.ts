import type { AvatarDefinition } from "./engine/types.ts";

type Point = [number, number];
type Side = 1 | -1;

const round = (n: number) => Math.round(n * 10) / 10;
const atSide = (side: Side, dx: number) => 50 + side * dx;
const bothSides = (part: (side: Side) => string) => part(1) + part(-1);

function ball(cx: number, cy: number, rx: number, ry = rx): string {
  const left = `${round(cx - rx)} ${round(cy)}`;
  const right = `${round(cx + rx)} ${round(cy)}`;
  return `M${left}A${rx} ${ry} 0 1 1 ${right}A${rx} ${ry} 0 1 1 ${left}Z`;
}

function quadratic(from: Point, control: Point, to: Point, steps = 8): Point[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const u = 1 - t;
    return [
      u * u * from[0] + 2 * u * t * control[0] + t * t * to[0],
      u * u * from[1] + 2 * u * t * control[1] + t * t * to[1],
    ];
  });
}

function signedArea(ring: Point[]): number {
  return ring.reduce((sum, [x, y], i) => {
    const [nx, ny] = ring[(i + 1) % ring.length] ?? [x, y];
    return sum + x * ny - nx * y;
  }, 0);
}

/** A curved limb of even width, wound clockwise so the nonzero fill adds it to the body. */
function limb(line: Point[], width: number): string {
  const left: Point[] = [];
  const right: Point[] = [];
  line.forEach(([x, y], i) => {
    const [ax, ay] = line[Math.max(0, i - 1)] ?? [x, y];
    const [bx, by] = line[Math.min(line.length - 1, i + 1)] ?? [x, y];
    const length = Math.hypot(bx - ax, by - ay);
    const nx = (-(by - ay) / length) * (width / 2);
    const ny = ((bx - ax) / length) * (width / 2);
    left.push([x + nx, y + ny]);
    right.push([x - nx, y - ny]);
  });
  const ring = [...left, ...right.reverse()];
  if (signedArea(ring) < 0) ring.reverse();
  return `M${ring.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}Z`;
}

/**
 * The ant (decision D23): a round head with two ball-tipped antennae, front view, no body. The
 * head is the largest subpath, so the engine seats the eyes on it.
 */
export const ant: AvatarDefinition = {
  version: 1,
  id: "ant",
  name: "Ant",
  body: {
    path: [
      bothSides((s) => limb(quadratic([atSide(s, 11), 33], [atSide(s, 14), 18], [atSide(s, 23), 15]), 5)),
      bothSides((s) => ball(atSide(s, 24), 15, 6)),
      ball(50, 57, 32, 29),
    ].join(""),
  },
  eyes: { x: 50, y: 56, spacing: 21, scale: 1.4 },
};
