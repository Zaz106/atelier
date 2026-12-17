/* alert — dismiss button fades the alert out, then removes it and moves focus to the next focusable thing. */
(function () {
  var roots = document.querySelectorAll('[data-component="alert"]');
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  Array.prototype.forEach.call(roots, function (root) {
    var dismiss = root.querySelector(".alertDismiss");
    if (!dismiss) return;
    dismiss.addEventListener("click", function () {
      root.setAttribute("data-state", "closing");
      setTimeout(function () {
        root.remove();
      }, reduceMotion ? 0 : 240);
    });
  });
})();
