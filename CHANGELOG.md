# Release notes — polished website

## Resume download update
- Added a styled Resume button in the About Me section, backed by the supplied resume PDF. The link uses the native HTML download attribute and works without JavaScript.
- Verified the packaged PDF is byte-for-byte identical to the source and the download link resolves to it.

## Corrected
- Repaired the broken portrait path and replaced incorrect image width/height attributes with actual image dimensions.
- Corrected the case-study navigation sequence (1 → 2 → 3 → 4 → 5 → 1) and matched the navigation menu ordering to the homepage's reading order.
- Standardized cache-version references, canonical URLs, social metadata, external-link protections and legacy page styling.
- Reworked active-section tracking and the responsive menu's focus, Escape key, outside-click and resize behavior.
- Removed scroll-reveal behavior that could leave offscreen content invisible when an observer failed.
- Fixed inconsistent filter states and project counter. All project links remain usable with JavaScript disabled.
- Improved narrow-screen layouts, typography, keyboard-focus states, table scrolling, image framing, and contact-link wrapping.
- Replaced decorative research illustrations with relevant photographs and CAD imagery supplied with the portfolio.
- Added an accessible native image dialog with previous/next, keyboard arrows, Escape, caption, full-image link, and ordinary image-link fallback.
- Added optimized WebP previews and compressed oversized JPEG files. Original supplied archive was not overwritten.
- Removed the archived .git history from this deployment package; no remote repository was modified.

## Verification performed
- Static audit: nine HTML files; all internal page/asset references, IDs, accessibility ID references, image dimensions, legacy redirects, and five case-study pages checked.
- Image audit: all referenced image files and all retained raster image assets opened and decoded.
- JavaScript syntax check and dependency-free logic tests passed for filters and counts, menu open/close and focus, scroll section tracking, viewer navigation, fallback initialization, and footer year.
- Manual browser validation was attempted but the local server could not be reached by the available browser and the local Chromium executable was unavailable. Actual rendered layouts, touch behavior, external destinations, and cross-browser behavior have therefore not been independently verified.

## Deployment notes
No live hosting, contact service, or external account was changed. The supplied resume PDF is included unchanged. Publish only after reviewing the supplied portfolio content and confirming the deployment URL.
