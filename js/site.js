// Shared header, footer, mobile menu and scroll animations for every page.
const PAGES = [
  ["index.html", "Home"],
  ["season.html", "Season 26-27"],
  ["team.html", "Competition Team"],
  ["events.html", "Events"],
  ["outreach.html", "Outreach"],
  ["record.html", "Team Record"],
  ["club.html", "Club Team"],
  ["alumni.html", "Alumni"],
  ["fundraising.html", "Fundraising"],
  ["resources.html", "Resources"],
];

// Put the team logo at images/logo.png.
const LOGO = "images/logo.png";

const here = location.pathname.split("/").pop() || "index.html";

document.body.insertAdjacentHTML("afterbegin", `
<header>
  <div class="bar">
    <a class="brand" href="index.html">
      <img src="${LOGO}" alt="" onerror="this.style.display='none'">
      Raider Robotics <small>#17670</small>
    </a>
    <button class="menu-btn" aria-label="Menu">&#9776;</button>
    <nav>${PAGES.map(([href, name]) =>
      `<a href="${href}"${href === here ? ' class="active"' : ""}>${name}</a>`).join("")}</nav>
  </div>
</header>`);

document.body.insertAdjacentHTML("beforeend", `
<footer>
  Raider Robotics · FTC Team 17670 · Scotch Plains-Fanwood High School<br>
  <a href="mailto:raiderrobotics@spfk12.org">raiderrobotics@spfk12.org</a> ·
  <a href="https://www.instagram.com/raider_robotics17670/">Instagram</a>
</footer>`);

const nav = document.querySelector("nav");
document.querySelector(".menu-btn").onclick = () => nav.classList.toggle("open");

// Fade sections in as they scroll into view.
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("show"); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll("section, .card").forEach(el => {
  el.classList.add("reveal");
  // Cards in a row come in one after another, not all at once.
  if (el.classList.contains("card")) el.style.setProperty("--d", ([...el.parentNode.children].indexOf(el) % 4) * 0.08 + "s");
  io.observe(el);
});

// Count up numbers marked with data-count.
document.querySelectorAll("[data-count]").forEach(el => {
  const end = +el.dataset.count;
  let n = 0;
  const step = () => { n += Math.ceil(end / 40); el.textContent = Math.min(n, end); if (n < end) requestAnimationFrame(step); };
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { step(); o.disconnect(); } }).observe(el);
});
