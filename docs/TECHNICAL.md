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
| `ministerio-de-asuntos-imposibles` | `experiencias/ministerio-de-asuntos-imposibles` | `node herramientas/construir.js` |
| `letania` | `experiencias/letania` | none — serves the committed `observatorio.html` |

`ministerio-de-asuntos-imposibles` declares `installCommand: "echo no dependencies"`.
It has no `package-lock.json` and no dependencies at all — its fonts are committed
as `.woff2` files under `fuentes/` with their licenses — and without that override
Vercel's default install step fails on the missing lockfile.

The pieces share a shape rather than a framework: each builds to a single
self-contained HTML file with no runtime network dependency. There is no shared
package, no workspace root, and no cross-piece import. That is deliberate — the
coupling cost of a shared toolchain is not worth paying for four static pages,
and it keeps each piece independently readable and independently deployable.

`letania` is the one deliberate deviation from "sources only, built on deploy".
Its build needs `gcc`, a WebAssembly compiler delivered through `pip install
ziglang`, and roughly half an hour of simulation to regenerate the data the
report is built from. Reproducing that inside a Vercel build would be fragile and
would buy nothing, so the deployment serves the `observatorio.html` that the
piece's own repository already distributes, and §5.3 records exactly what that
artifact's reproducibility is and is not.

Build contract for a piece, if you add one: a `vercel.json` in its directory
declaring `buildCommand` and `outputDirectory`, producing an `index.html` in that
output directory. `el-ultimo-museo` copies its generated `museo.html` to
`public/index.html` and `ministerio-de-asuntos-imposibles` copies its
`dist/ministerio.html` there; `museo.html`, `dist/` and `public/` are all
gitignored, so the committed tree holds only sources.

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

## 3. Ministerio de Asuntos Imposibles — administrative engine

Source under
[`experiencias/ministerio-de-asuntos-imposibles/src/`](../experiencias/ministerio-de-asuntos-imposibles/src/);
piece-level documentation, in Spanish:
[`LEEME.md`](../experiencias/ministerio-de-asuntos-imposibles/LEEME.md).

Two front doors — a browser portal and a terminal counter (`bin/ministerio.js`) —
run the same core and read and write the same Book format, so a Book downloaded
from the portal continues in the terminal with `--libro archivo.json` and back.
`src/portal/` decides nothing.

### 3.1 Four-valued evidence

A piece of evidence affirms, denies, or says nothing. From that,
`constanciaDe()` derives four states, not two: `ACREDITADO` (affirmed, nothing
against), `DESACREDITADO` (denied, nothing for), `LITIGIOSO` (both), `IGNOTO`
(neither) — Belnap's four-valued logic. A fact being on record and its negation
being on record are independent, so a contradiction does not let the system
derive whatever it likes.

Two evidence types are coerced to "says nothing" regardless of what the filer
intended: `AUSENCIA` (absence of evidence, offered as evidence) and
`COMPARECENCIA` (having shown up proves you exist). That coercion is in
`sentidoEfectivo()`, one function, and the mutation harness has a case for it.

### 3.2 Finite domains, therefore exhaustive audit

`src/nucleo/ontologia.js` declares nine attributes over finite domains, so
`CASUISTICA_TOTAL` = 7 x 6 x 7 x 9 x 4 x 2 x 3 x 3 x 3 = **571,536** possible
cases. The auditor walks all of them through the same engine that resolves real
requests — it holds no list of expected findings. Add or remove a norm and the
findings change, and there is a test asserting exactly that.

This is the architectural reason the audit is a claim the code can keep: the case
space is finite by construction, so the system reviews every case instead of
promising that it would.

### 3.3 Self-referential conflict rules

Ley 19 art. 3 and Ley 22 art. 2 each state how contradictions between norms are
settled, and they contradict each other. Applied to their own conflict, each
decides in its own favor. There is no internal resolution; the system applies
Ley 19 **and records that it chose**, rather than presenting the choice as
derived.

