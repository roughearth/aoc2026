import { eg, input } from './input';
import { cleanAndParse, SafetyNet, sumOf } from '../../utils';
import { Day } from '..';

export const meta: Day['meta'] = {};

function button(command: string, display: string): string {
  let output = display;

  if (command === '[bksp]') {
    output = output.slice(0, -1);
    if (output === '') {
      output = '0';
    }
  }

  if (command === '[oct]') {
    output = parseInt(output, 10).toString(8);
  }

  // [A]
  else if (command.match(/^\[\d+\]$/)) {
    const num = command.slice(1, -1);
    if (output === '0') {
      output = num;
    } else {
      output += num;
    }
  }

  // [*A]
  else if (command.match(/^\[\*\d+\]$/)) {
    const num = command.slice(2, -1);
    output = `${Number(output) * Number(num)}`;
  }

  // [/A]
  else if (command.match(/^\[\/\d+\]$/)) {
    const num = command.slice(2, -1);
    output = `${Math.floor(Number(output) / Number(num))}`;
  }

  // [A->B]
  else if (command.match(/^\[\d+->\d+\]$/)) {
    const [from, to] = command.slice(1, -1).split('->');
    output = output.replaceAll(from, to);
  }

  if (output.length > 4) {
    return display;
  }

  return output;
}

export function part1() {
  const commands = input.split(" ");

  const found = new Set<string>(["0"]);

  for (const command1 of commands) {
    const display1 = button(command1, "0");
    found.add(display1);

    for (const command2 of commands) {
      const display2 = button(command2, display1);
      found.add(display2);

      for (const command3 of commands) {
        const display3 = button(command3, display2);
        found.add(display3);
      }
    }
  }

  return sumOf([...found].map(Number));
}

export function part2() {
  const commands = input.split(" ");
  const found = new Set<string>();
  const queue: [string, string][] = [];

  const carryOn = (display: string) => {
    found.add(display);
    for (const command of commands) {
      queue.push([display, command]);
    }
  }

  carryOn("0");

  while (queue.length > 0) {
    const [display, command] = queue.shift()!;
    const newDisplay = button(command, display);
    if (!found.has(newDisplay)) {
      carryOn(newDisplay);
    }
  }

  return sumOf([...found].map(Number));
}

export const answers = [
  27045,
  40365486,
];
