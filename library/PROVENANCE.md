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

### interactive-linear-algebra

```text
source: https://textbooks.math.gatech.edu/ila/ila.pdf
file: ila.pdf
acquired: 2026-12-03
bytes: 4515699
sha256: 680af496db34b9685011de86f66def4cf475812aed22df15e74677b5abf5eea1
```

### fcla-beezer

```text
repository: https://github.com/rbeezer/fcla
commit: 80047cc1e14d584fafcb4e2cdc818e63e293ac45
ref: master
archive: https://codeload.github.com/rbeezer/fcla/tar.gz/80047cc1e14d584fafcb4e2cdc818e63e293ac45
acquired: 2026-12-03
included: src, COPYING.txt, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### active-calculus-single

```text
repository: https://github.com/active-calculus/active-calculus-single-mbx
commit: 7a1df88a01aee7e55922bff1513ca2019c0e5af5
ref: main
archive: https://codeload.github.com/active-calculus/active-calculus-single-mbx/tar.gz/7a1df88a01aee7e55922bff1513ca2019c0e5af5
acquired: 2026-12-03
included: source, README.md
pruned: source/images.zip
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### openstax-calculus

```text
repository: https://github.com/openstax/osbooks-calculus-bundle
commit: 018da4da252bb9c56759e34396efea91852bcf5a
ref: main
archive: https://codeload.github.com/openstax/osbooks-calculus-bundle/tar.gz/018da4da252bb9c56759e34396efea91852bcf5a
acquired: 2026-12-03
included: modules, collections, README.md, LICENSE
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### fncbook-py

```text
repository: https://github.com/fncbook/fncbook.py
commit: dec1a18199609966acdf96f90fdfc92fe98831f8
ref: main
archive: https://codeload.github.com/fncbook/fncbook.py/tar.gz/dec1a18199609966acdf96f90fdfc92fe98831f8
acquired: 2026-12-03
included: fncbook, LICENSE, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### scientific-python-lectures

```text
repository: https://github.com/scipy-lectures/scientific-python-lectures
commit: 41f35e9aabec1c2ae741786c317347b589c8e983
ref: main
archive: https://codeload.github.com/scipy-lectures/scientific-python-lectures/tar.gz/41f35e9aabec1c2ae741786c317347b589c8e983
acquired: 2026-12-03
included: intro, advanced, packages, LICENSE.md, README.md
pruned-extensions: .png, .jpg, .jpeg, .gif, .svg, .pdf (56 files)
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### levin-discrete-math

```text
repository: https://github.com/oscarlevin/discrete-book
commit: 1a2005c6797bec10289f09e706f81c6c4b809a52
ref: main
archive: https://codeload.github.com/oscarlevin/discrete-book/tar.gz/1a2005c6797bec10289f09e706f81c6c4b809a52
acquired: 2026-12-03
included: source, LICENSE, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### book-of-proof

```text
source: https://richardhammack.github.io/BookOfProof/Main.pdf
file: Main.pdf
acquired: 2026-12-03
bytes: 1841432
sha256: e0e471ca794ddda7bc46704b22885e1582350b7fc5881f8ba9a61b3747ec79fd
```

### think-stats-3e

