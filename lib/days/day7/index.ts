import { eg, input } from './input';
import { cleanAndParse, SafetyNet } from '../../utils';
import { Day } from '..';
import { Equation, solveVec2 } from './solver';

export const meta: Day['meta'] = {};

type BaseInstruction = {
  location: string;
  src: string;
};

type AtInstruction = BaseInstruction & {
  type: 'at';
  x: number;
  y: number;
};
type BetweenInstruction = BaseInstruction & {
  type: 'between';
  a: string;
  b: string;
};
type RelativeInstruction = BaseInstruction & {
  type: 'relative';
  dx: number;
  dy: number;
  ref: string;
};
type Instruction = AtInstruction | BetweenInstruction | RelativeInstruction;
type Location = {
  x: number;
  y: number;
};

function parseInstruction(src: string): Instruction {
  const [location, rest] = src.split(' is ');

  if (rest.startsWith('at ')) {
    const [x, y] = rest.slice(3).split(',').map(Number);
    return { location, src, type: 'at', x, y };
  }
  else if (rest.startsWith('between ')) {
    const [a, b] = rest.slice(8).split(' and ');
    return { location, src, type: 'between', a, b };
  }
  else {
    const [dx, dy] = rest.split(' from ')[0].split(',').map(Number);
    const ref = rest.split(' from ')[1];
    return { location, src, type: 'relative', dx, dy, ref };
  }
}

function getLocationRecursive(location: string, instructionMap: Map<string, Instruction>): Location {
  const ins = instructionMap.get(location);
  if (!ins) {
    throw new Error(`No instruction for location ${location}`);
  }

  if (ins.type === 'at') {
    return { x: ins.x, y: ins.y };
  }

  if (ins.type === 'between') {
    const aLoc = getLocationRecursive(ins.a, instructionMap);
    const bLoc = getLocationRecursive(ins.b, instructionMap);
    return { x: (aLoc.x + bLoc.x) / 2, y: (aLoc.y + bLoc.y) / 2 };
  }

  if (ins.type === 'relative') {
    const refLoc = getLocationRecursive(ins.ref, instructionMap);
    return { x: refLoc.x + ins.dx, y: refLoc.y + ins.dy };
  }

  throw new Error(`Unknown instruction type for location ${location}`);
}

export function part1() {
  const instructions = cleanAndParse(input).map(parseInstruction);
  const instructionMap = new Map(instructions.map(ins => [ins.location, ins]));

  const { x, y } = getLocationRecursive("SHOVEL", instructionMap)

  return [x, y].join();
}

function parseEquation(src: string): Equation {
  const [x, rest] = src.split(' is ');

  if (rest.startsWith('at ')) {
    const [k1, k2] = rest.slice(3).split(',').map(Number);
    return { kind: 'fixed', x, k: [k1, k2] };
  }
  else if (rest.startsWith('between ')) {
    const [y, z] = rest.slice(8).split(' and ');
    return { kind: 'midpoint', x, y, z };
  }
  else {
    const [d1, d2] = rest.split(' from ')[0].split(',').map(Number);
    const y = rest.split(' from ')[1];
    return { kind: 'offset', x, y, k: [d1, d2] };
  }
}

export function part2(net: SafetyNet) {
  const equations = cleanAndParse(input).map(parseEquation);

  const results = solveVec2(equations);

  const [x, y] = results.exact.get("X")!.map(r => Number(r.num) / Number(r.den));

  return [x, y].join();
}

export const answers = [
  "14478,11722",
  "15654,19830",
];
