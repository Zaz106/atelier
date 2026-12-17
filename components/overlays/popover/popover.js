/* popover — toggles the panel, closes on outside click and Escape (focus back to trigger),
   moves focus into the panel on open, arrow keys move between items. */
(function () {
  var roots = document.querySelectorAll('[data-component="popover"]');

  Array.prototype.forEach.call(roots, function (root) {
    var trigger = root.querySelector(".popoverTrigger");
    var panel = root.querySelector(".popoverPanel");
    if (!trigger || !panel) return;

    function items() {
      return Array.prototype.slice.call(panel.querySelectorAll("a[href], button:not([disabled])"));
    }

    function setOpen(open, focusTrigger) {
      panel.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
      if (open) {
        var first = items()[0];
        if (first) first.focus();
      } else if (focusTrigger) {
        trigger.focus();
      }
    }

    trigger.addEventListener("click", function () {
      setOpen(panel.hidden, false);
    });

    document.addEventListener("click", function (e) {
      if (!panel.hidden && !root.contains(e.target)) setOpen(false, false);
    });

    root.addEventListener("keydown", function (e) {
      if (panel.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false, true);
        return;
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      var list = items();
      var i = list.indexOf(document.activeElement);
      var next = e.key === "ArrowDown" ? i + 1 : i - 1;
      if (next < 0) next = list.length - 1;
      if (next >= list.length) next = 0;
      e.preventDefault();
      list[next].focus();
    });

    root.addEventListener("focusout", function (e) {
      if (!panel.hidden && e.relatedTarget && !root.contains(e.relatedTarget)) setOpen(false, false);
    });
  });
})();
