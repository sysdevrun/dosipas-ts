---
"dosipas-ts": minor
---

Upgrade `asn1-per-ts` to 2.2.0. The dosipas-ts API is unchanged, and tickets encode to the same bytes as before, apart from the integer fix below.

Invalid data that used to be silently altered now throws:

- Decoding rejects integers beyond 2^53 (previously rounded) and constrained integers, lengths, enumerated values or choices outside their range. An unknown enumerated value used to decode to `undefined`.
- Encoding rejects integer values that are not whole numbers within 2^53, including numeric strings such as `"5"`, and strings given for binary fields.

Also fixed: unconstrained integer fields holding a value below -2^31 are no longer truncated when encoding.
