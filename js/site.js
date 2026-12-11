// Shared header, footer, mobile menu and scroll animations for every page.
// ===== Your team's info: edit these and they show up across the whole site =====
const TEAM = {
  name: "Team Name",
  number: "XXXXX",              // FTC team number
  school: "Your School",
  town: "Your Town",
  email: "team@yourschool.org",
  instagram: "#",               // full link to your Instagram
};
// Put your team logo at images/logo.png and your full-team photo at images/team.jpg.
const LOGO = "images/logo.png";

// Top menu. A [name, [...pages]] entry becomes a dropdown.
const MENU = [
  ["index.html", "Home"],
  ["season.html", "Season 26-27"],
  ["Team", [["team.html", "Competition Team"], ["club.html", "Club Team"], ["alumni.html", "Alumni"]]],
  ["events.html", "Events"],
  ["record.html", "Team Record"],
  ["outreach.html", "Outreach"],
  ["More", [["sponsors.html", "Sponsors"], ["resources.html", "Resources"]]],
];

const here = location.pathname.split("/").pop() || "index.html";
// Shows the logo, or a dashed "Logo" circle until images/logo.png exists.
const logoImg = cls => `<img class="${cls}" src="${LOGO}" alt="${TEAM.name} logo" onerror="this.outerHTML='<span class=&quot;${cls} logo-ph&quot;>Logo</span>'">`;

document.body.insertAdjacentHTML("afterbegin", `
<header>
  <div class="bar">
    <a class="brand" href="index.html">${logoImg("")}<span data-team="name"></span> <small>#<span data-team="number"></span></small></a>
    <button class="menu-btn" aria-label="Menu">&#9776;</button>
    <nav>${MENU.map(([a, b]) => {
      if (!Array.isArray(b)) return `<a href="${a}"${a === here ? ' class="active"' : ""}>${b}</a>`;
      const on = b.some(([h]) => h === here);
      return `<div class="drop${on ? " active" : ""}">
        <button class="drop-btn" aria-expanded="false">${a}<svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4"/></svg></button>
        <div class="drop-menu">${b.map(([h, n]) => `<a href="${h}"${h === here ? ' class="active"' : ""}>${n}</a>`).join("")}</div>
      </div>`;
    }).join("")}</nav>
  </div>
</header>`);

document.body.insertAdjacentHTML("beforeend", `
<footer>
  <span data-team="name"></span> · FTC Team #<span data-team="number"></span> · <span data-team="school"></span><br>
  <a href="mailto:${TEAM.email}">${TEAM.email}</a> · <a href="${TEAM.instagram}">Instagram</a>
</footer>`);

// Fill in team info anywhere a page has <span data-team="name"></span> etc.
document.querySelectorAll("[data-team]").forEach(el => { el.textContent = TEAM[el.dataset.team] ?? ""; });
document.querySelectorAll("[data-team-email]").forEach(el => { el.href = "mailto:" + TEAM.email; });
document.querySelectorAll("[data-logo]").forEach(el => { el.outerHTML = logoImg(el.dataset.logo); });
document.title = document.title.replace("Team Name", TEAM.name);

// Photo slots: <div data-photo="images/team/captain-1.jpg"> shows that image, or a dashed box
// telling you which file name to save it as.
document.querySelectorAll("[data-photo]").forEach(el => {
  const src = el.dataset.photo;
  el.innerHTML = `<img src="${src}" alt="" loading="lazy">`;
  el.firstChild.onerror = () => { el.innerHTML = `<div class="ph">Add photo:<br>${src.replace(/\//g, "/<wbr>")}</div>`; };
});

const nav = document.querySelector("nav");
document.querySelector(".menu-btn").onclick = () => nav.classList.toggle("open");
// Dropdowns open on hover (desktop) and on click/tap (keyboard and phones).
document.querySelectorAll(".drop-btn").forEach(btn => btn.onclick = e => {
  e.stopPropagation();
  const drop = btn.parentNode, open = !drop.classList.contains("open");
  document.querySelectorAll(".drop.open").forEach(d => { d.classList.remove("open"); d.firstElementChild.setAttribute("aria-expanded", "false"); });
  drop.classList.toggle("open", open);
  btn.setAttribute("aria-expanded", open);
});
document.addEventListener("click", () => document.querySelectorAll(".drop.open").forEach(d => d.classList.remove("open")));

// Fade things in as they scroll into view. The observer fires a little BEFORE an element
// reaches the screen, so it's already appearing as you scroll to it (no lag).
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("show"); io.unobserve(e.target); } });
}, { rootMargin: "0px 0px 12% 0px", threshold: 0 });
// Cards fade in on their own; a section only fades as a whole if it has no cards inside
// (otherwise the section and its cards would wait on each other and feel slow).
document.querySelectorAll(".card, section").forEach(el => {
  if (el.closest(".lineup")) return;   // the team lineup has its own entrance
  if (el.matches("section") && (el.querySelector(".card, .num-tile, .timeline") || el.classList.contains("band"))) return;
  el.classList.add("reveal");
  if (el.classList.contains("card")) el.style.setProperty("--d", ([...el.parentNode.children].indexOf(el) % 4) * 0.04 + "s");
  io.observe(el);
});

// Animated blocks: number tiles and the timeline play their entrance as they come on screen.
[[".numbers", "counted"], [".timeline", "in"], [".lineup", "in"]].forEach(([sel, cls]) =>
  document.querySelectorAll(sel).forEach(el => new IntersectionObserver(([e], o) => {
    if (e.isIntersecting) { el.classList.add(cls); o.disconnect(); }
  }, { rootMargin: "0px 0px 10% 0px" }).observe(el)));

// YouTube videos: show the thumbnail with a play button, and load the player only on click.
// YouTube refuses to play embeds on pages opened straight from a file (no website address),
// so in that case the click opens the video on YouTube instead.
document.querySelectorAll(".video[data-yt]").forEach(box => {
  const id = box.dataset.yt, title = box.dataset.title || "Video";
  box.innerHTML = `<button class="yt-thumb" aria-label="Play: ${title}">
      <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy">
      <span class="yt-play"></span><span class="yt-title">${title}</span></button>`;
  box.querySelector("button").onclick = () => {
    if (location.protocol === "file:") { window.open(`https://www.youtube.com/watch?v=${id}`, "_blank", "noopener"); return; }
    box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${title}"
      allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  };
});
