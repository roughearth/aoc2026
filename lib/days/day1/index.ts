import { eg, input } from './input';
import { cleanAndParse, productOf } from '../../utils';
import { Day } from '..';

export const meta: Day['meta'] = {};

function runPart(src: string, sorter: (a: [number, number], b: [number, number]) => number) {
  const data = cleanAndParse(src, (row) => Number(row));
  const count = new Map<number, number>();

  for (const item of data) {
    count.set(item, (count.get(item) ?? 0) + 1);
  }

  const values = Array.from(count.entries())
    .toSorted(sorter)
    .slice(0, 3)
    .map(([key, value]) => key);

  return productOf(values);
}

export function part1() {
  return runPart(input, (a, b) => b[1] - a[1]);
}

export function part2() {
  return runPart(input, (a, b) => a[1] - b[1]);
}

export const answers = [
  134626765,
  220355787,
];