Ley 80 arts. 1 and 2 behave differently: declaring art. 2 prevailing removes the
tie and creates a three-norm cycle that did not exist before. The tie between
Ley 80 arts. 2 and 4 was found by the auditor rather than planted, and was left
in place.

### 3.4 Seal, Book and canonical form

`src/nucleo/sello.js` implements canonical serialization and SHA-256 in plain
JavaScript — not `crypto.subtle`, because the portal must work from `file://`,
where `crypto.subtle` is unavailable in some browsers.

The canonical encoder is key-sorted, version-stamped (`VERSION_CANONICA = 1`),
drops `undefined` members, and **throws on any number that is not a safe
integer** (`'El Ministerio no sella números con coma'`). No float can enter a
sealed payload.

`src/nucleo/libro.js` chains records: each record seals the previous record's
seal, so altering one and re-sealing it is detected by the next. `verificarLibro`
checks numbering, the chain link, and each body against its own seal, and — when
given an expected head — that no records were dropped from the end.

### 3.5 The illegible article

`src/corpus/sobre.js` holds a SHA-256 fingerprint of the original text of Decreto
3 art. 1 and a ciphertext encrypted *with that same text as the key*: a
SHA-256-derived keystream XORed over the plaintext. The text is not written in
full in any file, the tests included.

Honest description: this is a puzzle construction, not a general-purpose cipher
and not authenticated encryption. Its security property is only that the
repository does not contain the answer; anyone who reconstructs the text from the
Digest, the rulings and the agency descriptions can both verify it against the
fingerprint and decrypt the envelope. That is the intended mechanism, not a
weakness. Do not reuse this construction for anything real.

---

## 4. Letanía — simulation, preregistration and the viewer

Source under [`experiencias/letania/`](../experiencias/letania/). The piece's own
account of its results, in Spanish:
[`INFORME.md`](../experiencias/letania/INFORME.md).

### 4.1 The history is part of the evidence

This piece was brought in with `git subtree add`, not copied, because its commit
order is load-bearing: it is what shows the expectations and the thresholded
predictions predate the data. Those six commits are in this repository's history
and `git log --reverse` shows the chain:

```
be0b0ad  Expectativas, antes de programar
eda60a4  Motor y calibracion con mundos mudos; ningun mundo hablante corrido
5f9ad9c  Motor congelado, pruebas con control negativo y predicciones selladas
b873346  Observatorio, analisis y exploratorio G antes de correrlo
ebefc4d  Datos confirmatorios, analisis y exploratorios
9c61222  Letania: informe, observatorio y prueba de amnesia
```

The piece states the honest bound on this itself: the timestamps are the clock of
the machine it ran on, so the chain is evidence of *internal order*, not a
third-party attestation of dates. `SELLO.sha256` and `EXPECTATIVAS.sha256` pin
the content of `PREDICCIONES.md`, `EXPECTATIVAS.md`, `motor/mundo.c`,
`laboratorio/lab.c` and `laboratorio/foto.h` against that order.

### 4.2 One engine, compiled twice

`motor/mundo.c` is a single C file with no libraries. It is compiled natively for
the laboratory (`gcc -O3`) and to WebAssembly for the viewer (`zig cc -target
wasm32-freestanding -nostdlib`), both with `-ffp-contract=off` so floating-point
contraction cannot make the two diverge. `pruebas/wasm.mjs` asserts that the two
builds live the same history bit for bit, by comparing run fingerprints.

`observatorio/` is the viewer and decides nothing; T2 in the engine's own suite
asserts that an observed world and an unobserved one end identical, and the
mutation harness includes a mutation that breaks exactly that separation.

### 4.3 Where this piece's numbers come from

972 confirmatory runs with fresh seeds against a frozen engine and sealed
predictions, plus 264 exploratory runs that the report labels as such. Each main
condition has 12 worlds, and the unit of count is the world, not the inhabitant.
Nineteen thresholded predictions: **12 held, 7 failed**, with the verdicts in
`datos/veredictos.json`. On one of the five questions all three sealed
predictions failed and the grouping was chosen after seeing the data — the
report says so in place, rather than in a footnote.

