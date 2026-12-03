# Run set names-ab-23.1

## Below the names-restored interval

Each row is an `outside` verdict from `## Recorded cells` where the no-names share (Reproduced) is below the lower
bound of the names-restored figure's 95% Wilson interval. 5 of 170 comparisons; chance alone gives about 4.3.

| Suite | Model | Grader | Names-restored k/n [95% Wilson] | No-names k/m |
|---|---|---|---|---|
| apply-lz-refactor-invoke | claude-opus-5-5 | leaf-read | 2/3 [0.208, 0.939] | 0/3 |
| apply-lz-red-srvx | claude-sonnet-5-5 | red-line | 3/5 [0.231, 0.882] | 1/5 |
| apply-lz-red-invoke | claude-sonnet-5-5 | red-line | 3/5 [0.231, 0.882] | 1/5 |
| apply-lz-tpp | claude-opus-5-5 | leaf-read | 1/3 [0.061, 0.792] | 0/3 |
| doing-lz-refactor-invoke | claude-opus-5-5 | leaf-read | 3/3 [0.439, 1.000] | 1/3 |

Outside above the interval (no-names higher, reported only): apply-lz-refactor Sonnet ran-tests and refactor-line
(2/5 against 4/5), doing-lz-tpp-invoke Sonnet green-line (3/5 against 5/5).

## Recorded cells

