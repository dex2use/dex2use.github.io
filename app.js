// The real-world rollout pickers and playback. The video library is archive.js.
(() => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Picker rows (role=radiogroup): click, arrow keys, Home or End pick an option among those on show; `apply` gets its
  // value. Returns `mark`, which checks one option and gives it the row's tab stop.
  const pickRow = (row, apply) => {
    const options = () => [...row.querySelectorAll("[data-value]")].filter((o) => !o.hidden && !o.disabled);
    row.addEventListener("click", (e) => { const o = e.target.closest("[data-value]"); if (o && !o.disabled) apply(o.dataset.value); });
    row.addEventListener("keydown", (e) => {
      const list = options(), i = list.indexOf(document.activeElement);
      const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[e.key];
      if (to === undefined || i < 0) return;
      e.preventDefault();
      const next = list[(to + list.length) % list.length];
      apply(next.dataset.value);
      next.focus();
    });
    return (value) => row.querySelectorAll("[data-value]").forEach((o) => {
      const on = o.dataset.value === value;
      o.setAttribute("aria-checked", String(on));
      o.tabIndex = on ? 0 : -1;
    });
  };

  // Players in reading order, muted at 1x until the visitor turns sound on. A player is one clip (the hero or a [data-loop] video), one
  // side-by-side comparison ([data-sync]: its clips start together from the first frame; shorter ones hold their
  // last frame), or the Method stepper ([data-stepper]: one clip on show at a time, its steps in turn). A frame's round
  // button pauses its clip until pressed again.
  const players = [...document.querySelectorAll("video[data-hero], video[data-loop], [data-sync], [data-stepper]")].map((el) =>
    ({ el, videos: el.matches("video") ? [el] : [...el.querySelectorAll("video")], group: el.matches("[data-sync]"), vis: 0, held: false }));
  const playerOf = (el) => players.find((p) => p.el === el || p.videos.includes(el));
  for (const button of document.querySelectorAll("[data-toggle]")) playerOf(button.parentElement.querySelector("video")).toggle = button;
  const managed = new Set(players.flatMap((p) => p.videos));
  const shown = (v) => v.getClientRects().length > 0; // a card's clips that are not picked are hidden

  // take(player, from): the visitor asked for this player (clicked, focused or replayed it); it plays now, from `from`
  // seconds when given. With reduced motion nothing starts by itself: every clip gets native controls, and only an explicit replay plays one.
  let take;
  if (reducedMotion) {
    for (const p of players) {
      p.videos.forEach((v) => { v.controls = true; });
      if (p.toggle) p.toggle.hidden = true;
    }
    document.addEventListener("play", (e) => {
      const p = playerOf(e.target);
      if (p) players.forEach((q) => { if (q !== p) q.videos.forEach((v) => v.pause()); });
    }, true);
    take = (p, from) => {
      if (from === undefined) return;
      p.videos.filter(shown).forEach((v) => { v.currentTime = from; v.play().catch(() => {}); });
    };
  } else {
    // One player runs at a time, in reading order: the first on screen starts; when it ends, the next on screen after it
    // takes over, wrapping to the first. The Method stepper ends after its last step, so alone on screen it starts again
    // from its first. A player the visitor takes plays at once and the order resumes after it. A library video pauses them all.
    const IN = 0.5; // on screen: at least half of what fits in the viewport
    let current = null, outside = null, wait = 0;
    const onScreen = (p) => p.vis >= IN && !p.held;
    const showControls = (p) => { if (p.toggle) { p.videos[0].controls = true; p.toggle.hidden = true; } };

    // Sound: one clip is heard at a time. Clicking a clip with recorded audio ([data-audio]), or its speaker button, turns
    // sound on for that clip; its speaker turns sound off again. While sound is on it follows playback: each player that
    // starts is heard through its lead clip (the one last clicked in it, else its first clip with audio on show).
    let sound = false;
    const speakers = new Map(); // video -> its speaker button
    const lead = (p) => { const on = p.videos.filter((v) => speakers.has(v) && shown(v)); return on.includes(p.voice) ? p.voice : on[0] || null; };
    const hear = (voice) => {
      for (const v of managed) v.muted = v !== voice;
      for (const [v, b] of speakers) {
        b.setAttribute("aria-pressed", String(v === voice));
        b.setAttribute("aria-label", v === voice ? "Turn sound off" : "Turn sound on");
      }
    };
    const select = (p, from) => {
      clearTimeout(wait);
      if (current && current !== p) current.videos.forEach((v) => v.pause());
      current = p;
      if (sound) hear(p && lead(p));
      if (!p) return;
      for (const v of p.videos) {
        if (!shown(v)) { v.pause(); continue; }
        if (from !== undefined) v.currentTime = from;
        else if (p.group) v.currentTime = 0; // a comparison always starts together
        v.playbackRate = 1;
        v.play().catch(() => {
          if (v.muted) return showControls(p);
          sound = false; // the browser refused sound: carry on muted
          hear(null);
          v.play().catch(() => showControls(p));
        });
      }
    };
    const decide = () => {
      if (outside || (current && onScreen(current))) return;
      select(players.find(onScreen) || null);
    };
    const advance = (p) => {
      if (p !== current || outside) return;
      const on = players.filter(onScreen);
      if (!on.includes(p)) return decide();
      select(on.find((q) => players.indexOf(q) > players.indexOf(p)) || on[0], 0);
    };
    take = (p, from) => {
      if (outside) { const o = outside; outside = null; o.pause(); }
      p.held = false;
      if (p === current && from === undefined && p.videos.filter(shown).every((v) => !v.paused)) return;
      select(p, from);
    };

    const turnOn = (p, v) => { sound = true; p.voice = v; take(p); hear(v); };
    for (const p of players) {
      for (const v of p.videos) {
        v.loop = false;
        v.addEventListener("click", () => (speakers.has(v) ? turnOn(p, v) : take(p)));
        v.addEventListener("focus", () => take(p));
        v.addEventListener("ended", () => {
          if (p.next) return p === current && (p.next() ? select(p) : advance(p)); // the stepper's next step, or hand over after its last
          if (!p.group) return advance(p);
          // A row of clips ([data-each]) loops each clip on its own; a pair waits for both, pauses, then hands over.
          if (p.el.hasAttribute("data-each")) return p === current && shown(v) && (v.currentTime = 0, v.play().catch(() => {}));
          if (p.videos.filter(shown).every((x) => x.ended)) wait = setTimeout(() => advance(p), 1500);
        });
        if (!v.hasAttribute("data-audio")) continue;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "frame-sound";
        b.setAttribute("aria-pressed", "false");
        b.setAttribute("aria-label", "Turn sound on");
        b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path class="cone" d="M2.5 6h2.4L8.5 3v10L4.9 10H2.5z"/>'
          + '<path class="i-off" d="M11 6.5l3 3m0-3l-3 3"/><path class="i-on" d="M11 5.6a3.2 3.2 0 0 1 0 4.8M12.9 3.9a5.6 5.6 0 0 1 0 8.2"/></svg>';
        b.addEventListener("click", () => (b.getAttribute("aria-pressed") === "true" ? (sound = false, hear(null)) : turnOn(p, v)));
        v.parentElement.appendChild(b);
        speakers.set(v, b);
      }
      if (p.toggle) p.toggle.addEventListener("click", () => {
        if (p.videos[0].paused) return take(p);
        p.held = true;
        if (current === p) select(null);
      });
    }
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const fits = Math.min(e.boundingClientRect.height, e.rootBounds ? e.rootBounds.height : innerHeight);
        playerOf(e.target).vis = fits > 0 ? e.intersectionRect.height / fits : 0;
      }
      decide();
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    players.forEach((p) => seen.observe(p.el));

    document.addEventListener("play", (e) => {
      if (!(e.target instanceof HTMLVideoElement) || managed.has(e.target)) return;
      outside = e.target;
      select(null);
    }, true);
    const back = (e) => { if (e.target === outside) { outside = null; decide(); } };
    document.addEventListener("pause", back, true);
    document.addEventListener("ended", back, true);
  }

  for (const p of players) {
    if (!p.toggle) continue;
    const v = p.videos[0], sync = () => {
      p.toggle.toggleAttribute("data-paused", v.paused);
      p.toggle.setAttribute("aria-label", v.paused ? "Play video" : "Pause video");
    };
    v.addEventListener("play", sync);
    v.addEventListener("pause", sync);
    sync();
  }

  // Real-world rollouts (.audit/build_real.py writes the markup): a stage switch, a tool switch and baseline chips choose
  // what the one view shows. With no chip pressed it is the picked Dex2Use clips for that stage and tool, two across (Stage I's eight run four across); a
  // chip swaps in one pair, Dex2Use left and that baseline right, and Stage I's thumbnails pick the start pose. Pressing
  // the chip again clears it. A baseline the visitor picked comes back wherever it has a clip.
  for (const rw of document.querySelectorAll("[data-rw]")) {
    const view = rw.querySelector("[data-sync]"), player = playerOf(view), figures = [...view.querySelectorAll("figure")];
    const chips = [...rw.querySelectorAll("[data-base]")], compare = rw.querySelector(".compare"), poses = rw.querySelector('[data-pick="pose"]');
    const head = rw.querySelector(".rw-say b"), say = rw.querySelector(".rw-say span");
    const rows = {}, chosen = {};
    let picked = null; // the baseline the visitor chose, if any
    const memory = {}; // the tool last picked in each stage
    const here = (f) => f.dataset.stage === chosen.stage && f.dataset.tool === chosen.tool;
    const pairOf = (f, method) => here(f) && f.dataset.role === "pair" && f.dataset.method === method;
    const option = (key, value) => rows[key].row.querySelector(`[data-value="${value}"]`);
    const show = (start) => {
      const tools = [...rows.tool.row.querySelectorAll("[data-value]")];
      // A tool without clips in this stage stays in place, greyed out.
      tools.forEach((o) => { o.disabled = !o.dataset.stages.split(" ").includes(chosen.stage); o.title = o.disabled ? "No videos of this tool in this stage" : ""; });
      if (option("tool", chosen.tool).disabled) chosen.tool = tools.find((o) => !o.disabled).dataset.value;
      rows.tool.mark(chosen.tool);
      chips.forEach((c) => { c.hidden = !figures.some((f) => pairOf(f, c.dataset.base)); });
      compare.hidden = chips.every((c) => c.hidden);
      const base = chips.some((c) => !c.hidden && c.dataset.base === picked) ? picked : null;
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.base === base)));
      const posed = (f) => !f.dataset.pose || f.dataset.pose === chosen.pose;
      for (const f of figures) {
        f.hidden = base ? !((pairOf(f, "dex2use") || pairOf(f, base)) && posed(f)) : !(here(f) && f.dataset.role === "demo");
        if (f.hidden) f.querySelectorAll("video").forEach((v) => v.pause());
      }
      // Two across (four clips sit two over two, an odd last clip centred at the same size); Stage I's eight run four across.
      const on = figures.filter((f) => !f.hidden), many = !base && on.length > 4;
      figures.forEach((f) => f.classList.toggle("solo", !many && f === on[on.length - 1] && on.length % 2 === 1));
      view.toggleAttribute("data-many", many);
      view.dataset.mode = base ? "pair" : "demos";
      view.toggleAttribute("data-each", !base); // picked clips loop one by one; a pair plays as one
      poses.hidden = !(base && figures.some((f) => !f.hidden && f.dataset.pose));
      head.textContent = option("stage", chosen.stage).dataset.head;
      say.textContent = option("tool", chosen.tool).getAttribute(`data-say-${chosen.stage}`)
        + (base ? " " + option("stage", chosen.stage).dataset.pair : "");
      if (start && !reducedMotion) take(player, 0);
    };
    for (const row of rw.querySelectorAll("[data-pick]")) {
      const key = row.dataset.pick;
      chosen[key] = row.querySelector("[aria-checked=true]").dataset.value;
      rows[key] = { row, mark: pickRow(row, (value) => {
        chosen[key] = value;
        rows[key].mark(value);
        if (key === "tool") memory[chosen.stage] = value;
        if (key === "stage" && memory[value]) chosen.tool = memory[value];
        show(true);
      }) };
    }
    for (const c of chips) c.addEventListener("click", () => {
      picked = c.getAttribute("aria-pressed") === "true" ? null : c.dataset.base;
      show(true);
    });
    show(false);
  }

  // Method stepper: four steps on one segmented control, one frame, a progress bar per step and the step's caption. A step
  // is a span of a clip: its own clip from start to end, or, when the first clip has data-film and data-chapters, its
  // chapter of that one film (data-chapters holds each step's start in seconds). The picked step follows playback, and
  // picking a step (click or arrow keys) jumps to its start. A step with [data-bank] (Stage I, Stage II) shows the card
  // pinned in the frame, which names that stage's use of the shared bank.
  for (const box of document.querySelectorAll("[data-stepper]")) {
    const player = playerOf(box), clips = player.videos, steps = [...box.querySelectorAll('[role="radio"]')];
    const says = [...box.querySelectorAll(".stepper-says p")], fills = [...box.querySelectorAll(".stepper-bars b")];
    const pin = box.querySelector(".pin"), job = pin.querySelector("span");
    const film = clips[0].dataset.film ? clips[0] : null, starts = film ? film.dataset.chapters.split(" ").map(Number) : [];
    if (film) film.src = film.dataset.film;
    const clip = (k) => film || clips[k];
    const span = (k) => (film ? [starts[k], starts[k + 1] ?? film.duration] : [0, clips[k].duration]);
    let at = 0;
    const paint = () => fills.forEach((f, i) => {
      const [a, b] = span(at), done = i < at ? 1 : i > at ? 0 : b > a ? (clip(at).currentTime - a) / (b - a) : 0;
      f.style.transform = `scaleX(${Math.min(1, Math.max(0, done))})`;
    });
    const show = (k) => { // everything step k shows besides its clip: the picked step, its caption, the bank card
      at = k;
      mark(String(k));
      says.forEach((s, i) => s.classList.toggle("on", i === k));
      const bank = steps[k].dataset.bank;
      pin.classList.toggle("on", Boolean(bank));
      if (bank) job.textContent = bank;
      paint();
    };
    const go = (k) => { // jump to the start of step k
      if (!film) clips.forEach((v, i) => { v.hidden = i !== k; if (i !== k) v.pause(); });
      clip(k).currentTime = span(k)[0];
      show(k);
    };
    const mark = pickRow(box.querySelector('[role="radiogroup"]'), (value) => { go(Number(value)); take(player); });
    player.next = () => { go((at + 1) % steps.length); return at > 0; }; // false after the last step: back at the first, paused
    clips.forEach((v) => v.addEventListener("timeupdate", () => {
      const k = film ? Math.max(0, starts.findLastIndex((s) => s <= film.currentTime + 0.05)) : at; // in the film, the time picks the step
      if (k === at) paint(); else show(k);
    }));
  }

  // Connector figures (the grasp-bank handoff, saved in .audit/saved/ and off the page for now): thin navy links drawn as
  // an inline SVG from the live layout, redrawn when the figure resizes. Phones hide the drawing and show the labelled
  // down-arrows in the markup instead.
  const connect = (fig, build) => {
    const svg = fig.querySelector(".flow-links");
    const box = (sel) => {
      const r = fig.querySelector(sel).getBoundingClientRect(), o = fig.getBoundingClientRect();
      return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, x: (r.left + r.right) / 2 - o.left, y: (r.top + r.bottom) / 2 - o.top };
    };
    const draw = () => {
      if (getComputedStyle(svg).display === "none") return;
      svg.setAttribute("viewBox", `0 0 ${fig.clientWidth} ${fig.clientHeight}`);
      svg.innerHTML = '<defs><marker id="flow-head" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">'
        + '<path d="M2 1.5L8.5 5L2 8.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>' + build(box);
    };
    new ResizeObserver(draw).observe(fig);
    document.fonts.ready.then(draw);
  };
  const curve = (x1, y1, x2, y2) => { const d = (x2 - x1) / 2; return `M${x1} ${y1}C${x1 + d} ${y1} ${x2 - d} ${y2} ${x2} ${y2}`; };
  const link = (d, head = true) => `<path d="${d}"${head ? ' marker-end="url(#flow-head)"' : ""}/>`;
  const label = (text, x, y) => `<text x="${x}" y="${y}" text-anchor="middle">${text}</text>`;

  // Grasp-bank handoff: the pickup ends next to grasp 8494; grasp 8285 starts the use clip. Two runs, two links.
  const handoff = document.querySelector("[data-handoff]");
  if (handoff) connect(handoff, (box) => {
    const pick = box(".ho-pick .frame"), use = box(".ho-use .frame"), target = box(".ho-target img"), start = box(".ho-start img");
    return link(curve(pick.r + 6, pick.y, target.l - 8, target.y)) + link(curve(start.r + 8, start.y, use.l - 6, use.y));
  });
})();
