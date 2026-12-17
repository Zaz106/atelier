/* searchField — clear button, "/" shortcut, Escape to clear, and the expanding header variant. */
(function () {
  var roots = document.querySelectorAll('[data-component="searchField"]');

  Array.prototype.forEach.call(roots, function (root) {
    var input = root.querySelector(".searchFieldInput");
    var clear = root.querySelector(".searchFieldClear");
    var toggle = root.querySelector(".searchFieldToggle");
    var expand = root.hasAttribute("data-expand");
    var shortcut = root.getAttribute("data-shortcut");
    if (!input) return;

    function sync() {
      if (clear) clear.hidden = input.value === "";
    }

    function setOpen(open) {
      if (!expand) return;
      root.setAttribute("data-state", open ? "open" : "closed");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Search" : "Open search");
      input.tabIndex = open ? 0 : -1;
      if (open) input.focus();
    }

    input.addEventListener("input", sync);

    if (clear) {
      clear.addEventListener("click", function () {
        input.value = "";
        sync();
        input.focus();
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
    }

    input.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (input.value) {
        input.value = "";
        sync();
      } else if (expand) {
        setOpen(false);
        toggle.focus();
      } else {
        input.blur();
      }
    });

    if (expand && toggle) {
      toggle.addEventListener("click", function () {
        setOpen(root.getAttribute("data-state") !== "open");
      });
      root.addEventListener("focusout", function (e) {
        if (!root.contains(e.relatedTarget) && input.value === "") setOpen(false);
      });
    }

    if (shortcut) {
      document.addEventListener("keydown", function (e) {
        var t = e.target;
        var typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
        if (e.key === shortcut && !typing && !e.metaKey && !e.ctrlKey) {
          e.preventDefault();
          input.focus();
        }
      });
    }

    sync();
  });
})();
