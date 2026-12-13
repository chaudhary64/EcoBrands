# EcoBrands

A single-page marketing site for an eco brand agency. Green and black palette, Poppins type, plain
HTML, CSS and JavaScript.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | All markup: header, hero, services, marquee, about, footer |
| `style.css` | Design tokens, layout, components and all motion |
| `script.js` | Scroll reveals, strip drift and the mobile menu |
| `Assets/` | Hero photos, portrait and logo files |
| `Favicon/` | Favicon files |

## Sections

- **Hero** — headline with a rotating badge, two product photos, tags and a short brand statement.
- **Services** — four service rows with an accent fill on hover, plus two tilted word bands.
- **Marquee** — a band of "Register Now" text.
- **About** — lead line and three paragraphs of body copy.
- **Footer** — brand mark, four link columns and social icons.

## Motion

- The hero text rises in a short wave, ordered by delays in `style.css`.
- Each hero photo wipes open from the top (`clip-path`) as it fades in and eases back from a slight
  zoom. A small inline script in `index.html` adds the `hero-in` class after the first frame.
- Scroll reveals are driven by GSAP and ScrollTrigger. Blocks start hidden in CSS and are released
  when they enter the view.
- Word bands and the marquee scroll in CSS. The bands also drift with the page through GSAP.
- All motion is turned off with `prefers-reduced-motion: reduce`. The hero photos then fade in
  instead of wiping, and no content stays hidden.

## Notes

- Poppins and the icon set load from public CDNs, so the icons need a network connection.
- GSAP and ScrollTrigger also load from a CDN. If they fail, the page still shows all content.
- Lenis (1.3) eases the wheel scroll. It runs on the GSAP clock, so the reveals and the strip drift
  move on the same frame. It is skipped when the visitor asks for reduced motion.
- Hover states are gated behind a fine pointer, so they do not stick on touch screens.
