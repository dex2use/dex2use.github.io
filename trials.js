// Trial registry for the archive. Media paths derive from id:
//   video media/<id>.mp4, poster media/<id>.jpg, thumbnail media/thumbs/<id>.jpg
// frame is the per-video crop {s, x, y} (zoom, shift in % of the frame), already resolved.
// Crops are baked into the files by .audit/reframe_encode.py (frame is null); do not rerun .audit/bake_glue.py, it would undo them.
(function () {
  var tools = [
    { id: "glue", name: "Glue", still: "media/tool-glue.jpg", task: "Trace a closed path with a glue applicator while keeping surface contact" },
    { id: "hammer", name: "Hammer", still: "media/tool-hammer.jpg", task: "Strike a nail with a hammer" },
    { id: "drill", name: "Drill", still: "media/tool-drill.jpg", task: "Press a power drill against a surface" }
  ];

  var trials = [
    {id:"hammer-ours-01-1", tool:"hammer", method:"Dex2Use", label:"Trial 1", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"hammer-ours-02-1", tool:"hammer", method:"Dex2Use", label:"Trial 4", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"hammer-ours-03-1", tool:"hammer", method:"Dex2Use", label:"Trial 7", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"hammer-ours-04-1", tool:"hammer", method:"Dex2Use", label:"Trial 10", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"hammer-s1-0677", tool:"hammer", method:"Dex2Use", label:"Stage I · 1", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:null},
    {id:"hammer-fix-0604", tool:"hammer", method:"Dex2Use", label:"Fixed 1", condition:"fixed", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:null},
    {id:"hammer-fix-0609", tool:"hammer", method:"Dex2Use", label:"Fixed 2", condition:"fixed", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"hammer-fix-0611", tool:"hammer", method:"Dex2Use", label:"Fixed 4", condition:"fixed", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"hammer-fix-0616", tool:"hammer", method:"Dex2Use", label:"Fixed 5", condition:"fixed", perturbation:true, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"hammer-fix-0614", tool:"hammer", method:"Dex2Use", label:"Fixed 6", condition:"fixed", perturbation:true, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"hammer-bodex", tool:"hammer", method:"BODex", label:"BODex", condition:"standard", perturbation:false, outcome:"failure", failureMode:"task wrench", highlight:true, frame:null},
    {id:"hammer-gott", tool:"hammer", method:"GOTT", label:"GOTT", condition:"standard", perturbation:false, outcome:"failure", failureMode:"joint stuck,  motion planning", highlight:false, frame:null},
    {id:"hammer-str-1", tool:"hammer", method:"SimToolReal", label:"SimToolReal 1", condition:"standard", perturbation:false, outcome:"failure", failureMode:"hammer head blocked", highlight:true, frame:null},
    {id:"hammer-str-2", tool:"hammer", method:"SimToolReal", label:"SimToolReal 2", condition:"standard", perturbation:false, outcome:"failure", failureMode:"hammer head blocked", highlight:false, frame:null},
    {id:"hammer-str-3", tool:"hammer", method:"SimToolReal", label:"SimToolReal 3", condition:"standard", perturbation:false, outcome:"failure", failureMode:"hammer head blocked", highlight:false, frame:null},
    {id:"hammer-str-4", tool:"hammer", method:"SimToolReal", label:"SimToolReal 4", condition:"real-hammer", perturbation:false, outcome:"failure", failureMode:"precision grasp can't hold the weight", highlight:true, frame:null},
    {id:"hammer-simtoolreal", tool:"hammer", method:"SimToolReal", label:"SimToolReal 5", condition:"standard", perturbation:false, outcome:"failure", failureMode:"reward hacking", highlight:false, frame:null},
    {id:"glue-s1-0629", tool:"glue", method:"Dex2Use", label:"Stage I · 1", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:null},
    {id:"glue-s1-0631", tool:"glue", method:"Dex2Use", label:"Stage I · 2", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:null},
    {id:"glue-s1-0632", tool:"glue", method:"Dex2Use", label:"Stage I · 3", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:null},
    {id:"glue-s1-0637", tool:"glue", method:"Dex2Use", label:"Stage I · 4", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:null},
    {id:"glue-s1-0645", tool:"glue", method:"Dex2Use", label:"Stage I · 5", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:null},
    {id:"glue-s1-0647", tool:"glue", method:"Dex2Use", label:"Stage I · 6", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:null},
    {id:"glue-s1-0648", tool:"glue", method:"Dex2Use", label:"Stage I · 7", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:null},
    {id:"glue-s1-0650", tool:"glue", method:"Dex2Use", label:"Stage I · 9", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:true, frame:null},
    {id:"glue-s1-0657", tool:"glue", method:"Dex2Use", label:"Stage I · 10", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:null},
    {id:"glue-s1-0658", tool:"glue", method:"Dex2Use", label:"Stage I · 11", condition:"stage1", perturbation:false, outcome:null, failureMode:null, highlight:false, frame:null},
    {id:"e2e-0671", tool:"glue", method:"Dex2Use", label:"End-to-end · 1", condition:"e2e", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:null},
    {id:"e2e-0665", tool:"glue", method:"Dex2Use", label:"End-to-end · 2", condition:"e2e", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:null},
    {id:"e2e-0660", tool:"glue", method:"Dex2Use", label:"End-to-end · 3", condition:"e2e", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:null},
    {id:"e2e-0645", tool:"glue", method:"Dex2Use", label:"End-to-end · 4", condition:"e2e", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:null},
    {id:"e2e-0641", tool:"glue", method:"Dex2Use", label:"End-to-end · 5", condition:"e2e", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"e2e-0638-a", tool:"glue", method:"Dex2Use", label:"End-to-end · 6", condition:"e2e", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"e2e-0638-b", tool:"glue", method:"Dex2Use", label:"End-to-end · 7", condition:"e2e", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"glue-0568-2", tool:"glue", method:"Dex2Use", label:"Trial 10", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:null},
    {id:"glue-0568-4", tool:"glue", method:"Dex2Use", label:"Trial 12", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:null},
    {id:"glue-0568-5", tool:"glue", method:"Dex2Use", label:"Trial 13", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"glue-0568-6", tool:"glue", method:"Dex2Use", label:"Trial 14", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"glue-0568-1", tool:"glue", method:"Dex2Use", label:"Trial 9", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"glue-ours-01", tool:"glue", method:"Dex2Use", label:"Trial 1", condition:"standard", perturbation:true, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"glue-ours-02", tool:"glue", method:"Dex2Use", label:"Trial 2", condition:"standard", perturbation:true, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"glue-ours-03", tool:"glue", method:"Dex2Use", label:"Trial 3", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"rollout-01", tool:"glue", method:"Dex2Use", label:"Trial 4", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"rollout-02", tool:"glue", method:"Dex2Use", label:"Trial 5", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"rollout-03", tool:"glue", method:"Dex2Use", label:"Trial 6", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"rollout-04", tool:"glue", method:"Dex2Use", label:"Trial 7", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:false, frame:null},
    {id:"glue-bodex", tool:"glue", method:"BODex", label:"BODex", condition:"standard", perturbation:false, outcome:"failure", failureMode:"rotation", highlight:false, frame:null},
    {id:"glue-gott", tool:"glue", method:"GOTT", label:"GOTT", condition:"standard", perturbation:false, outcome:"failure", failureMode:"task wrench", highlight:false, frame:null},
    {id:"glue-str-1", tool:"glue", method:"SimToolReal", label:"SimToolReal 1", condition:"standard", perturbation:false, outcome:"failure", failureMode:"task wrench and recovery", highlight:true, frame:null},
    {id:"glue-str-2", tool:"glue", method:"SimToolReal", label:"SimToolReal 2", condition:"standard", perturbation:false, outcome:"failure", failureMode:"keypoint following", highlight:false, frame:null},
    {id:"glue-str-3", tool:"glue", method:"SimToolReal", label:"SimToolReal 3", condition:"standard", perturbation:false, outcome:"failure", failureMode:"blockade,  no tabletop planning", highlight:false, frame:null},
    {id:"drill-ours-01", tool:"drill", method:"Dex2Use", label:"Trial 1", condition:"standard", perturbation:true, outcome:"success", failureMode:null, highlight:true, frame:null},
    {id:"drill-ours-02", tool:"drill", method:"Dex2Use", label:"Trial 2", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:null},
    {id:"drill-ours-03", tool:"drill", method:"Dex2Use", label:"Trial 3", condition:"standard", perturbation:false, outcome:"success", failureMode:null, highlight:true, frame:null},
    {id:"drill-bodex", tool:"drill", method:"BODex", label:"BODex", condition:"standard", perturbation:false, outcome:"failure", failureMode:"non-functional grasp", highlight:true, frame:null},
    {id:"drill-gott-1", tool:"drill", method:"GOTT", label:"GOTT 1", condition:"standard", perturbation:false, outcome:"failure", failureMode:"non-functional grasp", highlight:false, frame:null},
    {id:"drill-gott-2", tool:"drill", method:"GOTT", label:"GOTT 2", condition:"standard", perturbation:false, outcome:"failure", failureMode:"fixed grasp", highlight:false, frame:null}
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
