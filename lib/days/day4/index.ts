import { eg, eg2, input } from './input';
import { chunk, cleanAndParse, generateArray, sumOf } from '../../utils';
import { Day } from '..';

export const meta: Day['meta'] = {};

function chunkString(str: string, size: number): string[][] {
  return chunk(Array.from(str), size);
}

function part1TestLength(str: string, len: number): boolean {
  const chunks = chunkString(str, len);
  const accumulator = generateArray(len, () => new Set<string>());
  for (const chunk of chunks) {
    for (let i = 0; i < chunk.length; i++) {
      if (chunk[i] !== "?") {
        accumulator[i].add(chunk[i]);
      }
    }
  }

  return accumulator.every(set => set.size <= 1);
}

function part1FindMin(str: string): number {
  const { length } = str;

  for (let len = 1; len <= length; len++) {
    if (part1TestLength(str, len)) {
      return len;
    }
  }
  return -1;
}

export function part1() {
  const barcodes = cleanAndParse(input);

  const mins = barcodes.map(part1FindMin);

  return sumOf(mins);
}

export function part2() {
  const barcode = cleanAndParse(input).join('');


  return part1FindMin(barcode);
}

export const answers = [
  8066,
  1959,
];
