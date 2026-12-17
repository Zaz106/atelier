/* slider — keeps the filled track (--fill) and the <output> in step with the input. */
(function () {
  var roots = document.querySelectorAll('[data-component="slider"]');
  Array.prototype.forEach.call(roots, function (root) {
    var input = root.querySelector(".sliderInput");
    var output = root.querySelector(".sliderValue");
    if (!input) return;
    var suffix = input.getAttribute("data-suffix") || "";

    function update() {
      var min = Number(input.min || 0);
      var max = Number(input.max || 100);
      var pct = ((Number(input.value) - min) / (max - min)) * 100;
      input.style.setProperty("--fill", pct + "%");
      if (output) output.textContent = input.value + suffix;
    }

    input.addEventListener("input", update);
    update();
  });
})();
