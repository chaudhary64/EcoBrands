// Motion layer.
// CSS owns every hover/press state, the marquees and the hidden start of a
// reveal; GSAP only adds the drift on the strips and releases each block as it
// arrives. Nothing is created when the visitor asks for reduced motion.

const EASE_OUT = 'power4.out'; // the GSAP name for the easeOutQuint --ease-out describes

function initStripDrift() {
    const trigger = document.querySelector('.strips');
    if (!trigger) return;

    const config = {
        trigger,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.6,
    };

    // The bands scroll themselves in CSS; GSAP only adds the scroll parallax
    // on the wrapper so it never fights the marquee transform.
    gsap.to('.strip--paper .strip-drift', { x: 56, ease: 'none', scrollTrigger: config });
    gsap.to('.strip--accent .strip-drift', { x: -56, ease: 'none', scrollTrigger: config });
}

// The lead travels furthest and starts first. The rest follow with a shorter
// distance and shrinking gaps, so the block reads as a wave, not a metronome.
// The start state comes from style.css, so nothing here has to hide the block.
function reveal(triggerSelector, itemSelector) {
    const items = gsap.utils.toArray(itemSelector);
    if (!items.length) return;

    const lead = items.filter((el) => el.classList.contains('reveal--lead'));
    const rest = items.filter((el) => !el.classList.contains('reveal--lead'));

    const tl = gsap.timeline({
        scrollTrigger: { trigger: triggerSelector, start: 'top 85%', once: true },
    });

    if (lead.length) {
        tl.to(lead, { y: 0, opacity: 1, duration: 0.68, ease: EASE_OUT }, 0);
    }

    if (rest.length) {
        tl.to(
            rest,
            {
                y: 0,
                opacity: 1,
                duration: 0.55,
                ease: EASE_OUT,
                stagger: { amount: 0.22, ease: 'power1.in' },
            },
            lead.length ? 0.09 : 0,
        );
    }
}

function initMotion() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    // Tells the head script that the reveals are safe to keep hidden.
    document.documentElement.dataset.motion = 'on';

    // matchMedia reverts the tweens if the preference flips mid-visit, so
    // content is never left parked at the start of an entrance.
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
        initStripDrift();
        reveal('.services', '.services > .shell > .reveal');
        reveal('.service-list', '.service-list > .reveal');
        reveal('.about', '.about-lead, .about-body > *');
        reveal('.footer', '.footer-brand, .footer-col, .footer-socials');
    });
}

// Mobile header: brand left, menu toggle right, links in a panel.
function initNav() {
    const toggle = document.querySelector('.nav-toggle');
    const menu = document.querySelector('#nav-menu');
    if (!toggle || !menu) return;

    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

    const setOpen = (open) => {
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        menu.classList.toggle('is-open', open);
    };

    toggle.addEventListener('click', () => setOpen(!isOpen()));

    // A menu link, a click outside the header, or Escape closes the panel.
    // The toggle itself is inside .nav, so its own click never lands here.
    document.addEventListener('click', (event) => {
        if (!event.target.closest('.nav') || event.target.closest('.nav-menu a')) setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || !isOpen()) return;
        setOpen(false);
        toggle.focus();
    });

    // Widening past the breakpoint brings the inline nav back.
    window.matchMedia('(min-width: 701px)').addEventListener('change', (event) => {
        if (event.matches) setOpen(false);
    });
}

initMotion();
initNav();

// Web fonts land after the first measurements and shift every trigger position.
// (ScrollTrigger re-measures on load and resize itself.)
if (window.ScrollTrigger && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
}
