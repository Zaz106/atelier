/* hamburgerMenu — opens/closes the panel, locks page scroll, keeps Tab inside the bar + panel,
   closes on Escape and on any link click, and closes itself if the window grows past the nav breakpoint. */
(function () {
  var roots = document.querySelectorAll('[data-component="hamburgerMenu"]');

  Array.prototype.forEach.call(roots, function (root) {
    var button = root.querySelector(".hamburger");
    var panel = root.querySelector(".hamburgerPanel");
    if (!button || !panel) return;
    var wide = window.matchMedia("(min-width: 1025px)");

    function focusables() {
      return Array.prototype.slice.call(root.querySelectorAll("a[href], button:not([disabled])")).filter(function (el) {
        return el.offsetParent !== null;
      });
    }

    function setOpen(open) {
      panel.hidden = !open;
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.documentElement.classList.toggle("is-locked", open);
      if (open) {
        var first = panel.querySelector("a[href], button");
        if (first) first.focus();
      }
    }

    button.addEventListener("click", function () {
      setOpen(panel.hidden);
    });

    panel.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });

    root.addEventListener("keydown", function (e) {
      if (panel.hidden) return;
      if (e.key === "Escape") {
        setOpen(false);
        button.focus();
        return;
      }
      if (e.key !== "Tab") return;
      var list = focusables();
      var first = list[0];
      var last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    wide.addEventListener("change", function (e) {
      if (e.matches) setOpen(false);
    });
  });
})();
