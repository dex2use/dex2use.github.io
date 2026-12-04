// Trial registry for the archive. Media paths derive from id:
//   video media/<id>.mp4, poster media/<id>.jpg, thumbnail media/thumbs/<id>.jpg
// frame is the per-video crop {s, x, y} (zoom, shift in % of the frame), already resolved.
// Every clip has this crop baked into the file (.audit/bake_glue.py); do not apply it again.
(function () {
  var tools = [
    { id: "glue", name: "Glue", still: "media/tool-glue.jpg", task: "Trace a closed path with a glue applicator while keeping surface contact" },
    { id: "hammer", name: "Hammer", still: "media/tool-hammer.jpg", task: "Strike a nail with a hammer" },
    { id: "drill", name: "Drill", still: "media/tool-drill.jpg", task: "Press a power drill against a surface" }
  ];

  var trials = [
    {id:"hammer-ours-01-1", tool:"hammer", method:"Dex2Use", label:"Trial 1", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1456, x:1.47, y:-6.68}},
    {id:"hammer-ours-01-2", tool:"hammer", method:"Dex2Use", label:"Trial 2", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1456, x:1.47, y:-6.68}},
    {id:"hammer-ours-01-3", tool:"hammer", method:"Dex2Use", label:"Trial 3", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1456, x:1.47, y:-6.68}},
    {id:"hammer-ours-02-1", tool:"hammer", method:"Dex2Use", label:"Trial 4", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1474, x:1.06, y:-6.73}},
    {id:"hammer-ours-02-2", tool:"hammer", method:"Dex2Use", label:"Trial 5", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1474, x:1.06, y:-6.73}},
    {id:"hammer-ours-02-3", tool:"hammer", method:"Dex2Use", label:"Trial 6", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1474, x:1.06, y:-6.73}},
    {id:"hammer-ours-03-1", tool:"hammer", method:"Dex2Use", label:"Trial 7", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1473, x:1.15, y:-6.55}},
    {id:"hammer-ours-03-2", tool:"hammer", method:"Dex2Use", label:"Trial 8", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1473, x:1.15, y:-6.55}},
    {id:"hammer-ours-03-3", tool:"hammer", method:"Dex2Use", label:"Trial 9", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1473, x:1.15, y:-6.55}},
    {id:"hammer-ours-04-1", tool:"hammer", method:"Dex2Use", label:"Trial 10", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1475, x:1.5, y:-6.54}},
    {id:"hammer-ours-04-2", tool:"hammer", method:"Dex2Use", label:"Trial 11", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1475, x:1.5, y:-6.54}},
    {id:"hammer-ours-04-3", tool:"hammer", method:"Dex2Use", label:"Trial 12", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1475, x:1.5, y:-6.54}},
    {id:"hammer-fix-0604", tool:"hammer", method:"Dex2Use", label:"Fixed 1", condition:"fixed", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:{s:1.1477, x:-4.33, y:-6.12}},
    {id:"hammer-fix-0609", tool:"hammer", method:"Dex2Use", label:"Fixed 2", condition:"fixed", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1477, x:-4.33, y:-6.12}},
    {id:"hammer-fix-0610", tool:"hammer", method:"Dex2Use", label:"Fixed 3", condition:"fixed", perturbation:true, outcome:"success", failureMode:null, highlight:true, frame:{s:1.1477, x:-4.33, y:-6.12}},
    {id:"hammer-fix-0611", tool:"hammer", method:"Dex2Use", label:"Fixed 4", condition:"fixed", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1477, x:-4.33, y:-6.12}},
    {id:"hammer-fix-0616", tool:"hammer", method:"Dex2Use", label:"Fixed 5", condition:"fixed", perturbation:true, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1477, x:-4.33, y:-6.12}},
    {id:"hammer-fix-0614", tool:"hammer", method:"Dex2Use", label:"Fixed 6", condition:"fixed", perturbation:true, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1477, x:-4.33, y:-6.12}},
    {id:"hammer-bodex", tool:"hammer", method:"BODex", label:"BODex", condition:"standard", perturbation:false, outcome:"failure", failureMode:"task wrench", highlight:true, frame:{s:1.1332, x:2.02, y:-5.69}},
    {id:"hammer-gott", tool:"hammer", method:"GOTT", label:"GOTT", condition:"standard", perturbation:false, outcome:"failure", failureMode:"joint stuck,  motion planning", highlight:false, frame:{s:1.134, x:1.26, y:-5.5}},
    {id:"hammer-str-1", tool:"hammer", method:"SimToolReal", label:"SimToolReal 1", condition:"standard", perturbation:false, outcome:"failure", failureMode:"hammer head blocked", highlight:true, frame:{s:1.1648, x:-7.24, y:-0.35}},
    {id:"hammer-str-2", tool:"hammer", method:"SimToolReal", label:"SimToolReal 2", condition:"standard", perturbation:false, outcome:"failure", failureMode:"hammer head blocked", highlight:false, frame:{s:1.1648, x:-7.24, y:-0.35}},
    {id:"hammer-str-3", tool:"hammer", method:"SimToolReal", label:"SimToolReal 3", condition:"standard", perturbation:false, outcome:"failure", failureMode:"hammer head blocked", highlight:false, frame:{s:1.1648, x:-7.24, y:-0.35}},
    {id:"hammer-str-4", tool:"hammer", method:"SimToolReal", label:"SimToolReal 4", condition:"real-hammer", perturbation:false, outcome:"failure", failureMode:"precision grasp can't hold the weight", highlight:true, frame:{s:1.1682, x:-7.06, y:-0.28}},
    {id:"hammer-simtoolreal", tool:"hammer", method:"SimToolReal", label:"SimToolReal 5", condition:"standard", perturbation:false, outcome:"failure", failureMode:"reward hacking", highlight:false, frame:{s:1.1445, x:1.39, y:-4.87}},
    {id:"glue-s1-0629", tool:"glue", method:"Dex2Use", label:"Stage I · 1", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:{s:1.18, x:-8.8, y:-2.4}},
    {id:"glue-s1-0631", tool:"glue", method:"Dex2Use", label:"Stage I · 2", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:{s:1.18, x:-8.8, y:-2.4}},
    {id:"glue-s1-0632", tool:"glue", method:"Dex2Use", label:"Stage I · 3", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:{s:1.18, x:-8.8, y:-2.4}},
    {id:"glue-s1-0637", tool:"glue", method:"Dex2Use", label:"Stage I · 4", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:{s:1.18, x:-8.8, y:-2.4}},
    {id:"glue-s1-0645", tool:"glue", method:"Dex2Use", label:"Stage I · 5", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:{s:1.18, x:-8.8, y:-2.4}},
    {id:"glue-s1-0647", tool:"glue", method:"Dex2Use", label:"Stage I · 6", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:{s:1.18, x:-8.8, y:-2.4}},
    {id:"glue-s1-0648", tool:"glue", method:"Dex2Use", label:"Stage I · 7", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:{s:1.18, x:-8.8, y:-2.4}},
    {id:"glue-s1-0649", tool:"glue", method:"Dex2Use", label:"Stage I · 8", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:{s:1.18, x:-8.8, y:-2.4}},
    {id:"glue-s1-0650", tool:"glue", method:"Dex2Use", label:"Stage I · 9", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:true, frame:{s:1.18, x:-8.8, y:-2.4}},
    {id:"glue-s1-0657", tool:"glue", method:"Dex2Use", label:"Stage I · 10", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:{s:1.18, x:-8.8, y:-2.4}},
    {id:"glue-s1-0658", tool:"glue", method:"Dex2Use", label:"Stage I · 11", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:{s:1.18, x:-8.8, y:-2.4}},
    {id:"e2e-0641", tool:"glue", method:"Dex2Use", label:"End-to-end · 1", condition:"e2e", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:null},
    {id:"e2e-0638-a", tool:"glue", method:"Dex2Use", label:"End-to-end · 2", condition:"e2e", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:null},
    {id:"e2e-0638-b", tool:"glue", method:"Dex2Use", label:"End-to-end · 3", condition:"e2e", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:null},
    {id:"e2e-0645", tool:"glue", method:"Dex2Use", label:"End-to-end · 4", condition:"e2e", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:null},
    {id:"fail-0644-a", tool:"glue", method:"Dex2Use", label:"End-to-end · fail 1", condition:"e2e", perturbation:false, outcome:"failure", failureMode:"missed grasp", highlight:false, frame:null},
    {id:"fail-0645-a", tool:"glue", method:"Dex2Use", label:"End-to-end · fail 2", condition:"e2e", perturbation:false, outcome:"failure", failureMode:"slip after lift", highlight:false, frame:null},
    {id:"fail-0618-a", tool:"glue", method:"Dex2Use", label:"Stage II · fail 1", condition:"standard", perturbation:false, outcome:"failure", failureMode:"slip mid-trace", highlight:false, frame:null},
    {id:"fail-0618-b", tool:"glue", method:"Dex2Use", label:"Stage II · fail 2", condition:"standard", perturbation:false, outcome:"failure", failureMode:"sudden release", highlight:false, frame:null},
    {id:"fail-0618-c", tool:"glue", method:"Dex2Use", label:"Stage II · fail 3", condition:"standard", perturbation:false, outcome:"failure", failureMode:"tipped flat", highlight:false, frame:null},
    {id:"glue-0568-2", tool:"glue", method:"Dex2Use", label:"Trial 10", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:{s:1.1407, x:2.34, y:-7.17}},
    {id:"glue-0568-3", tool:"glue", method:"Dex2Use", label:"Trial 11", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:{s:1.1407, x:2.34, y:-7.17}},
    {id:"glue-0568-4", tool:"glue", method:"Dex2Use", label:"Trial 12", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:{s:1.1407, x:2.34, y:-7.17}},
    {id:"glue-0568-5", tool:"glue", method:"Dex2Use", label:"Trial 13", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1407, x:2.34, y:-7.17}},
    {id:"glue-0568-6", tool:"glue", method:"Dex2Use", label:"Trial 14", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1407, x:2.34, y:-7.17}},
    {id:"glue-0568-1", tool:"glue", method:"Dex2Use", label:"Trial 9", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1407, x:2.34, y:-7.17}},
    {id:"glue-ours-01", tool:"glue", method:"Dex2Use", label:"Trial 1", condition:"standard", perturbation:true, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1389, x:0.08, y:-4.75}},
    {id:"glue-ours-02", tool:"glue", method:"Dex2Use", label:"Trial 2", condition:"standard", perturbation:true, outcome:"success", failureMode:null, highlight:false, frame:{s:1.14, x:0, y:-4.5}},
    {id:"glue-ours-03", tool:"glue", method:"Dex2Use", label:"Trial 3", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.1389, x:-0.22, y:-4.47}},
    {id:"rollout-01", tool:"glue", method:"Dex2Use", label:"Trial 4", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.14, x:-5.94, y:3.17}},
    {id:"rollout-02", tool:"glue", method:"Dex2Use", label:"Trial 5", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.14, x:-5.94, y:3.17}},
    {id:"rollout-03", tool:"glue", method:"Dex2Use", label:"Trial 6", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.14, x:-5.94, y:3.17}},
    {id:"rollout-04", tool:"glue", method:"Dex2Use", label:"Trial 7", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:{s:1.14, x:-5.94, y:3.17}},
    {id:"rollout-05", tool:"glue", method:"Dex2Use", label:"Trial 8", condition:"standard", perturbation:false, outcome:"failure", failureMode:"drop", highlight:false, frame:{s:1.14, x:-5.94, y:3.17}},
    {id:"glue-bodex", tool:"glue", method:"BODex", label:"BODex", condition:"standard", perturbation:false, outcome:"failure", failureMode:"rotation", highlight:false, frame:{s:1.1316, x:0.41, y:-8.37}},
    {id:"glue-gott", tool:"glue", method:"GOTT", label:"GOTT", condition:"standard", perturbation:false, outcome:"failure", failureMode:"task wrench", highlight:false, frame:{s:1.1063, x:-5.79, y:-4.85}},
    {id:"glue-str-1", tool:"glue", method:"SimToolReal", label:"SimToolReal 1", condition:"standard", perturbation:false, outcome:"failure", failureMode:"task wrench and recovery", highlight:true, frame:{s:1.2362, x:-5.08, y:-13.97}},
    {id:"glue-str-2", tool:"glue", method:"SimToolReal", label:"SimToolReal 2", condition:"standard", perturbation:false, outcome:"failure", failureMode:"keypoint following", highlight:false, frame:{s:1.2277, x:-4.99, y:-13.86}},
    {id:"glue-str-3", tool:"glue", method:"SimToolReal", label:"SimToolReal 3", condition:"standard", perturbation:false, outcome:"failure", failureMode:"blockade,  no tabletop planning", highlight:false, frame:{s:1.1237, x:-9.26, y:-7.84}},
    {id:"drill-ours-01", tool:"drill", method:"Dex2Use", label:"Trial 1", condition:"standard", perturbation:true, outcome:"success", failureMode:null, highlight:true, frame:{s:1.132, x:-1.76, y:-4.71}},
    {id:"drill-ours-02", tool:"drill", method:"Dex2Use", label:"Trial 2", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:{s:1.1317, x:-1.75, y:-4.75}},
    {id:"drill-ours-03", tool:"drill", method:"Dex2Use", label:"Trial 3", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:{s:1.1313, x:-1.77, y:-4.51}},
    {id:"drill-bodex", tool:"drill", method:"BODex", label:"BODex", condition:"standard", perturbation:false, outcome:"failure", failureMode:"non-functional grasp", highlight:true, frame:{s:1.1142, x:-3.3, y:-4.56}},
    {id:"drill-gott-1", tool:"drill", method:"GOTT", label:"GOTT 1", condition:"standard", perturbation:false, outcome:"failure", failureMode:"non-functional grasp", highlight:false, frame:{s:1.1155, x:-3.35, y:-3.63}},
    {id:"drill-gott-2", tool:"drill", method:"GOTT", label:"GOTT 2", condition:"standard", perturbation:false, outcome:"failure", failureMode:"fixed grasp", highlight:false, frame:{s:1.1339, x:-3.79, y:-3.68}}
  ];

  // Ordered predicates; the archive never branches on filter names.
  var filters = [
    { id: "highlights", label: "Highlights", test: function (t) { return t.highlight; } },
    { id: "perturbations", label: "Perturbations", test: function (t) { return t.perturbation; } },
    { id: "failures", label: "Failures", test: function (t) { return t.outcome === "failure"; } },
    { id: "all", label: "All trials", test: function () { return true; } }
  ];

  // Table I: real-world successes out of 10 trials. "—" = not evaluated.
  // evaluation[tool][row][method]
  var D = "—";
  function cell(n) { return n === D ? D : n + "/10"; }
  function build(table) {
    var out = {};
    ["drill", "hammer", "glue"].forEach(function (tool, i) {
      out[tool] = {};
      Object.keys(table).forEach(function (row) {
        out[tool][row] = {};
        Object.keys(table[row]).forEach(function (m) { out[tool][row][m] = cell(table[row][m][i]); });
      });
    });
    return out;
  }
  var evaluation = build({
    overall: { Dex2Use: [D, D, D], SimToolReal: [0, 1, 3], BODex: [2, 0, 2], GOTT: [2, 0, 0] },
    stage1: { Dex2Use: [D, 7, 9], SimToolReal: [0, 7, 7], BODex: [4, 4, 9], GOTT: [5, 7, 8] },
    stage2: { Dex2Use: [9, 7, 7], SimToolReal: [0, 2, 4], BODex: [6, 1, 2], GOTT: [5, 2, 3] }
  });

  window.DEX2USE = { tools: tools, trials: trials, filters: filters, evaluation: evaluation };
})();