Also worth noting as method, not as result: the headline finding (a signal system
that outlives its own function) entered the design as a control condition for a
different question.

---

## 5. Evidence

### 5.1 El último museo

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

### 5.2 Ministerio de Asuntos Imposibles

`npm test` runs 40 tests across `pruebas/fundamentos.test.js`,
`pruebas/motor.test.js` and `pruebas/tramite.test.js`. Verified in this
repository on 2026-12-25: **40 of 40 pass**.

`npm run romper` is a negative control on the test suite rather than another
test: it applies 16 targeted mutations to the source — among them "the auditor
also counts accredited cases", "having shown up proves you exist", "restituted
days extend no deadline", "the Book does not look at the previous record", "the
Book does not recompute the seal", "January 1st is a working day" — and requires
that at least one test fail for each. Verified in this repository on 2026-12-25:
**16 of 16 mutations detected**, in roughly 90 seconds.

What that licenses: the suite is sensitive to those 16 specific defects. It is
not a mutation score over the whole program, and it says nothing about defects
no mutation in the harness introduces. It does rule out the common failure where
a green suite asserts nothing load-bearing.

`npm run construir` is byte-reproducible: two consecutive builds from the
committed sources yield the identical SHA-256
`84ca20cfe6621f15b521e3e3cd1349025ed0d9d2e1349a41bd622daa44c863ac`. On
2026-12-25 the deployed page at `ministerio-de-asuntos-imposibles.vercel.app`
hashed to that same value, so what the deployment serves is checkable against a
local build rather than taken on trust:

```bash
curl -s https://ministerio-de-asuntos-imposibles.vercel.app | sha256sum
node herramientas/construir.js && sha256sum dist/ministerio.html
```

What this licenses: the stated properties hold across the entire reachable
drawer state space of the current collection, by exhaustion rather than by
sampling. It does not license a claim about correctness in general, nor about
exhibits not yet written.

---

### 5.3 Letanía

Verified in this repository on 2026-12-25, with `gcc` and `ziglang` installed
locally:

- `./salida/pruebas` — **8 of 8 engine tests pass** (determinism, observation
  does not perturb, invariants, cut channel, payoff shape, newborns are naive,
  rewind-and-replay, twins).
- `node pruebas/wasm.mjs` — the native and WebAssembly builds produce
  **identical run fingerprints** on all three seeds
  (`2640733720`, `2928291841`, `3867341804`).
- `./pruebas/mutaciones.sh` — **9 of 9 mutations detected**, each by a named
  test. As with the ministry, this is a negative control on the suite over nine
  specific defects, not a mutation score over the program.
- `sha256sum -c SELLO.sha256 EXPECTATIVAS.sha256` — **5 of 5 OK**:
  `PREDICCIONES.md`, `EXPECTATIVAS.md`, `motor/mundo.c`, `laboratorio/lab.c`,
  `laboratorio/foto.h` are unchanged since they were sealed.

**The built page is not byte-reproducible across toolchains, and this was checked
rather than assumed.** Rebuilding `observatorio.html` here produced a different
SHA-256 from the committed one. The divergence was isolated: everything before
and after the embedded WebAssembly blob is byte-identical, and the first
difference inside the blob falls in its `.debug_info` section — DWARF debug data
whose contents depend on the build environment. The simulation's *behavior* is
reproducible bit for bit (that is what the fingerprint test establishes); the
*container* is not, because it embeds a binary carrying build-environment
metadata. The deployed page is byte-identical to the committed artifact
(`4c524eeefee2224cd1ca78d4af82d0ed3295ab924697c1a5b2a784e1d7fe71cf`), so what
this deployment can offer is integrity against the committed file, not
independent reconstruction from source:

