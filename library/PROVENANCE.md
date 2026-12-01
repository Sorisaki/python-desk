# Library source provenance

Copied from the `PROVENANCE.txt` file of each acquired resource. The local
material itself is under `library/sources/` and is not tracked; see
`library/README.md`. Each record names the upstream repository or archive, the
exact commit where one exists, the acquisition date, and any pruning.

### think-python-3e

```text
repository: https://github.com/AllenDowney/ThinkPython
commit: 685577f433c5e2dc4d486d11c96fcb9f6c80d5b7
ref: v3
archive: https://codeload.github.com/AllenDowney/ThinkPython/tar.gz/685577f433c5e2dc4d486d11c96fcb9f6c80d5b7
acquired: 2026-11-30
included: chapters, README.md, quizzes
note: selected paths only; no dependency tree, history, or build output
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### open-data-structures

```text
repository: https://github.com/patmorin/ods
commit: 9d22c44906dda2017b2ef0c762025bee644b58aa
ref: master
archive: https://codeload.github.com/patmorin/ods/tar.gz/9d22c44906dda2017b2ef0c762025bee644b58aa
acquired: 2026-11-30
included: COPYING, README, python
note: selected paths only; no dependency tree, history, or build output
included-later: latex/ (book LaTeX sources) from same commit
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### pythonds3

```text
repository: https://github.com/RunestoneInteractive/pythonds
commit: 946c02ed651768bc99ea9751961fabd20bb8194d
ref: master
archive: https://codeload.github.com/RunestoneInteractive/pythonds/tar.gz/946c02ed651768bc99ea9751961fabd20bb8194d
acquired: 2026-11-30
included: _sources, LICENSE.txt, README.rst
note: selected paths only; no dependency tree, history, or build output
pruned: _sources/_static/audio (narration audio, not reference text)
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### teaching-tech-together

```text
repository: https://github.com/gvwilson/teachtogether.tech
commit: 0abb3409749fed7c9282c5c47ba293f44d4cd415
ref: main
archive: https://codeload.github.com/gvwilson/teachtogether.tech/tar.gz/0abb3409749fed7c9282c5c47ba293f44d4cd415
acquired: 2026-11-30
included: en, LICENSE.md, README.md, CITATION.cff
note: selected paths only; no dependency tree, history, or build output
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### missing-semester

```text
repository: https://github.com/missing-semester/missing-semester
commit: 1d695c94ccafdce3f06d6b9dfe3e6f106097693a
ref: master
archive: https://codeload.github.com/missing-semester/missing-semester/tar.gz/1d695c94ccafdce3f06d6b9dfe3e6f106097693a
acquired: 2026-11-30
included: _2026, index.md, license.md, README.md
note: selected paths only; no dependency tree, history, or build output
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### carpentries-python-gapminder

```text
repository: https://github.com/swcarpentry/python-novice-gapminder
commit: f0a25e447b0eb90672fc63f56ccc06b6f718dee8
ref: main
archive: https://codeload.github.com/swcarpentry/python-novice-gapminder/tar.gz/f0a25e447b0eb90672fc63f56ccc06b6f718dee8
acquired: 2026-11-30
included: episodes, LICENSE.md, README.md
note: selected paths only; no dependency tree, history, or build output
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### manim-community

```text
repository: https://github.com/ManimCommunity/manim
commit: 637c86fd63af247eee6adde55fb9280a8e2ac422
ref: main
archive: https://codeload.github.com/ManimCommunity/manim/tar.gz/637c86fd63af247eee6adde55fb9280a8e2ac422
acquired: 2026-11-30
included: docs, example_scenes.py, LICENSE
note: selected paths only; no dependency tree, history, or build output
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### pyodide

```text
repository: https://github.com/pyodide/pyodide
commit: 228fb0c6c085859ad0de03ef035a7d78fbf2448a
ref: main
archive: https://codeload.github.com/pyodide/pyodide/tar.gz/228fb0c6c085859ad0de03ef035a7d78fbf2448a
acquired: 2026-11-30
included: docs, LICENSE
note: selected paths only; no dependency tree, history, or build output
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### opendsa

```text
repository: https://github.com/OpenDSA/OpenDSA
commit: cdb454059702851bfd4cec060243ea1daf4b3cd9
ref: master
archive: https://codeload.github.com/OpenDSA/OpenDSA/tar.gz/cdb454059702851bfd4cec060243ea1daf4b3cd9
acquired: 2026-11-30
included: RST, Exercises, SourceCode, README.md
note: selected paths only; no dependency tree, history, or build output
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### xv6-riscv-book

```text
repository: https://github.com/mit-pdos/xv6-riscv-book
commit: fa3b46bc4386fcd2c2a042f3dc850c497948b6d6
ref: xv6-riscv
archive: https://codeload.github.com/mit-pdos/xv6-riscv-book/tar.gz/fa3b46bc4386fcd2c2a042f3dc850c497948b6d6
acquired: 2026-11-30
included: LICENSE, README.md, Makefile, _quarto.yml, book.tex, book.bib, acks.tex, first.tex, fs.tex, interrupt.tex, lock.tex, lock2.tex, log.tex, mem.tex, pgfault.tex, sched.tex, sleep.tex, sum.tex, trap.tex, unix.tex, fig
note: selected paths only; no dependency tree, history, or build output
rendered-pdf: https://mit-pdos.github.io/xv6-riscv-book/book.pdf
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### xv6-riscv

