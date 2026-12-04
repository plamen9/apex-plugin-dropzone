/* AIT-EP-217: slide navigation (wheel, keys, touch, nav buttons) */
(function () {
    "use strict";

    var root = document.querySelector(".ait-slides");
    if (!root) { return; }

    var slides = root.querySelectorAll(".ait-slide");
    var buttons = root.querySelectorAll(".ait-nav button");
    var current = 0;
    var busy = false;
    var SWAP_MS = 500;
    var DONE_MS = 1400;

    function setActive(index) {
        slides.forEach(function (s, i) { s.classList.toggle("is-active", i === index); });
        buttons.forEach(function (b, i) {
            b.classList.toggle("is-active", i === index);
            if (i === index) { b.setAttribute("aria-current", "true"); } else { b.removeAttribute("aria-current"); }
        });
    }

    function goTo(index) {
        if (busy || index === current || index < 0 || index >= slides.length) { return; }
        busy = true;
        root.classList.add("is-sliding");
        setTimeout(function () { current = index; setActive(index); }, SWAP_MS);
        setTimeout(function () { root.classList.remove("is-sliding"); busy = false; }, DONE_MS);
    }

    buttons.forEach(function (b, i) { b.addEventListener("click", function () { goTo(i); }); });

    root.addEventListener("wheel", function (e) {
        e.preventDefault();
        if (Math.abs(e.deltaY) < 20) { return; }
        goTo(current + (e.deltaY > 0 ? 1 : -1));
    }, { passive: false });

    document.addEventListener("keydown", function (e) {
        var next = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, " ": 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
        if (next) { e.preventDefault(); goTo(current + next); }
        else if (e.key === "Home") { goTo(0); }
        else if (e.key === "End") { goTo(slides.length - 1); }
    });

    var startY = null;
    root.addEventListener("touchstart", function (e) { startY = e.touches[0].clientY; }, { passive: true });
    root.addEventListener("touchend", function (e) {
        if (startY === null) { return; }
        var dy = startY - e.changedTouches[0].clientY;
        startY = null;
        if (Math.abs(dy) > 50) { goTo(current + (dy > 0 ? 1 : -1)); }
    }, { passive: true });

    setActive(0);
}());