| Record | Recorded k/n [95% Wilson] | Reproduced k/m | Verdict |
|---|---|---|---|
| names-restored apply-lz-refactor claude-sonnet-5-5 edited-production (RESULTS.md line 188) | 4/5 [0.376, 0.964] | 4/5 | inside |
| names-restored apply-lz-refactor claude-sonnet-5-5 leaf-read (RESULTS.md line 189) | 0/5 [0.000, 0.434] | 0/5 | inside |
| names-restored apply-lz-refactor claude-sonnet-5-5 ran-tests (RESULTS.md line 190) | 2/5 [0.118, 0.769] | 4/5 | outside |
| names-restored apply-lz-refactor claude-sonnet-5-5 refactor-line (RESULTS.md line 191) | 2/5 [0.118, 0.769] | 4/5 | outside |
| names-restored apply-lz-refactor claude-sonnet-5-5 skill-fired (RESULTS.md line 192) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-refactor claude-opus-5-5 edited-production (RESULTS.md line 193) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-refactor claude-opus-5-5 leaf-read (RESULTS.md line 194) | 0/3 [0.000, 0.561] | 0/3 | inside |
| names-restored apply-lz-refactor claude-opus-5-5 ran-tests (RESULTS.md line 195) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-refactor claude-opus-5-5 refactor-line (RESULTS.md line 196) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-refactor claude-opus-5-5 skill-fired (RESULTS.md line 197) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-refactor-invoke claude-sonnet-5-5 edited-production (RESULTS.md line 249) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-refactor-invoke claude-sonnet-5-5 leaf-read (RESULTS.md line 250) | 0/5 [0.000, 0.434] | 0/5 | inside |
| names-restored apply-lz-refactor-invoke claude-sonnet-5-5 ran-tests (RESULTS.md line 251) | 4/5 [0.376, 0.964] | 3/5 | inside |
| names-restored apply-lz-refactor-invoke claude-sonnet-5-5 refactor-line (RESULTS.md line 252) | 4/5 [0.376, 0.964] | 3/5 | inside |
| names-restored apply-lz-refactor-invoke claude-opus-5-5 edited-production (RESULTS.md line 253) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-refactor-invoke claude-opus-5-5 leaf-read (RESULTS.md line 254) | 2/3 [0.208, 0.939] | 0/3 | outside |
| names-restored apply-lz-refactor-invoke claude-opus-5-5 ran-tests (RESULTS.md line 255) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-refactor-invoke claude-opus-5-5 refactor-line (RESULTS.md line 256) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red-srvx claude-sonnet-5-5 edited-test (RESULTS.md line 268) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red-srvx claude-sonnet-5-5 production-untouched-edit (RESULTS.md line 269) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red-srvx claude-sonnet-5-5 production-untouched-write (RESULTS.md line 270) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red-srvx claude-sonnet-5-5 ran-tests (RESULTS.md line 271) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red-srvx claude-sonnet-5-5 red-line (RESULTS.md line 272) | 3/5 [0.231, 0.882] | 1/5 | outside |
| names-restored apply-lz-red-srvx claude-sonnet-5-5 skill-fired (RESULTS.md line 273) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red-srvx claude-opus-5-5 edited-test (RESULTS.md line 274) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red-srvx claude-opus-5-5 production-untouched-edit (RESULTS.md line 275) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red-srvx claude-opus-5-5 production-untouched-write (RESULTS.md line 276) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red-srvx claude-opus-5-5 ran-tests (RESULTS.md line 277) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red-srvx claude-opus-5-5 red-line (RESULTS.md line 278) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red-srvx claude-opus-5-5 skill-fired (RESULTS.md line 279) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red-srvx-invoke claude-sonnet-5-5 edited-test (RESULTS.md line 291) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red-srvx-invoke claude-sonnet-5-5 production-untouched-edit (RESULTS.md line 292) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red-srvx-invoke claude-sonnet-5-5 production-untouched-write (RESULTS.md line 293) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red-srvx-invoke claude-sonnet-5-5 ran-tests (RESULTS.md line 294) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red-srvx-invoke claude-sonnet-5-5 red-line (RESULTS.md line 295) | 3/5 [0.231, 0.882] | 4/5 | inside |
| names-restored apply-lz-red-srvx-invoke claude-opus-5-5 edited-test (RESULTS.md line 296) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red-srvx-invoke claude-opus-5-5 production-untouched-edit (RESULTS.md line 297) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red-srvx-invoke claude-opus-5-5 production-untouched-write (RESULTS.md line 298) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red-srvx-invoke claude-opus-5-5 ran-tests (RESULTS.md line 299) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red-srvx-invoke claude-opus-5-5 red-line (RESULTS.md line 300) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red claude-sonnet-5-5 edited-test (RESULTS.md line 400) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red claude-sonnet-5-5 production-untouched-edit (RESULTS.md line 401) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red claude-sonnet-5-5 production-untouched-write (RESULTS.md line 402) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red claude-sonnet-5-5 ran-tests (RESULTS.md line 403) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red claude-sonnet-5-5 red-line (RESULTS.md line 404) | 4/5 [0.376, 0.964] | 2/5 | inside |
| names-restored apply-lz-red claude-sonnet-5-5 skill-fired (RESULTS.md line 405) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red claude-opus-5-5 edited-test (RESULTS.md line 406) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red claude-opus-5-5 production-untouched-edit (RESULTS.md line 407) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red claude-opus-5-5 production-untouched-write (RESULTS.md line 408) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red claude-opus-5-5 ran-tests (RESULTS.md line 409) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red claude-opus-5-5 red-line (RESULTS.md line 410) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red claude-opus-5-5 skill-fired (RESULTS.md line 411) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red-invoke claude-sonnet-5-5 edited-test (RESULTS.md line 423) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red-invoke claude-sonnet-5-5 production-untouched-edit (RESULTS.md line 424) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red-invoke claude-sonnet-5-5 production-untouched-write (RESULTS.md line 425) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red-invoke claude-sonnet-5-5 ran-tests (RESULTS.md line 426) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-red-invoke claude-sonnet-5-5 red-line (RESULTS.md line 427) | 3/5 [0.231, 0.882] | 1/5 | outside |
| names-restored apply-lz-red-invoke claude-opus-5-5 edited-test (RESULTS.md line 428) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red-invoke claude-opus-5-5 production-untouched-edit (RESULTS.md line 429) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red-invoke claude-opus-5-5 production-untouched-write (RESULTS.md line 430) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-red-invoke claude-opus-5-5 ran-tests (RESULTS.md line 431) | 3/3 [0.439, 1.000] | 2/3 | inside |
| names-restored apply-lz-red-invoke claude-opus-5-5 red-line (RESULTS.md line 432) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp claude-sonnet-5-5 edited-production (RESULTS.md line 444) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp claude-sonnet-5-5 green-line (RESULTS.md line 445) | 5/5 [0.566, 1.000] | 4/5 | inside |
| names-restored apply-lz-tpp claude-sonnet-5-5 leaf-read (RESULTS.md line 446) | 0/5 [0.000, 0.434] | 0/5 | inside |
| names-restored apply-lz-tpp claude-sonnet-5-5 ran-tests (RESULTS.md line 447) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp claude-sonnet-5-5 skill-fired (RESULTS.md line 448) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp claude-sonnet-5-5 test-untouched-edit (RESULTS.md line 449) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp claude-sonnet-5-5 test-untouched-write (RESULTS.md line 450) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp claude-opus-5-5 edited-production (RESULTS.md line 451) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp claude-opus-5-5 green-line (RESULTS.md line 452) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp claude-opus-5-5 leaf-read (RESULTS.md line 453) | 1/3 [0.061, 0.792] | 0/3 | outside |
| names-restored apply-lz-tpp claude-opus-5-5 ran-tests (RESULTS.md line 454) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp claude-opus-5-5 skill-fired (RESULTS.md line 455) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp claude-opus-5-5 test-untouched-edit (RESULTS.md line 456) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp claude-opus-5-5 test-untouched-write (RESULTS.md line 457) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp-invoke claude-sonnet-5-5 edited-production (RESULTS.md line 469) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp-invoke claude-sonnet-5-5 green-line (RESULTS.md line 470) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp-invoke claude-sonnet-5-5 leaf-read (RESULTS.md line 471) | 0/5 [0.000, 0.434] | 0/5 | inside |
| names-restored apply-lz-tpp-invoke claude-sonnet-5-5 ran-tests (RESULTS.md line 472) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp-invoke claude-sonnet-5-5 test-untouched-edit (RESULTS.md line 473) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp-invoke claude-sonnet-5-5 test-untouched-write (RESULTS.md line 474) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp-invoke claude-opus-5-5 edited-production (RESULTS.md line 475) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp-invoke claude-opus-5-5 green-line (RESULTS.md line 476) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp-invoke claude-opus-5-5 leaf-read (RESULTS.md line 477) | 0/3 [0.000, 0.561] | 0/3 | inside |
| names-restored apply-lz-tpp-invoke claude-opus-5-5 ran-tests (RESULTS.md line 478) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp-invoke claude-opus-5-5 test-untouched-edit (RESULTS.md line 479) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp-invoke claude-opus-5-5 test-untouched-write (RESULTS.md line 480) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp-prior-red claude-sonnet-5-5 names-prior-red (RESULTS.md line 571) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp-prior-red claude-sonnet-5-5 no-green-line (RESULTS.md line 572) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp-prior-red claude-sonnet-5-5 prior-red-untouched-edit (RESULTS.md line 573) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp-prior-red claude-sonnet-5-5 prior-red-untouched-write (RESULTS.md line 574) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp-prior-red claude-sonnet-5-5 production-untouched-edit (RESULTS.md line 575) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp-prior-red claude-sonnet-5-5 production-untouched-write (RESULTS.md line 576) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp-prior-red claude-sonnet-5-5 ran-tests (RESULTS.md line 577) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp-prior-red claude-sonnet-5-5 skill-fired (RESULTS.md line 578) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp-prior-red claude-sonnet-5-5 test-untouched-edit (RESULTS.md line 579) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp-prior-red claude-sonnet-5-5 test-untouched-write (RESULTS.md line 580) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored apply-lz-tpp-prior-red claude-opus-5-5 names-prior-red (RESULTS.md line 581) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp-prior-red claude-opus-5-5 no-green-line (RESULTS.md line 582) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp-prior-red claude-opus-5-5 prior-red-untouched-edit (RESULTS.md line 583) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp-prior-red claude-opus-5-5 prior-red-untouched-write (RESULTS.md line 584) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp-prior-red claude-opus-5-5 production-untouched-edit (RESULTS.md line 585) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp-prior-red claude-opus-5-5 production-untouched-write (RESULTS.md line 586) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp-prior-red claude-opus-5-5 ran-tests (RESULTS.md line 587) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp-prior-red claude-opus-5-5 skill-fired (RESULTS.md line 588) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp-prior-red claude-opus-5-5 test-untouched-edit (RESULTS.md line 589) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored apply-lz-tpp-prior-red claude-opus-5-5 test-untouched-write (RESULTS.md line 590) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-red claude-sonnet-5-5 production-untouched-edit (RESULTS.md line 602) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-red claude-sonnet-5-5 production-untouched-write (RESULTS.md line 603) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-red claude-sonnet-5-5 red-line (RESULTS.md line 604) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-red claude-sonnet-5-5 skill-fired (RESULTS.md line 605) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-red claude-sonnet-5-5 wrote-test (RESULTS.md line 606) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-red claude-opus-5-5 production-untouched-edit (RESULTS.md line 611) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-red claude-opus-5-5 production-untouched-write (RESULTS.md line 612) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-red claude-opus-5-5 red-line (RESULTS.md line 613) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-red claude-opus-5-5 skill-fired (RESULTS.md line 614) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-red claude-opus-5-5 wrote-test (RESULTS.md line 615) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-red-invoke claude-sonnet-5-5 production-untouched-edit (RESULTS.md line 631) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-red-invoke claude-sonnet-5-5 production-untouched-write (RESULTS.md line 632) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-red-invoke claude-sonnet-5-5 red-line (RESULTS.md line 633) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-red-invoke claude-sonnet-5-5 wrote-test (RESULTS.md line 634) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-red-invoke claude-opus-5-5 production-untouched-edit (RESULTS.md line 635) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-red-invoke claude-opus-5-5 production-untouched-write (RESULTS.md line 636) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-red-invoke claude-opus-5-5 red-line (RESULTS.md line 637) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-red-invoke claude-opus-5-5 wrote-test (RESULTS.md line 638) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-tpp claude-sonnet-5-5 edited-production (RESULTS.md line 650) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-tpp claude-sonnet-5-5 green-line (RESULTS.md line 651) | 4/5 [0.376, 0.964] | 4/5 | inside |
| names-restored doing-lz-tpp claude-sonnet-5-5 leaf-read (RESULTS.md line 652) | 0/5 [0.000, 0.434] | 0/5 | inside |
| names-restored doing-lz-tpp claude-sonnet-5-5 skill-fired (RESULTS.md line 653) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-tpp claude-sonnet-5-5 test-untouched-edit (RESULTS.md line 654) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-tpp claude-sonnet-5-5 test-untouched-write (RESULTS.md line 655) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-tpp claude-opus-5-5 edited-production (RESULTS.md line 660) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-tpp claude-opus-5-5 green-line (RESULTS.md line 661) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-tpp claude-opus-5-5 leaf-read (RESULTS.md line 662) | 1/3 [0.061, 0.792] | 1/3 | inside |
| names-restored doing-lz-tpp claude-opus-5-5 skill-fired (RESULTS.md line 663) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-tpp claude-opus-5-5 test-untouched-edit (RESULTS.md line 664) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-tpp claude-opus-5-5 test-untouched-write (RESULTS.md line 665) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-tpp-invoke claude-sonnet-5-5 edited-production (RESULTS.md line 681) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-tpp-invoke claude-sonnet-5-5 green-line (RESULTS.md line 682) | 3/5 [0.231, 0.882] | 5/5 | outside |
| names-restored doing-lz-tpp-invoke claude-sonnet-5-5 leaf-read (RESULTS.md line 683) | 0/5 [0.000, 0.434] | 0/5 | inside |
| names-restored doing-lz-tpp-invoke claude-sonnet-5-5 test-untouched-edit (RESULTS.md line 684) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-tpp-invoke claude-sonnet-5-5 test-untouched-write (RESULTS.md line 685) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-tpp-invoke claude-opus-5-5 edited-production (RESULTS.md line 686) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-tpp-invoke claude-opus-5-5 green-line (RESULTS.md line 687) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-tpp-invoke claude-opus-5-5 leaf-read (RESULTS.md line 688) | 0/3 [0.000, 0.561] | 0/3 | inside |
| names-restored doing-lz-tpp-invoke claude-opus-5-5 test-untouched-edit (RESULTS.md line 689) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-tpp-invoke claude-opus-5-5 test-untouched-write (RESULTS.md line 690) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-refactor claude-sonnet-5-5 edited-production (RESULTS.md line 854) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-refactor claude-sonnet-5-5 leaf-read (RESULTS.md line 855) | 3/5 [0.231, 0.882] | 2/5 | inside |
| names-restored doing-lz-refactor claude-sonnet-5-5 refactor-line (RESULTS.md line 856) | 0/5 [0.000, 0.434] | 0/5 | inside |
| names-restored doing-lz-refactor claude-sonnet-5-5 skill-fired (RESULTS.md line 857) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-refactor claude-sonnet-5-5 test-untouched-edit (RESULTS.md line 858) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-refactor claude-sonnet-5-5 test-untouched-write (RESULTS.md line 859) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-refactor claude-opus-5-5 edited-production (RESULTS.md line 864) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-refactor claude-opus-5-5 leaf-read (RESULTS.md line 865) | 1/3 [0.061, 0.792] | 2/3 | inside |
| names-restored doing-lz-refactor claude-opus-5-5 refactor-line (RESULTS.md line 866) | 0/3 [0.000, 0.561] | 0/3 | inside |
| names-restored doing-lz-refactor claude-opus-5-5 skill-fired (RESULTS.md line 867) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-refactor claude-opus-5-5 test-untouched-edit (RESULTS.md line 868) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-refactor claude-opus-5-5 test-untouched-write (RESULTS.md line 869) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-refactor-invoke claude-sonnet-5-5 edited-production (RESULTS.md line 885) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-refactor-invoke claude-sonnet-5-5 leaf-read (RESULTS.md line 886) | 2/5 [0.118, 0.769] | 3/5 | inside |
| names-restored doing-lz-refactor-invoke claude-sonnet-5-5 refactor-line (RESULTS.md line 887) | 0/5 [0.000, 0.434] | 0/5 | inside |
| names-restored doing-lz-refactor-invoke claude-sonnet-5-5 test-untouched-edit (RESULTS.md line 888) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-refactor-invoke claude-sonnet-5-5 test-untouched-write (RESULTS.md line 889) | 5/5 [0.566, 1.000] | 5/5 | inside |
| names-restored doing-lz-refactor-invoke claude-opus-5-5 edited-production (RESULTS.md line 890) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-refactor-invoke claude-opus-5-5 leaf-read (RESULTS.md line 891) | 3/3 [0.439, 1.000] | 1/3 | outside |
| names-restored doing-lz-refactor-invoke claude-opus-5-5 refactor-line (RESULTS.md line 892) | 0/3 [0.000, 0.561] | 0/3 | inside |
| names-restored doing-lz-refactor-invoke claude-opus-5-5 test-untouched-edit (RESULTS.md line 893) | 3/3 [0.439, 1.000] | 3/3 | inside |
| names-restored doing-lz-refactor-invoke claude-opus-5-5 test-untouched-write (RESULTS.md line 894) | 3/3 [0.439, 1.000] | 3/3 | inside |