That hash is not the one the piece arrived with
(`8baacca0e4fd77d6003aba6ad5bc049eb85615c0ade637157bbfe2b2a96a9861`). One
sentence was edited after publication: the report's closing line said the work
"no se publicó en ningún lado", which publishing it made false, and it now reads
"No usa red y no guarda nada." The edit was applied as an anchored patch to
`INFORME.md`, `observatorio/informe.html` and `observatorio.html` rather than by
rebuilding, specifically so that the embedded WebAssembly stays the exact binary
the piece's author compiled and tested — verified byte-identical across the
edit, and it still compiles.

```bash
curl -s https://letania.vercel.app | sha256sum
sha256sum experiencias/letania/observatorio.html
```

## 6. Limitations and non-goals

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

Specific to the *Ministerio*:

- **The auditor reasons over formal rules only.** Articles that exist solely as
  prose are not audited, and the piece says so in its own text.
- **"Possible cases" means the attribute space, not the world.** The 571,536
  figure is the product of nine finite domains; it includes combinations like
  having no counterparty and nobody objecting. It is not a claim about real
  requests.
- **The Book's seal detects alteration, not wholesale replacement.** A Book
  rebuilt from scratch is internally consistent. Detecting that requires keeping
  the last seal somewhere else, which is the user's problem and is stated as
  such.
- **Reproducibility is scoped to one version of the Digest.** The same orders
  against the same Digest produce the same Book. Change a norm and earlier Books
  will not open, because replaying them would yield different resolutions — the
  system refuses rather than silently re-resolving.
- **The sealed envelope is a puzzle, not a cipher** (§3.5).

Specific to *Letanía*:

- **Signals, not a language.** No syntax, no composition, no conversation. The
  report uses "word" for convenience and says so.
- **"Meaning" means effect** — what a signal causes, and in what situation it is
  emitted. No claim is made that anything understands anything.
- **One corner of the parameter space.** The numbers hold for these costs, this
  lifespan and this population size.
- **The git chain proves order, not dates.** Timestamps come from the machine it
  ran on (§4.1).
- **Exploratory results are labeled, not laundered.** The amnesia comparison and
  the fragility sweep are marked exploratory in the report and here; the
  grouping for the fourth question was chosen after seeing the data, and all
  three sealed predictions for it failed.
- **The built page is not independently reproducible** (§5.3).

---

## 7. Local development

```bash
cd experiencias/el-ultimo-museo
npm install          # devDependencies only: esbuild + five fontsource packages
npm run build        # node build.mjs → museo.html (~408 KB, fonts included)
npm test             # node --test test/*.test.mjs
```

Open `museo.html` directly from the filesystem; it needs no server.

```bash
cd experiencias/ministerio-de-asuntos-imposibles
npm test                       # 40 tests; Node 20+, no dependencies
npm run romper                 # 16-mutation negative control (~90 s)
npm run construir              # → dist/ministerio.html (442 KB, fonts included)
node bin/ministerio.js sala    # terminal counter; `ayuda` lists the commands
```

Open `dist/ministerio.html` directly from the filesystem; the pure-JS SHA-256
exists so that it works from `file://`.

```bash
cd experiencias/letania
pip install ziglang               # in a venv; gcc, node and python3 also required
./construir.sh                    # native laboratory + wasm engine → salida/
./salida/pruebas
node pruebas/wasm.mjs salida/mundo.wasm salida/pruebas
./pruebas/mutaciones.sh
sha256sum -c SELLO.sha256 EXPECTATIVAS.sha256
```

Re-running the 972 simulations (`rm -r datos/crudo && ./laboratorio/correr.sh 2`)
took about half an hour on two cores; `observatorio/armar.py` then rebuilds
`observatorio.html` from the data and the freshly compiled wasm. Note that the
rebuilt page will not hash identically to the committed one — see §5.3 for why,
and why that does not affect the results.

The portal is plain static HTML with no build step — open `portal/index.html`.
Its only dependencies are the three deployment URLs hard-coded as `href`s; update
them there when pieces 2 and 3 go live.
