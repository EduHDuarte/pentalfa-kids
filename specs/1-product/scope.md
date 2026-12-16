# Scope

What the game does not do, and why. Each item was decided by the user; requirements that
depend on it are cited.

## Out of scope

- **iPad / Safari.** A local `.html` file opened from the iPad Files app is shown in a Quick
  Look preview that does not run JavaScript, and no zero-install route into Safari exists
  (`docs/research/offline-single-html-on-tablets.md`, §1). Keeping the single offline file
  (R-01, R-02) was preferred over supporting iPad. *Decided 2026-11-30.* Reopening it would mean
  revisiting R-01 (a hosted, installable web app is the path that works on both).
- **The challenge's level 7** (circle of 8, jump rule). It cannot be won: at most 6 of 8 points
  can be occupied (`rules.md`). *Decided 2026-11-30* — see `levels.md`.
- **Phones.** The game is designed for tablets only, and checked on the stand-ins of `requirements.md`, *Where checks run*, with a viewport of at least 960×600 CSS px
  (R-06). On a phone
  (about 360×740 CSS px) the board gets at most about 300 px across once margins and controls
  take their share, so the classic pentalfa's closest points would be 0.449 × 300 / 1.902 ≈
  71 px apart (R-33's geometry; the star is 1.902 × its circumradius wide), below the 80 px
  touch target. Nothing blocks opening the file on a phone; nothing is promised there. *Decided
  2026-11-30.*
- **Keyboard and screen-reader play.** A visual touch puzzle for sighted children on tablets;
  the page still declares its language and title (R-39). *Decided 2026-11-30.*
- **Accounts and per-child profiles.** See `product.md`. *Decided 2026-11-30.*

## Non-goals

- **Testing with real children.** No playtest with children is planned and no acceptance
  criterion depends on one (`product.md`, *How we will know it works*). *Decided 2026-11-30.*
- **More than one visual theme** in this version. One theme, done well (R-32); further themes
  may come later and would add a way to switch. *Decided 2026-11-30. Reversed by the user on
  2026-12-16: a second theme, frogs on a river, picked on the level choice — R-32 now says so.*

## Open questions

*(none)*
