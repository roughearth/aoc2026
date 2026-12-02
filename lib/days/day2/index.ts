import { eg, input } from './input';
import { cleanAndParse } from '../../utils';
import { Day } from '..';

export const meta: Day['meta'] = {};

const indexMap = new Map<string, number>("roygbv".split("").map((c, i) => [c, i]));
const sortMap = new Map<string, number>("oygbvr".split("").map((c, i) => [c, i]));

function nextPosition(c: string, currentPosition: number) {
  const idx = indexMap.get(c);
  if (idx === undefined) throw new Error(`Invalid color: ${c}`);

  const cdx = currentPosition % 6;
  let base = Math.floor(currentPosition / 6);
  if (cdx >= idx) {
    base++;
  }
  return base * 6 + idx;
}

export function part1() {
  const src = input;

  let pos = 0;

  const prog = src.split("");
  for (const c of prog) {
    pos = nextPosition(c, pos);
    console.log(`Current char: ${c}, Current position: ${pos}`);
  }

  return pos;
}

export function part2() {
  const src = input;

  let pos = 0;

  const prog = src.split("").toSorted((a, b) => (sortMap.get(b) ?? 0) - (sortMap.get(a) ?? 0));
  console.log(prog)
  for (const c of prog) {
    pos = nextPosition(c, pos);
    console.log(`Current char: ${c}, Current position: ${pos}`);
  }

  return pos;
}

export const answers = [
  3798,
  6313,
];
