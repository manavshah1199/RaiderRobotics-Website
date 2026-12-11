// Homepage intro: blueprint lines and a gear outline draw in, the robot arm unfolds and its
// claw closes, the gear clicks one notch, then the bay doors slide open on the page.
// About 3 seconds. Plays once per session; click anywhere to skip. All motion is CSS.
(() => {
  const intro = document.getElementById("intro");
  if (!intro) return;
  const root = document.documentElement;
  if (!root.classList.contains("intro")) { intro.remove(); return; }
  try { sessionStorage.setItem("introSeen", "1"); } catch {}

  // Gear outline: 12 teeth, tapered flanks.
  const teeth = 12, outer = 100, inner = 84, step = (Math.PI * 2) / teeth;
  const pt = (r, a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  let d = "";
  for (let i = 0; i < teeth; i++) {
    const a = i * step - Math.PI / 2;
    d += `${i ? "L" : "M"}${pt(inner, a)} L${pt(outer, a + step * 0.12)} L${pt(outer, a + step * 0.38)} L${pt(inner, a + step * 0.5)} `;
    d += `A${inner} ${inner} 0 0 1 ${pt(inner, a + step)} `;
  }
  intro.querySelector(".gear-outline").setAttribute("d", d + "Z");

  let done = false;
  const timers = [];
  const finish = () => {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    root.classList.remove("intro");
    intro.remove();
  };
  const open = () => {
    intro.classList.add("open");
    timers.push(setTimeout(finish, 650));
  };
  timers.push(setTimeout(open, 2300));
  intro.addEventListener("click", () => { if (!intro.classList.contains("open")) { timers.forEach(clearTimeout); open(); } });
})();