```text
repository: https://github.com/AllenDowney/ThinkStats
commit: f00a67a78d394ef9ef951958686079e130315576
ref: v3
archive: https://codeload.github.com/AllenDowney/ThinkStats/tar.gz/f00a67a78d394ef9ef951958686079e130315576
acquired: 2026-12-03
included: nb, soln, README.md, LICENSE
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### openintro-ims

```text
repository: https://github.com/OpenIntroStat/ims
commit: 123c124a7e581a5227709608bda2f79a5b7df9ad
ref: main
archive: https://codeload.github.com/OpenIntroStat/ims/tar.gz/123c124a7e581a5227709608bda2f79a5b7df9ad
acquired: 2026-12-03
included: appendix.qmd, authors.qmd, data-applications.qmd, data-design.qmd, data-hello.qmd, exercise-solutions.qmd, exploratory-data-analysis.qmd, explore-applications.qmd, explore-categorical.qmd, explore-numerical.qmd, foundations-applications.qmd, foundations-bootstrapping.qmd, foundations-errors.qmd, foundations-mathematical.qmd, foundations-of-inference.qmd, foundations-randomization.qmd, index.qmd, inf-model-applications.qmd, inf-model-logistic.qmd, inf-model-mlr.qmd, inf-model-slr.qmd, inference-applications.qmd, inference-many-means.qmd, inference-one-mean.qmd, inference-one-prop.qmd, inference-paired-means.qmd, inference-tables.qmd, inference-two-means.qmd, inference-two-props.qmd, inferential-modeling.qmd, introduction-to-data.qmd, model-applications.qmd, model-logistic.qmd, model-mlr.qmd, model-slr.qmd, preface.qmd, references.qmd, regression-modeling.qmd, statistical-inference.qmd, exercises, LICENSE.md, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### openstax-statistics-2e

```text
repository: https://github.com/openstax/osbooks-introductory-statistics-bundle
commit: 24e9884724b13baba2b8879d03103cccafc7e25d
ref: main
archive: https://codeload.github.com/openstax/osbooks-introductory-statistics-bundle/tar.gz/24e9884724b13baba2b8879d03103cccafc7e25d
acquired: 2026-12-03
included: modules, collections, README.md, LICENSE
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### openstax-college-physics-2e

```text
repository: https://github.com/openstax/osbooks-college-physics-bundle
commit: 66fcef29596e3a32818162b837dd0c85b754cbad
ref: main
archive: https://codeload.github.com/openstax/osbooks-college-physics-bundle/tar.gz/66fcef29596e3a32818162b837dd0c85b754cbad
acquired: 2026-12-03
included: modules, collections, README.md, LICENSE
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### openstax-university-physics

```text
repository: https://github.com/openstax/osbooks-university-physics-bundle
commit: 2300d5b8ca2571dacc6ec25ebef56ba8d49000a2
ref: main
archive: https://codeload.github.com/openstax/osbooks-university-physics-bundle/tar.gz/2300d5b8ca2571dacc6ec25ebef56ba8d49000a2
acquired: 2026-12-03
included: modules, collections, README.md, LICENSE
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### mit-8.01sc

```text
archive: https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/8.01sc-fall-2016.zip
acquired: 2026-12-03
archive-sha256: 06a219a6af4cd788e92d440d7a12e9dabc52cebca731d2c90a3316c33805e2d3
retained-files: 738
pruned-files: 2688
pruned: pages/data.json, static_resources/data.json, static_resources/MIT8_01F16_TableOfContents.pdf
note: OCW course archive pruned to pages/, static_resources/ without media, caption, or site-scaffolding binaries
```

### mit-8.02t

```text
archive: https://ocw.mit.edu/courses/8-02t-electricity-and-magnetism-spring-2005/8.02t-spring-2005.zip
acquired: 2026-12-03
archive-sha256: 962a519835a098faaadb66c33269b62b16c00afc9bc4180e210af38692a032a4
retained-files: 141
pruned-files: 957
pruned: pages/data.json, static_resources/data.json
note: OCW course archive pruned to pages/, static_resources/ without media, caption, or site-scaffolding binaries
```

### mit-8.03sc

```text
archive: https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/8.03sc-fall-2016.zip
acquired: 2026-12-03
archive-sha256: b81745a94f6d387aa9ecb8b501a716a0612dd8c543db2ebd67eff12bac6b9516
retained-files: 286
pruned-files: 1892
pruned: pages/data.json, static_resources/data.json
note: OCW course archive pruned to pages/, static_resources/ without media, caption, or site-scaffolding binaries
```

### openstax-python

```text
repository: https://github.com/openstax/osbooks-introduction-python-programming
commit: d215dd3b99c33db855c49315152ebd5fbadc8534
ref: main
archive: https://codeload.github.com/openstax/osbooks-introduction-python-programming/tar.gz/d215dd3b99c33db855c49315152ebd5fbadc8534
acquired: 2026-12-03
included: modules, collections, README.md, LICENSE
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### sicp-2e

