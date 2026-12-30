# Pocket Fair verification

The four searches below belong to one build. Each pair is the JSON output from `knolo receipt verify` and `knolo receipt cite`, in that order, after export with caller redaction. The input documents use fictional terms. `box:reader` is the demonstration role.

## Image pin

```json
{
  "sha256": "45de793d58fd0a55e196d6a952e435c05019f373d1ab3b79282849aad9153e6e",
  "stateRoot": "sha256-2289ad09e5b2e56997480c8f3b1151d626718eaf74ec88c29bf9823cb133565f"
}
```

## How to check

Use the steps in the [README](README.md). Two fresh runs on Linux with Node.js 22.14.0 and Knolo CLI 6.2.11 produced the same image pin and the same cash decision. Expect new receipt IDs and bundle digests each time. For each receipt, compare the image fields on both outputs with the pin above. The test also checks the top hit against the requested document.

| Query | Top hit | What to check in the source |
| --- | --- | --- |
| CEDAR-27 Cedar Hall | [Cedar](rules/cedar.md) | Fee, deposit, day 2 payment and day 7 release |
| EMBER-27 Ember Yard | [Ember](rules/ember.md) | Higher flat fee and same-day payment |
| RETURNS-27 Cash Flow | [Returns](rules/returns.md) | Refunded prints and rounding |
| WREN-19 Wren Studio | [Order](rules/order.md) | Budget, counts and prices |

A verified receipt ties a query to a particular pack. It cannot establish whether an offer is real or a calculation is correct. The order is fictional and the separate arithmetic tests in `ledger.mjs` cover that calculation.

## CEDAR-27 Cedar Hall

Verify

```json
{
  "ok": true,
  "version": "knolo-receipt-bundle-v1",
  "type": "openclaw-knolo-query-v1",
  "receiptId": "qr_f2d5f6603eee4e118e10067e",
  "byteSha256": "45de793d58fd0a55e196d6a952e435c05019f373d1ab3b79282849aad9153e6e",
  "stateRoot": "sha256-2289ad09e5b2e56997480c8f3b1151d626718eaf74ec88c29bf9823cb133565f",
  "principal": "box:reader",
  "redactedCaller": true,
  "integrity": "record-and-replay",
  "decision": "allow"
}
```

Cite

```json
{
  "version": "knolo-verified-answer-v1",
  "bundleSha256": "sha256-547a7ac97f749a5b71f5df843e67286d5a8faaa2b01cb5a328e931d8892251c8",
  "pack": {
    "byteSha256": "45de793d58fd0a55e196d6a952e435c05019f373d1ab3b79282849aad9153e6e",
    "stateRoot": "sha256-2289ad09e5b2e56997480c8f3b1151d626718eaf74ec88c29bf9823cb133565f"
  }
}
```

## EMBER-27 Ember Yard

Verify

```json
{
  "ok": true,
  "version": "knolo-receipt-bundle-v1",
  "type": "openclaw-knolo-query-v1",
  "receiptId": "qr_b3e3fb6237e04795951b3556",
  "byteSha256": "45de793d58fd0a55e196d6a952e435c05019f373d1ab3b79282849aad9153e6e",
  "stateRoot": "sha256-2289ad09e5b2e56997480c8f3b1151d626718eaf74ec88c29bf9823cb133565f",
  "principal": "box:reader",
  "redactedCaller": true,
  "integrity": "record-and-replay",
  "decision": "allow"
}
```

Cite

```json
{
  "version": "knolo-verified-answer-v1",
  "bundleSha256": "sha256-d5174b82ad4893419db1cd1fbf65738cffca689e955dc7ae99dd5d5a21ba6b8c",
  "pack": {
    "byteSha256": "45de793d58fd0a55e196d6a952e435c05019f373d1ab3b79282849aad9153e6e",
    "stateRoot": "sha256-2289ad09e5b2e56997480c8f3b1151d626718eaf74ec88c29bf9823cb133565f"
  }
}
```

## RETURNS-27 Cash Flow

Verify

```json
{
  "ok": true,
  "version": "knolo-receipt-bundle-v1",
  "type": "openclaw-knolo-query-v1",
  "receiptId": "qr_09087979847d4f4f8c6eaae6",
  "byteSha256": "45de793d58fd0a55e196d6a952e435c05019f373d1ab3b79282849aad9153e6e",
  "stateRoot": "sha256-2289ad09e5b2e56997480c8f3b1151d626718eaf74ec88c29bf9823cb133565f",
  "principal": "box:reader",
  "redactedCaller": true,
  "integrity": "record-and-replay",
  "decision": "allow"
}
```

Cite

```json
{
  "version": "knolo-verified-answer-v1",
  "bundleSha256": "sha256-091d058db1dc7b2bcbef141c122696617fc2a4fdb94ddaff949b4fc4cc507cf5",
  "pack": {
    "byteSha256": "45de793d58fd0a55e196d6a952e435c05019f373d1ab3b79282849aad9153e6e",
    "stateRoot": "sha256-2289ad09e5b2e56997480c8f3b1151d626718eaf74ec88c29bf9823cb133565f"
  }
}
```

## WREN-19 Wren Studio

Verify

```json
{
  "ok": true,
  "version": "knolo-receipt-bundle-v1",
  "type": "openclaw-knolo-query-v1",
  "receiptId": "qr_666e60d464da49728c619951",
  "byteSha256": "45de793d58fd0a55e196d6a952e435c05019f373d1ab3b79282849aad9153e6e",
  "stateRoot": "sha256-2289ad09e5b2e56997480c8f3b1151d626718eaf74ec88c29bf9823cb133565f",
  "principal": "box:reader",
  "redactedCaller": true,
  "integrity": "record-and-replay",
  "decision": "allow"
}
```

Cite

```json
{
  "version": "knolo-verified-answer-v1",
  "bundleSha256": "sha256-d11e8bcd02867f8de2488dc2d3f55b7e96cad3ea38d2d2ea949034460028e5e5",
  "pack": {
    "byteSha256": "45de793d58fd0a55e196d6a952e435c05019f373d1ab3b79282849aad9153e6e",
    "stateRoot": "sha256-2289ad09e5b2e56997480c8f3b1151d626718eaf74ec88c29bf9823cb133565f"
  }
}
```
