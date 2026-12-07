# Day 7

Part2 - meh! Had to resort to the subreddit for a hint, by which time I had lost the motivation to spend hours implementing a gaussian elimination solver, so I got Claude Code to do that.

On the plus side, I got to use some of my degree Maths, and learned another algorithm application.

Should probably make a generic solver for systems of linear equations.


```
Write a self-contained TypeScript function (no dependencies) that solves a system of
simultaneous linear equations with several hundred unknowns.

Unknowns:
- Each unknown has a string name and is a 2D vector [x, y].

Equations (I parse these from my source data):
- Only three kinds:
  1. fixed:    X = K            (K is a 2D vector)
  2. offset:   X - Y = K        (K is a 2D vector)
  3. midpoint: 2X - Y - Z = 0   (X is the midpoint of Y and Z)
- All K values are integers.

Solutions:
- Solutions may be fractions; return them exactly (numerator/denominator) as well as
  ordinary numbers.
- There may be more unknowns than equations: solve whatever the equations pin down,
  and list the unknowns they leave undetermined.
- If an equation contradicts earlier ones, skip it, keep solving, and list it as a
  conflict.

Errors:
- Throw clear errors for bad input, such as non-integer or out-of-range values, and
  for results too large to recover exactly.

```