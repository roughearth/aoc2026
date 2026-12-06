import { eg, input } from './input';
import { cleanAndParse } from '../../utils';
import { Day } from '..';
import { dijkstraFrom } from '../../utils/dijkstra';

export const meta: Day['meta'] = {};

function buildLightMap({ src, anchors, target }: { anchors: { id: number, x: number, y: number }[], src: string, target?: string }) {
  const parsed = cleanAndParse(src, line => {
    const [from, toSrc] = line.split('-');
    const to = toSrc.split(',');

    return { from, to };
  });

  const lightMap = new Map<string, string[]>();

  const connect = (from: string, to: string) => {
    if (!lightMap.has(from)) {
      lightMap.set(from, []);
    }
    lightMap.get(from)!.push(to);
  };

  for (const { from, to } of parsed) {
    for (const t of to) {
      connect(from, t);
      connect(t, from);
    }
  }

  return { lightMap, anchors, target };
}

function listManhattanCircle(cx: number, cy: number, radius: number) {
  const points = new Set<string>(); // use a set to dedupe
  for (let dx = 0; dx <= radius; dx++) {
    const dy = radius - dx;
    points.add(`${cx + dx},${cy + dy}`);
    points.add(`${cx + dx},${cy - dy}`);
    points.add(`${cx - dx},${cy + dy}`);
    points.add(`${cx - dx},${cy - dy}`);
  }
  return points;
}

export function part1() {
  const { lightMap } = buildLightMap(input);

  const corners = Array.from(lightMap.entries())
    .filter(([key, value]) => value.length === 2);

  const graphs = corners.map(c => {
    const graph = dijkstraFrom(c[0], l => lightMap.get(l!)!.map(n => [n, 1]));
    return graph.cover();
  });

  const distances = new Map<string, Set<number>>();

  for (const corner of graphs) {
    for (const [light, [distance]] of corner) {
      if (!distances.has(light)) {
        distances.set(light, new Set());
      }
      distances.get(light)!.add(distance);
    }
  }

  const centre = Array.from(distances.entries())
    .filter(([light, dists]) => dists.size === 1)
    .map(([light]) => light);

  return centre[0];
}

export function part2() {
  const { lightMap, anchors, target } = buildLightMap(input);
  const graph = dijkstraFrom(target, l => lightMap.get(l!)!.map(n => [n, 1]));

  const cover = graph.cover();
  const circles = anchors.map(({ id, x, y }) => {
    const distance = cover.get(id.toString())![0];
    return listManhattanCircle(x, y, distance);
  });

  const found = new Set<string>();
  for (const circle of circles) {
    for (const point of circle) {
      if (circles.every(c => c.has(point))) {
        found.add(point);
      }
    }
  }

  return Array.from(found).toSorted()[4]; // hmm!
}

export const answers = [
  "1631",
  "33,50",
];
