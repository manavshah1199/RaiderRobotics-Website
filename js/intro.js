// Homepage intro: a beehive drops in and swings from a branch at the top of the screen, then a
// big swarm of bees pours out of it and buzzes across the screen before everything fades to
// reveal the page. About 3.9 seconds. Once per session; click to skip.
(() => {
  const intro = document.getElementById("intro");
  if (!intro) return;
  if (!document.documentElement.classList.contains("intro")) { intro.remove(); return; }
  try { sessionStorage.setItem("introSeen", "1"); } catch {}

  const canvas = intro.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const hole = intro.querySelector(".hive-hole");
  let W, H;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  addEventListener("resize", resize);

  // ---------- Bee sprites ----------
  // A detailed bee is drawn once per wing position into small canvases, then stamped for every
  // bee each frame. That keeps hundreds of bees smooth. Bees face right (+x) in the sprite.
  const SPRITE = 128, S = 30;                 // sprite canvas size, bee body unit
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function drawWing(c, x, y, len, wid, angle) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(len * 0.3, -wid, len * 0.95, -wid * 0.8, len, 0);
    c.bezierCurveTo(len * 0.9, wid * 0.55, len * 0.3, wid * 0.5, 0, 0);
    c.fillStyle = "rgba(225,238,255,.55)";
    c.fill();
    c.strokeStyle = "rgba(40,50,80,.55)";
    c.lineWidth = 1;
    c.stroke();
    c.beginPath();                            // veins
    c.moveTo(2, 0); c.lineTo(len * 0.85, -wid * 0.15);
    c.moveTo(len * 0.35, -wid * 0.55); c.lineTo(len * 0.55, wid * 0.2);
    c.strokeStyle = "rgba(40,50,80,.3)";
    c.stroke();
    c.restore();
  }

  function makeSprite(flap) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = SPRITE;
    const c = cv.getContext("2d");
    c.translate(SPRITE / 2, SPRITE / 2);
    c.lineCap = "round";
    seed = 7;

    // Legs
    c.strokeStyle = "#20140a";
    c.lineWidth = 2;
    for (const side of [-1, 1]) {
      for (const [x, bend] of [[S * 0.05, 0.9], [S * 0.2, 0.6], [S * 0.35, 0.3]]) {
        c.beginPath();
        c.moveTo(x, 0);
        c.quadraticCurveTo(x - S * 0.15, side * S * 0.45, x - S * bend * 0.5, side * S * 0.6);
        c.stroke();
      }
    }

    // Abdomen: shaded amber with curved dark stripes
    c.save();
    c.beginPath();
    c.ellipse(-S * 0.62, 0, S * 0.78, S * 0.5, 0, 0, Math.PI * 2);
    const g = c.createRadialGradient(-S * 0.75, -S * 0.2, S * 0.08, -S * 0.6, 0, S * 0.85);
    g.addColorStop(0, "#ffe27a");
    g.addColorStop(0.5, "#f4b31f");
    g.addColorStop(1, "#b06a05");
    c.fillStyle = g;
    c.fill();
    c.clip();
    c.fillStyle = "#24160a";
    for (const x of [-0.25, -0.65, -1.05]) {
      c.beginPath();
      c.ellipse(S * x, 0, S * 0.12, S * 0.6, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.fillRect(-S * 1.5, -S, S * 0.2, S * 2);   // dark tip
    c.restore();
    c.beginPath();
    c.moveTo(-S * 1.4, 0); c.lineTo(-S * 1.62, 0);   // stinger
    c.strokeStyle = "#20140a"; c.lineWidth = 2; c.stroke();

    // Thorax: dark and fuzzy
    c.beginPath();
    c.arc(S * 0.15, 0, S * 0.38, 0, Math.PI * 2);
    const tg = c.createRadialGradient(S * 0.08, -S * 0.12, 2, S * 0.15, 0, S * 0.4);
    tg.addColorStop(0, "#7a5222");
    tg.addColorStop(1, "#2a1a0b");
    c.fillStyle = tg;
    c.fill();
    c.strokeStyle = "rgba(214,160,60,.75)";      // fuzz
    c.lineWidth = 1.2;
    for (let i = 0; i < 46; i++) {
      const a = rand() * Math.PI * 2, r1 = S * (0.28 + rand() * 0.08), r2 = r1 + S * (0.08 + rand() * 0.07);
      c.beginPath();
      c.moveTo(S * 0.15 + Math.cos(a) * r1, Math.sin(a) * r1);
      c.lineTo(S * 0.15 + Math.cos(a) * r2, Math.sin(a) * r2);
      c.stroke();
    }

    // Head, eyes and antennae
    c.beginPath();
    c.arc(S * 0.62, 0, S * 0.26, 0, Math.PI * 2);
    c.fillStyle = "#1d1209";
    c.fill();
    for (const side of [-1, 1]) {
      c.beginPath();
      c.ellipse(S * 0.66, side * S * 0.16, S * 0.13, S * 0.09, side * 0.4, 0, Math.PI * 2);
      c.fillStyle = "#0b0704"; c.fill();
      c.beginPath();
      c.arc(S * 0.7, side * S * 0.18, S * 0.035, 0, Math.PI * 2);
      c.fillStyle = "rgba(255,255,255,.8)"; c.fill();
      c.beginPath();
      c.moveTo(S * 0.8, side * S * 0.06);
      c.quadraticCurveTo(S * 1.0, side * S * 0.1, S * 1.08, side * S * 0.3);
      c.strokeStyle = "#1d1209"; c.lineWidth = 1.6; c.stroke();
    }

    // Wings on top: a faint blur of where they've been, then the wings themselves.
    const spread = 0.25 + flap * 1.0;           // angle back from the body
    for (const side of [-1, 1]) {
      c.globalAlpha = 0.25;
      drawWing(c, S * 0.1, side * S * 0.1, S * 0.95, S * 0.32, side * (Math.PI - spread * 0.6));
      c.globalAlpha = 1;
      drawWing(c, S * 0.12, side * S * 0.12, S * 1.05, S * 0.36, side * (Math.PI - spread));
      drawWing(c, S * 0.0, side * S * 0.12, S * 0.75, S * 0.26, side * (Math.PI - spread - 0.35));
    }
    return cv;
  }
  const FRAMES = [0, 0.45, 0.9, 1.2, 0.9, 0.45].map(makeSprite);

  // ---------- Swarm ----------
  const SWARM_START = 0.6, SWARM_END = 3.0, FADE_AT = 3.3, DONE = FADE_AT + 0.6;
  const scale = Math.max(0.75, Math.min(W, H) / 800);
  const bees = [];

  function spawn(n, t) {
    const r = hole.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const circler = Math.random() < 0.2;      // some bees loop around the hive before leaving
      const depth = Math.random();              // bigger = "closer": larger and faster
      bees.push({
        x: r.left + r.width / 2 + (Math.random() - 0.5) * r.width * 0.6,
        y: r.top + r.height / 2,
        heading: Math.PI * (0.05 + Math.random() * 0.9),
        speed: 0,
        top: circler ? 160 + Math.random() * 100 : (230 + depth * 420) * (0.85 + Math.random() * 0.3),
        size: (0.3 + depth * 0.32) * scale,
        age: 0,
        phase: Math.random() * 6.28,
        turn: circler ? 3.5 + Math.random() * 1.5 : 0.8 + Math.random() * 1.8,
        dir: Math.random() < 0.5 ? -1 : 1,
        circler,
        flap: Math.random() * FRAMES.length,
        depth,
      });
    }
    bees.sort((a, b) => a.depth - b.depth);      // far bees drawn first, near bees on top
  }

  const start = performance.now();
  let last = start, ended = false, owed = 0;

  function frame(now) {
    if (ended) return;
    const t = (now - start) / 1000;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    // Bees pour out faster in the middle of the swarm (up to ~260 per second).
    if (t > SWARM_START && t < SWARM_END) {
      const k = Math.sin(Math.PI * (t - SWARM_START) / (SWARM_END - SWARM_START));
      owed += (40 + 220 * k) * dt;
      const n = owed | 0;
      owed -= n;
      if (n) spawn(n, t);
    }

    ctx.clearRect(0, 0, W, H);
    for (let i = bees.length - 1; i >= 0; i--) {
      const b = bees[i];
      b.age += dt;
      b.speed += (b.top - b.speed) * Math.min(1, dt * 4);          // ease up to speed
      if (b.circler && b.age < 1.1) {
        b.heading += b.dir * b.turn * dt;                          // loop around near the hive
      } else {
        if (b.circler) { b.circler = false; b.top = 300 + b.depth * 380; b.turn = 1.2; }
        b.heading += Math.sin(b.age * b.turn * 2.2 + b.phase) * b.turn * dt;  // wandering flight
      }
      b.x += Math.cos(b.heading) * b.speed * dt;
      b.y += Math.sin(b.heading) * b.speed * dt + Math.sin(b.age * 14 + b.phase) * 0.5;  // bob
      const m = 80 * b.size;
      if (b.age > 0.5 && (b.x < -m || b.x > W + m || b.y < -m || b.y > H + m)) { bees.splice(i, 1); continue; }
    }
    for (const b of bees) {
      b.flap = (b.flap + dt * 60) % FRAMES.length;
      const img = FRAMES[b.flap | 0];
      const s = b.size;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const dpr = canvas.width / W;
      const c = Math.cos(b.heading) * s * dpr, sn = Math.sin(b.heading) * s * dpr;
      ctx.setTransform(c, sn, -sn, c, b.x * dpr, b.y * dpr);
      ctx.drawImage(img, -SPRITE / 2, -SPRITE / 2);
    }
    ctx.setTransform(canvas.width / W, 0, 0, canvas.width / W, 0, 0);

    if (t > FADE_AT) intro.classList.add("out");
    if (t > DONE) finish(); else requestAnimationFrame(frame);
  }

  function finish() {
    if (ended) return;
    ended = true;
    removeEventListener("resize", resize);
    document.documentElement.classList.remove("intro");
    intro.remove();
  }

  intro.addEventListener("click", () => { intro.classList.add("out"); setTimeout(finish, 600); });
  requestAnimationFrame(frame);
})();
