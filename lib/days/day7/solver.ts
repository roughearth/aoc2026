// Written by Claude code following a prompt to produce a solver for 2D vector equations

// Exact solver for 2D-vector unknowns built from three equation kinds:
//   fixed:    X = K
//   offset:   X - Y = K
//   midpoint: 2X - Y - Z = 0      (X is the midpoint of Y and Z)
//
// Inputs K are integers. Solutions may be fractions; they are found exactly.
//
// How: the elimination is done three times, each modulo a different prime just under 2^31,
// where all arithmetic is exact in ordinary JS numbers. Each solved value is then rebuilt
// from its three remainders (Chinese remainder theorem) and turned back into the fraction
// it stands for (rational reconstruction). Finally every equation is checked with exact
// fraction arithmetic. Numerators and denominators can be up to about 7·10^13.
//
// It solves whatever the equations pin down:
//  - unknowns with a unique value go in `values` (as numbers) and `exact` (as fractions);
//  - unknowns the equations leave free are listed in `undetermined`;
//  - an equation that contradicts earlier ones is skipped and listed in `conflicts`.
// The coefficients are plain numbers, so x and y share one elimination: both components
// are carried along as two right-hand-side columns.
//
// Needs BigInt (TypeScript target ES2020 or later).

export type Vec2 = [number, number];

export type Equation =
  | { kind: "fixed"; x: string; k: Vec2 }
  | { kind: "offset"; x: string; y: string; k: Vec2 }
  | { kind: "midpoint"; x: string; y: string; z: string };

/** An exact fraction num/den in lowest terms, den > 0. */
export interface Rational { num: bigint; den: bigint }

export interface SolveResult {
  /** Unknowns the equations pin down, as ordinary numbers (e.g. [3.5, -2]). */
  values: Map<string, Vec2>;
  /** The same unknowns as exact fractions. */
  exact: Map<string, [Rational, Rational]>;
  /** Unknowns the equations do not pin down. */
  undetermined: string[];
  /** Equations skipped because they contradict equations listed before them. */
  conflicts: string[];
}

export class SolveError extends Error { }

// ---------------------------------------------------------------------------
// Arithmetic modulo a prime p < 2^31

const PRIMES = largestPrimesBelow(2 ** 31, 3);

function largestPrimesBelow(limit: number, count: number): number[] {
  const found: number[] = [];
  for (let c = limit - 1; found.length < count; c -= 2) {
    let prime = true;
    for (let d = 3; d * d <= c; d += 2) if (c % d === 0) { prime = false; break; }
    if (prime) found.push(c);
  }
  return found;
}

// a·b mod p, split so no intermediate exceeds 2^53 (exact in a JS number).
const mulMod = (a: number, b: number, p: number): number =>
  (((a * Math.floor(b / 65536)) % p) * 65536 + a * (b % 65536)) % p;
const modP = (v: number, p: number): number => ((v % p) + p) % p;

function inverseMod(a: number, p: number): number {
  let result = 1; // Fermat: a^(p−2) ≡ a^(−1) (mod p)
  for (let e = p - 2; e > 0; e = Math.floor(e / 2)) {
    if (e % 2 === 1) result = mulMod(result, a, p);
    a = mulMod(a, a, p);
  }
  return result;
}

interface SignedRow { terms: [number, number][]; rhs: Vec2 }
interface Elimination { rows: Float64Array[]; pivotRow: Int32Array; conflicts: number[] }

