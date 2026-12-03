// Gallery content, grouped by tool. Each tool shows our rollouts first, then baselines.
// Baseline captions name the method and the failure mode.
const tasks = [
  {
    title: "Hammer",
    ours: [
      { label: "Ours 1", src: "media/hammer-ours-01-1.mp4", poster: "media/hammer-ours-01-1.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 2", src: "media/hammer-ours-01-2.mp4", poster: "media/hammer-ours-01-2.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 3", src: "media/hammer-ours-01-3.mp4", poster: "media/hammer-ours-01-3.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 4", src: "media/hammer-ours-02-1.mp4", poster: "media/hammer-ours-02-1.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 5", src: "media/hammer-ours-02-2.mp4", poster: "media/hammer-ours-02-2.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 6", src: "media/hammer-ours-02-3.mp4", poster: "media/hammer-ours-02-3.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 7", src: "media/hammer-ours-03-1.mp4", poster: "media/hammer-ours-03-1.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 8", src: "media/hammer-ours-03-2.mp4", poster: "media/hammer-ours-03-2.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 9", src: "media/hammer-ours-03-3.mp4", poster: "media/hammer-ours-03-3.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 10", src: "media/hammer-ours-04-1.mp4", poster: "media/hammer-ours-04-1.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 11", src: "media/hammer-ours-04-2.mp4", poster: "media/hammer-ours-04-2.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 12", src: "media/hammer-ours-04-3.mp4", poster: "media/hammer-ours-04-3.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours Fixed 1", src: "media/hammer-fix-0604.mp4", poster: "media/hammer-fix-0604.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours Fixed 2", src: "media/hammer-fix-0609.mp4", poster: "media/hammer-fix-0609.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours Fixed 3", src: "media/hammer-fix-0610.mp4", poster: "media/hammer-fix-0610.jpg", outcome: "success", resultText: "Success (human perturbation)" },
      { label: "Ours Fixed 4", src: "media/hammer-fix-0611.mp4", poster: "media/hammer-fix-0611.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours Fixed 5", src: "media/hammer-fix-0616.mp4", poster: "media/hammer-fix-0616.jpg", outcome: "success", resultText: "Success (human perturbation)" },
      { label: "Ours Fixed 6", src: "media/hammer-fix-0614.mp4", poster: "media/hammer-fix-0614.jpg", outcome: "success", resultText: "Success (human perturbation)" },
    ],
    baselines: [
      { label: "BODex", src: "media/hammer-bodex.mp4", poster: "media/hammer-bodex.jpg", outcome: "failure", resultText: "Failure (task wrench)" },
      { label: "GOTT", src: "media/hammer-gott.mp4", poster: "media/hammer-gott.jpg", outcome: "failure", resultText: "Failure (joint stuck, motion planning)" },
      { label: "SimToolReal", src: "media/hammer-simtoolreal.mp4", poster: "media/hammer-simtoolreal.jpg", outcome: "failure", resultText: "Failure (reward hacking)" },
      { label: "SimToolReal", src: "media/hammer-str-1.mp4", poster: "media/hammer-str-1.jpg", outcome: "failure", resultText: "Failure (hammer head blocked)" },
      { label: "SimToolReal", src: "media/hammer-str-2.mp4", poster: "media/hammer-str-2.jpg", outcome: "failure", resultText: "Failure (hammer head blocked)" },
      { label: "SimToolReal", src: "media/hammer-str-3.mp4", poster: "media/hammer-str-3.jpg", outcome: "failure", resultText: "Failure (hammer head blocked)" },
      { label: "SimToolReal (real hammer)", src: "media/hammer-str-4.mp4", poster: "media/hammer-str-4.jpg", outcome: "failure", resultText: "Failure (precision grasp can't hold the weight)" },
    ],
  },
  {
    title: "Glue",
    stage1: [
      { label: "Stage1 1", src: "media/glue-s1-0629.mp4", poster: "media/glue-s1-0629.jpg" },
      { label: "Stage1 2", src: "media/glue-s1-0631.mp4", poster: "media/glue-s1-0631.jpg" },
      { label: "Stage1 3", src: "media/glue-s1-0632.mp4", poster: "media/glue-s1-0632.jpg" },
      { label: "Stage1 4", src: "media/glue-s1-0637.mp4", poster: "media/glue-s1-0637.jpg" },
      { label: "Stage1 5", src: "media/glue-s1-0645.mp4", poster: "media/glue-s1-0645.jpg" },
      { label: "Stage1 6", src: "media/glue-s1-0647.mp4", poster: "media/glue-s1-0647.jpg" },
      { label: "Stage1 7", src: "media/glue-s1-0648.mp4", poster: "media/glue-s1-0648.jpg" },
      { label: "Stage1 8", src: "media/glue-s1-0649.mp4", poster: "media/glue-s1-0649.jpg" },
      { label: "Stage1 9", src: "media/glue-s1-0650.mp4", poster: "media/glue-s1-0650.jpg" },
      { label: "Stage1 10", src: "media/glue-s1-0657.mp4", poster: "media/glue-s1-0657.jpg" },
      { label: "Stage1 11", src: "media/glue-s1-0658.mp4", poster: "media/glue-s1-0658.jpg" },
    ],
    ours: [
      { label: "Ours 1", src: "media/glue-ours-01.mp4", poster: "media/glue-ours-01.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 2", src: "media/glue-ours-02.mp4", poster: "media/glue-ours-02.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 3", src: "media/glue-ours-03.mp4", poster: "media/glue-ours-03.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 4", resultText: "Success", src: "media/rollout-01.mp4", poster: "media/rollout-01.jpg", outcome: "success" },
      { label: "Ours 5", resultText: "Success", src: "media/rollout-02.mp4", poster: "media/rollout-02.jpg", outcome: "success" },
      { label: "Ours 6", resultText: "Success", src: "media/rollout-03.mp4", poster: "media/rollout-03.jpg", outcome: "success" },
      { label: "Ours 7", resultText: "Success", src: "media/rollout-04.mp4", poster: "media/rollout-04.jpg", outcome: "success" },
      { label: "Ours 8", resultText: "Failure (drop)", src: "media/rollout-05.mp4", poster: "media/rollout-05.jpg", outcome: "failure" },
      { label: "Ours 9", src: "media/glue-0568-1.mp4", poster: "media/glue-0568-1.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 10", src: "media/glue-0568-2.mp4", poster: "media/glue-0568-2.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 11", src: "media/glue-0568-3.mp4", poster: "media/glue-0568-3.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 12", src: "media/glue-0568-4.mp4", poster: "media/glue-0568-4.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 13", src: "media/glue-0568-5.mp4", poster: "media/glue-0568-5.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 14", src: "media/glue-0568-6.mp4", poster: "media/glue-0568-6.jpg", outcome: "success", resultText: "Success" },
    ],
    baselines: [
      { label: "BODex", src: "media/glue-bodex.mp4", poster: "media/glue-bodex.jpg", outcome: "failure", resultText: "Failure (rotation)" },
      { label: "GOTT", src: "media/glue-gott.mp4", poster: "media/glue-gott.jpg", outcome: "failure", resultText: "Failure (task wrench)" },
      { label: "SimToolReal", src: "media/glue-str-1.mp4", poster: "media/glue-str-1.jpg", outcome: "failure", resultText: "Failure (task wrench and recovery)" },
      { label: "SimToolReal", src: "media/glue-str-2.mp4", poster: "media/glue-str-2.jpg", outcome: "failure", resultText: "Failure (keypoint following)" },
      { label: "SimToolReal", src: "media/glue-str-3.mp4", poster: "media/glue-str-3.jpg", outcome: "failure", resultText: "Failure (blockade, no tabletop planning)" },
    ],
  },
  {
    title: "Drill",
    ours: [
      { label: "Ours 1", src: "media/drill-ours-01.mp4", poster: "media/drill-ours-01.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 2", src: "media/drill-ours-02.mp4", poster: "media/drill-ours-02.jpg", outcome: "success", resultText: "Success" },
      { label: "Ours 3", src: "media/drill-ours-03.mp4", poster: "media/drill-ours-03.jpg", outcome: "success", resultText: "Success" },
    ],
    baselines: [
      { label: "BODex", src: "media/drill-bodex.mp4", poster: "media/drill-bodex.jpg", outcome: "failure", resultText: "Failure (non-functional grasp)" },
      { label: "GOTT", src: "media/drill-gott-1.mp4", poster: "media/drill-gott-1.jpg", outcome: "failure", resultText: "Failure (non-functional grasp)" },
      { label: "GOTT", src: "media/drill-gott-2.mp4", poster: "media/drill-gott-2.jpg", outcome: "failure", resultText: "Failure (fixed grasp)" },
    ],
  },
];

