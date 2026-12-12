// Meet the robot (season page). A line drawing turns into the real robot, then as you scroll the
// camera moves to each mechanism, everything else dims and a gold line shows how that part works.
//   view    which photo: front, back or top (images/robot/)
//   parts   outlines of the mechanism, in pixels of that photo
//   cue     extra drawing on top: path (how pollen moves), spin (what turns), look (camera view)
(() => {
  const box = $("#tour"); if (!box) return;
  const VIEWS = { front: [1700, 1500, "Our robot seen from the front corner"], back: [1280, 1500, "Our robot seen from behind"], top: [1280, 1300, "Our robot seen from above"] };
  const STEPS = [
    { name: "From blueprint to robot", view: "front", text: "Every part starts as a drawing. This is this year’s robot, designed in CAD, built by students and rebuilt all season long." },
    { name: "Tubing intake", view: "front", text: "Surgical tubing spins at the front of the robot, grabs pollen off the floor and pulls it in.",
      parts: [[[240, 775], [290, 775], [430, 850], [500, 850], [560, 800], [620, 800], [628, 1010], [600, 1195], [505, 1198], [395, 1118], [392, 930], [345, 905], [240, 830]]], cue: `<path class="go" d="M170 1270C290 1250 400 1180 470 1060S560 900 700 800"/><path class="tip" d="m652 798 52-2-18 48"/>` },
    { name: "Ramp wedges", view: "front", text: "Blue wedges on both sides guide pollen toward the intake and help us work with the flowers.",
      parts: [[[168, 962], [330, 948], [372, 940], [400, 960], [402, 1100], [300, 1088], [170, 1074]], [[648, 1176], [825, 1288], [826, 1458], [735, 1500], [604, 1500], [602, 1400], [622, 1290]]], cue: `<path class="go" d="M110 1180C220 1200 320 1180 420 1130"/><path class="go" d="M560 1420C560 1330 530 1240 490 1170"/>` },
    { name: "Transfer", view: "top", text: "Inside, a row of surgical tubing wheels carries pollen from storage up to the launchers. Its motor sits right above it.",
      parts: [[[540, 262], [685, 262], [690, 560], [640, 660], [495, 660], [485, 552], [540, 520]]], cue: `<path class="go" d="M860 860C830 720 740 630 610 612S470 640 440 700"/><path class="tip" d="m432 648 4 56 50-24"/>` },
    { name: "Dual launcher", view: "top", text: "Two launchers side by side. Each one spins a wheel between curved plates and throws pollen into the raised side of the hive.",
      parts: [[[240, 625], [300, 662], [620, 645], [628, 1090], [400, 1088], [340, 1066], [150, 1062], [88, 975], [162, 870], [166, 780], [188, 690]]], cue: `<circle class="spin" cx="318" cy="765" r="112"/><circle class="spin" cx="508" cy="750" r="112"/>` },
    { name: "Limelight camera", view: "back", text: "A smart camera gives the robot eyes, so our code knows what’s in front of it.",
      parts: [[[318, 290], [468, 270], [484, 488], [336, 492], [312, 380]]], cue: `<path class="look" d="M386 320 40 120M386 320 60 560"/><circle class="spin" cx="386" cy="318" r="30"/>` },
    { name: "Control and Expansion Hubs", view: "top", text: "The Control Hub runs our code. The Expansion Hub next to it adds room for more motors, servos and sensors.",
      parts: [[[92, 128], [414, 110], [474, 335], [190, 335], [105, 200]], [[732, 145], [1052, 126], [1008, 388], [742, 392]]] },
    { name: "Mecanum drive", view: "front", text: "Angled rollers on all four wheels let the robot slide sideways as easily as it drives forward.",
      parts: [[[812, 1210], [880, 1140], [905, 1092], [1040, 1112], [1112, 1170], [1114, 1262], [1088, 1350], [1042, 1442], [980, 1460], [900, 1424], [815, 1320]], [[1325, 1010], [1350, 968], [1440, 942], [1512, 968], [1533, 1060], [1503, 1182], [1440, 1208], [1346, 1162], [1316, 1100]]], cue: `<circle class="spin" cx="985" cy="1275" r="205"/><circle class="spin" cx="1440" cy="1075" r="140"/>` },
  ];
  // one soft-edged mask per mechanism keeps it bright while the rest of the photo dims
  const mask = (v, parts) => { const [w, h] = VIEWS[v]; return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><filter id="f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter><g filter="url(#f)">${parts.map(p => `<polygon points="${p.join(" ")}"/>`).join("")}</g></svg>`)}")`; };
  box.innerHTML = `<div class="stage"><div class="cam">${Object.entries(VIEWS).map(([v, [w, h, alt]]) => `<div class="shot" data-view="${v}" style="aspect-ratio:${w}/${h}"><img class="base" src="images/robot/${v}.webp" width="${w}" height="${h}" alt="${alt}">${STEPS.map((s, i) => s.view === v && s.parts ? `<img class="lit" data-s="${i}" src="images/robot/${v}.webp" alt="" style='-webkit-mask-image:${mask(v, s.parts)};mask-image:${mask(v, s.parts)}'>` : "").join("")}${v === "front" ? '<img class="lines" src="images/robot/front-lines.webp" alt=""><i class="scan"></i>' : ""}<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${STEPS.map((s, i) => s.view === v && s.cue ? `<g data-s="${i}">${s.cue}</g>` : "").join("")}</svg></div>`).join("")}</div></div>
    <ol class="steps">${STEPS.map((s, i) => `<li data-s="${i}"><div><h3>${s.name}</h3><p>${s.text}</p></div></li>`).join("")}</ol>`;
  const stage = $(".stage", box), cam = $(".cam", box), items = $$(".steps li", box); let now = -1;
  // fit the whole photo, or move in on the mechanism
  function aim() {
    const s = STEPS[Math.max(0, now)], [w, h] = VIEWS[s.view], W = stage.clientWidth, H = stage.clientHeight, fit = Math.min(W * .84 / w, H * .84 / h); let k = fit, cx = w / 2, cy = h / 2;
    if (s.parts) { const p = s.parts.flat(), xs = p.map(q => q[0]), ys = p.map(q => q[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys); k = Math.min(fit * 1.75, W * .74 / (b - a), H * .74 / (d - c)); k = Math.max(k, fit); cx += ((a + b) / 2 - cx) * Math.min(1, (k / fit - 1) / .5); cy += ((c + d) / 2 - cy) * Math.min(1, (k / fit - 1) / .5); }
    for (const el of $$(".shot", cam)) { const [vw] = VIEWS[el.dataset.view]; el.style.width = `${vw * fit}px`; if (el.dataset.view === s.view) el.style.transform = `translate(${(W / 2 - cx * k).toFixed(1)}px, ${(H / 2 - cy * k).toFixed(1)}px) scale(${(k / fit).toFixed(3)})`; }
  }
  function go(i) {
    if (i === now) return; now = i; const s = STEPS[i]; aim(); stage.classList.toggle("focus", !!s.parts);
    $$(".shot", cam).forEach(el => el.classList.toggle("on", el.dataset.view === s.view)); $$(".lit, g[data-s]", cam).forEach(el => el.classList.toggle("on", +el.dataset.s === i)); items.forEach((li, n) => li.classList.toggle("on", n === i));
  }
  go(0); new ResizeObserver(aim).observe(stage);
  // the step whose words have reached the reading line is the one on stage
  const phone = matchMedia("(max-width: 900px)"), pick = () => { const line = innerHeight * (phone.matches ? .8 : .56); let i = 0; items.forEach((li, n) => { if (li.firstElementChild.getBoundingClientRect().top < line) i = n; }); go(i); };
  let asked = 0; addEventListener("scroll", () => { if (!asked) asked = requestAnimationFrame(() => { asked = 0; pick(); }); }, { passive: true }); pick();
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { stage.classList.add("built"); io.disconnect(); } }, { threshold: .35 }).observe(stage);

  // With a 3D file in ROBOT_3D (js/content.js), people can also spin the CAD model themselves.
  if (ROBOT_3D && location.protocol !== "file:") {
    const s = document.createElement("script"); s.type = "module"; s.src = "js/model-viewer.min.js"; document.head.append(s);
    box.insertAdjacentHTML("afterend", `<div class="cadview"><h3>Spin it yourself</h3><model-viewer src="${esc(ROBOT_3D)}" alt="3D model of our robot" camera-controls touch-action="pan-y" ${isCalm() ? "" : "auto-rotate"} shadow-intensity="1" camera-orbit="35deg 70deg auto"></model-viewer></div>`);
    $("model-viewer").addEventListener("error", () => { $(".cadview").hidden = true; });
  }
})();
