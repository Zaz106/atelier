/* checkbox — applies data-indeterminate on load (HTML can't set it). */
(function () {
  var inputs = document.querySelectorAll('[data-component="checkbox"][data-indeterminate]');
  Array.prototype.forEach.call(inputs, function (input) {
    input.indeterminate = true;
  });
})();
