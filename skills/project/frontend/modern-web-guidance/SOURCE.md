# Source

Vendored from [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) at commit `9eb7c2884b645e85d6da1731fcaa96f5146f01a6`. Original path: `skills/modern-web-guidance/SKILL.md`. Apache-2.0; see LICENSE.

Local modifications: added a distribution notice, disabled query telemetry by default with a `DISABLE_TELEMETRY=1` prefix on every command, added an explicit official-documentation fallback when the CLI is unavailable, and pinned all npm commands to `modern-web-guidance@1.0.3` instead of `@latest`. The upstream skill-version marker is preserved.

Package integrity reported by npm: `sha512-X9X/4ML15R05w8kYqc29x8h2ctlKqczLQOeTULnPIM5gTpvuYi0shE4jq1NAsMgJmQaZNX/2HAgXpjcjafIOrg==`. This is a provenance record, not an additional execution-time integrity check.

## Updates

Review a specific upstream commit and npm release together. Update SKILL.md, preserve its skill-version marker, replace every `@latest` with the reviewed exact package version, reapply the `DISABLE_TELEMETRY=1` prefix and the distribution notice, and record the commit and package integrity here. Re-run search and retrieve with that marker. After changing any vendored file, regenerate its skills-lock.json entry with the current skills CLI (run `npx skills add <path to this folder>` in a scratch project and copy the v2 `computedHash`), then verify a clean `npx skills experimental_install --frozen-lockfile` restore. The lock tracks this local snapshot, not npm dependencies or future upstream updates.

Node.js 22+ and npm registry access are required on a cold cache. Pinned CLI execution does not imply live browser-support data: revalidate compatibility against current official browser documentation and the project's Browser Support policy.
