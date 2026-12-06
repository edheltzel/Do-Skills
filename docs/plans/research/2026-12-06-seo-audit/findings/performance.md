# Performance and images findings

Date: 2026-12-06. Not measured.

- PageSpeed Insights returned HTTP 429 (quota 0 per day), so LCP, INP and CLS were not measured. Run Lighthouse locally or add a PSI API key and re-run.
- Seen in fetched HTML: homepage 14 KB with 12 PNG references; skill pages load self-hosted Geist and JetBrains Mono WOFF2 and 19 script elements.
- Provisional: Images 70/100 (PNG, not AVIF/WebP). Performance left out of the overall score.
