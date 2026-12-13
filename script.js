// Motion layer.
// CSS owns every hover/press state, the marquees and the hidden start of a
// reveal; GSAP only adds the drift on the strips and releases each block as it
// arrives. Nothing is created when the visitor asks for reduced motion.

const EASE_OUT = 'power4.out'; // the GSAP name for the easeOutQuint --ease-out describes

// Where a block must sit before it plays, as a share of the viewport height.
// A higher percentage starts it nearer the bottom edge, so a single row can
// fire as it clears the fold while a stack of text waits to be properly in view.
const START = {
    text: 'top 86%',
    row: 'top 88%', // a row clears the fold at 88%, so it plays in full view
};

// Long enough to follow, short enough that the block is not still moving when
// the next one arrives. The lead travels further, so it takes a touch longer.
const DUR = { lead: 0.8, item: 0.65 };
const STAGGER = 0.06;

function initStripDrift() {
    const trigger = document.querySelector('.strips');
    if (!trigger) return;

    const config = {
        trigger,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.8,
        invalidateOnRefresh: true,
    };

    // The bands scroll themselves in CSS; GSAP only adds the scroll parallax
    // on the wrapper so it never fights the marquee transform. The band behind
    // drifts less than the one in front, which reads as depth under the tilt.
    gsap.to('.strip--paper .strip-drift', { x: 72, ease: 'none', scrollTrigger: config });
    gsap.to('.strip--accent .strip-drift', { x: -44, ease: 'none', scrollTrigger: config });
}

// Plays a short stack as one wave. The lead travels first, then the rest follow
// on a tight stagger, so the block reads as a wave and not a metronome. The
// start state comes from style.css, so nothing here has to hide the block.
function revealGroup(triggerSelector, itemSelector, start) {
    const items = gsap.utils.toArray(itemSelector);
    if (!items.length) return;

    const trigger = document.querySelector(triggerSelector) || items[0];
    const lead = items.filter((el) => el.classList.contains('reveal--lead'));
    const rest = items.filter((el) => !el.classList.contains('reveal--lead'));

    const tl = gsap.timeline({
        scrollTrigger: { trigger, start, once: true },
    });

    if (lead.length) {
        tl.to(lead, { y: 0, opacity: 1, duration: DUR.lead, ease: EASE_OUT }, 0);
    }

    if (rest.length) {
        tl.to(
            rest,
            { y: 0, opacity: 1, duration: DUR.item, ease: EASE_OUT, stagger: STAGGER },
            lead.length ? 0.08 : 0,
        );
    }
}

// Gives every row its own trigger. One trigger for the whole list would finish
// the rows that hang below the fold long before anyone scrolls to them.
function revealEach(itemSelector, start) {
    gsap.utils.toArray(itemSelector).forEach((item) => {
        const isLead = item.classList.contains('reveal--lead');
        gsap.to(item, {
            y: 0,
            opacity: 1,
            duration: isLead ? DUR.lead : DUR.item,
            ease: EASE_OUT,
            scrollTrigger: { trigger: item, start, once: true },
        });
    });
}

// Lenis eases the wheel and hands the scroll position to ScrollTrigger on the
// same frame, so the reveals and the drift stay in step with the page. Touch
// stays native: syncTouch is off, which is what phones prefer.
function initSmoothScroll() {
    if (typeof Lenis === 'undefined') return;

    const lenis = new Lenis({
        lerp: 0.1,
        autoRaf: false, // GSAP's ticker drives it below
        anchors: true, // in-page links; html's scroll-padding clears the header
    });

    // GSAP passes seconds, Lenis wants milliseconds.
    const tick = (time) => lenis.raf(time * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    // No catch-up on a slow frame, or the smoothed scroll jumps to catch up.
    gsap.ticker.lagSmoothing(0);

    return () => {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
    };
}

function initMotion() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    // A phone's URL bar changes the viewport height with no real resize.
    // Ignoring it keeps every start position from jumping mid-scroll.
    ScrollTrigger.config({ ignoreMobileResize: true });

    // Tells the head script that the reveals are safe to keep hidden.
    document.documentElement.dataset.motion = 'on';

    // matchMedia reverts the tweens if the preference flips mid-visit, so
    // content is never left parked at the start of an entrance.
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
        const stopSmooth = initSmoothScroll();

        initStripDrift();
        revealGroup('.services-title', '.services > .shell > .reveal', START.text);
        revealEach('.service-list > .reveal', START.row);
        revealEach('.about-lead, .about-body > *', START.row);
        revealGroup('.footer-grid', '.footer-brand, .footer-col, .footer-socials', START.text);

        // Drops the instance if the preference flips mid-visit.
        return stopSmooth;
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