// Per-video crop so every window shows the same view (robot base, table and curtain line up).
// s = zoom, x/y = shift in % of the frame; from aligning each video's static background.
const framing = {
  "drill-bodex": { s: 1.1142, x: -3.3, y: -4.56 },
  "drill-gott-1": { s: 1.1155, x: -3.35, y: -3.63 },
  "drill-gott-2": { s: 1.1339, x: -3.79, y: -3.68 },
  "drill-ours-01": { s: 1.132, x: -1.76, y: -4.71 },
  "drill-ours-02": { s: 1.1317, x: -1.75, y: -4.75 },
  "drill-ours-03": { s: 1.1313, x: -1.77, y: -4.51 },
  "glue-bodex": { s: 1.1316, x: 0.41, y: -8.37 },
  "glue-gott": { s: 1.1063, x: -5.79, y: -4.85 },
  "glue-0568": { s: 1.1407, x: 2.34, y: -7.17 },
  "glue-s1": { s: 1.18, x: -8.8, y: -2.4 },
  "glue-ours-01": { s: 1.1389, x: 0.08, y: -4.75 },
  "glue-ours-02": { s: 1.14, x: 0, y: -4.5 },
  "glue-ours-03": { s: 1.1389, x: -0.22, y: -4.47 },
  "glue-str-1": { s: 1.2362, x: -5.08, y: -13.97 },
  "glue-str-2": { s: 1.2277, x: -4.99, y: -13.86 },
  "glue-str-3": { s: 1.1237, x: -9.26, y: -7.84 },
  "hammer-str-1": { s: 1.1648, x: -7.24, y: -0.35 },
  "hammer-str-2": { s: 1.1648, x: -7.24, y: -0.35 },
  "hammer-str-3": { s: 1.1648, x: -7.24, y: -0.35 },
  "hammer-str-4": { s: 1.1682, x: -7.06, y: -0.28 },
  "hammer-bodex": { s: 1.1332, x: 2.02, y: -5.69 },
  "hammer-fix-0604": { s: 1.1477, x: -4.33, y: -6.12 },
  "hammer-fix-0609": { s: 1.1477, x: -4.33, y: -6.12 },
  "hammer-fix-0610": { s: 1.1477, x: -4.33, y: -6.12 },
  "hammer-fix-0611": { s: 1.1477, x: -4.33, y: -6.12 },
  "hammer-fix-0616": { s: 1.1477, x: -4.33, y: -6.12 },
  "hammer-fix-0614": { s: 1.1477, x: -4.33, y: -6.12 },
  "hammer-gott": { s: 1.134, x: 1.26, y: -5.5 },
  "hammer-ours-01": { s: 1.1456, x: 1.47, y: -6.68 },
  "hammer-ours-02": { s: 1.1474, x: 1.06, y: -6.73 },
  "hammer-ours-03": { s: 1.1473, x: 1.15, y: -6.55 },
  "hammer-ours-04": { s: 1.1475, x: 1.5, y: -6.54 },
  "hammer-simtoolreal": { s: 1.1445, x: 1.39, y: -4.87 },
  "rollout-01": { s: 1.14, x: -5.94, y: 3.17 },
  "rollout-02": { s: 1.14, x: -5.94, y: 3.17 },
  "rollout-03": { s: 1.14, x: -5.94, y: 3.17 },
  "rollout-04": { s: 1.14, x: -5.94, y: 3.17 },
  "rollout-05": { s: 1.14, x: -5.94, y: 3.17 },
};

