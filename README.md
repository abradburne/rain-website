# Rain developer site

Open index.html locally or serve this directory as a static root. There is no install, build step, or external font. Both pages use Plausible analytics. The deterministic canvas skyline in storm.js respects reduced motion. Export the first frame into assets/city.webp for visitors without JavaScript. Keep the social image in sync with the scene. Homepage styles live in home.css. Geist Mono is self-hosted with its license in assets/fonts.

Keep guide anchors in docs.html stable. When adding a chapter, update the sidebar and the search entries at the end of site.js. Search uses the curated terms on the homepage and adds the full guide text on the documentation page. Keep llms.txt aligned with the Rain CLI.

For a smoke test, try the Agent and Terminal buttons, copy a command, press / to search for WebSockets and select the result with Enter. Verify the chapter links on mobile using Browse the guides. Pause the skyline and change the weather. Check that the quickstart is visible at 1366 × 768 and 390 × 844. Choose the 201, 403 and 422 Ember samples, then check the recorded replay outcomes in sample.js. Search for rain new, rain explain and rain storage explain. They should lead to Get started, Debugging and Storage & search respectively.

## Cloudflare Pages

Use [Cloudflare’s static HTML setup](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/) with the GitHub repository abradburne/rain-website. Choose main for production, leave the project root at the repository root, use no framework preset, set the build command to `exit 0` and publish the repository root `/`. Check the preview URL before attaching a domain.

Add bloodrain.dev under the Pages project's Custom domains in the account holding the domain's active Cloudflare zone. Review existing DNS records first. Follow the [apex domain guide](https://developers.cloudflare.com/pages/configuration/custom-domains/). Verify HTTPS, the [extensionless documentation URL](https://developers.cloudflare.com/pages/configuration/serving-pages/), /docs#agents and /llms.txt after activation.

Keep CSS and script URLs in both HTML files up to date with the first 12 hex digits of the SHA-256 of each asset. The version bypasses stale browser caches when an older design used the same filenames. Pages revalidates cached responses through _headers.
