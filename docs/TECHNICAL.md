# Technical README

Depth for the reader auditing or extending this repository. The primary
narrative is in [README.md](../README.md) / [README_ES.md](../README_ES.md).

---

## 1. Repository and deployment architecture

One repository, four Vercel projects. Each project sets a different **root
directory** and is otherwise independent — a redeploy of one piece cannot break
another.

| Vercel project | Root directory | Build |
|---|---|---|
| `tres-experiencias-para-pensar` (portal) | `portal` | none — static `index.html` |
| `el-ultimo-museo` | `experiencias/el-ultimo-museo` | `npm install` + `node build.mjs` |
| piece 2 | `experiencias/<slug>` | to be defined |
| piece 3 | `experiencias/<slug>` | to be defined |

The pieces share a shape rather than a framework: each builds to a single
self-contained HTML file with no runtime network dependency. There is no shared
package, no workspace root, and no cross-piece import. That is deliberate — the
coupling cost of a shared toolchain is not worth paying for four static pages,
and it keeps each piece independently readable and independently deployable.

Build contract for a piece, if you add one: a `vercel.json` in its directory
declaring `buildCommand` and `outputDirectory`, producing an `index.html` in that
output directory. `el-ultimo-museo` copies its generated `museo.html` to
`public/index.html`; `museo.html` and `public/` are gitignored, so the committed
tree holds only sources.

Headers set per piece via `vercel.json`: `X-Content-Type-Options: nosniff`,
`Referrer-Policy: no-referrer`, and a `Permissions-Policy` denying geolocation,
camera and microphone. No Content-Security-Policy is set: the single-file build
inlines its own script, styles and `data:` fonts, so any useful CSP would need
`'unsafe-inline'` for both script and style and would assert less than it appears
to. This is a stated choice, not an oversight.

---

## 2. El último museo — belief engine

Source: [`experiencias/el-ultimo-museo/src/motor.mjs`](../experiencias/el-ultimo-museo/src/motor.mjs).
Piece-level documentation, in Spanish: [`LEEME.md`](../experiencias/el-ultimo-museo/LEEME.md).

### 2.1 Scoring

Each curator holds, per question, an **integer** score per hypothesis, in
decibans (10 db = odds of 10 to 1). A curator *asserts* a hypothesis only when it
leads the runner-up by `FIRME = 10` decibans; below that it has a preference but
asserts nothing.

Non-integer weights are rejected at accumulation time
(`throw new Error('Peso no entero en …')`), not merely discouraged.

### 2.2 Museum conclusion

`concluir()` drops recused curators from the electorate, then:

- all remaining curators assert the same hypothesis → `firme`
- a strict majority assert it → `mayoria`
- otherwise → `disputa`, and the wall says the museum does not know

### 2.3 Four mechanisms that make the conclusion move

- **Exhibits undermine exhibits.** An active exhibit can list `socava: [ids]`.
  An undermined exhibit is not zeroed: if it declares `siSocavada`, that
  alternative weight table is used instead — for some curators, learning that a
  testimony was fiction makes it weigh *more*.
- **Unconceived hypotheses.** A hypothesis carrying `abiertaPor` does not exist,
  and receives no score, until that exhibit is active.
- **Recusal.** An exhibit can recuse a named curator from a named question. That
  curator stops counting toward the majority for that question only.
- **Order independence.** Scores are integers accumulated by addition, so the
  conclusion is invariant under exhibit ordering. What *does* depend on the
  visit order is the errata sheet — the record of what the museum said before.

### 2.4 The unanswerable room

Room 7 contains no hand-written "cannot be answered". It contains a dependency
graph (`DEPENDENCIAS`) and a resolver (`resolver()`) that walks it:

```
reconocerian → testimonio → testigo → descripcion → reconocerian
```

`resolver()` detects that it has re-entered a node already on the path and
returns `{ estado: 'indeterminado', ciclo }`. The room reports indeterminacy
because the resolver reports it. Supplying a trustworthy `descripcion` value
would break the cycle and the room would answer — the test suite asserts both
directions.

### 2.5 Room 6 — one-time pad

`ensobrar()` XORs the typed text, zero-padded to a fixed `SOBRE = 1120` bytes,
with 1120 bytes from `crypto.getRandomValues`, then zeroes the plaintext, the
encoded bytes and the key. The ciphertext is therefore consistent with every
message of at most 1120 bytes, including the empty one. Information-theoretic,
with the standard conditions and the standard caveats — see §4.

---

## 3. Evidence

`npm test` in `experiencias/el-ultimo-museo` runs 11 tests
([`test/motor.test.mjs`](../experiencias/el-ultimo-museo/test/motor.test.mjs)).
Several of them enumerate the full state space: all 256 combinations of the eight
drawers open or closed. Over that enumeration they assert:

- every reachable conclusion key has wall text written for it — no state can
  produce a conclusion the museum has no words for
- in room 3, at least two curators remain firm on *different* answers in every
  state — the disagreement cannot be collapsed by any drawer sequence
- the museum starts wrong, and unanimous, and is correctable
- room 7 yields a cycle, and stops yielding one when a trustworthy description
  is supplied
- any envelope is consistent with any message within the size bound, and
  `ensobrar` zeroes its key

Order independence is tested by sampling, not by exhaustion: 200 seeded random
permutations of the eight drawers, asserting an identical conclusion object for
every question. The 8! orderings are not all enumerated; the property follows
from integer addition being commutative, and the test guards against a
regression that would break that, not against an untested corner.

What this licenses: the stated properties hold across the entire reachable
drawer state space of the current collection, by exhaustion rather than by
sampling. It does not license a claim about correctness in general, nor about
exhibits not yet written.

---

## 4. Limitations and non-goals

- **The weights are fiction.** They were chosen by hand and measure nothing
  about the real world. They are part of the piece, exactly like the exhibits.
  The engine is a well-defined inference procedure over invented evidence, not
  an instrument.
- **Floats exist, outside the decision path.** `ignorancia()` uses `10 ** x`
  and a logarithm to produce a 0–1 number. It drives wall rendering only; no
  conclusion, assertion threshold or majority count reads it.
- **The pad's boundary is the browser, not the algorithm.** The construction is
  information-theoretically secure under its conditions; what it cannot control
  is what the browser retains in memory, in an input-method buffer, or in swap
  after the text was typed. The piece says so in its own text. Treat room 6 as
  a demonstration of a property, not as a tool for protecting a real secret.
- **Visit state is in `localStorage`.** It never leaves the browser; nothing is
  sent anywhere. The breaker switch on the electrical panel clears it.
- **No analytics, no cookies, no third-party requests at runtime.** The deployed
  page is one HTML document with its fonts embedded as `data:` URLs.
- **Spanish only.** The pieces are written in Rioplatense Spanish and are not
  internationalized. There is no plan to translate them; the prose is the work.
- **Not a benchmark of anything.** No performance, accuracy, or
  model-quality claim is made anywhere in this repository.

---

## 5. Local development

```bash
cd experiencias/el-ultimo-museo
npm install          # devDependencies only: esbuild + five fontsource packages
npm run build        # node build.mjs → museo.html (~408 KB, fonts included)
npm test             # node --test test/*.test.mjs
```

Open `museo.html` directly from the filesystem; it needs no server.

The portal is plain static HTML with no build step — open `portal/index.html`.
Its only dependencies are the three deployment URLs hard-coded as `href`s; update
them there when pieces 2 and 3 go live.
