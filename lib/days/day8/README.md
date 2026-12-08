# Day 8

I could tell what was coming for part 2, but went ahead with brute force for part 1 anyway.

Even with half the zeros, brute force took over 30sec. It looks like brute force might be `O(f(m))` on the start position. We need something that is `O(f(n))` on the password length, or at least `O(f(n)logm)` to limit the damage cause by the huge starting position.

## Description of the approach for part 2
Deduce the letter at index `i` by recursively tracing back which part of the sequence it came from.

`L`, the length of the sequence after `n` steps is `S + (n * (n + 1) / 2)`, where `S` is the initial seed length.

So the number of previous complete steps `p` for index `i` is solving `S + (p * (p + 1) / 2) <= i`.

```
p = floor((sqrt(1 + 8 * (i - s)) - 1) / 2)
```

Then reverse that to the number of characters `c` after those previous `p` steps, `c = s + (p * (p + 1) / 2)`, and deduce `d`, the subindex within the `p+1`th step, `d = i - c`. We now know that index `i` is the `d`th character of the `p+1`th step, which in turn means it's the `(p+1) + (p+1) - d`th character of the sequence.

There's an edge case when `d=0` which happens when `i` is the exact end of `p+1` steps. if this case, `i` is the `p`th character of the `p`th step. which evaluates to the `p`th character of the sequence.

Recursion terminates when `i` falls within the initial seed, i.e., when `i <= s`. At that point, the character at index `i` is simply the `i`th character of the seed.

That feels like `O(nlogm)`, maybe, where `n` is the password length and `m` is the start position.