/** Gauss–Jordan elimination mod p. Columns 0..n−1 are unknowns; n and n+1 hold the x and y right-hand sides. */
function eliminate(input: SignedRow[], n: number, p: number): Elimination {
  const W = n + 2;
  const sub = (target: Float64Array, source: Float64Array, f: number) => {
    for (let k = 0; k < W; k++) {
      if (source[k] !== 0) target[k] = modP(target[k] - mulMod(f, source[k], p), p);
    }
  };

  // Forward phase: echelon form. Each row's first nonzero entry (its pivot) is 1.
  const rows: Float64Array[] = [];
  const pivotRow = new Int32Array(n).fill(-1);
  const conflicts: number[] = [];
  input.forEach((sr, eqIndex) => {
    const row = new Float64Array(W);
    for (const [j, c] of sr.terms) row[j] += c;
    row[n] = sr.rhs[0];
    row[n + 1] = sr.rhs[1];
    for (let k = 0; k < W; k++) if (row[k] !== 0) row[k] = modP(row[k], p);

    // Remove existing pivot columns, left to right. A pivot row is zero left of its pivot,
    // so this only adds entries further right, which the scan reaches later.
    for (let j = 0; j < n; j++) {
      if (row[j] !== 0 && pivotRow[j] >= 0) sub(row, rows[pivotRow[j]], row[j]);
    }
    let lead = -1;
    for (let j = 0; j < n; j++) if (row[j] !== 0) { lead = j; break; }
    if (lead < 0) {
      // 0 = 0: repeats earlier equations. 0 = nonzero: contradicts them.
      if (row[n] !== 0 || row[n + 1] !== 0) conflicts.push(eqIndex);
      return;
    }
    const s = inverseMod(row[lead], p);
    for (let k = 0; k < W; k++) if (row[k] !== 0) row[k] = mulMod(row[k], s, p);
    pivotRow[lead] = rows.length;
    rows.push(row);
  });

  // Back phase: clear each pivot column from the rows above it, right to left.
  const rowLead = new Int32Array(rows.length);
  for (let j = 0; j < n; j++) if (pivotRow[j] >= 0) rowLead[pivotRow[j]] = j;
  for (let c = n - 1; c >= 0; c--) {
    if (pivotRow[c] < 0) continue;
    const src = rows[pivotRow[c]];
    for (let r = 0; r < rows.length; r++) {
      if (rowLead[r] < c && rows[r][c] !== 0) sub(rows[r], src, rows[r][c]);
    }
  }
  return { rows, pivotRow, conflicts };
}

// ---------------------------------------------------------------------------
// Rebuilding a fraction from its remainders

const MODULUS = PRIMES.reduce((m, p) => m * BigInt(p), 1n);
const BOUND = bigSqrt(MODULUS / 2n); // |num| and den must not exceed this (≈ 7·10^13)

function bigSqrt(v: bigint): bigint {
  let x = BigInt(Math.floor(Math.sqrt(Number(v))));
  while (x * x > v) x--;
  while ((x + 1n) * (x + 1n) <= v) x++;
  return x;
}
const bigMod = (a: bigint, m: bigint): bigint => ((a % m) + m) % m;
const bigGcd = (a: bigint, b: bigint): bigint => {
  a = a < 0n ? -a : a;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
};

/** The value u (0 ≤ u < MODULUS) whose remainder mod PRIMES[i] is residues[i]. */
function combine(residues: number[]): bigint {
  let x = BigInt(residues[0]);
  let m = BigInt(PRIMES[0]);
  for (let i = 1; i < PRIMES.length; i++) {
    const p = PRIMES[i];
    const t = mulMod(modP(residues[i] - Number(x % BigInt(p)), p), inverseMod(Number(m % BigInt(p)), p), p);
    x += m * BigInt(t);
    m *= BigInt(p);
  }
  return x;
}

/** The fraction num/den with |num|, den ≤ BOUND and num ≡ u·den (mod MODULUS), or null. */
function reconstruct(u: bigint): Rational | null {
  let [r0, r1] = [MODULUS, u];
  let [t0, t1] = [0n, 1n];
  while (r1 > BOUND) {
    const q = r0 / r1;
    [r0, r1] = [r1, r0 - q * r1];
    [t0, t1] = [t1, t0 - q * t1];
  }
  let [num, den] = [r1, t1];
  if (den < 0n) [num, den] = [-num, -den];
  if (den === 0n || den > BOUND || bigGcd(num, den) !== 1n) return null;
  return { num, den };
}

// ---------------------------------------------------------------------------

