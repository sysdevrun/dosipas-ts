---
"dosipas-ts": minor
---

Upgrade `asn1-per-ts` to 2.3.0. The dosipas-ts API is unchanged, and valid tickets encode to the same bytes and decode to the same values as before.

Text fields (`UTF8String`, such as `issuerName`) are now strict:

- A rail ticket containing text that is not valid UTF-8, for example Latin-1, is no longer decoded: its `dataSequence` entry has `data` but no `decoded`. The bad characters used to be replaced by `U+FFFD`. The rest of the barcode is still decoded and signatures can still be verified.
- Encoding text with an unpaired surrogate throws. It used to be written as `U+FFFD`.
- A leading `U+FEFF` (byte order mark) is kept when decoding. It used to be dropped.