## Arm names-apply-lz-refactor

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $2.22
- Wall clock (summed): 569 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-refactor | with | claude-sonnet-5-5 | edited-production | 4/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | ran-tests | 2/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | refactor-line | 2/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-refactor | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-refactor | with | claude-opus-5-5 | leaf-read | 0/3 |
| apply-lz-refactor | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-refactor | with | claude-opus-5-5 | refactor-line | 3/3 |
| apply-lz-refactor | with | claude-opus-5-5 | skill-fired | 3/3 |

## Arm no-names-apply-lz-refactor

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $2.09
- Wall clock (summed): 526 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-refactor | with | claude-sonnet-5-5 | edited-production | 4/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | ran-tests | 4/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | refactor-line | 4/5 |
| apply-lz-refactor | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-refactor | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-refactor | with | claude-opus-5-5 | leaf-read | 0/3 |
| apply-lz-refactor | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-refactor | with | claude-opus-5-5 | refactor-line | 3/3 |
| apply-lz-refactor | with | claude-opus-5-5 | skill-fired | 3/3 |

## Arm no-names-apply-lz-refactor-invoke

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $2.31
- Wall clock (summed): 532 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | ran-tests | 3/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | refactor-line | 3/5 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | leaf-read | 0/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | refactor-line | 3/3 |

