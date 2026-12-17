/* sidebar — collapse to an icon rail (remembered in localStorage) and open/close nested groups. */
(function () {
  var roots = document.querySelectorAll('[data-component="sidebar"]');

  Array.prototype.forEach.call(roots, function (root) {
    var collapse = root.querySelector(".sidebarCollapse");
    var key = "atelier:sidebar:" + (root.id || "default");

    function setCollapsed(collapsed) {
      root.setAttribute("data-collapsed", String(collapsed));
      if (!collapse) return;
      collapse.setAttribute("aria-expanded", String(!collapsed));
      collapse.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
      root.querySelectorAll(".sidebarItem").forEach(function (item) {
        var label = item.querySelector(".sidebarLabel");
        if (collapsed && label) item.setAttribute("title", label.textContent);
        else item.removeAttribute("title");
      });
    }

    try {
      var saved = localStorage.getItem(key);
      if (saved !== null) setCollapsed(saved === "true");
    } catch (e) {}

    if (collapse) {
      collapse.addEventListener("click", function () {
        var next = root.getAttribute("data-collapsed") !== "true";
        setCollapsed(next);
        try { localStorage.setItem(key, String(next)); } catch (e) {}
      });
    }

    root.querySelectorAll(".sidebarGroupToggle").forEach(function (toggle) {
      var sub = document.getElementById(toggle.getAttribute("aria-controls"));
      toggle.addEventListener("click", function () {
        if (root.getAttribute("data-collapsed") === "true") {
          setCollapsed(false);
          return;
        }
        var open = toggle.getAttribute("aria-expanded") !== "true";
        toggle.setAttribute("aria-expanded", String(open));
        if (sub) sub.hidden = !open;
      });
    });
  });
})();