function applyFraming(video, src) {
  const key = src.split("/").pop().replace(/\.[^.]+$/, "");
  const f = framing[key] || framing[key.replace(/-\d+$/, "")]; // sub-clips use their source video's crop
  if (!f) return;
  const lim = ((f.s - 1) / 2) * 100 - 0.2; // never shift past the zoom margin
  const clamp = (v) => Math.max(-lim, Math.min(lim, v));
  video.style.transform = `translate(${clamp(f.x)}%, ${clamp(f.y)}%) scale(${f.s})`;
}

const template = document.querySelector("#rollout-template");

function renderGallery(gallery, entries) {
  for (const { label, src, poster, outcome, resultText } of entries) {
    const card = template.content.cloneNode(true);
    const caption = card.querySelector("figcaption");
    caption.textContent = label;
    if (resultText) {
      const result = document.createElement("span");
      result.className = "result";
      result.textContent = resultText;
      caption.append(" ", result);
    }
    const frame = card.querySelector(".frame");
    if (src) {
      const video = document.createElement("video");
      video.muted = true;
      video.defaultMuted = true;
      video.autoplay = true;
      video.playsInline = true;
      video.controls = true;
      video.preload = "metadata";
      if (poster) video.poster = poster;
      video.setAttribute("aria-label", label);
      if (outcome) frame.dataset.outcome = outcome;

      // No auto-replay: each video plays once and stops on its last frame (keeps memory low).
      const clearResult = () => frame.classList.remove("finished");
      video.addEventListener("play", clearResult);
      video.addEventListener("seeking", clearResult);
      video.addEventListener("ended", () => frame.classList.add("finished"));
      video.src = src;
      applyFraming(video, src);
      frame.append(video);
    }
    gallery.append(card);
  }
}

function renderGroup(section, heading, entries) {
  if (!entries.length) return;
  const h3 = document.createElement("h3");
  h3.textContent = heading;
  const gallery = document.createElement("div");
  gallery.className = "gallery";
  section.append(h3, gallery);
  renderGallery(gallery, entries);
}

const root = document.querySelector("#tasks");
for (const task of tasks) {
  const section = document.createElement("section");
  const h2 = document.createElement("h2");
  h2.textContent = task.title;
  section.append(h2);
  renderGroup(section, "Stage1", task.stage1 || []);
  renderGroup(section, "Ours", task.ours);
  renderGroup(section, "Baselines", task.baselines);
  root.append(section);
}