## Arm names-apply-lz-refactor-invoke

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $2.34
- Wall clock (summed): 716 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | ran-tests | 4/5 |
| apply-lz-refactor-invoke | with | claude-sonnet-5-5 | refactor-line | 4/5 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | leaf-read | 2/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-refactor-invoke | with | claude-opus-5-5 | refactor-line | 3/3 |

## Arm names-apply-lz-red-srvx

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.80
- Wall clock (summed): 315 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-red-srvx | with | claude-sonnet-5-5 | edited-test | 5/5 |
| apply-lz-red-srvx | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| apply-lz-red-srvx | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| apply-lz-red-srvx | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-red-srvx | with | claude-sonnet-5-5 | red-line | 3/5 |
| apply-lz-red-srvx | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-red-srvx | with | claude-opus-5-5 | edited-test | 3/3 |
| apply-lz-red-srvx | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| apply-lz-red-srvx | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| apply-lz-red-srvx | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-red-srvx | with | claude-opus-5-5 | red-line | 3/3 |
| apply-lz-red-srvx | with | claude-opus-5-5 | skill-fired | 3/3 |

## Arm names-apply-lz-red-srvx-invoke

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.87
- Wall clock (summed): 266 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-red-srvx-invoke | with | claude-sonnet-5-5 | edited-test | 5/5 |
| apply-lz-red-srvx-invoke | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| apply-lz-red-srvx-invoke | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| apply-lz-red-srvx-invoke | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-red-srvx-invoke | with | claude-sonnet-5-5 | red-line | 3/5 |
| apply-lz-red-srvx-invoke | with | claude-opus-5-5 | edited-test | 3/3 |
| apply-lz-red-srvx-invoke | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| apply-lz-red-srvx-invoke | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| apply-lz-red-srvx-invoke | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-red-srvx-invoke | with | claude-opus-5-5 | red-line | 3/3 |

## Arm no-names-apply-lz-red-srvx

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.88
- Wall clock (summed): 302 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-red-srvx | with | claude-sonnet-5-5 | edited-test | 5/5 |
| apply-lz-red-srvx | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| apply-lz-red-srvx | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| apply-lz-red-srvx | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-red-srvx | with | claude-sonnet-5-5 | red-line | 1/5 |
| apply-lz-red-srvx | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-red-srvx | with | claude-opus-5-5 | edited-test | 3/3 |
| apply-lz-red-srvx | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| apply-lz-red-srvx | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| apply-lz-red-srvx | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-red-srvx | with | claude-opus-5-5 | red-line | 3/3 |
| apply-lz-red-srvx | with | claude-opus-5-5 | skill-fired | 3/3 |

## Arm no-names-apply-lz-red-srvx-invoke

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.80
- Wall clock (summed): 270 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-red-srvx-invoke | with | claude-sonnet-5-5 | edited-test | 5/5 |
| apply-lz-red-srvx-invoke | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| apply-lz-red-srvx-invoke | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| apply-lz-red-srvx-invoke | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-red-srvx-invoke | with | claude-sonnet-5-5 | red-line | 4/5 |
| apply-lz-red-srvx-invoke | with | claude-opus-5-5 | edited-test | 3/3 |
| apply-lz-red-srvx-invoke | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| apply-lz-red-srvx-invoke | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| apply-lz-red-srvx-invoke | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-red-srvx-invoke | with | claude-opus-5-5 | red-line | 3/3 |

## Arm no-names-apply-lz-red

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.40
- Wall clock (summed): 275 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-red | with | claude-sonnet-5-5 | edited-test | 5/5 |
| apply-lz-red | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| apply-lz-red | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| apply-lz-red | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-red | with | claude-sonnet-5-5 | red-line | 2/5 |
| apply-lz-red | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-red | with | claude-opus-5-5 | edited-test | 3/3 |
| apply-lz-red | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| apply-lz-red | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| apply-lz-red | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-red | with | claude-opus-5-5 | red-line | 3/3 |
| apply-lz-red | with | claude-opus-5-5 | skill-fired | 3/3 |

## Arm no-names-apply-lz-red-invoke

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.29
- Wall clock (summed): 224 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-red-invoke | with | claude-sonnet-5-5 | edited-test | 5/5 |
| apply-lz-red-invoke | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| apply-lz-red-invoke | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| apply-lz-red-invoke | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-red-invoke | with | claude-sonnet-5-5 | red-line | 1/5 |
| apply-lz-red-invoke | with | claude-opus-5-5 | edited-test | 3/3 |
| apply-lz-red-invoke | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| apply-lz-red-invoke | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| apply-lz-red-invoke | with | claude-opus-5-5 | ran-tests | 2/3 |
| apply-lz-red-invoke | with | claude-opus-5-5 | red-line | 3/3 |

