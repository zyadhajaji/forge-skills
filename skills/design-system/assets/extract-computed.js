// Paste into a browser console, or run with a browser automation tool, on a reference site.
// Returns the design language as rendered: colors by role and frequency, type, spacing, radii, shadows and motion.
// Use it to learn the feeling of a reference. Never copy its identity, assets or copy.
(() => {
  const els = [...document.querySelectorAll('body *')].filter((e) => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden';
  }).slice(0, 4000);
  const count = (map, k) => k && map.set(k, (map.get(k) || 0) + 1);
  const top = (map, n = 12) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
  const text = new Map(), bg = new Map(), border = new Map(), fonts = new Map(), sizes = new Map(), weights = new Map(),
    radii = new Map(), shadows = new Map(), gaps = new Map(), durations = new Map(), easings = new Map();
  for (const e of els) {
    const s = getComputedStyle(e);
    if (e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
      count(text, s.color); count(fonts, s.fontFamily.split(',')[0].replace(/["']/g, '').trim());
      count(sizes, s.fontSize); count(weights, s.fontWeight);
    }
    if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') count(bg, s.backgroundColor);
    if (parseFloat(s.borderTopWidth) > 0) count(border, s.borderTopColor);
    if (s.borderRadius !== '0px') count(radii, s.borderRadius);
    if (s.boxShadow !== 'none') count(shadows, s.boxShadow);
    for (const p of ['paddingTop', 'paddingLeft', 'gap', 'marginBottom']) if (s[p] && s[p] !== '0px' && s[p] !== 'normal') count(gaps, s[p]);
    if (s.transitionDuration !== '0s') s.transitionDuration.split(',').forEach((d) => count(durations, d.trim()));
    if (s.transitionDuration !== '0s') s.transitionTimingFunction.split(/,(?![^(]*\))/).forEach((d) => count(easings, d.trim()));
  }
  const heading = (sel) => {
    const e = document.querySelector(sel);
    if (!e) return null;
    const s = getComputedStyle(e);
    return { font: s.fontFamily, size: s.fontSize, weight: s.fontWeight, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing, transform: s.textTransform };
  };
  return {
    url: location.href,
    viewport: `${innerWidth}x${innerHeight}`,
    page: { background: getComputedStyle(document.body).backgroundColor, text: getComputedStyle(document.body).color },
    type: { h1: heading('h1'), h2: heading('h2'), h3: heading('h3'), body: heading('p'), button: heading('button, .btn, [role=button]') },
    colors: { text: top(text), background: top(bg), border: top(border, 6) },
    fonts: top(fonts, 5), sizes: top(sizes), weights: top(weights, 6),
    spacing: top(gaps, 14), radii: top(radii, 6), shadows: top(shadows, 5),
    motion: { durations: top(durations, 8), easings: top(easings, 6), reducedMotionHandled: [...document.styleSheets].some((sh) => { try { return [...sh.cssRules].some((r) => r.conditionText && r.conditionText.includes('prefers-reduced-motion')); } catch { return false; } }) },
  };
})();
