import { eg, eg2, input } from './input';
import { cleanAndParse, combinationsOf } from '../../utils';
import { Day } from '..';

export const meta: Day['meta'] = {};

function toGrid(src: string) {
  const rows = src.split('\n');
  const width = rows[0].length;
  const height = rows.length;
  return { rows, width, height };
}

function countSquaresPt1(src: string) {
  let found = 0;
  const { rows, width, height } = toGrid(src);
  for (let r = 0; r < height - 1; r++) {
    for (let c = 0; c < width - 1; c++) {
      const maxSize = Math.min(width - c, height - r);
      for (let s = 1; s < maxSize; s++) {
        // console.log(`Checking cell at row ${r}, col ${c}, maxSize ${maxSize}, size ${s}`);
        if (
          (rows[r][c] === '#') &&
          (rows[r + s][c + s] === '#') &&
          (rows[r + s][c] === '#') &&
          (rows[r][c + s] === '#')
        ) {
          found++;
        }
      }
    }
  }
  return found;
}

const getOtherCorners = ([p, q]: [number, number], [r, s]: [number, number]) => {
  return [
    [(p + q + r - s) / 2, (q + r + s - p) / 2],
    [(p + r + s - q) / 2, (p + q + s - r) / 2],
  ];
};

function isIndex(v: number, max: number) {
  return v >= 0 && v < max && Number.isInteger(v);
}

function countSquaresPt2(src: string) {
  const { rows, width, height } = toGrid(src);
  const trees: [number, number][] = [];
  const found: Set<string> = new Set();

  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (rows[r][c] === '#') {
        trees.push([r, c]);
      }
    }
  }

  for (const [a, b] of combinationsOf(trees, 2)) {
    const [c, d] = getOtherCorners(a, b);

    const candidate = [a, b, c, d].toSorted((x, y) => x[0] - y[0] || x[1] - y[1]);

    if (candidate.every(([r, c]) => isIndex(r, height) && isIndex(c, width) && rows[r][c] === '#')) {
      found.add(JSON.stringify(candidate));
    }
  }

  return found.size;
}

function testExamples(src: [number, string[]][], countFn: (pattern: string) => number) {
  const failed: string[] = [];
  for (const [n, patterns] of src) {
    for (const pattern of patterns) {
      const count = countFn(pattern);
      if (n !== count) {
        failed.push(`Expected: ${n}, Actual: ${count}`);
      }
    }
  }

  if (failed.length > 0) {
    console.log(`✖ ${failed.length} failed examples`);
  }
  else {
    console.log(`✔ All examples passed`);
  }
}

export function part1() {
  testExamples(eg, countSquaresPt1);

  return countSquaresPt1(input);
}

export function part2() {
  testExamples(eg2, countSquaresPt2);

  return countSquaresPt2(input);
}

export const answers = [
  394,
  1968,
];
