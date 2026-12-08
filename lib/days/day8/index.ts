import { eg, input } from './input';
import { cleanAndParse } from '../../utils';
import { Day } from '..';

export const meta: Day['meta'] = {};

export function part1() {
  const { seed, passwordStart, passwordLength } = input;

  let s = Array.from(seed);
  let n = 1;
  const targetLength = passwordStart + passwordLength;

  while (s.length < targetLength) {
    const src = s.slice(n - 1, 2 * n - 1);
    s = s.concat(src.toReversed());

    n++
  }

  return s.slice(passwordStart - 1, targetLength - 1).join('');
}

function getPreviousIndex(index: number, seedLength: number) {
  const previousSteps = Math.floor((Math.sqrt(1 + 8 * (index - seedLength)) - 1) / 2);
  const previousLength = seedLength + (previousSteps * (previousSteps + 1)) / 2;
  const subIndex = index - previousLength;

  if (subIndex === 0) {
    return previousSteps;
  }

  return 2 * (previousSteps + 1) - subIndex;
}

function findSeedIndex(index: number, seedLength: number) {
  while (index > seedLength) {
    index = getPreviousIndex(index, seedLength);
  }

  return index - 1;
}

export function part2() {
  const { seed, passwordStart: srcStart, passwordLength } = input;

  const passwordStart = srcStart + 100_000_000_000_000;

  const passwordIndices = Array.from({ length: passwordLength }, (_, i) => {
    return findSeedIndex(passwordStart + i, seed.length);
  });

  return passwordIndices.map(i => seed[i]).join('');
}


export const answers = [
  "jgbgqwfjgqnkfwbg",
  "kfjqgbwnkffwqgbw",
];
