/* tooltip — opens on hover (after 300ms) and on focus, closes on leave, blur and Escape (WCAG 1.4.13). */
(function () {
  var roots = document.querySelectorAll('[data-component="tooltip"]');

  Array.prototype.forEach.call(roots, function (root) {
    var timer;

    function open(delay) {
      clearTimeout(timer);
      timer = setTimeout(function () {
        root.setAttribute("data-state", "open");
      }, delay);
    }

    function close() {
      clearTimeout(timer);
      root.removeAttribute("data-state");
    }

    root.addEventListener("mouseenter", function () { open(300); });
    root.addEventListener("mouseleave", close);
    root.addEventListener("focusin", function (e) {
      if (e.target.matches(":focus-visible")) open(0);
    });
    root.addEventListener("focusout", close);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  });
})();