```text
repository: https://github.com/sarabander/sicp
commit: bda03f79d6e2e8899ac2b5ca6a3732210e290a79
ref: master
archive: https://codeload.github.com/sarabander/sicp/tar.gz/bda03f79d6e2e8899ac2b5ca6a3732210e290a79
acquired: 2026-12-03
included: html, LICENSE, README.md
pruned: html/fig
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### cpp-core-guidelines

```text
repository: https://github.com/isocpp/CppCoreGuidelines
commit: 5baf9fe252d034e8363217efc6e12c2215f2a442
ref: master
archive: https://codeload.github.com/isocpp/CppCoreGuidelines/tar.gz/5baf9fe252d034e8363217efc6e12c2215f2a442
acquired: 2026-12-03
included: CppCoreGuidelines.md, LICENSE, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### carpentries-shell-novice

```text
repository: https://github.com/swcarpentry/shell-novice
commit: 10170af49ea819fe6759d4efc630de7bcaca1795
ref: main
archive: https://codeload.github.com/swcarpentry/shell-novice/tar.gz/10170af49ea819fe6759d4efc630de7bcaca1795
acquired: 2026-12-03
included: episodes, instructors, learners, README.md, LICENSE.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### computer-networks-systems-approach

```text
repository: https://github.com/SystemsApproach/book
commit: ed40b37e5e5845ddc22671c231b57764753fb213
ref: master
archive: https://codeload.github.com/SystemsApproach/book/tar.gz/ed40b37e5e5845ddc22671c231b57764753fb213
acquired: 2026-12-03
included: foundation, direct, internetworking, scaling, e2e, congestion, data, security, applications, preface.rst, README.rst, LICENSE
pruned-extensions: .png, .jpg, .jpeg, .pdf, .eps, .svg (534 files)
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### kleppmann-distributed-systems

```text
source: https://www.cl.cam.ac.uk/teaching/2526/ConcDisSys/dist-sys-notes.pdf
file: dist-sys-notes.pdf
acquired: 2026-12-03
bytes: 5058737
sha256: 9747bdb9c1d51c51c742c283a482b07f944e94eb0fc427fdbd1a439357f58883
```

### crafting-interpreters

```text
repository: https://github.com/munificent/craftinginterpreters
commit: 4a840f70f69c6ddd17cfef4f6964f8e1bcd8c3d4
ref: master
archive: https://codeload.github.com/munificent/craftinginterpreters/tar.gz/4a840f70f69c6ddd17cfef4f6964f8e1bcd8c3d4
acquired: 2026-12-03
included: book, c, LICENSE, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### essentials-of-compilation

```text
repository: https://github.com/IUCompilerCourse/Essentials-of-Compilation
commit: 64fa46016986cf83b5b04f8b338225630e3cd866
ref: master
archive: https://codeload.github.com/IUCompilerCourse/Essentials-of-Compilation/tar.gz/64fa46016986cf83b5b04f8b338225630e3cd866
acquired: 2026-12-03
included: book.tex, book.bib, python.bib, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### bootlin-linux-kernel

