# Ship checklist

Apply the sections that match the change. Each line is a yes or no question.

## Metadata and sharing
- Unique `<title>` and `<meta name="description">` per page
- `lang` on `<html>`, `<meta name="viewport" content="width=device-width, initial-scale=1">`
- Open Graph and Twitter card tags with a 1200x630 image
- Favicon and app icons; `theme-color` if the brand has one
- Canonical URL; `robots` correct for the environment (no `noindex` in production, `noindex` on previews)
- One `<h1>`, headings in order without skipped levels
- Structured data where it helps (organization, product, article, local business)

## Images and media
- Every image has `width` and `height` (or `aspect-ratio`) to prevent layout shift
- Responsive `srcset`/`sizes` or the framework image component
- Modern formats (AVIF or WebP) with sensible fallbacks
- `loading="lazy"` below the fold; the hero image is not lazy and may use `fetchpriority="high"`
- Videos: `muted playsinline` for autoplay, a poster image, controls or a pause button
- Meaningful `alt` text; `alt=""` for decorative images

## Forms
- Every input has a visible `<label>`; placeholders are not labels
- Correct `type`, `autocomplete` and `inputmode` for each field
- Errors are specific, next to the field, announced, and do not erase what the user typed
- Submit shows loading and success states; double submits are prevented
- Works with keyboard only; focus moves to the first error

## Links and navigation
- No dead links or `href="#"` placeholders
- External links that open new tabs say so
- Current page is marked with `aria-current="page"`
- 404 page exists and helps the user continue

## Fonts
- `font-display: swap` or optional; preload only the one or two critical files
- Subset or variable fonts to keep weight down
- Fallback stack metrics adjusted (size-adjust) to limit layout shift

## React
- No state updates in render; effects have correct dependencies and cleanups
- Lists have stable keys (not array indexes when items reorder)
- Expensive children memoized only where profiling shows it helps
- Event handlers do not block input (move heavy work off the interaction, or defer it)
- Animation libraries cleaned up on unmount (`gsap.context().revert()`, observers disconnected)

## Next.js
- Server Components by default; `"use client"` only where interactivity requires it
- `next/image` with sizes; `next/font` for fonts
- Metadata API for titles, descriptions and Open Graph
- No secrets in client bundles; only `NEXT_PUBLIC_` values reach the browser
- Dynamic imports for heavy client-only pieces (3D, editors, charts)

## Vue, Svelte, Astro
- Vue: `v-for` keys, `onUnmounted` cleanup, no reactive objects mutated during render
- Svelte: cleanup returned from actions and `onMount`; transitions respect reduced motion
- Astro: islands hydrate only what needs it (`client:visible` or `client:idle` over `client:load`)

## Security basics
- No API keys, tokens or secrets in client code or the repository
- User content is escaped; no `dangerouslySetInnerHTML` or `v-html` with untrusted data
- Forms that write data are protected against spam (honeypot or rate limit) and validated on the server
