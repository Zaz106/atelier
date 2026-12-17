/* componentName — behaviour only. Delete this file if the component has none. */
(function () {
  var roots = document.querySelectorAll('[data-component="componentName"]');
  if (!roots.length) return;

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  Array.prototype.forEach.call(roots, function (root) {
    // Wire up this instance. Observe the root, not window.
  });
})();
