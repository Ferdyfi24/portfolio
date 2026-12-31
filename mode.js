/* Two modes on one address: the page (default) and the 3D town.
   - / opens the page, /#town opens the town, /#town-shop opens the town at one building
   - town.html is loaded into the frame only when somebody asks for it, so the page stays as light as before
   - Back works: opening the town adds one history entry, moving between buildings replaces it */
(function () {
  var frame = document.getElementById("townframe"), nav = document.querySelector("nav.top"), main = document.getElementById("top"), foot = document.querySelector("footer");
  var btns = [].slice.call(document.querySelectorAll(".mode [data-mode]"));
  if (!frame || !btns.length) return;
  var on = false, at = "", y = 0;
  function measure() { document.documentElement.style.setProperty("--navh", nav.offsetHeight + "px"); }
  function set(town, stop) {
    if (town) {
      measure();
      if (!on) y = window.scrollY;
      if (!frame.getAttribute("src")) frame.src = "town.html" + (stop ? "#" + stop : "");
      else if (stop !== at && frame.contentWindow) frame.contentWindow.postMessage({ go: stop }, "*");
      at = stop;
    }
    if (town === on) return;
    on = town;
    frame.hidden = !town;
    document.documentElement.classList.toggle("town", town);
    [main, foot].forEach(function (el) { if (el) el.inert = town; });
    btns.forEach(function (b) { b.setAttribute("aria-pressed", String((b.dataset.mode === "town") === town)); });
    if (!town && !location.hash) window.scrollTo({ top: y, behavior: "instant" });
  }
  function sync() {
    var m = /^#town(?:-([a-z0-9-]+))?$/.exec(location.hash);
    set(!!m, m ? m[1] || "" : "");
    if (!m && location.hash.length > 1) { var el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
  }
  btns.forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.dataset.mode === "town") { if (!on) location.hash = at ? "town-" + at : "town"; }
      else if (on) { try { history.pushState(null, "", location.pathname + location.search); } catch (e) { } set(false, ""); }
    });
  });
  window.addEventListener("message", function (e) {
    if (e.source !== frame.contentWindow || !e.data || typeof e.data.town !== "string" || !on) return;
    at = e.data.town.replace(/[^a-z0-9-]/g, "");
    try { history.replaceState(null, "", "#town" + (at ? "-" + at : "")); } catch (err) { }
  });
  window.addEventListener("hashchange", sync);
  window.addEventListener("popstate", sync);
  window.addEventListener("resize", function () { if (on) measure(); });
  if (/^#town/.test(location.hash)) sync();
})();