```text
repository: https://github.com/mit-pdos/xv6-riscv
commit: fa2ddcb7ca87a77af579380a6eafd5aff163b44f
ref: riscv
archive: https://codeload.github.com/mit-pdos/xv6-riscv/tar.gz/fa2ddcb7ca87a77af579380a6eafd5aff163b44f
acquired: 2026-11-30
included: kernel, user, mkfs, Makefile, README, LICENSE, test-xv6.py
note: selected paths only; no dependency tree, history, or build output
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### bpftrace

```text
repository: https://github.com/iovisor/bpftrace
commit: 04f06bcf6499a716481812d1f2d67139299fb027
ref: master
archive: https://codeload.github.com/iovisor/bpftrace/tar.gz/04f06bcf6499a716481812d1f2d67139299fb027
acquired: 2026-11-30
included: all tracked files
note: whole repository at the recorded commit; no history or Git metadata
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### flamegraph

```text
repository: https://github.com/brendangregg/FlameGraph
commit: 41fee1f99f9276008b7cd112fca19dc3ea84ac32
ref: master
archive: https://codeload.github.com/brendangregg/FlameGraph/tar.gz/41fee1f99f9276008b7cd112fca19dc3ea84ac32
acquired: 2026-11-30
included: all tracked files
note: whole repository at the recorded commit; no history or Git metadata
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### perf-tools

```text
repository: https://github.com/brendangregg/perf-tools
commit: cb42511b963a8dd2d8fcca400174c8d5d33a1f37
ref: master
archive: https://codeload.github.com/brendangregg/perf-tools/tar.gz/cb42511b963a8dd2d8fcca400174c8d5d33a1f37
acquired: 2026-11-30
included: all tracked files
note: whole repository at the recorded commit; no history or Git metadata
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### lkmpg

```text
repository: https://github.com/sysprog21/lkmpg
commit: 5854698bc4535357d9c40d4eefa5241ef3bd814e
ref: master
archive: https://codeload.github.com/sysprog21/lkmpg/tar.gz/5854698bc4535357d9c40d4eefa5241ef3bd814e
acquired: 2026-11-30
included: all tracked files
note: whole repository at the recorded commit; no history or Git metadata
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### perfbook

```text
repository: https://github.com/paulmckrcu/perfbook
commit: 66ab976df79e8d335306433cfc85956973b1a9ae
ref: master
archive: https://codeload.github.com/paulmckrcu/perfbook/tar.gz/66ab976df79e8d335306433cfc85956973b1a9ae
acquired: 2026-11-30
included: all tracked files
note: whole repository at the recorded commit; no history or Git metadata
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### linux-insides

```text
repository: https://github.com/0xAX/linux-insides
commit: 54421385086f75081f6af353e3b46cb3896aca24
ref: master
archive: https://codeload.github.com/0xAX/linux-insides/tar.gz/54421385086f75081f6af353e3b46cb3896aca24
acquired: 2026-11-30
included: all tracked files
note: whole repository at the recorded commit; no history or Git metadata
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### aosabook

```text
repository: https://github.com/aosabook/aosabook
commit: 12308deff812eb3a4fa4e210ae5496e154961311
ref: main
archive: https://codeload.github.com/aosabook/aosabook/tar.gz/12308deff812eb3a4fa4e210ae5496e154961311
acquired: 2026-11-30
included: all tracked files
note: whole repository at the recorded commit; no history or Git metadata
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### beej-c

```text
author: Brian "Beej Jorgensen" Hall
title: Beej's Guide to C Programming
edition: v1.1.0, 2026-11-24 (printed on the title page)
publisher: https://beej.us/guide/bgc/
download: https://beej.us/guide/bgc/pdf/bgc_a4_bw_1.pdf
acquired: 2026-11-30
included: intact publisher PDF, A4 one-sided monochrome, 1276904 bytes
sha256: 030db4245fbbf6356af8fe9d1023091dc117f9add5b8fe9b44db5ac6d1d85a0a
license: CC BY-NC-ND 3.0 for the guide, with exceptions in section 1.8. The author dedicates the presented C source code to the public domain.
note: intact local reading copy. The download URL can roll to a new release.
```

### riscv-isa-manual

```text
repository: https://github.com/riscv/riscv-isa-manual
commit: 3348a1172a094909d5b7988afdb1f6c9ba613392
ref: main
archive: https://codeload.github.com/riscv/riscv-isa-manual/tar.gz/3348a1172a094909d5b7988afdb1f6c9ba613392
acquired: 2026-11-30
included: src, LICENSE, README.md, Makefile
note: selected paths only; no dependency tree, history, or build output
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### progit

```text
repository: https://github.com/progit/progit2
commit: a013e3230a1207cfa5ae94d28ba7d2021063c337
ref: main
archive: https://codeload.github.com/progit/progit2/tar.gz/a013e3230a1207cfa5ae94d28ba7d2021063c337
acquired: 2026-11-30
included: all tracked files
note: whole repository at the recorded commit; no history or Git metadata
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### rust-book

```text
repository: https://github.com/rust-lang/book
commit: c976903459e37407cfa6964530ea3469957b3549
ref: main
archive: https://codeload.github.com/rust-lang/book/tar.gz/c976903459e37407cfa6964530ea3469957b3549
acquired: 2026-11-30
included: all tracked files
note: whole repository at the recorded commit; no history or Git metadata
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```

### rustonomicon

```text
repository: https://github.com/rust-lang/nomicon
commit: b0bb569883a3e65ab19d4f1adf1b8dbc1629d0a6
ref: master
archive: https://codeload.github.com/rust-lang/nomicon/tar.gz/b0bb569883a3e65ab19d4f1adf1b8dbc1629d0a6
acquired: 2026-11-30
included: all tracked files
note: whole repository at the recorded commit; no history or Git metadata
note: Git symbolic links are not recreated on Windows, so a few convenience links may be absent
```
