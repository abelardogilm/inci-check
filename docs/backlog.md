# Backlog

Pending work and ideas, in place of an issue tracker. Add items as they come up and delete them in the PR that resolves them.

## Bugs

- **The first or last ingredient is still missed without punctuation**, when OCR drops the colon after the header or the final period.
- **A cut-off ingredient list looks like a good read.** ADR 14 cannot detect it.
- **The unreadable threshold is provisional** (ADR 14): check it against real photos.
- **Login reports bad credentials for any failure**, including an unreachable server. Check sign-up and admin login for the same pattern.

## Improvements

- **OCR accuracy:** rotated photos, curved edges and text on colored backgrounds are often not read. Deskewing is a candidate for the rotated case (ADR 10).
- **Parenthetical names** such as "Name (Synonym)" do not match (ADR 8).
- **Search allergens by synonym**, not only by main name. The app API would need to return aliases.

## Docs

- The README says the seed loads 26 allergens; the catalog has grown since.
- `api/README.md` and `web/README.md` are still the framework templates.

## To check

- Install the web app on a phone: it should open without browser chrome and show its own icon (ADR 12).
- Decide whether to remove the basic auth password on the web app for demos (ADR 11).