```text
repository: https://github.com/bootlin/training-materials
commit: 3233f0ed56dd67d830717460c7a7b49f66dedb0f
ref: master
archive: https://codeload.github.com/bootlin/training-materials/tar.gz/3233f0ed56dd67d830717460c7a7b49f66dedb0f
acquired: 2026-12-03
included: slides/kernel-backup-slides-title, slides/kernel-board-setup-kernel-compiling-and-booting-labs, slides/kernel-device-model, slides/kernel-driver-development-concurrency, slides/kernel-driver-development-debugging, slides/kernel-driver-development-dma, slides/kernel-driver-development-general-apis, slides/kernel-driver-development-interrupts, slides/kernel-driver-development-io-memory, slides/kernel-driver-development-io-memory-lab, slides/kernel-driver-development-memory, slides/kernel-driver-development-mmap, slides/kernel-driver-development-modules, slides/kernel-driver-development-processes, slides/kernel-driver-development-sleeping, slides/kernel-frameworks, slides/kernel-hw-devices, slides/kernel-i2c, slides/kernel-intro-modules, slides/kernel-intro-sources, slides/kernel-introduction-title, slides/kernel-linux-usage-title, slides/kernel-misc-subsystem, slides/kernel-pinmuxing, slides/kernel-power-management, slides/kernel-resources-references, slides/kernel-source-code-download-lab, slides/kernel-source-code-drivers, slides/kernel-useful-readings, labs/kernel-board-setup-bbb, labs/kernel-board-setup-beagleplay, labs/kernel-board-setup-imx93-frdm, labs/kernel-compiling-and-nfs-booting-bbb, labs/kernel-compiling-and-nfs-booting-beagleplay, labs/kernel-compiling-and-nfs-booting-imx93-frdm, labs/kernel-debugging, labs/kernel-i2c-communication, labs/kernel-i2c-describing-hardware-bbb, labs/kernel-i2c-describing-hardware-beagleplay, labs/kernel-i2c-describing-hardware-imx93-frdm, labs/kernel-i2c-input-interface, labs/kernel-i2c-multiplexing-bbb, labs/kernel-i2c-multiplexing-beagleplay, labs/kernel-i2c-multiplexing-imx93-frdm, labs/kernel-locking, labs/kernel-module-simple, labs/kernel-serial-dma, labs/kernel-serial-interrupt, labs/kernel-serial-iomem-bbb, labs/kernel-serial-iomem-beagleplay, labs/kernel-serial-iomem-imx93-frdm, labs/kernel-serial-output, labs/kernel-sources-download, labs/kernel-sources-exploring, README.md, LICENSE
pruned-extensions: .png, .jpg, .jpeg, .pdf, .dia, .odg, .svg (83 files)
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### carpentries-instructor-training

```text
repository: https://github.com/carpentries/instructor-training
commit: a7a23325f4db05b2af2cbdc6e9db1a45797a9b5f
ref: main
archive: https://codeload.github.com/carpentries/instructor-training/tar.gz/a7a23325f4db05b2af2cbdc6e9db1a45797a9b5f
acquired: 2026-12-03
included: episodes, instructors, learners, README.md, LICENSE.md
pruned: episodes/files/papers, episodes/files/handouts, episodes/files/intro-slides, episodes/fig
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### sentance-2019-primm

```text
source: https://primmportal.com/wp-content/uploads/2020/10/teaching-computer-programming-with-primm-a-sociocultural-perspective.pdf
file: paper.pdf
acquired: 2026-12-03
bytes: 3217273
sha256: ef6a1e751e61b8571f021edb0d3e40fe46dc99123b3fb9a584172aaf345f8adc
```

### fincher-2020-notional-machines

```text
source: https://research-portal.uu.nl/ws/files/78329202/3437800.3439202.pdf
file: paper.pdf
acquired: 2026-12-03
bytes: 15468431
sha256: 05d62505a0faf18eacc6223efad53010cbf1c0f33f30e589573b2205dc814ace
```

### xie-2019-theory-of-instruction

```text
source: https://www.benjixie.com/publication/cse-2019/cse-2019.pdf
file: paper.pdf
acquired: 2026-12-03
bytes: 5050267
sha256: cffcfca7ec964db861fc9961f92bea39bfe7975ce909274fec55c1715f43bfa5
```

### xie-2018-cs1-curriculum-archive

