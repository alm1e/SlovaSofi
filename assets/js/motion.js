// Short GSAP reactions to answers. Every function is safe to call when GSAP is
// missing or the person asked for less motion: the change is then instant.
(function (root) {
    const calm = root.matchMedia("(prefers-reduced-motion: reduce)");
    const ready = () => Boolean(root.gsap) && !calm.matches;

    function correct(elements) {
        const targets = [...elements].filter(Boolean);
        if (!ready() || !targets.length) return;
        root.gsap.fromTo(targets, { scale: .92 }, { scale: 1, duration: .45, ease: "back.out(2.4)", stagger: .05, overwrite: true, clearProps: "scale" });
    }

    function wrong(elements) {
        const targets = [...elements].filter(Boolean);
        if (!ready() || !targets.length) return;
        root.gsap.fromTo(targets, { x: -5 }, { x: 0, duration: .4, ease: "elastic.out(1.6, .25)", overwrite: true, clearProps: "x" });
    }

    // Runs change() at once and then shows how the elements travelled to their new places.
    function move(getElements, change) {
        const plugin = root.Flip;
        const animated = ready() && plugin;
        if (animated) root.gsap.registerPlugin(plugin);
        const state = animated ? plugin.getState(getElements()) : null;
        const result = change();
        if (state) plugin.from(state, { targets: getElements(), duration: .32, ease: "power2.out", scale: false, clearProps: "transform" });
        return result;
    }

    function turn(card, showOtherSide) {
        if (!ready() || !card) { showOtherSide(); return; }
        showOtherSide();
        root.gsap.fromTo(card, { rotationY: 90, transformPerspective: 900 }, { rotationY: 0, duration: .32, ease: "power2.out", overwrite: true, clearProps: "transform" });
    }

    function celebrate(anchor) {
        if (!ready() || !anchor) return;
        const box = anchor.getBoundingClientRect();
        const layer = document.createElement("div");
        layer.className = "motion-confetti";
        layer.setAttribute("aria-hidden", "true");
        const colors = ["#f0bf5a", "#168653", "#7fd0a5", "#e58a5a"];
        const pieces = Array.from({ length: 26 }, (_, index) => {
            const piece = document.createElement("i");
            piece.style.left = `${box.left + box.width / 2}px`;
            piece.style.top = `${box.top + box.height / 2}px`;
            piece.style.background = colors[index % colors.length];
            layer.append(piece);
            return piece;
        });
        document.body.append(layer);
        root.gsap.timeline({ onComplete: () => layer.remove() })
            .to(pieces, { x: () => root.gsap.utils.random(-190, 190), y: () => root.gsap.utils.random(-60, 170), rotation: () => root.gsap.utils.random(-260, 260), duration: 1.1, ease: "power3.out" })
            .to(pieces, { autoAlpha: 0, duration: .4 }, "-=.45");
    }

    root.SlovaMotion = { correct, wrong, move, turn, celebrate };
})(window);