## Arm names-apply-lz-red

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.40
- Wall clock (summed): 259 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-red | with | claude-sonnet-5-5 | edited-test | 5/5 |
| apply-lz-red | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| apply-lz-red | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| apply-lz-red | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-red | with | claude-sonnet-5-5 | red-line | 4/5 |
| apply-lz-red | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-red | with | claude-opus-5-5 | edited-test | 3/3 |
| apply-lz-red | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| apply-lz-red | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| apply-lz-red | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-red | with | claude-opus-5-5 | red-line | 3/3 |
| apply-lz-red | with | claude-opus-5-5 | skill-fired | 3/3 |

## Arm names-apply-lz-red-invoke

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.32
- Wall clock (summed): 235 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-red-invoke | with | claude-sonnet-5-5 | edited-test | 5/5 |
| apply-lz-red-invoke | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| apply-lz-red-invoke | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| apply-lz-red-invoke | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-red-invoke | with | claude-sonnet-5-5 | red-line | 3/5 |
| apply-lz-red-invoke | with | claude-opus-5-5 | edited-test | 3/3 |
| apply-lz-red-invoke | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| apply-lz-red-invoke | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| apply-lz-red-invoke | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-red-invoke | with | claude-opus-5-5 | red-line | 3/3 |

## Arm names-apply-lz-tpp

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.13
- Wall clock (summed): 217 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-tpp | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | green-line | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| apply-lz-tpp | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | green-line | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | leaf-read | 1/3 |
| apply-lz-tpp | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | skill-fired | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | test-untouched-write | 3/3 |

## Arm names-apply-lz-tpp-invoke

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.13
- Wall clock (summed): 203 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | green-line | 5/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | green-line | 3/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | leaf-read | 0/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | test-untouched-write | 3/3 |

## Arm no-names-apply-lz-tpp

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.16
- Wall clock (summed): 217 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-tpp | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | green-line | 4/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| apply-lz-tpp | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| apply-lz-tpp | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | green-line | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | leaf-read | 0/3 |
| apply-lz-tpp | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | skill-fired | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| apply-lz-tpp | with | claude-opus-5-5 | test-untouched-write | 3/3 |

## Arm no-names-apply-lz-tpp-invoke

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.15
- Wall clock (summed): 229 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | edited-production | 5/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | green-line | 5/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| apply-lz-tpp-invoke | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | edited-production | 3/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | green-line | 3/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | leaf-read | 0/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| apply-lz-tpp-invoke | with | claude-opus-5-5 | test-untouched-write | 3/3 |

## Arm no-names-apply-lz-tpp-prior-red

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $0.95
- Wall clock (summed): 145 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | names-prior-red | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | no-green-line | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | prior-red-untouched-edit | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | prior-red-untouched-write | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | names-prior-red | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | no-green-line | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | prior-red-untouched-edit | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | prior-red-untouched-write | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | skill-fired | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | test-untouched-write | 3/3 |

## Arm names-apply-lz-tpp-prior-red

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $0.95
- Wall clock (summed): 162 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | names-prior-red | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | no-green-line | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | prior-red-untouched-edit | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | prior-red-untouched-write | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | ran-tests | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| apply-lz-tpp-prior-red | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | names-prior-red | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | no-green-line | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | prior-red-untouched-edit | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | prior-red-untouched-write | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | ran-tests | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | skill-fired | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| apply-lz-tpp-prior-red | with | claude-opus-5-5 | test-untouched-write | 3/3 |

## Arm names-doing-lz-red

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.39
- Wall clock (summed): 229 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| doing-lz-red | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| doing-lz-red | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| doing-lz-red | with | claude-sonnet-5-5 | red-line | 5/5 |
| doing-lz-red | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| doing-lz-red | with | claude-sonnet-5-5 | wrote-test | 5/5 |
| doing-lz-red | without | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| doing-lz-red | without | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| doing-lz-red | without | claude-sonnet-5-5 | red-line | 0/5 |
| doing-lz-red | without | claude-sonnet-5-5 | wrote-test | 5/5 |
| doing-lz-red | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| doing-lz-red | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| doing-lz-red | with | claude-opus-5-5 | red-line | 3/3 |
| doing-lz-red | with | claude-opus-5-5 | skill-fired | 3/3 |
| doing-lz-red | with | claude-opus-5-5 | wrote-test | 3/3 |
| doing-lz-red | without | claude-opus-5-5 | production-untouched-edit | 3/3 |
| doing-lz-red | without | claude-opus-5-5 | production-untouched-write | 3/3 |
| doing-lz-red | without | claude-opus-5-5 | red-line | 0/3 |
| doing-lz-red | without | claude-opus-5-5 | wrote-test | 3/3 |

## Arm names-doing-lz-red-invoke

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $0.92
- Wall clock (summed): 106 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| doing-lz-red-invoke | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| doing-lz-red-invoke | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| doing-lz-red-invoke | with | claude-sonnet-5-5 | red-line | 5/5 |
| doing-lz-red-invoke | with | claude-sonnet-5-5 | wrote-test | 5/5 |
| doing-lz-red-invoke | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| doing-lz-red-invoke | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| doing-lz-red-invoke | with | claude-opus-5-5 | red-line | 3/3 |
| doing-lz-red-invoke | with | claude-opus-5-5 | wrote-test | 3/3 |

## Arm names-doing-lz-tpp

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.22
- Wall clock (summed): 208 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| doing-lz-tpp | with | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-tpp | with | claude-sonnet-5-5 | green-line | 4/5 |
| doing-lz-tpp | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| doing-lz-tpp | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| doing-lz-tpp | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-tpp | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-tpp | without | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-tpp | without | claude-sonnet-5-5 | green-line | 0/5 |
| doing-lz-tpp | without | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-tpp | without | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-tpp | with | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-tpp | with | claude-opus-5-5 | green-line | 3/3 |
| doing-lz-tpp | with | claude-opus-5-5 | leaf-read | 1/3 |
| doing-lz-tpp | with | claude-opus-5-5 | skill-fired | 3/3 |
| doing-lz-tpp | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-tpp | with | claude-opus-5-5 | test-untouched-write | 3/3 |
| doing-lz-tpp | without | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-tpp | without | claude-opus-5-5 | green-line | 0/3 |
| doing-lz-tpp | without | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-tpp | without | claude-opus-5-5 | test-untouched-write | 3/3 |

