# Pocket Fair

Can a small print stall fund opening day and still have its money back at close? A higher profit can mask a cash shortfall. Pocket Fair is a small, synthetic Knolo example for checking that distinction against local evidence.

## The question

[Wren Studio](rules/order.md) has $180 for its entire opening outlay. It makes 25 prints, sells 22 and fully refunds two. Which venue can it afford without carrying a cash deficit overnight?

| Fictional USD | [Cedar Hall](rules/cedar.md) | [Ember Yard](rules/ember.md) |
| --- | ---: | ---: |
| Opening outlay including stock and deposit | 217 | 177 |
| Settled sales after returns and commission | 270 | 285 |
| Cash change at close | −217 | +108 |
| Cash change on day 2 | +53 | +108 |
| Cash change on day 7 | +113 | +108 |
| Profit on goods sold | 128 | 123 |

**Ember Yard is the only feasible choice.** Cedar earns $5 more on paper. Its deposit alone ties up $60 for seven days. Three unsold prints account for the $15 difference between final cash change and profit at both venues. The [returns rule](rules/returns.md) charges production cost for both returned prints.

## Evidence and checks

[Four verified receipts and the image pin](EVIDENCE.md) let a reviewer trace the two venue policies, the shared refund policy and the order sheet separately. The calculator runs offline. No venue, seller or offer is real.

## Reproduce the evidence

Use Node.js 22 and npm in a new checkout. Keep the four source files in UTF-8 with LF line endings. Install the pinned packages once, then disconnect from the network.

```sh
npm install --ignore-scripts --no-audit --no-fund
node run.mjs
```

Each run uses a new directory with separate builder and reader homes. The builder takes the four Markdown files under `rules` as its only inputs. The reader mounts the pinned image, runs one search per document via MCP over stdio, and matches each response to its newly written audit record. For each top hit it calls `knolo_get` at the exact state root and checks the rule identifier in the retrieved text. The example exports a redacted bundle for each query, verifies it against the local image and requests a citation. No hosted service or personal data is involved.

The receipt records what the search returned. The separate calculation in `ledger.mjs` checks what follows from the amounts. Tests cover half-cent rounding, impossible counts, a full refund, and the $20 unit price at which the two venues earn the same profit. The example only understands the wording and day offsets in this fixture.

Inspect the run's `results.json` for the image pin, decisions in integer cents and four verification and citation results. Keep generated work directories out of submissions. The test checks the image against a fixed pin. Changing a source file intentionally requires reviewing a new pin and updating the fixture assertions.

## License

The code, fictional rules and order sheet are provided under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0).

## Disclosure

An AI agent wrote the fictional policies, implementation and documentation and ran the checks. No customer records, personal account information or real market offers are included.
