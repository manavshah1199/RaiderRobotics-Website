// Season schedule and the countdown to the next event.
// Fill in each event below. Leave a field as "" until you know it; it shows as XX on the site.
//   date  = "YYYY-MM-DD"     time = check-in time, 24-hour "HH:MM"
//   venue = school or place name     address = street, city
// The countdown (homepage + Events page) turns on by itself once an upcoming date is filled in.
const SCHEDULE = [
  { name: "Meet 1",             date: "", time: "", venue: "", address: "" },
  { name: "Meet 2",             date: "", time: "", venue: "", address: "" },
  { name: "Meet 3",             date: "", time: "", venue: "", address: "" },
  { name: "League Tournament",  date: "", time: "", venue: "", address: "" },
  { name: "State Championship", date: "", time: "", venue: "", address: "" },
];
const UTC_OFFSET = "-05:00";   // your time zone in winter (Eastern -05:00, Central -06:00, Mountain -07:00, Pacific -08:00)

(() => {
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const when = e => e.date ? new Date(`${e.date}T${e.time || "08:00"}:00${UTC_OFFSET}`) : null;
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const or = (v, ph) => v ? esc(v) : ph;
  const fmtTime = t => {
    if (!t) return "X:XX";
    const [h, m] = t.split(":").map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
  };
  const longDate = e => {
    const d = when(e);
    return d ? `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` : "Date XX/XX/XXXX";
  };
  const now = new Date();
  const dated = SCHEDULE.filter(e => when(e));
  const next = dated.filter(e => when(e) > now).sort((a, b) => when(a) - when(b))[0]
    || (dated.length ? null : SCHEDULE[0]);   // nothing dated yet: preview the first event with XX

  // ---------- Countdown ----------
  document.querySelectorAll("[data-countdown]").forEach(box => {
    if (!next) { box.closest(".countdown-band, .page-countdown")?.remove(); return; }
    box.innerHTML = `
      <div class="cd-label">
        <small>Next event</small>
        <b>${esc(next.name)}</b>
        <span>${longDate(next)} · ${or(next.venue, "Venue")}</span>
      </div>
      <div class="cd-clock" aria-label="Time until the next event">
        <div class="cd-unit"><b data-u="d">XX</b><small>Days</small></div>
        <div class="cd-unit"><b data-u="h">XX</b><small>Hours</small></div>
        <div class="cd-unit"><b data-u="m">XX</b><small>Min</small></div>
        <div class="cd-unit"><b data-u="s">XX</b><small>Sec</small></div>
      </div>`;
    if (!when(next)) return;
    const u = k => box.querySelector(`[data-u="${k}"]`);
    const tick = () => {
      let t = Math.max(0, Math.floor((when(next) - new Date()) / 1000));
      const d = Math.floor(t / 86400); t %= 86400;
      const h = Math.floor(t / 3600); t %= 3600;
      const m = Math.floor(t / 60), s = t % 60;
      u("d").textContent = d;
      u("h").textContent = String(h).padStart(2, "0");
      u("m").textContent = String(m).padStart(2, "0");
      u("s").textContent = String(s).padStart(2, "0");
    };
    tick();
    setInterval(tick, 1000);
  });

  // ---------- Events page list ----------
  const list = document.getElementById("our-schedule");
  if (list) list.innerHTML = SCHEDULE.map(e => {
    const d = when(e), past = d && d < now, isNext = e === next && d;
    const status = !d ? "Date TBD" : past ? "Completed" : isNext ? "Next up" : "Upcoming";
    return `<li class="sch-row${past ? " past" : ""}${isNext ? " next" : ""}">
      <div class="sch-date"><b>${d ? MONTHS[d.getMonth()] : "XXX"}</b><span>${d ? d.getDate() : "XX"}</span><small>${d ? DAYS[d.getDay()] : "XXX"}</small></div>
      <div><h3>${esc(e.name)}</h3><p>${or(e.venue, "Venue")} · ${or(e.address, "Address")} · check-in ${fmtTime(e.time)}</p></div>
      <span class="badge${isNext ? " solid" : ""}">${status}</span>
    </li>`;
  }).join("");
})();
