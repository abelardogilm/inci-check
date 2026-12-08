# 14. A scan says how far it can be trusted

## Status

Accepted

## Context

ADR 1 requires an unreliable read to be flagged, but a photo that yielded no text was reported as "No allergens found". Tesseract returns something for most images, so having text is not enough. Degraded copies of one real label photo showed:

| Photo | Words | Mean confidence | Header read | Allergens found (of 5) |
| --- | --- | --- | --- | --- |
| Original | 116 | 0.71 | yes | 4 |
| Blurred, or rotated 10° or 45° | 0 to 6 | 0 to 0.32 | no | 0 |
| Rotated 90° or 180° | 115 to 134 | 0.25 to 0.27 | no | 0 |
| Scaled to 35% | 47 | 0.66 | no | 0 |
| Bottom of the list cut off | 93 | 0.69 | yes | 0 |

## Decision

The scan response carries a `status`:

- `unreadable`: no image has words with a mean confidence of at least 0.5.
- `no_ingredient_list`: no readable image contains "Ingredient…", "Ingrédient…" or "INCI".
- `ok`: otherwise.

Matched allergens are returned and shown whatever the status. With no matches, only `ok` says none were found, and it says so about the text that was read, not about the product.

## Consequences

- A photo of the list without its header asks for another photo. For an allergy check that is preferable to a false "safe".
- A cut-off or partly read list can still be `ok`.
- The 0.5 threshold comes from one photo with simulated defects and may need adjusting.