export function solveVec2(equations: Equation[]): SolveResult {
  // Number the unknowns, validate inputs, and write each equation as signed terms.
  const index = new Map<string, number>();
  const names: string[] = [];
  const id = (name: string): number => {
    let i = index.get(name);
    if (i === undefined) {
      i = names.length;
      index.set(name, i);
      names.push(name);
    }
    return i;
  };
  const signed: SignedRow[] = equations.map((e) => {
    if (e.kind !== "midpoint" && !e.k.every(Number.isSafeInteger)) {
      throw new SolveError(`${describe(e)}: values must be integers.`);
    }
    if (e.kind === "fixed") return { terms: [[id(e.x), 1]], rhs: e.k };
    if (e.kind === "offset") return { terms: [[id(e.x), 1], [id(e.y), -1]], rhs: e.k };
    return { terms: [[id(e.x), 2], [id(e.y), -1], [id(e.z), -1]], rhs: [0, 0] };
  });
  const n = names.length;

  const runs = PRIMES.map((p) => eliminate(signed, n, p));

  // All primes must agree on the structure. They do unless a prime happens to divide
  // one of the system's determinants, which is vanishingly unlikely.
  const [first] = runs;
  for (const r of runs) {
    if (r.pivotRow.some((v, j) => (v < 0) !== (first.pivotRow[j] < 0)) ||
      r.conflicts.join() !== first.conflicts.join()) {
      throw new SolveError("Internal check failed: the elimination runs disagree.");
    }
  }

  // An unknown is determined if its row has no entry in any free (non-pivot) column.
  const free: number[] = [];
  for (let j = 0; j < n; j++) if (first.pivotRow[j] < 0) free.push(j);

  const exact = new Map<string, [Rational, Rational]>();
  const undetermined: string[] = [];
  const tooBig: string[] = [];
  for (let j = 0; j < n; j++) {
    const r = first.pivotRow[j] >= 0 ? first.rows[first.pivotRow[j]] : null;
    if (!r || !free.every((f) => r[f] === 0)) {
      undetermined.push(names[j]);
      continue;
    }
    const comps = [0, 1].map((c) =>
      reconstruct(combine(runs.map((run) => run.rows[run.pivotRow[j]][n + c])))
    );
    if (!comps[0] || !comps[1]) tooBig.push(names[j]);
    else exact.set(names[j], [comps[0], comps[1]]);
  }
  if (tooBig.length > 0) {
    throw new SolveError(
      `Numerator or denominator too large to recover for: ${tooBig.slice(0, 10).join(", ")}` +
      `${tooBig.length > 10 ? ", …" : ""}.`
    );
  }

  // Exact check: every non-conflicting equation whose unknowns are all solved must hold.
  const conflicted = new Set(first.conflicts);
  const failed: string[] = [];
  equations.forEach((e, eqIndex) => {
    if (conflicted.has(eqIndex)) return;
    const X = exact.get(e.x);
    const Y = e.kind !== "fixed" ? exact.get(e.y) : undefined;
    const Z = e.kind === "midpoint" ? exact.get(e.z) : undefined;
    for (let c = 0; c < 2; c++) {
      let ok = true;
      if (e.kind === "fixed") {
        ok = !X || X[c].num === BigInt(e.k[c]) * X[c].den;
      } else if (e.kind === "offset") {
        if (X && Y) {
          const [x, y] = [X[c], Y[c]];
          ok = x.num * y.den - y.num * x.den === BigInt(e.k[c]) * x.den * y.den;
        }
      } else if (X && Y && Z) {
        const [x, y, z] = [X[c], Y[c], Z[c]];
        ok = 2n * x.num * y.den * z.den - y.num * x.den * z.den - z.num * x.den * y.den === 0n;
      }
      if (!ok) { failed.push(describe(e)); return; }
    }
  });
  if (failed.length > 0) {
    throw new SolveError(
      `Internal check failed: ${failed.length} equation(s) do not hold, e.g. ${failed.slice(0, 5).join("; ")}.`
    );
  }

  const values = new Map<string, Vec2>();
  for (const [name, [x, y]] of exact) values.set(name, [toNumber(x), toNumber(y)]);
  return { values, exact, undetermined, conflicts: first.conflicts.map((i) => describe(equations[i])) };
}

/** A fraction as an ordinary number. */
export function toNumber(r: Rational): number {
  return Number(r.num) / Number(r.den);
}

/** A fraction as text: "7/2", "-3", "0". */
export function formatRational(r: Rational): string {
  return r.den === 1n ? `${r.num}` : `${r.num}/${r.den}`;
}

function describe(e: Equation): string {
  return e.kind === "fixed" ? `${e.x} = [${e.k}]`
    : e.kind === "offset" ? `${e.x} - ${e.y} = [${e.k}]`
      : `2${e.x} - ${e.y} - ${e.z} = 0`;
}

