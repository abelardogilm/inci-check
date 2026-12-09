# 15. Mobile-first redesign, "Etiqueta" direction

## Status

Accepted. Builds on [ADR 7](0007-design-system.md), which still applies except where noted here.

## Context

The app is used mostly on a phone, in a store, with a label in the other hand. The first design was a plain top bar with small text links, and the camera sat on its own page. It also looked flat.

Three directions were compared on the same screens: "Etiqueta" (the existing label and spec-sheet look, made bolder), "Suave" (rounded, warm) and "Escáner" (dark, camera-like).

## Decision

"Etiqueta". It keeps ADR 7's look (paper, ink, hairlines, square corners, Space Grotesk and Space Mono) and adds:

- **Bottom navigation on small screens**, with the camera as a raised centre button. It opens the camera from any screen and hands the photo to the scan page, so scanning no longer starts with navigating. From the `md` breakpoint up the links stay in the top bar.
- **A scan hub as Home**: a dark viewfinder card with the camera button, a library button and three photo tips.
- **A second color, `scan` (`#2f7d6b`)**, for the camera and active navigation. ADR 7's rule stays: `flag` is the only alert color, and `scan` never marks a result as good.

The scan result follows the same rules:

- An allergen from the user's list is a solid `flag` row with a warning icon, listed first, under a summary card that counts them. Other catalog allergens are plain rows marked "not on your list".
- An unreadable photo or a missing ingredient list is a `flag` card with a title, as in ADR 14. Having nothing to report is a neutral information card, never a check mark or a green state.

My allergens uses plain rows in the same mono type, with 44 px touch targets for removing and adding, section counts, and a search field that stays at the top of the screen while the long catalog scrolls. The list of the user's own allergens is not `flag`-colored: it is a setting, not an alert.

The scan page shares the viewfinder card with Home (`CaptureCard`). Once there are photos it shows larger thumbnails, buttons to add more, and a full-width Scan button in `scan` green. Before the first photo there is no Scan button to disable.

## Consequences

- Photos are passed to `/scan` as router state, which does not survive a full page reload. The scan page consumes it once.
- The navigation exists twice in the DOM, one copy hidden by the breakpoint.
- No component library was added.