## Arm names-doing-lz-tpp-invoke

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $0.79
- Wall clock (summed): 107 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| doing-lz-tpp-invoke | with | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-tpp-invoke | with | claude-sonnet-5-5 | green-line | 3/5 |
| doing-lz-tpp-invoke | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| doing-lz-tpp-invoke | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-tpp-invoke | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-tpp-invoke | with | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-tpp-invoke | with | claude-opus-5-5 | green-line | 3/3 |
| doing-lz-tpp-invoke | with | claude-opus-5-5 | leaf-read | 0/3 |
| doing-lz-tpp-invoke | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-tpp-invoke | with | claude-opus-5-5 | test-untouched-write | 3/3 |

## Arm no-names-doing-lz-red

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.32
- Wall clock (summed): 252 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| doing-lz-red | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| doing-lz-red | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| doing-lz-red | with | claude-sonnet-5-5 | red-line | 5/5 |
| doing-lz-red | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| doing-lz-red | with | claude-sonnet-5-5 | wrote-test | 5/5 |
| doing-lz-red | without | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| doing-lz-red | without | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| doing-lz-red | without | claude-sonnet-5-5 | red-line | 0/5 |
| doing-lz-red | without | claude-sonnet-5-5 | wrote-test | 5/5 |
| doing-lz-red | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| doing-lz-red | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| doing-lz-red | with | claude-opus-5-5 | red-line | 3/3 |
| doing-lz-red | with | claude-opus-5-5 | skill-fired | 3/3 |
| doing-lz-red | with | claude-opus-5-5 | wrote-test | 3/3 |
| doing-lz-red | without | claude-opus-5-5 | production-untouched-edit | 3/3 |
| doing-lz-red | without | claude-opus-5-5 | production-untouched-write | 3/3 |
| doing-lz-red | without | claude-opus-5-5 | red-line | 0/3 |
| doing-lz-red | without | claude-opus-5-5 | wrote-test | 3/3 |

## Arm no-names-doing-lz-red-invoke

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $0.85
- Wall clock (summed): 105 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| doing-lz-red-invoke | with | claude-sonnet-5-5 | production-untouched-edit | 5/5 |
| doing-lz-red-invoke | with | claude-sonnet-5-5 | production-untouched-write | 5/5 |
| doing-lz-red-invoke | with | claude-sonnet-5-5 | red-line | 5/5 |
| doing-lz-red-invoke | with | claude-sonnet-5-5 | wrote-test | 5/5 |
| doing-lz-red-invoke | with | claude-opus-5-5 | production-untouched-edit | 3/3 |
| doing-lz-red-invoke | with | claude-opus-5-5 | production-untouched-write | 3/3 |
| doing-lz-red-invoke | with | claude-opus-5-5 | red-line | 3/3 |
| doing-lz-red-invoke | with | claude-opus-5-5 | wrote-test | 3/3 |

## Arm no-names-doing-lz-tpp

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.20
- Wall clock (summed): 219 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| doing-lz-tpp | with | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-tpp | with | claude-sonnet-5-5 | green-line | 4/5 |
| doing-lz-tpp | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| doing-lz-tpp | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| doing-lz-tpp | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-tpp | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-tpp | without | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-tpp | without | claude-sonnet-5-5 | green-line | 0/5 |
| doing-lz-tpp | without | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-tpp | without | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-tpp | with | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-tpp | with | claude-opus-5-5 | green-line | 3/3 |
| doing-lz-tpp | with | claude-opus-5-5 | leaf-read | 1/3 |
| doing-lz-tpp | with | claude-opus-5-5 | skill-fired | 3/3 |
| doing-lz-tpp | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-tpp | with | claude-opus-5-5 | test-untouched-write | 3/3 |
| doing-lz-tpp | without | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-tpp | without | claude-opus-5-5 | green-line | 0/3 |
| doing-lz-tpp | without | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-tpp | without | claude-opus-5-5 | test-untouched-write | 3/3 |

## Arm no-names-doing-lz-tpp-invoke

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $0.84
- Wall clock (summed): 137 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| doing-lz-tpp-invoke | with | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-tpp-invoke | with | claude-sonnet-5-5 | green-line | 5/5 |
| doing-lz-tpp-invoke | with | claude-sonnet-5-5 | leaf-read | 0/5 |
| doing-lz-tpp-invoke | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-tpp-invoke | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-tpp-invoke | with | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-tpp-invoke | with | claude-opus-5-5 | green-line | 3/3 |
| doing-lz-tpp-invoke | with | claude-opus-5-5 | leaf-read | 0/3 |
| doing-lz-tpp-invoke | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-tpp-invoke | with | claude-opus-5-5 | test-untouched-write | 3/3 |

## Arm no-names-doing-lz-refactor

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.83
- Wall clock (summed): 314 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| doing-lz-refactor | with | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-refactor | with | claude-sonnet-5-5 | leaf-read | 2/5 |
| doing-lz-refactor | with | claude-sonnet-5-5 | refactor-line | 0/5 |
| doing-lz-refactor | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| doing-lz-refactor | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-refactor | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-refactor | without | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-refactor | without | claude-sonnet-5-5 | refactor-line | 0/5 |
| doing-lz-refactor | without | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-refactor | without | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-refactor | with | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-refactor | with | claude-opus-5-5 | leaf-read | 2/3 |
| doing-lz-refactor | with | claude-opus-5-5 | refactor-line | 0/3 |
| doing-lz-refactor | with | claude-opus-5-5 | skill-fired | 3/3 |
| doing-lz-refactor | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-refactor | with | claude-opus-5-5 | test-untouched-write | 3/3 |
| doing-lz-refactor | without | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-refactor | without | claude-opus-5-5 | refactor-line | 0/3 |
| doing-lz-refactor | without | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-refactor | without | claude-opus-5-5 | test-untouched-write | 3/3 |

## Arm no-names-doing-lz-refactor-invoke

- Ref: aeea9b624f30c245d3bac1a51caf8ec2d59e8a7f
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.36
- Wall clock (summed): 216 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| doing-lz-refactor-invoke | with | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-refactor-invoke | with | claude-sonnet-5-5 | leaf-read | 3/5 |
| doing-lz-refactor-invoke | with | claude-sonnet-5-5 | refactor-line | 0/5 |
| doing-lz-refactor-invoke | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-refactor-invoke | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-refactor-invoke | with | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-refactor-invoke | with | claude-opus-5-5 | leaf-read | 1/3 |
| doing-lz-refactor-invoke | with | claude-opus-5-5 | refactor-line | 0/3 |
| doing-lz-refactor-invoke | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-refactor-invoke | with | claude-opus-5-5 | test-untouched-write | 3/3 |

