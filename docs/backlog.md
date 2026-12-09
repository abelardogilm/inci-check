# Backlog

Pending work and ideas, in place of an issue tracker. Add items as they come up and delete them in the PR that resolves them.

## Bugs

- **A cut-off ingredient list looks like a good read.** ADR 14 cannot detect it.
- **The unreadable threshold is provisional** (ADR 14): check it against real photos.
- **Login reports bad credentials for any failure**, including an unreachable server. Check sign-up and admin login for the same pattern.

## Improvements

- **Review exposure before removing the web basic auth:** open signup, upload size and storage, permissions, and the OCR service reachable by anyone (see below). Until then the password stays, and the web app cannot be installed on a phone: the manifest and icons answer `401` behind it (ADR 12).
- **The OCR service is open to anyone** who knows its address. Only the API needs to reach it.
- **Misreads on a shampoo label** that exact matching cannot catch: "Limonene" read as "HMONENE", "Oil" as "Oll" (a lowercase i as l, like the capital case in ADR 8 and 10), and a parenthesis glued to a name ("CINNAMAL(E.I."). The first needs a better image; the second could be handled by comparing names with i and l treated as the same letter, after checking the catalog has no names that differ only by them.
- **OCR accuracy:** rotated photos, curved edges and text on colored backgrounds are often not read. Deskewing is a candidate for the rotated case (ADR 10).
- **Parenthetical names** such as "Name (Synonym)" do not match (ADR 8).
- **Search allergens by synonym**, not only by main name. The app API would need to return aliases.

## To check

- Decide whether to remove the basic auth password on the web app for demos (ADR 11).