```text
repository: https://github.com/codeandcognition/archive-2018cse-xie
commit: bdb72db3a067e3d10efa4b275f4b639228d837a8
ref: master
archive: https://codeload.github.com/codeandcognition/archive-2018cse-xie/tar.gz/bdb72db3a067e3d10efa4b275f4b639228d837a8
acquired: 2026-12-03
included: assessment, learning_materials, LICENSE, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### ericson-2022-parsons

```text
source: https://juholeinonen.com/assets/pdf/ericson2022parsons.pdf
file: paper.pdf
acquired: 2026-12-03
bytes: 2834884
sha256: faa83d565d37257f01cd203af1c45b7ed93bd3da22d512aa537ec3ffab3aa213
```

### izu-schulte-2019-comprehension

```text
source: https://air.uniud.it/retrieve/e27ce0c9-73f7-055e-e053-6605fe0a7873/manuscript.pdf
file: paper.pdf
acquired: 2026-12-03
bytes: 2570130
sha256: 6dc890f2e850afedc01d3f2c8318a8741bd4c5129a6df026f16b1a8fef93b362
```

### margulieux-2020-subgoals

```text
source: https://d-nb.info/1213981352/34
file: paper.pdf
acquired: 2026-12-03
bytes: 1693791
sha256: 31d9f79a62bf5ac60fcf23fd383b84aa1b35a037e404362e0ca050292a22298c
```

### bijlsma-2021-student-testing

```text
source: https://arxiv.org/pdf/2102.09368
file: paper.pdf
acquired: 2026-12-03
bytes: 172465
sha256: a380d38290efa3a5acf216fca84bcaa2fe1496373b648f31f8cda3ffe55c50f8
```

### paas-2020-clt

```text
source: https://pure.eur.nl/ws/files/48316559/Repub_128824_O-A.pdf
file: paper.pdf
acquired: 2026-12-03
bytes: 155355
sha256: 97a8f06f1724025752cc37602b6653afd57d3afda675836bc0bcd2b35c75b833
```

### mckenna-2018-mcq-vs-crq

```text
source: https://files.eric.ed.gov/fulltext/ED590289.pdf
file: paper.pdf
acquired: 2026-12-03
bytes: 1449442
sha256: fb1e391324f6939ee9247dbd2e4bdb864cc45923c45620f378f366a55ebeb81b
```

### lee-2025-cs-distractors

```text
source: https://arxiv.org/pdf/2501.13125
file: paper.pdf
acquired: 2026-12-03
bytes: 498659
sha256: eedae605dc7be6164be93172b0230d5e2b5c40ea9f9acd5bd83ef7882124f88c
```

### crouch-2004-demonstrations

```text
source: https://mazur.harvard.edu/sites/g/files/omnuum6426/files/mazur/files/rep_160.pdf
file: paper.pdf
acquired: 2026-12-03
bytes: 103367
sha256: d2ef2cf734785ad2d8a712f518743b36dcb0b75398d06df7da5df77d6e090b41
```

### hake-1998-interactive-engagement

```text
source: https://files.eric.ed.gov/fulltext/ED441679.pdf
file: paper.pdf
acquired: 2026-12-03
bytes: 438685
sha256: e4595dc71399b2325823f6a194a47fe746bc995ad065fa1f95e4e9c31a0f57a8
```

### wittmann-1999-mechanical-waves

```text
source: https://arxiv.org/pdf/physics/0207092
file: paper.pdf
acquired: 2026-12-03
bytes: 39538
sha256: 3da7c4d8f02444f917f12d0435a35f7dba9dd6a22e1747e88db8af6502a14e43
```

### tall-vinner-1981-concept-image

```text
source: https://www.math.uic.edu/~bshipley/Tall_David.pdf
file: paper.pdf
acquired: 2026-12-03
bytes: 876465
sha256: 902d5a913520671b4fa84f4a4998b3de101e4fdb030073e2c84a05a877a4ba8c
```

### gick-holyoak-1983-analogical-transfer

```text
source: https://reasoninglab.psych.ucla.edu/wp-content/uploads/sites/273/2021/04/Gick_Holyoak1983_SchemaInduction.pdf
file: paper.pdf
acquired: 2026-12-03
bytes: 5891548
sha256: 0e78b10e3b06905ba07b6e25184a8f3585ad40b839fa5ee11b0eb03f20867808
```

### patall-2010-classroom-choice

```text
source: https://selfdeterminationtheory.org/wp-content/uploads/2019/10/2010_PatallCooperWynn_JEP.pdf
file: paper.pdf
acquired: 2026-12-03
bytes: 192906
sha256: ab4df3c711d8305d1eae9f518f07d893975ce78bab98f409d7c2f26b49e8d507
```

### scenerystack-docs

```text
repository: https://github.com/scenerystack/community
commit: 519bf059fc04f5779f4a7d1a6e9d65397830a5b4
ref: main
archive: https://codeload.github.com/scenerystack/community/tar.gz/519bf059fc04f5779f4a7d1a6e9d65397830a5b4
acquired: 2026-12-03
included: docs, LICENSE, README.md
pruned-extensions: .png, .jpg, .jpeg, .gif, .mp4, .webm, .map, .js (266 files)
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### ripes-riscv-sim

