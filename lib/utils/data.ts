export function cleanAndParse<T = string>(
  input: string,
  parse: (s: string, i: number) => T = (s) => (s as unknown as T),
  {separator = "\n"}: {separator?: string} = {}
) {
  return input
    .trim()
    .split(separator)
    .map(
      (line, i) => parse(line.trim(), i)
    );
}

export function indexify<T>(
  items: T[],
  key: (i: T) => string
): Record<string, T> {
  return items.reduce((o, b) => {
    o[key(b)] = b;
    return o;
  }, {} as Record<string, T>);
}

export function indexifyAsMap<T, S>(
  items: T[],
  key: (i: T) => S
): Map<S, T> {
  return items.reduce((o, b) => {
    o.set(key(b), b);
    return o;
  }, new Map<S, T>());
}

export function uniqueQueue<T>(key: (i: T) => string = i => `${i}`, items: T[] = []) {
  const map = new Map<string, T>();
  const queue: T[] = [];

  function push(item: T) {
    const k = key(item);
    if (!map.has(k)) {
      map.set(k, item);
      queue.push(item);
    }
  }

  items.forEach(push);

  return {
    push,
    pop() {
      const item = queue.shift();
      if (item) {
        const k = key(item);
        map.delete(k);
      }
      return item;
    },
    isEmpty() {
      return map.size === 0;
    },
    has(item: T) {
      return map.has(key(item));
    },
    get size() {
      return map.size;
    },
  };
}

export function timeAndRun<T extends string | number>(fn: () => T ): [result: T, duration: number] {
  const then = performance.now();
  const result = fn();
  const now = performance.now();

  return [
    result,
    Number((now - then).toFixed(2))
  ];
}
