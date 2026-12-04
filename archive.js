// Video library: every trial, by tool and stage. One tool row (a pick is announced as a "dex2use:tool" event and applied
// by the listener below), one stage row, one grid. #<trial id> opens that trial's tool and stage.
(function () {
  "use strict";
  var data = window.DEX2USE;
  var root = document.getElementById("rollouts");
  if (!data || !root) return;

  var TOOLS = ["glue", "hammer", "drill"];
  var STAGES = [
    { key: "stage1", name: "Stage I", test: function (t) { return t.method === "Dex2Use" && t.condition === "stage1"; } },
    { key: "stage2", name: "Stage II", test: function (t) { return t.method === "Dex2Use" && t.condition !== "stage1" && t.condition !== "e2e"; } },
    { key: "e2e", name: "End-to-end", test: function (t) { return t.method === "Dex2Use" && t.condition === "e2e"; } },
    { key: "baselines", name: "Baselines", test: function (t) { return t.method !== "Dex2Use"; } }
  ];
  var COLLAPSED = 6;
  var trials = data.trials;
  var byId = {};
  trials.forEach(function (t) { byId[t.id] = t; });
  var toolName = {};
  data.tools.forEach(function (t) { toolName[t.id] = t.name; });

  var active = "glue";
  var stageOf = { glue: "stage2", hammer: "stage2", drill: "stage2" };
  var expanded = {}; // "<tool>:<stage>" -> true
  var linkTimer = 0;
  var tabEls = {}, stageRow, grid, more;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function reducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function stage(key) { return STAGES.filter(function (s) { return s.key === key; })[0]; }
  function items(tool, key) {
    return trials.filter(function (t) { return t.tool === tool && stage(key).test(t); });
  }
  function stageKeyOf(t) { return STAGES.filter(function (s) { return s.test(t); })[0].key; }
  function highlightFirst(list) {
    return list.filter(function (t) { return t.highlight; }).concat(list.filter(function (t) { return !t.highlight; }));
  }
  // One fixed order per tool and stage (highlights first), so the numbers stay put when the list expands.
  function ordered(tool, key) { return highlightFirst(items(tool, key)); }
  function shownItems(tool, key) {
    var list = ordered(tool, key);
    return expanded[tool + ":" + key] ? list : list.slice(0, COLLAPSED);
  }

  // Numbered 1 to n in that order: "Rollout n" for Dex2Use; a baseline keeps its name, numbered when it has several clips.
  function displayLabel(t) {
    var list = ordered(t.tool, stageKeyOf(t));
    if (t.method === "Dex2Use") return "Rollout " + (list.indexOf(t) + 1);
    var same = list.filter(function (x) { return x.method === t.method; });
    return same.length > 1 ? t.method + " " + (same.indexOf(t) + 1) : t.method;
  }
  function resultText(t) {
    if (t.outcome === "success") return t.perturbation ? "Success (human perturbation)" : "Success";
    if (t.outcome === "failure") return "Failure (" + t.failureMode + ")";
    return "";
  }

  function card(t) {
    var fig = el("figure", "card");
    fig.id = t.id;
    var frame = el("div", "frame");
    if (t.outcome) frame.setAttribute("data-outcome", t.outcome);
    var v = document.createElement("video");
    v.setAttribute("playsinline", "");
    v.preload = "none";
    v.poster = "media/thumbs/" + t.id + ".jpg";
    v.src = "media/" + t.id + ".mp4";
    frame.appendChild(v);
    var r = resultText(t);
    // A clean poster until the visitor picks the clip; then the native controls take over.
    var play = el("button", "play");
    play.type = "button";
    play.setAttribute("aria-label", "Play " + displayLabel(t) + (r ? ", " + r : ""));
    play.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2.5 13.5 8 5 13.5z"/></svg>';
    play.addEventListener("click", function () {
      v.controls = true;
      play.remove();
      v.focus();
      v.play().catch(function () {});
    });
    frame.appendChild(play);
    var cap = el("figcaption");
    cap.appendChild(el("span", "label", displayLabel(t)));
    if (r) cap.appendChild(el("span", "result", r));
    fig.appendChild(frame);
    fig.appendChild(cap);
    return fig;
  }

  function render() {
    var key = stageOf[active], list = items(active, key), open = !!expanded[active + ":" + key];
    stageRow.textContent = "";
    STAGES.forEach(function (s) {
      var n = items(active, s.key).length;
      if (!n) return;
      var b = el("button", "stage", s.name + " · " + n);
      b.type = "button";
      b.setAttribute("aria-pressed", String(s.key === key));
      b.addEventListener("click", function () {
        stageOf[active] = s.key;
        render();
        stageRow.querySelector('[aria-pressed="true"]').focus();
      });
      stageRow.appendChild(b);
    });
    grid.textContent = "";
    shownItems(active, key).forEach(function (t) { grid.appendChild(card(t)); });
    more.hidden = list.length <= COLLAPSED;
    more.textContent = open ? "Show fewer" : "Show all " + list.length;
    more.setAttribute("aria-expanded", String(open));
  }

  function select(tool) {
    active = tool;
    TOOLS.forEach(function (id) {
      tabEls[id].setAttribute("aria-selected", String(id === tool));
      tabEls[id].tabIndex = id === tool ? 0 : -1;
    });
    render();
  }
  function pickTool(id) { document.dispatchEvent(new CustomEvent("dex2use:tool", { detail: id })); }

  function build() {
    root.textContent = "";
    var title = el("h2", "", "Video library");
    title.id = "rollouts-title";
    var list = el("div", "tabs");
    list.setAttribute("role", "tablist");
    list.setAttribute("aria-label", "Tool");
    TOOLS.forEach(function (id) {
      var b = el("button", "tab", toolName[id] || id);
      b.type = "button";
      b.id = "rollouts-tab-" + id;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-controls", "rollouts-panel");
      b.addEventListener("click", function () { pickTool(id); });
      b.addEventListener("keydown", function (e) {
        var i = TOOLS.indexOf(id), n = -1;
        if (e.key === "ArrowRight") n = (i + 1) % TOOLS.length;
        else if (e.key === "ArrowLeft") n = (i + TOOLS.length - 1) % TOOLS.length;
        else if (e.key === "Home") n = 0;
        else if (e.key === "End") n = TOOLS.length - 1;
        if (n < 0) return;
        e.preventDefault();
        pickTool(TOOLS[n]);
        tabEls[TOOLS[n]].focus();
      });
      tabEls[id] = b;
      list.appendChild(b);
    });
    var note = el("p", "note", trials.length + " real-world trials by tool and stage. Dex2Use's failures are in Failure cases above. Select a video to play it with optional audio.");
    var bar = el("div", "bar");
    stageRow = el("div", "stages");
    stageRow.setAttribute("role", "group");
    stageRow.setAttribute("aria-label", "Stage");
    bar.appendChild(list);
    bar.appendChild(stageRow);
    var panel = el("div", "panel");
    panel.id = "rollouts-panel";
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", "rollouts-title");
    panel.tabIndex = 0;
    grid = el("div", "grid");
    grid.id = "rollouts-grid";
    more = el("button", "toggle");
    more.type = "button";
    more.setAttribute("aria-controls", "rollouts-grid");
    more.addEventListener("click", function () {
      var k = active + ":" + stageOf[active];
      expanded[k] = !expanded[k];
      render();
      more.focus({ preventScroll: true });
    });
    panel.appendChild(grid);
    panel.appendChild(more);
    root.appendChild(title);
    root.appendChild(note);
    root.appendChild(bar);
    root.appendChild(panel);
    select("glue");
  }

  document.addEventListener("dex2use:tool", function (e) {
    if (TOOLS.indexOf(e.detail) !== -1 && e.detail !== active) select(e.detail);
  });

  // Video behavior: one at a time, outcome outline after the end.
  root.addEventListener("play", function (e) {
    var v = e.target;
    if (v.tagName !== "VIDEO") return;
    root.querySelectorAll("video").forEach(function (o) { if (o !== v && !o.paused) o.pause(); });
    v.parentNode.classList.remove("finished");
  }, true);
  root.addEventListener("seeking", function (e) {
    if (e.target.tagName === "VIDEO") e.target.parentNode.classList.remove("finished");
  }, true);
  root.addEventListener("ended", function (e) {
    if (e.target.tagName === "VIDEO") e.target.parentNode.classList.add("finished");
  }, true);

  function openHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    var t = byId[id];
    if (!t) return;
    var key = stageKeyOf(t);
    stageOf[t.tool] = key;
    if (shownItems(t.tool, key).indexOf(t) === -1) expanded[t.tool + ":" + key] = true;
    if (t.tool !== active) pickTool(t.tool);
    else render();
    var target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" });
    document.querySelectorAll("#rollouts .card.linked").forEach(function (c) { c.classList.remove("linked"); });
    target.classList.add("linked");
    clearTimeout(linkTimer);
    linkTimer = setTimeout(function () { target.classList.remove("linked"); }, 2000);
  }

  build();
  window.addEventListener("hashchange", openHash);
  openHash();
})();