```text
repository: https://github.com/mortbopet/Ripes
commit: 8df88a94713c56ca918d2d75a1bca4a7933ddd28
ref: master
archive: https://codeload.github.com/mortbopet/Ripes/tar.gz/8df88a94713c56ca918d2d75a1bca4a7933ddd28
acquired: 2026-12-03
included: docs, examples, LICENSE, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### jsxgraph-docs

```text
repository: https://github.com/jsxgraph/jsxgraph
commit: 7a2f4be761e301bd98c46e3b01f5c396f03a9d58
ref: main
archive: https://codeload.github.com/jsxgraph/jsxgraph/tar.gz/7a2f4be761e301bd98c46e3b01f5c396f03a9d58
acquired: 2026-12-03
included: llms.txt, doc/jsxgraph_refcard.tex, LICENSE.MIT, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### katex-docs

```text
repository: https://github.com/KaTeX/KaTeX
commit: 9b2280dee4acb4da7d866dbaccad120b00949c27
ref: main
archive: https://codeload.github.com/KaTeX/KaTeX/tar.gz/9b2280dee4acb4da7d866dbaccad120b00949c27
acquired: 2026-12-03
included: docs, LICENSE, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### typst-docs

```text
repository: https://github.com/typst/typst
commit: 695ff9bbe3b5f24a28e57d147338c1cfc6f967b2
ref: main
archive: https://codeload.github.com/typst/typst/tar.gz/695ff9bbe3b5f24a28e57d147338c1cfc6f967b2
acquired: 2026-12-03
included: docs, LICENSE, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### motion-canvas-docs

```text
repository: https://github.com/motion-canvas/motion-canvas
commit: 7b91435c301d530351dcf5ebb91dd139c002e405
ref: main
archive: https://codeload.github.com/motion-canvas/motion-canvas/tar.gz/7b91435c301d530351dcf5ebb91dd139c002e405
acquired: 2026-12-03
included: packages/docs/docs, LICENSE, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### v86-docs

```text
repository: https://github.com/copy/v86
commit: 3d290f2fcdde31e41a70374fc87fc6ba19bc6849
ref: master
archive: https://codeload.github.com/copy/v86/tar.gz/3d290f2fcdde31e41a70374fc87fc6ba19bc6849
acquired: 2026-12-03
included: docs, LICENSE, Readme.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### hypothesis-docs

```text
repository: https://github.com/HypothesisWorks/hypothesis
commit: b1841830afc2504199a6f7d2519f6b9db03742d7
ref: master
archive: https://codeload.github.com/HypothesisWorks/hypothesis/tar.gz/b1841830afc2504199a6f7d2519f6b9db03742d7
acquired: 2026-12-03
included: guides, paper.md, LICENSE.txt, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### z3-docs

```text
repository: https://github.com/Z3Prover/z3
commit: 0fb215e54ba26cd14d1bd2d88369ef9392d4244e
ref: master
archive: https://codeload.github.com/Z3Prover/z3/tar.gz/0fb215e54ba26cd14d1bd2d88369ef9392d4244e
acquired: 2026-12-03
included: doc, LICENSE.txt, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```

### brush-shell-docs

```text
repository: https://github.com/reubeno/brush
commit: b23485948034f81e47c1d10fc64a5b58b6bb4bae
ref: main
archive: https://codeload.github.com/reubeno/brush/tar.gz/b23485948034f81e47c1d10fc64a5b58b6bb4bae
acquired: 2026-12-03
included: docs, LICENSE, README.md
note: selected paths only; no dependency tree, history, build output, or symbolic links
```