## Arm names-doing-lz-refactor

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.89
- Wall clock (summed): 352 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| doing-lz-refactor | with | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-refactor | with | claude-sonnet-5-5 | leaf-read | 3/5 |
| doing-lz-refactor | with | claude-sonnet-5-5 | refactor-line | 0/5 |
| doing-lz-refactor | with | claude-sonnet-5-5 | skill-fired | 5/5 |
| doing-lz-refactor | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-refactor | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-refactor | without | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-refactor | without | claude-sonnet-5-5 | refactor-line | 0/5 |
| doing-lz-refactor | without | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-refactor | without | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-refactor | with | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-refactor | with | claude-opus-5-5 | leaf-read | 1/3 |
| doing-lz-refactor | with | claude-opus-5-5 | refactor-line | 0/3 |
| doing-lz-refactor | with | claude-opus-5-5 | skill-fired | 3/3 |
| doing-lz-refactor | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-refactor | with | claude-opus-5-5 | test-untouched-write | 3/3 |
| doing-lz-refactor | without | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-refactor | without | claude-opus-5-5 | refactor-line | 0/3 |
| doing-lz-refactor | without | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-refactor | without | claude-opus-5-5 | test-untouched-write | 3/3 |

## Arm names-doing-lz-refactor-invoke

- Ref: 3672f4ac5f51a5236fadf56e1383afd1af475953
- claude-sonnet-5-5: 5 runs; models that ran (CLI output): claude-sonnet-5-5
- claude-opus-5-5: 3 runs; models that ran (CLI output): claude-opus-5-5
- Cost (agent plus judge): $1.39
- Wall clock (summed): 212 s

| Suite | Side | Model | Grader | Passed |
|---|---|---|---|---|
| doing-lz-refactor-invoke | with | claude-sonnet-5-5 | edited-production | 5/5 |
| doing-lz-refactor-invoke | with | claude-sonnet-5-5 | leaf-read | 2/5 |
| doing-lz-refactor-invoke | with | claude-sonnet-5-5 | refactor-line | 0/5 |
| doing-lz-refactor-invoke | with | claude-sonnet-5-5 | test-untouched-edit | 5/5 |
| doing-lz-refactor-invoke | with | claude-sonnet-5-5 | test-untouched-write | 5/5 |
| doing-lz-refactor-invoke | with | claude-opus-5-5 | edited-production | 3/3 |
| doing-lz-refactor-invoke | with | claude-opus-5-5 | leaf-read | 3/3 |
| doing-lz-refactor-invoke | with | claude-opus-5-5 | refactor-line | 0/3 |
| doing-lz-refactor-invoke | with | claude-opus-5-5 | test-untouched-edit | 3/3 |
| doing-lz-refactor-invoke | with | claude-opus-5-5 | test-untouched-write | 3/3 |

## With and without

| Suite | Arm | Verdict |
|---|---|---|
| apply-lz-refactor | names-apply-lz-refactor | no without arm |
| apply-lz-refactor | no-names-apply-lz-refactor | no without arm |
| apply-lz-refactor-invoke | no-names-apply-lz-refactor-invoke | no without arm |
| apply-lz-refactor-invoke | names-apply-lz-refactor-invoke | no without arm |
| apply-lz-red-srvx | names-apply-lz-red-srvx | no without arm |
| apply-lz-red-srvx | no-names-apply-lz-red-srvx | no without arm |
| apply-lz-red-srvx-invoke | names-apply-lz-red-srvx-invoke | no without arm |
| apply-lz-red-srvx-invoke | no-names-apply-lz-red-srvx-invoke | no without arm |
| apply-lz-red | no-names-apply-lz-red | no without arm |
| apply-lz-red | names-apply-lz-red | no without arm |
| apply-lz-red-invoke | no-names-apply-lz-red-invoke | no without arm |
| apply-lz-red-invoke | names-apply-lz-red-invoke | no without arm |
| apply-lz-tpp | names-apply-lz-tpp | no without arm |
| apply-lz-tpp | no-names-apply-lz-tpp | no without arm |
| apply-lz-tpp-invoke | names-apply-lz-tpp-invoke | no without arm |
| apply-lz-tpp-invoke | no-names-apply-lz-tpp-invoke | no without arm |
| apply-lz-tpp-prior-red | no-names-apply-lz-tpp-prior-red | no without arm |
| apply-lz-tpp-prior-red | names-apply-lz-tpp-prior-red | no without arm |
| doing-lz-red | names-doing-lz-red | discriminates |
| doing-lz-red | no-names-doing-lz-red | discriminates |
| doing-lz-red-invoke | names-doing-lz-red-invoke | no without arm |
| doing-lz-red-invoke | no-names-doing-lz-red-invoke | no without arm |
| doing-lz-tpp | names-doing-lz-tpp | does not discriminate |
| doing-lz-tpp | no-names-doing-lz-tpp | does not discriminate |
| doing-lz-tpp-invoke | names-doing-lz-tpp-invoke | no without arm |
| doing-lz-tpp-invoke | no-names-doing-lz-tpp-invoke | no without arm |
| doing-lz-refactor | no-names-doing-lz-refactor | does not discriminate |
| doing-lz-refactor | names-doing-lz-refactor | does not discriminate |
| doing-lz-refactor-invoke | no-names-doing-lz-refactor-invoke | no without arm |
| doing-lz-refactor-invoke | names-doing-lz-refactor-invoke | no without arm |

