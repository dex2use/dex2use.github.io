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
  // last frame), or the Method stepper ([data-stepper]: its steps in turn; it plays and pauses its own clips through
  // resume and halt, and hands over after its last step). A frame's round button pauses its clip until pressed again.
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
    let current = null, outside = null, wait = 0, chosen = null; // chosen: the player the visitor took, while it has playback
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
      if (p !== chosen) chosen = null;
      if (current && current !== p) (current.halt ? current.halt() : current.videos.forEach((v) => v.pause()));
      current = p;
      if (sound) hear(p && lead(p));
      if (!p) return;
      if (p.resume) return p.resume(from);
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
      chosen = p;
      if (p === current && from === undefined && p.videos.filter(shown).every((v) => !v.paused)) return;
      select(p, from);
    };
    // The Method stepper hands over after its last step, and claims playback when its frame is fully on screen (unless
    // a library video plays, the visitor paused it, or the visitor took the player that has playback and it is still on screen).
    for (const p of players) {
      p.handOver = () => advance(p);
      p.claim = () => { if (!outside && !p.held && current !== p && !(current && current === chosen && onScreen(current))) select(p); };
    }

    const turnOn = (p, v) => { sound = true; p.voice = v; take(p); hear(v); };
    for (const p of players) {
      for (const v of p.videos) {
        v.loop = false;
        v.addEventListener("click", () => (speakers.has(v) ? turnOn(p, v) : take(p)));
        v.addEventListener("focus", () => take(p));
        v.addEventListener("ended", () => {
          if (p.resume) return; // the Method stepper moves on by itself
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
        if (p.playing ? !p.playing() : p.videos[0].paused) return take(p);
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

  for (const p of players) { // a round button shows the player's state: one clip's, or the Method stepper's (p.playing)
    if (!p.toggle) continue;
    const sync = () => {
      const off = p.playing ? !p.playing() : p.videos[0].paused;
      p.toggle.toggleAttribute("data-paused", off);
      p.toggle.setAttribute("aria-label", off ? "Play video" : "Pause video");
    };
    for (const v of p.videos) { v.addEventListener("play", sync); v.addEventListener("pause", sync); }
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

  // Method (.stepper): one player in three steps on one quiet row of step names, a hairline under the step on show (its
  // progress, or, once the visitor has moved the ball, the count to moving on), the frame with its pause button, and the
  // step's caption. Each step is a shot stacked in the frame ([data-step]) that plays its clips one after another, except the
  // Stage I ⟷ Stage II shot (.duo), whose two clips play together, in passes.
  //   Human demonstration: stops on the grasp bank at data-end (s), before the clip's loop seam. data-ball is the
  //     square of that frame ("x y side", video pixels) the ball shows; media/bank-ball.jpg was cropped from it.
  //   Stage I ⟷ Stage II: Stage I fills the frame and Stage II shows right of the divider (--s, a share of the width).
  //     The divider's ball is the grasp bank (role=slider: drag it, or use the arrow keys).
  //   One policy: the experts' relay, then the student, each named in its corner.
  // The steps play in turn; picking one goes to its start. A shot swaps in only once its clip has a frame to show. Left
  // alone, the split tells the story in two passes: the demonstration's bank flies into the ball (FLIP, a snapshot of
  // the frame itself), which lands at --rest so Stage I leads, with one slow nudge toward Stage II on first view; at the
  // second pass the ball sweeps left so Stage II plays in full from its starting grasp; then it glides to the centre and
  // the halves close in on it while the one policy fades in beneath, as it swells and dissolves. Once the visitor moves
  // the ball, nothing moves it for them: the pair keeps looping and the step moves on only after IDLE ms without input
  // (or when they pick another step); it never moves on while they drag or the ball has keyboard focus. The page's
  // playback model calls resume when it picks this player and halt when it drops it, and the player claims playback
  // when its frame scrolls fully into view. If the browser refuses to start the clips, a play button stands in the
  // centre. With reduced motion nothing moves or starts by itself, and the two stage clips keep in step under their own
  // native controls.
  for (const box of document.querySelectorAll("[data-stepper]")) {
    const player = playerOf(box), frame = box.querySelector(".frame"), row = box.querySelector('[role="radiogroup"]');
    const steps = [...frame.querySelectorAll("[data-step]")].map((shot) => {
      const clips = [...shot.querySelectorAll("video")];
      return { shot, clips, parts: shot.matches(".duo") ? [clips] : clips.map((v) => [v]) };
    });
    const says = [...box.querySelectorAll(".stepper-says p")], fills = [...box.querySelectorAll(".stepper-bars b")], tracks = [...box.querySelectorAll(".stepper-bars i")];
    const demo = steps[0].clips[0], duo = steps[1].shot, [first, second] = steps[1].clips, halves = [...duo.querySelectorAll(".half")];
    const divider = duo.querySelector(".divider"), knob = divider.querySelector('[role="slider"]'), line = divider.querySelector(".line");
    const start = frame.querySelector(".frame-play");
    const tokens = getComputedStyle(document.documentElement), token = (name) => tokens.getPropertyValue(name).trim();
    const EASE = token("--ease") || "ease-out", EASE_IO = token("--ease-io") || "ease-in-out";
    const [D1, D2, D3] = ["--dur-1", "--dur-2", "--dur-3"].map((name) => parseFloat(token(name)) || 0);
    const IDLE = 4000; // after the visitor moves the ball, the step moves on at the first pass end this long after their last input
    const end = (v) => Number(v.dataset.end) || v.duration || 0;
    const over = (v) => v.ended || (v.dataset.end !== undefined && v.currentTime >= end(v) - 0.05);
    const rest = () => parseFloat(getComputedStyle(duo).getPropertyValue("--rest")) || 0.85;
    const holder = (v) => v.closest(".part") || v; // what shows and hides with a clip: its labelled part, if it has one
    // phase: "playing" (the clips on show play while the player is active), "moving" (between shots) or "done" (after
    // the last step; the next resume starts again from the first). ticket numbers the moves, so the newest one wins.
    // pass counts the split's passes in this visit; touched says the visitor has moved the ball in it.
    let at = 0, part = 0, phase = "playing", active = false, ticket = 0, moves = [], glides = [];
    let pass = 0, split = 0.85, dragging = false, touched = false, lastInput = -Infinity, hinted = false;

    // The divider. Its own moves commit their end value at once and animate --s from where it was; stopping one keeps
    // the place it had reached.
    const setSplit = (s) => {
      split = Math.min(1, Math.max(0, s));
      duo.style.setProperty("--s", split.toFixed(4));
      const n = Math.round(split * 100);
      knob.setAttribute("aria-valuenow", String(n));
      knob.setAttribute("aria-valuetext", `Stage I ${n}%, Stage II ${100 - n}%`);
    };
    const stopGlides = () => {
      if (!glides.length) return;
      const now = parseFloat(getComputedStyle(duo).getPropertyValue("--s"));
      glides.forEach((a) => a.cancel());
      glides = [];
      if (Number.isFinite(now)) setSplit(now);
    };
    const glide = (to, duration, keyframes = [{ "--s": String(split) }, { "--s": String(to) }], easing = EASE_IO) => {
      const a = duo.animate(keyframes, { duration, easing });
      setSplit(to);
      glides.push(a);
      return a.finished.finally(() => { glides = glides.filter((g) => g !== a); });
    };
    const hands = () => dragging || knob.matches(":focus-visible"); // the visitor has the ball right now
    const measure = () => duo.querySelectorAll(".side span").forEach((s) => s.parentElement.style.setProperty("--role-w", `${s.offsetWidth}px`)); // style.css's --role-w
    addEventListener("resize", () => { if (!duo.hidden) measure(); });

    // Moves between shots. Each returns its animations; settle ends them and leaves only the step on show.
    const animate = (el, keyframes, timing) => { const a = el.animate(keyframes, { fill: "both", easing: EASE, ...timing }); moves.push(a); return a; };
    const keepFocus = (el) => { if (el.contains(document.activeElement)) row.querySelector('[aria-checked="true"]').focus({ preventScroll: true }); };
    const settle = () => {
      moves.forEach((a) => a.cancel());
      moves = [];
      steps.forEach((s, i) => {
        if (i !== at && !s.shot.hidden) keepFocus(s.shot); // focus never falls out with a clip that hides
        s.shot.hidden = i !== at;
        s.shot.style.zIndex = "";
        s.shot.style.clipPath = "";
      });
      if (flier.isConnected) { knob.append(snap); flier.remove(); }
    };
    // The bank flies into the ball. FLIP: a flier above every shot is laid out where the ball lands, starts over the
    // square of the paused frame the ball shows (a snapshot of that very frame), and moves by transform alone. The
    // frame keeps a hole there, so the bank is never drawn twice, and fades out over the two stages beneath; then the
    // ball takes the flier's place, the same picture in the same spot.
    const snap = Object.assign(document.createElement("canvas"), { width: 256, height: 256 });
    const flier = Object.assign(document.createElement("div"), { className: "flier" }), ring = document.createElement("i");
    snap.hidden = true;
    knob.append(snap);
    const bankIntoBall = (out) => {
      const f = frame.getBoundingClientRect(), k = knob.getBoundingClientRect(), u = f.width / (demo.videoWidth || 1280);
      const [bx, by, side] = demo.dataset.ball.split(" ").map(Number);
      snap.getContext("2d").drawImage(demo, bx - side / 2, by - side / 2, side, side, 0, 0, snap.width, snap.height);
      snap.hidden = false;
      flier.append(snap, ring);
      Object.assign(flier.style, { left: `${k.left - f.left}px`, top: `${k.top - f.top}px`, width: `${k.width}px`, height: `${k.height}px` });
      frame.append(flier);
      const x = bx * u, y = by * u, r = (side * u) / 2, s = (2 * r) / k.width;
      const dx = f.left + x - (k.left + k.width / 2), dy = f.top + y - (k.top + k.height / 2);
      out.style.zIndex = 3;
      out.style.clipPath = `path(evenodd, "M0 0H${f.width}V${f.height}H0Z M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z")`;
      return [
        animate(flier, [{ transform: `translate(${dx}px, ${dy}px) scale(${s})` }, { transform: "none" }], { duration: D3 }),
        animate(ring, [{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: D3 }),
        animate(out, [{ opacity: 1 }, { opacity: 0 }], { duration: D2 }),
        animate(knob, [{ opacity: 0 }, { opacity: 0 }], { duration: D3 }),
        animate(line, [{ transform: "scaleY(0)" }, { transform: "none" }], { duration: D2, delay: D3 - D2 }),
        ...[...duo.querySelectorAll(".side")].map((el) => animate(el, [{ opacity: 0 }, { opacity: getComputedStyle(el).opacity }], { duration: D2, delay: D3 - D2 })),
      ];
    };
    // A shot fades in over the last: quickly when the visitor picks a step, and as a slower dissolve when the sequence
    // comes round again by itself; into the split, its line and ball grow in.
    const crossfade = (into, slow = false) => {
      into.style.zIndex = 3;
      const list = [animate(into, [{ opacity: 0 }, { opacity: 1 }], slow ? { duration: D2, easing: EASE_IO } : { duration: D1, easing: "linear" })];
      if (into === duo) list.push(animate(knob, [{ transform: "scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: D2 }),
        animate(line, [{ transform: "scaleY(0)" }, { transform: "none" }], { duration: D2 }));
      return list;
    };
    // Two experts become one policy: the ball glides to the centre, and the halves close in on it while the one policy
    // fades in beneath; the ball swells and dissolves.
    const merge = async (id) => {
      rewind(2);
      try {
        await Promise.all(glides.map((a) => a.finished));
        if (id !== ticket) return [];
        await Promise.all([glide(0.5, D2), ready(steps[2].parts[0])]);
      } catch { return []; }
      if (id !== ticket) return [];
      pause();
      steps[2].shot.hidden = false;
      duo.style.zIndex = 3;
      return [
        animate(steps[2].shot, [{ opacity: 0 }, { opacity: 1 }], { duration: D2 }),
        animate(halves[0], [{ clipPath: "inset(0px 50% 0px 0px)" }, { clipPath: "inset(0px 50% 0px 50%)" }], { duration: D2, easing: EASE_IO }),
        animate(halves[1], [{ clipPath: "inset(0px 0px 0px 50%)" }, { clipPath: "inset(0px 50% 0px 50%)" }], { duration: D2, easing: EASE_IO }),
        animate(line, [{ opacity: 1 }, { opacity: 0 }], { duration: D2 }),
        animate(knob, [{ transform: "none", opacity: 1 }, { transform: "scale(1.12)", opacity: 1, offset: 0.4 }, { transform: "scale(1.25)", opacity: 0 }], { duration: D2 }),
      ];
    };

    // Playback of the step on show. A clip loads when it is the step on show or comes next, once the one before it is
    // halfway through.
    const load = (clips) => clips.forEach((v) => {
      if (v.preload === "auto") return;
      v.preload = "auto";
      if (v.readyState === 0 && v.networkState !== HTMLMediaElement.NETWORK_LOADING) v.load();
    });
    const meta = (clips) => clips.forEach((v) => { if (v.preload === "none") { v.preload = "metadata"; v.load(); } });
    // Resolves once every clip shows its own frame where it stands (or after 2.5 s, its poster standing in). A paused
    // clip that never played shows its poster, so each one seeks in place first: a seek draws the frame itself.
    const ready = (clips) => {
      load(clips);
      return Promise.all(clips.map((v) => new Promise((done) => {
        const t = setTimeout(done, 2500);
        const seek = () => { v.addEventListener("seeked", () => { clearTimeout(t); done(); }, { once: true }); v.currentTime = v.currentTime; };
        if (v.readyState >= 1) seek();
        else v.addEventListener("loadedmetadata", seek, { once: true });
      })));
    };
    const pause = () => steps.forEach((s) => s.clips.forEach((v) => v.pause()));
    const play = () => {
      if (!active || phase !== "playing") return;
      load(steps[at].parts[part]);
      for (const v of steps[at].parts[part]) {
        if (over(v)) continue;
        v.playbackRate = 1;
        v.play().catch((e) => { if (e.name === "NotAllowedError") start.hidden = false; }); // the browser wants a tap first
      }
    };
    const later = () => (part + 1 < steps[at].parts.length ? steps[at].parts[part + 1] : steps[(at + 1) % steps.length].parts[0]);
    const enter = () => {
      play();
      if (at !== 1 || reducedMotion || hinted) return;
      // On first view, once the ball has landed and a beat has passed, it nudges slowly toward Stage II and back. If the
      // player was halted in that beat, the nudge waits for the next time the step plays.
      const visit = ticket, r = rest();
      setTimeout(() => {
        if (visit !== ticket || !active || hinted || touched || hands()) return;
        hinted = true;
        glide(r, 1000, [{ "--s": String(r), easing: EASE_IO }, { "--s": String(r - 0.3), offset: 0.45, easing: EASE_IO }, { "--s": String(r) }], "linear").catch(() => {});
      }, D3);
    };
    const rewind = (k) => { // step k back to its start: its first clips rewound, any later ones hidden
      const s = steps[k];
      s.parts.forEach((clips, i) => clips.forEach((v) => {
        v.pause();
        if (s.parts.length > 1) holder(v).hidden = i > 0;
        v.currentTime = 0;
      }));
    };
    const span = (k) => { // [seconds played, seconds in all] of step k
      if (k === 1) { const len = end(first); return [pass * len + Math.min(first.currentTime, len), 2 * len]; }
      const lens = steps[k].parts.map(([v]) => end(v));
      return [lens.slice(0, part).reduce((a, b) => a + b, 0) + Math.min(steps[k].parts[part][0].currentTime, lens[part]), lens.reduce((a, b) => a + b, 0)];
    };
    const paint = () => fills.forEach((f, i) => {
      let [done, all] = i === at ? span(i) : [i < at ? 1 : 0, 1];
      if (i === 1 && at === 1 && touched) [done, all] = [hands() ? 0 : performance.now() - lastInput, IDLE]; // the count to moving on
      tracks[i].classList.toggle("on", i === at);
      f.style.transform = `scaleX(${all > 0 ? Math.min(1, Math.max(0, done / all)) : 0})`;
    });
    const mark = pickRow(row, (value) => { go(Number(value)); take(player); });
    const label = (k) => { mark(String(k)); says.forEach((s, i) => s.classList.toggle("on", i === k)); };

    const go = async (k, auto = false) => {
      const from = at, id = ++ticket, bank = from === 0 && k === 1 && (auto || demo.currentTime >= end(demo) - 0.7);
      const exit = from === 1 && k === 2 && !reducedMotion;
      settle();
      if (!exit) { stopGlides(); pause(); }
      if (k === 1) { pass = 0; touched = false; lastInput = -Infinity; setSplit(reducedMotion ? 0.5 : rest()); }
      at = k;
      part = 0;
      label(k);
      meta(steps[k].clips); // every clip's length, so the hairline runs true from the start
      if (k === from) { rewind(k); paint(); phase = "playing"; return enter(); }
      phase = "moving";
      let list = [];
      if (exit) list = await merge(id);
      else {
        rewind(k);
        if (!reducedMotion) await ready(steps[k].parts[0]); // the old shot stays until the new one has a frame
        if (id !== ticket) return;
        steps[k].shot.hidden = false;
        if (k === 1) measure();
        if (!reducedMotion) list = bank ? bankIntoBall(steps[from].shot) : crossfade(steps[k].shot, auto);
      }
      paint();
      if (id !== ticket) return;
      try { await Promise.all(list.map((a) => a.finished)); } catch { return; }
      if (id !== ticket) return;
      settle();
      phase = "playing";
      enter();
    };
    const shift = async (p) => { // the step's next clip fades in over the last, once it has a frame to show
      const id = ++ticket, prev = steps[at].parts[part], next = steps[at].parts[p];
      phase = "moving";
      next.forEach((v) => { v.currentTime = 0; });
      if (!reducedMotion) await ready(next);
      if (id !== ticket) return;
      part = p;
      next.forEach((v) => { holder(v).hidden = false; holder(v).style.zIndex = 1; });
      paint();
      if (!reducedMotion) {
        try { await Promise.all(next.map((v) => animate(holder(v), [{ opacity: 0 }, { opacity: 1 }], { duration: D1, easing: "linear" }).finished)); } catch { return; }
        if (id !== ticket) return;
      }
      prev.forEach((v) => { keepFocus(holder(v)); holder(v).hidden = true; });
      next.forEach((v) => { holder(v).style.zIndex = ""; });
      settle();
      phase = "playing";
      play();
    };
    // The split's passes. Left alone: the second pass starts with the sweep that shows Stage II from its first frame,
    // and after it the step moves on. While the visitor has the ball, and until IDLE ms after their last input (a move,
    // or letting go of it), the pair goes round again and the pass does not count.
    const again = () => { steps[1].clips.forEach((v) => { v.currentTime = 0; v.playbackRate = 1; }); play(); }; // both rewound together: one clock again
    const ended = () => {
      if (phase !== "playing" || !steps[at].parts[part].every(over)) return;
      if (part + 1 < steps[at].parts.length) return shift(part + 1);
      if (reducedMotion) return;
      if (at === 1) {
        if (hands() || performance.now() - lastInput < IDLE) return again();
        pass++;
        if (!touched && pass === 1) { again(); stopGlides(); glide(0.1, D3).catch(() => {}); return; }
        return go(2, true);
      }
      if (at + 1 < steps.length) return go(at + 1, true);
      phase = "done";
      player.handOver?.();
    };
    // The demonstration stops on the bank at exactly its mark, whatever frame playback reached (never at its end).
    const cut = () => {
      if (reducedMotion || at !== 0) return;
      demo.pause();
      demo.addEventListener("seeked", ended, { once: true });
      demo.currentTime = end(demo);
    };
    // Frame-accurate checks where the browser has them: the demonstration's mark, the next clips' loading, and the
    // pair's one clock: Stage II runs 3% fast or slow until it is within 20 ms of Stage I (a seek would decode from the
    // clip's only keyframe and stutter).
    const watch = (v) => {
      if (reducedMotion || v.paused || phase !== "playing" || !steps[at].clips.includes(v)) return;
      if (v === demo && v.currentTime >= end(v) - 0.005) return cut();
      const [done, all] = span(at);
      if (all && done / all >= 0.5) load(later());
      if (v !== first || second.paused) return;
      const drift = second.currentTime - first.currentTime;
      if (Math.abs(drift) > 0.05) second.playbackRate = drift > 0 ? 0.97 : 1.03;
      else if (Math.abs(drift) < 0.02) second.playbackRate = 1;
    };
    for (const { clips } of steps) for (const v of clips) {
      v.addEventListener("ended", v === demo ? cut : ended);
      v.addEventListener("timeupdate", () => { paint(); watch(v); });
      v.addEventListener("playing", () => { start.hidden = true; });
      if ("requestVideoFrameCallback" in v) { const tick = () => { watch(v); v.requestVideoFrameCallback(tick); }; v.requestVideoFrameCallback(tick); }
    }
    start.addEventListener("click", () => { start.hidden = true; take(player); play(); });

    // Drag the ball (or anywhere on the 44px strip) sideways, drawn once per frame; vertical swipes still scroll the
    // page. Arrow keys move it by 5%, Page keys by 10%, Home and End to the edges.
    const touch = () => { touched = hinted = true; lastInput = performance.now(); stopGlides(); };
    divider.addEventListener("pointerdown", (e) => {
      if (phase === "moving" || e.button !== 0) return;
      if (e.pointerType === "mouse") e.preventDefault();
      divider.setPointerCapture(e.pointerId);
      duo.classList.add("dragging");
      const r = duo.getBoundingClientRect(), grab = e.clientX - (r.left + split * r.width);
      let x = e.clientX, frameId = 0;
      const draw = () => { frameId = 0; setSplit((x - grab - r.left) / r.width); };
      const move = (m) => {
        if (!dragging) dragging = true;
        touch();
        x = m.clientX;
        if (!frameId) frameId = requestAnimationFrame(draw);
      };
      const done = () => {
        divider.removeEventListener("pointermove", move);
        divider.removeEventListener("pointerup", done);
        divider.removeEventListener("pointercancel", done);
        if (frameId) { cancelAnimationFrame(frameId); draw(); }
        duo.classList.remove("dragging");
        dragging = false;
        lastInput = performance.now(); // letting go is the last input: holding the ball still is not idle time
      };
      divider.addEventListener("pointermove", move);
      divider.addEventListener("pointerup", done);
      divider.addEventListener("pointercancel", done);
    });
    knob.addEventListener("keydown", (e) => {
      const by = { ArrowLeft: -0.05, ArrowDown: -0.05, ArrowRight: 0.05, ArrowUp: 0.05, PageDown: -0.1, PageUp: 0.1 }[e.key];
      const to = e.key === "Home" ? 0 : e.key === "End" ? 1 : by === undefined ? null : Math.round(Math.min(1, Math.max(0, split + by)) * 100) / 100;
      if (to === null || phase === "moving") return;
      e.preventDefault();
      touch();
      if (reducedMotion) setSplit(to);
      else glide(to, D1, undefined, EASE).catch(() => {});
    });
    knob.addEventListener("blur", () => { lastInput = performance.now(); }); // so is keyboard focus leaving it

    // The page's playback model drives the player; scrolled fully into view, the player claims playback from a clip
    // that is only partly on screen (the first callback is the state at load, which claims nothing).
    const img = knob.querySelector("img");
    // A halt freezes the ball's own glides with the clips, and the next resume lets them go on from where they stopped.
    player.resume = (from) => {
      active = true;
      img.loading = "eager"; // the ball's picture, ready before the step that shows it
      glides.forEach((a) => { if (a.playState === "paused") a.play(); });
      if (phase === "done") return go(0, true);
      if (phase === "moving") return;
      if (from === 0) return go(at);
      enter();
    };
    player.halt = () => { active = false; pause(); glides.forEach((a) => a.pause()); };
    player.playing = () => active; // for the frame's pause button
    let seen = false;
    new IntersectionObserver(([e]) => {
      if (seen && e.intersectionRatio >= 0.99) player.claim?.();
      seen = true;
    }, { threshold: [0.99] }).observe(frame);
    if (reducedMotion) {
      setSplit(0.5);
      for (const [a, b] of [[first, second], [second, first]]) {
        a.addEventListener("play", () => { if (b.paused) b.play().catch(() => {}); });
        a.addEventListener("pause", () => { if (!b.paused) b.pause(); });
        a.addEventListener("seeked", () => { if (Math.abs(b.currentTime - a.currentTime) > 0.05) b.currentTime = a.currentTime; });
      }
    } else setSplit(rest());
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
