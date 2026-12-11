// Team Record: pulls live stats from the FTC Scout public API (https://ftcscout.org/api/rest).
// Results are cached in the browser for an hour so we don't hammer their API.
const TEAM = 17670;
const API = "https://api.ftcscout.org/rest/v1";
const CACHE_MS = 60 * 60 * 1000;

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const seasonLabel = s => `${s % 100}-${(s + 1) % 100}`;
const fmtDate = d => d ? new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";
const ordinal = n => n + ({ 1: "st", 2: "nd", 3: "rd" }[n] || "th");
const num = v => typeof v === "number" ? v.toFixed(1) : "-";

async function get(path) {
  const key = "ftcscout:" + path;
  try {
    const hit = JSON.parse(localStorage.getItem(key));
    if (hit && Date.now() - hit.t < CACHE_MS) return hit.d;
  } catch {}
  const res = await fetch(API + path);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(res.status + " " + path);
  const d = await res.json();
  try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch {}
  return d;
}

// FTC Scout award codes -> readable names.
const AWARD_NAMES = {
  Winner: "Winning Alliance", Finalist: "Finalist Alliance", TopRanked: "Top Ranked Team",
  JudgesChoice: "Judges' Choice Award", DeansListFinalist: "Dean's List Finalist",
  DeansListSemiFinalist: "Dean's List Semi-Finalist", DeansListWinner: "Dean's List Winner",
};
const awardName = a => {
  const name = AWARD_NAMES[a.type] || a.type.replace(/([a-z])([A-Z])/g, "$1 $2") + " Award";
  const alliance = a.type === "Winner" || a.type === "Finalist";
  return alliance || a.placement === 1 && a.type !== "TopRanked" ? name : `${name} (${ordinal(a.placement)})`;
};

function statCard(label, stat, count) {
  return `<div class="card stat"><b>${num(stat?.value)}</b>${label}
    <small class="rank">${stat?.rank ? `#${stat.rank} of ${count} worldwide` : ""}</small></div>`;
}

async function load() {
  const team = await get(`/teams/${TEAM}`);
  const awards = (await get(`/teams/${TEAM}/awards`)) || [];

  // Find the newest season FTC Scout has data for us (the current one, or last season early on).
  const thisYear = new Date().getFullYear();
  const seasons = [];
  for (let s = thisYear; s >= (team?.rookieYear || 2019); s--) seasons.push(s);
  const eventsBySeason = {};
  await Promise.all(seasons.map(async s => { eventsBySeason[s] = (await get(`/teams/${TEAM}/events/${s}`)) || []; }));
  const current = seasons.find(s => eventsBySeason[s].length) || thisYear;

  // Event names and dates for every event we've been to.
  const codes = new Set();
  seasons.forEach(s => eventsBySeason[s].forEach(e => codes.add(`${s}/${e.eventCode}`)));
  awards.forEach(a => codes.add(`${a.season}/${a.eventCode}`));
  const events = {};
  await Promise.all([...codes].map(async c => { events[c] = await get(`/events/${c}`); }));
  const evName = (s, code) => events[`${s}/${code}`]?.name || code;

  // 1. Season quick stats
  const qs = await get(`/teams/${TEAM}/quick-stats?season=${current}`);
  $("season-name").textContent = seasonLabel(current);
  $("quick-stats").innerHTML = qs
    ? statCard("Total OPR", qs.tot, qs.count) + statCard("Auto OPR", qs.auto, qs.count) +
      statCard("TeleOp OPR", qs.dc, qs.count) + statCard("Endgame OPR", qs.eg, qs.count)
    : `<p class="lead">No stats yet for the ${seasonLabel(current)} season.</p>`;

  // 2. This season's events
  const evRows = eventsBySeason[current]
    .map(e => ({ e, info: events[`${current}/${e.eventCode}`] }))
    .sort((a, b) => (a.info?.start || "").localeCompare(b.info?.start || ""))
    .map(({ e, info }) => {
      const st = e.stats;
      const record = st && "wins" in st ? `${st.wins}-${st.losses}-${st.ties}` : "-";
      return `<tr><td>${esc(info?.name || e.eventCode)}</td><td>${fmtDate(info?.start)}</td>
        <td>${st?.rank ?? "-"}</td><td>${record}</td><td>${num(st?.opr?.totalPointsNp)}</td>
        <td>${st?.max?.totalPoints ?? "-"}</td></tr>`;
    }).join("");
  $("events").innerHTML = evRows
    ? `<table><tr><th>Event</th><th>Date</th><th>Rank</th><th>W-L-T</th><th>OPR</th><th>High Score</th></tr>${evRows}</table>`
    : `<p class="lead">No events played yet this season.</p>`;

  // 3. Every season: events attended and awards won
  const histRows = seasons.filter(s => eventsBySeason[s].length || awards.some(a => a.season === s)).map(s => {
    const start = e => events[`${s}/${e.eventCode}`]?.start || "";
    const evs = [...eventsBySeason[s]].sort((a, b) => start(a).localeCompare(start(b)))
      .map(e => esc(evName(s, e.eventCode))).join("<br>") || "-";
    const aw = awards.filter(a => a.season === s)
      .map(a => `${esc(awardName(a))} <span class="muted">· ${esc(evName(s, a.eventCode))}</span>`).join("<br>") || "-";
    return `<tr><td>${seasonLabel(s)}</td><td>${evs}</td><td>${aw}</td></tr>`;
  }).join("");
  $("history").innerHTML = `<table><tr><th>Season</th><th>Events</th><th>Awards</th></tr>${histRows}</table>`;

  $("updated").textContent = `Live from FTC Scout · loaded ${new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}`;
}

load().catch(err => {
  console.error(err);
  document.querySelectorAll(".loading").forEach(el => {
    el.innerHTML = `<p class="lead">Couldn't load stats from FTC Scout right now. <a href="https://ftcscout.org/teams/${TEAM}">See them on FTC Scout</a>.</p>`;
  });
});