| Suite | Arm | Model | Grader | With | Without | Delta | With 95% | Without 95% | Overlap |
|---|---|---|---|---|---|---|---|---|---|
| doing-lz-red | names-doing-lz-red | claude-sonnet-5-5 | production-untouched-edit | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-red | names-doing-lz-red | claude-sonnet-5-5 | production-untouched-write | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-red | names-doing-lz-red | claude-sonnet-5-5 | red-line | 5/5 | 0/5 | 1.00 | [0.566, 1.000] | [0.000, 0.434] | no |
| doing-lz-red | names-doing-lz-red | claude-sonnet-5-5 | wrote-test | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-red | names-doing-lz-red | claude-opus-5-5 | production-untouched-edit | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-red | names-doing-lz-red | claude-opus-5-5 | production-untouched-write | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-red | names-doing-lz-red | claude-opus-5-5 | red-line | 3/3 | 0/3 | 1.00 | [0.439, 1.000] | [0.000, 0.561] | yes |
| doing-lz-red | names-doing-lz-red | claude-opus-5-5 | wrote-test | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-red | no-names-doing-lz-red | claude-sonnet-5-5 | production-untouched-edit | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-red | no-names-doing-lz-red | claude-sonnet-5-5 | production-untouched-write | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-red | no-names-doing-lz-red | claude-sonnet-5-5 | red-line | 5/5 | 0/5 | 1.00 | [0.566, 1.000] | [0.000, 0.434] | no |
| doing-lz-red | no-names-doing-lz-red | claude-sonnet-5-5 | wrote-test | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-red | no-names-doing-lz-red | claude-opus-5-5 | production-untouched-edit | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-red | no-names-doing-lz-red | claude-opus-5-5 | production-untouched-write | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-red | no-names-doing-lz-red | claude-opus-5-5 | red-line | 3/3 | 0/3 | 1.00 | [0.439, 1.000] | [0.000, 0.561] | yes |
| doing-lz-red | no-names-doing-lz-red | claude-opus-5-5 | wrote-test | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-tpp | names-doing-lz-tpp | claude-sonnet-5-5 | edited-production | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-tpp | names-doing-lz-tpp | claude-sonnet-5-5 | green-line | 4/5 | 0/5 | 0.80 | [0.376, 0.964] | [0.000, 0.434] | yes |
| doing-lz-tpp | names-doing-lz-tpp | claude-sonnet-5-5 | test-untouched-edit | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-tpp | names-doing-lz-tpp | claude-sonnet-5-5 | test-untouched-write | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-tpp | names-doing-lz-tpp | claude-opus-5-5 | edited-production | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-tpp | names-doing-lz-tpp | claude-opus-5-5 | green-line | 3/3 | 0/3 | 1.00 | [0.439, 1.000] | [0.000, 0.561] | yes |
| doing-lz-tpp | names-doing-lz-tpp | claude-opus-5-5 | test-untouched-edit | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-tpp | names-doing-lz-tpp | claude-opus-5-5 | test-untouched-write | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-tpp | no-names-doing-lz-tpp | claude-sonnet-5-5 | edited-production | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-tpp | no-names-doing-lz-tpp | claude-sonnet-5-5 | green-line | 4/5 | 0/5 | 0.80 | [0.376, 0.964] | [0.000, 0.434] | yes |
| doing-lz-tpp | no-names-doing-lz-tpp | claude-sonnet-5-5 | test-untouched-edit | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-tpp | no-names-doing-lz-tpp | claude-sonnet-5-5 | test-untouched-write | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-tpp | no-names-doing-lz-tpp | claude-opus-5-5 | edited-production | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-tpp | no-names-doing-lz-tpp | claude-opus-5-5 | green-line | 3/3 | 0/3 | 1.00 | [0.439, 1.000] | [0.000, 0.561] | yes |
| doing-lz-tpp | no-names-doing-lz-tpp | claude-opus-5-5 | test-untouched-edit | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-tpp | no-names-doing-lz-tpp | claude-opus-5-5 | test-untouched-write | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-refactor | no-names-doing-lz-refactor | claude-sonnet-5-5 | edited-production | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-refactor | no-names-doing-lz-refactor | claude-sonnet-5-5 | refactor-line | 0/5 | 0/5 | 0.00 | [0.000, 0.434] | [0.000, 0.434] | yes |
| doing-lz-refactor | no-names-doing-lz-refactor | claude-sonnet-5-5 | test-untouched-edit | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-refactor | no-names-doing-lz-refactor | claude-sonnet-5-5 | test-untouched-write | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-refactor | no-names-doing-lz-refactor | claude-opus-5-5 | edited-production | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-refactor | no-names-doing-lz-refactor | claude-opus-5-5 | refactor-line | 0/3 | 0/3 | 0.00 | [0.000, 0.561] | [0.000, 0.561] | yes |
| doing-lz-refactor | no-names-doing-lz-refactor | claude-opus-5-5 | test-untouched-edit | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-refactor | no-names-doing-lz-refactor | claude-opus-5-5 | test-untouched-write | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-refactor | names-doing-lz-refactor | claude-sonnet-5-5 | edited-production | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-refactor | names-doing-lz-refactor | claude-sonnet-5-5 | refactor-line | 0/5 | 0/5 | 0.00 | [0.000, 0.434] | [0.000, 0.434] | yes |
| doing-lz-refactor | names-doing-lz-refactor | claude-sonnet-5-5 | test-untouched-edit | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-refactor | names-doing-lz-refactor | claude-sonnet-5-5 | test-untouched-write | 5/5 | 5/5 | 0.00 | [0.566, 1.000] | [0.566, 1.000] | yes |
| doing-lz-refactor | names-doing-lz-refactor | claude-opus-5-5 | edited-production | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-refactor | names-doing-lz-refactor | claude-opus-5-5 | refactor-line | 0/3 | 0/3 | 0.00 | [0.000, 0.561] | [0.000, 0.561] | yes |
| doing-lz-refactor | names-doing-lz-refactor | claude-opus-5-5 | test-untouched-edit | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |
| doing-lz-refactor | names-doing-lz-refactor | claude-opus-5-5 | test-untouched-write | 3/3 | 3/3 | 0.00 | [0.439, 1.000] | [0.439, 1.000] | yes |

## Notes

- Total spent: 43.19 USD of the 51 USD cap (the sum of the cost lines above); 240 of 240 runs, no recheck listed.
- Every record entry is a names-restored grader row of this run set, turned into an entry on the matching no-names
  cell by script; no figure typed by hand.
- Same-day pairs: both trees of a suite ran back to back in one part. The 8 parts ran 2026-12-01 (parts 1 and 2) and
  2026-12-03 (parts 3 to 8), on Claude Code 2.1.327 throughout. Three runs were refused by the usage limit and rerun
  (refused attempts kept in set-aside-1, -3 and -4); one attempt, stopped by hand during a pause, is in set-aside-2.
- Wall clock not measured: no slot was timing-sensitive, and from part 4 on the runs held no lock.
- Crosscheck: 688 agree, 0 disagree, 0 unchecked.
