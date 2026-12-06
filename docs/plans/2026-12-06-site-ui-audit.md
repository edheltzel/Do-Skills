# Site UI audit, 2026-12-06

Branch `feat/site-seo` at `fd29740` (PR #87), built with `npm run build` and served with `npx astro preview`. Scope: the homepage, the `/docs/` catalog, `/global/start/agent-skills/`, `/global/start/install/`, a skill page (`/global/loop/it/`) and the 404 page. Viewports: iPhone SE (375x667), iPhone 15 (393x852), tablet (820x1180), desktop (1440x900) and wide (1920x1080), in dark and light themes, with reduced motion on.

## Checks run

| Check | Result |
|---|---|
| `npm run build` | exit 0 |
| `npm run typecheck` | 0 errors, 0 warnings, 3 hints |
| `npm run contrast` | PASS (lowest text 4.94:1) |
| `npm run install-box` | PASS, but every hero command is 5 lines at 390px. See F4. |
| Page overflow sweep (6 pages, 5 widths, 2 themes) | No horizontal page overflow anywhere |
| Real Tab presses on home, catalog, skill page (40 each) | Every visible control shows a focus ring. Hidden links take focus, see F10. |
| `npx skills add edheltzel/Do-Skills/skills/global --list` | Finds the 46 global skills. The `skills/project/frontend` form lists only frontend skills. |

Captures are in `assets/site-ui-audit/`, named `<page>-<viewport>-<theme>.webp` (viewport: se, ip15, tab, desk, wide). Home, docs and skill pages have light and dark at every viewport. Agent skills, install and the 404 page (`nf`) have dark only; light captures were not taken. A few close-ups use descriptive names (`install-box-se`, `hero-tablet`, `catalog-ip15`).

## Findings

### High

**F1. Install commands wrap mid-URL.** Home hero and scope cards, every width.
At 375 and 393px each command takes 5 to 6 lines and breaks after `https://`. At 820 to 1920px it still takes 2 to 3 lines and breaks inside the path (`.../tree/` then `master/skills/global -g`). The command is easy to misread and copy wrong.
Screenshots: `assets/site-ui-audit/install-box-se.webp`, `assets/site-ui-audit/install-box-desktop.webp`.
Fix: in `site/src/site.js`, use the GitHub shorthand the CLI accepts (checked above): `npx skills add edheltzel/Do-Skills/skills/global -g` (49 characters) and `npx skills add edheltzel/Do-Skills/skills/project/<group>`. That fits on one line from 820px up and breaks once, at a space, on phones. Update the same command in `docs/global/start/install.md:51`. `README.md` and the group READMEs come from `scripts/update-readme.sh`, so change them there if you want them to match.

### Medium

**F2. The Copy button is a tall column.** Home hero and scope cards, phones.
`.cmd .cp` uses `align-self: stretch`, so the button is 77x100px to 77x119px on phones, the full height of the wrapped command. It takes about 26% of the box width, which pushes the command onto more lines.
Screenshot: `assets/site-ui-audit/install-box-se.webp`.
Fix: in `site/src/styles/landing.css:491`, set `.cmd .cp{align-self:flex-start}` with `padding:10px 12px`, so it is one row high. Together with F1 the box drops to one or two lines.

**F3. "GLOBAL" and "PER STACK" float far from their step.** Home hero, every width.
`.crow .lab em{margin-left:auto}` pushes the tag to the right edge: 300px or more from "Once per machine" on desktop, at the opposite side on phones. It reads like a column header for nothing.
Screenshots: `assets/site-ui-audit/install-box-desktop.webp`, `assets/site-ui-audit/install-box-desktop-light.webp`.
Fix: in `site/src/styles/landing.css:408`, drop `margin-left:auto` so the tag sits right after the label, and style it as a small outlined chip (the `.grp` look) instead of a free label.

**F4. The `install-box` check passes the broken layout.** `site/scripts/install-box.mjs`.
It only checks for clipping and button overlap. It passes 5-line commands that break inside a URL.
Fix: at 375px and 390px, also fail when a command takes more than 2 lines, when the Copy button is taller than 48px, or when a line break falls anywhere but a space. Add a 1440px pass that requires one line.

**F5. The helper line repeats the intro.** Home hero.
Under the install box, "Skills are instructions your agent follows." repeats "A skill is an instruction file your coding agent follows" from the paragraph above the box.
Screenshot: `assets/site-ui-audit/install-box-desktop.webp` (line under the box).
Fix: in `site/src/pages/index.astro` (the `.hint` after `.console`), keep only "Read a skill before you install it.", and move it inside the console under step 2 so it sits with the commands.

**F6. Tablet loses the hero art.** Home, 600 to 860px.
At 820px the narrow layout puts the disc's lit rim behind the text (radius `0.4 * width` = 328px). The 0.97 shade then hides it, so the right half of the hero is empty. With the shade removed, the rim sits under the headline.
Screenshots: `assets/site-ui-audit/hero-tablet.webp`, `assets/site-ui-audit/hero-tablet-noshade.webp`.
Fix: in `site/src/scripts/hero.ts:236`, cap the narrow radius (for example `Math.min(width * tune('nr', 0.36), 240)`) so the rim stays to the right of the copy, and check 600, 768 and 820px.

**F7. The footer does not stack on phones.** Home, 375 and 393px.
The legal text squeezes into a column about 150px wide, 8 lines of 9.5px uppercase mono, and runs straight into the nav ("ED DOCS" with no gap).
Screenshots: `assets/site-ui-audit/footer-ip15.webp`, `assets/site-ui-audit/footer-ip15-light.webp`.
Fix: in `site/src/styles/landing.css` under `@media (max-width:860px)`, add `.base{flex-direction:column;gap:14px}`. Set the legal sentence in sentence case at 11px or more. Uppercase mono is for labels, not sentences.

**F8. The homepage and the docs look like two different sites.** Home compared with every docs page.
- Fonts: the landing uses Geist and Geist Mono (`base.css`), the docs use Inter and JetBrains Mono (`BaseLayout.astro`). The site ships four font families.
- Dark background: slate `#0b1113` on the landing, neutral `oklch(0.085 0 0)` in the docs (`globals.css:161`).
- Logo dot: amber on the landing, white or black in the docs.
- The `--sl-*` aliases in `tokens.css` are left over from Starlight and have 0 uses.

Screenshots: `assets/site-ui-audit/hero-desktop.webp` compared with `assets/site-ui-audit/skill-desktop-dark.webp`.
Fix: in `site/src/styles/globals.css`, point `--nb-font-sans` and `--nb-font-mono` at the Geist stacks, and `--nb-background`, `--nb-foreground`, `--nb-brand` and `--nb-border` at the `tokens.css` values for each theme. Remove the Inter and JetBrains Mono imports from `BaseLayout.astro` and the `--sl-*` block from `tokens.css`. Re-run `npm run contrast`.

**F9. Phones have no visible way to reach the catalog.** Docs pages, below 640px.
The header's "Docs" link is `hidden sm:inline-flex`. On phones the only home links (sidebar "Home" and the breadcrumb) go to `/`, not `/docs/`.
Screenshot: `assets/site-ui-audit/skill-ip15-header.webp`.
Fix: in `site/src/components/Header.astro`, show the Docs link at every width (it fits beside the four icon buttons), or add a "Catalog" link at the top of the mobile sidebar.

**F10. Hidden links take keyboard focus.** Every docs page.
The `sr-only` agent note (`AgentDirective.astro`) has 1 or 2 links that come right after "Skip to content" in the Tab order. Focus disappears for those presses.
Fix: add `tabindex="-1"` to both links in `site/src/components/AgentDirective.astro`. The note stays in place, as `AGENT.md` requires.

**F11. The catalog is long and has no way to jump.** `/docs/`, every width.
The page is 6,854px tall at 1440px, with 81 cards in 14 groups, and has no table of contents. Each group already has an id (`global-loop`, `project-frontend`).
Screenshots: `assets/site-ui-audit/catalog-desktop.webp`, `assets/site-ui-audit/catalog-ip15.webp`.
Fix: in `site/src/pages/docs.astro`, add a wrapping row of group chips linking to `#<scope>-<group>` under the intro. Also cut the second "New here? Start with the Start here group.", which repeats "New to skills?" one paragraph above.

**F12. The page heading is the search title.** Docs pages.
The visible H1 is the SEO `title`: "What are agent skills? SKILL.md files" and "do-it: one skill from idea to pull request". The breadcrumb and sidebar call the same page "LFG". The tacked-on keyword reads oddly as a heading.
Screenshots: `assets/site-ui-audit/agent-skills-ip15.webp`, `assets/site-ui-audit/skill-desktop-dark.webp`.
Fix (needs your decision): in `site/src/layouts/DocsLayout.astro`, show `sidebar.label` as the heading and keep `title` for `<title>` and the OG card. That changes the rule in `.agents/writing-docs.md` ("The site shows `title` as the page heading"), so update the rule too.

**F13. Tables on phones scroll with no hint.** `/global/start/agent-skills/`, 375px.
The 4-column table is 599px wide in a 341px column. Column 2 squeezes to 2 or 3 words a line, and the right edge is cut with no border or shadow to say there is more.
Screenshot: `assets/site-ui-audit/agent-skills-table-se.webp`.
Fix: in `site/src/styles/prose.css`, give `th, td` a `min-width: 12ch` and add a right-edge scroll shadow on the table wrapper (a `background-attachment: local` gradient pair works in every Baseline browser).

### Low

**F14. Each install command appears twice.** Home.
The hero console and the "Install once, then add stacks" cards show the same two commands, so the page has 4 Copy buttons.
Screenshot: `assets/site-ui-audit/scope-cards-desktop.webp`.
Fix: in `site/src/pages/index.astro`, swap the `<Cmd>` in each card for a link to `#install`, or drop the hero console's twin.

**F15. The scope card commands do not line up.** Home, desktop.
The project group chips wrap to 2 rows, so its command box sits 16px lower than the global one.
Screenshot: `assets/site-ui-audit/scope-cards-desktop.webp`.
Fix: in `landing.css`, add `.sc{display:flex;flex-direction:column}` and `.sc .cmd{margin-top:auto}`.

**F16. "Open pull request" looks like a button but is not one.** Home loop.
It is a filled amber pill on a `<span>`.
Screenshot: `assets/site-ui-audit/loop-desktop.webp`.
Fix: in `landing.css:440`, use an outlined label (transparent background, amber border and text) so it reads as an end state.

**F17. A step name splits at its hyphen.** Home loop, 1440px.
`do-adversarial-review` wraps as "do-adversarial-" and then "review".
Screenshot: `assets/site-ui-audit/loop-desktop.webp`.
Fix: in `landing.css:432`, use `font-size: 13px` for `.fb h3 code` at 861 to 1280px, or accept the wrap and set `text-wrap: balance`.

**F18. The /do-it note repeats the lead.** Home loop.
"It skips brainstorm, and it never merges" appears in the lead paragraph and again in the dashed note.
Fix: in `index.astro`, cut it from one of the two.

**F19. Labels use mixed casing.** Sidebar and catalog.
Some are Title Case ("Git Safe PR Workflow", "Design Patterns (Gang of Four)", and "Start Here" from the catalog's `capitalize`), some are sentence case ("Doc review", "What are agent skills?"), and one is lowercase ("gh-stack").
Fix: choose sentence case. Update `sidebar.label` in the affected `docs/**.md` files, and remove `capitalize` from the group `h3` in `docs.astro:65`.

**F20. The landing has no type or spacing scale.** `site/src/styles/landing.css`.
It uses 20 different font sizes (9.5px to 68px) and 27 spacing values (2px to 150px). Several blocks are overridden later in the same file (`.cmd` twice, `.stage`/`.copy` by `.cb` rules, `.wrap section` padding 120px then 80px).
Fix: define about 6 font sizes and an 8-step space scale in `tokens.css`, then fold the `.cb` overrides into the base rules. This is a cleanup pass, not a visual change.

**F21. The hero console crosses into the disc.** Home, 1440px.
The console's right edge (about 745px) overlaps the disc rim (about 715px).
Screenshot: `assets/site-ui-audit/hero-desktop.webp`.
Fix: after F1, set the console to `max-width: 560px` in `landing.css:403`.

**F22. Small repeats in the hero ledger.** Home.
"WTFPL · work in progress" appears in the ledger and again in the footer. On phones the ledger tag sits 8px in from the ledger's left edge.
Screenshot: `assets/site-ui-audit/footer-ip15-light.webp`.
Fix: remove `.legal` from the ledger in `index.astro`.

**F23. The two theme toggles work differently.** Landing compared with docs.
The landing toggle has 3 states with text (Auto, Light, Dark). The docs toggle is an icon with 2 states. Both use the `doskills-theme` key.
Fix (needs your decision): give both toggles the same set of states.

## Not run

- Firefox and real Safari (WebKit). Captures used Chrome only. The fixes above use Baseline Widely available CSS.
- Press latency (Event Timing). The Copy buttons were not measured.

## todo.txt

- Apply the approved fixes from `docs/plans/2026-12-06-site-ui-audit.md` +doskills
