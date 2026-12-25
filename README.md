# Tres experiencias para pensar

**English · [Español](README_ES.md) · [Technical README](docs/TECHNICAL.md)**

Most interactive pieces that want you to think hand you the conclusion at the
end. These three don't. Each one sets up a problem, shows you the evidence it
has, and leaves the conclusion to whoever walked in.

They live in one repository because they share a shape: one HTML file each, no
network calls, no account, no tracking, no build step for the visitor.

## The three

| | Piece | What you do in it |
|---|---|---|
| 1 | **[El último museo](https://el-ultimo-museo.vercel.app)** | Walk seven rooms of a museum about humanity, built four hundred years after the last human, by three AIs that never met one. Exhibits contradict each other. The curators change their minds in front of you, or recuse themselves. |
| 2 | **[Ministerio de Asuntos Imposibles](https://ministerio-de-asuntos-imposibles.vercel.app)** | File a request with a ministry that administers phenomena nobody could prove exist. It issues a reasoned resolution, cites the norms it applied, hears your appeal, and audits its own legislation for contradictions — including the two articles that each claim authority over how contradictions are settled. |
| 3 | **[Letanía](https://letania.vercel.app)** | Watch an artificial civilization invent shared signals nobody taught it — dialects, words that die — then lose its hearing and keep talking for sixty generations with nobody listening. The observatory lets you run worlds live, and the predictions were sealed in git before any of them ran. |

A fourth page, the **[portal](https://tres-experiencias-para-pensar.vercel.app)**,
is the door to all three.

> The pieces are in Rioplatense Spanish. This README is in English so the
> engineering is readable to anyone; the work itself is not translated.

## What "leaves the conclusion to the visitor" means concretely

In both pieces it is mechanical, not rhetorical.

In *El último museo*, each curator keeps an integer score per hypothesis and only
asserts one when it leads the runner-up by a fixed margin. The museum writes a
conclusion on the wall only when a majority of the non-recused curators hold it.
Open a different drawer and the wall text changes — including to "we don't know",
and including to a hypothesis nobody had considered until an exhibit opened it.
One of the seven rooms asks a question the museum structurally cannot answer: its
dependencies form a cycle, and the room says so instead of guessing.

In the *Ministerio*, evidence is four-valued: a fact can be on record, on record
as false, both, or neither, and a contradiction does not let the system conclude
anything it likes. The resolution you receive cites which norms it weighed and in
what order. Declare that a different article prevails and the audit changes with
it — a tie can vanish and a three-norm cycle can appear where none existed.

*Letanía* goes further and refuses to let its own author off the hook. Eight
expectations were written before a line of code existed; nineteen thresholded
predictions were sealed after the pilots and before the confirmatory runs.
Twelve held and seven failed, and the report says which, including one whole
question where all three sealed predictions failed and the grouping was decided
after seeing the data. The headline finding — a signal system that outlives its
own function — was a control condition that turned into the main result.

## Try one

```bash
cd experiencias/el-ultimo-museo
npm install && npm run build   # writes museo.html
npm test                       # 11 tests, 4 of them over all 256 drawer states
```

```bash
cd experiencias/ministerio-de-asuntos-imposibles
npm test                       # 40 tests, no dependencies to install
npm run romper                 # breaks the code 16 ways; a test must catch each
npm run construir              # regenerates dist/ministerio.html
node bin/ministerio.js sala    # the same core, from a terminal counter
```

```bash
cd experiencias/letania
./construir.sh                 # needs gcc, node, python3 and pip install ziglang
./salida/pruebas                                      # 8 engine tests
node pruebas/wasm.mjs salida/mundo.wasm salida/pruebas # native and wasm, same history
./pruebas/mutaciones.sh                               # 9 mutations, each must be caught
sha256sum -c SELLO.sha256 EXPECTATIVAS.sha256         # the predictions were sealed
```

Then open the built HTML file. Each is a single self-contained document — fonts
included, nothing fetched. *Letanía* ships its built `observatorio.html`,
because rebuilding it takes a C toolchain and a half-hour of simulation; the
other two are rebuilt from source on every deploy.

## Repository

```
tres-experiencias-para-pensar/
├── portal/                      # the fourth page: door to the three
├── experiencias/
│   ├── el-ultimo-museo/         # piece 1 — source, build, tests
│   │   ├── src/                 # engine, collection, drawings, floor plan
│   │   ├── test/                # property tests over the full state space
│   │   └── LEEME.md             # how this piece works, in Spanish
│   ├── ministerio-de-asuntos-imposibles/   # piece 2
│   │   ├── src/corpus/          # legislation, agencies, rulings — all as data
│   │   ├── src/nucleo/          # seal, ontology, calendar, engine, auditor
│   │   ├── bin/                 # terminal counter over the same core
│   │   ├── herramientas/        # builder + the mutation harness
│   │   └── pruebas/             # 40 tests
│   └── letania/                 # piece 3 — carries its own git history
│       ├── motor/mundo.c        # the world; one file, no libraries
│       ├── laboratorio/         # experiments and analysis
│       ├── observatorio/        # the viewer; it decides nothing
│       ├── datos/               # one file per run, plus summaries and verdicts
│       ├── EXPECTATIVAS.md      # written before any code
│       ├── PREDICCIONES.md      # 19 thresholded predictions, sealed before the runs
│       ├── BITACORA.md          # every adjustment and change of mind, in order
│       └── INFORME.md           # results, surprises and limits
└── docs/TECHNICAL.md            # deployment architecture, invariants, limits
```

Each piece and the portal deploy as a separate Vercel project from its own
subdirectory of this repo. How that is wired, what each piece guarantees, and
where those guarantees stop is in the
**[Technical README](docs/TECHNICAL.md)**.

## License

Apache 2.0 — see [LICENSE](LICENSE). Typefaces are open-licensed; see
[NOTICE](NOTICE).
