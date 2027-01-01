// Quarto creates the catalogue from projects/*/index.qmd, including local image paths.
const projects = Array.from(document.querySelectorAll("#listing-catalogue a.entry"), (entry) => ({
  id: entry.getAttribute("href").split("/").at(-2),
  href: entry.getAttribute("href"),
  title: entry.querySelector("strong").textContent,
  summary: entry.querySelector("span").textContent,
  skills: entry.dataset.skills.split(","),
  example: entry.dataset.example !== "false",
  image: entry.dataset.image.replace(/^\//, "./"),
}));
const $ = (id) => document.getElementById(id);
const safe = (value) => String(value).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const icon = (path) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg>';
const arrow = icon("M9 5l7 7-7 7");
const bySkill = (id) => skills.find((item) => item.id === id);
const modal = document.querySelector("dialog");
const labels = skills.map((skill) => {
  const link = document.createElement("a");
  link.href = "#skill/" + skill.id;
  link.className = "island";
  link.style.setProperty("--accent", skill.color);
  const name =
    skill.id === "single-cell"
      ? '<span class="full-name">Single-cell RNA-seq</span><span class="short-name">scRNA-seq</span>'
      : skill.name;
  link.innerHTML = icon(skill.path) + name + arrow;
  link.setAttribute("aria-label", skill.name + " · " + skill.description);
  $("labels").append(link);
  return link;
});
const publicProfile = /^https:\/\/(www\.)?linkedin\.com\//.test(profile.linkedin);
if (publicProfile) {
  $("linkedin").hidden = false;
  $("linkedin").href = profile.linkedin;
}
const siteName = (profile.name || "BioIsles") + " · Bioinformatics portfolio";
if (profile.name) $("owner").textContent = profile.name;
document.querySelector("#hint span").textContent = "Choose an island";

function exampleBadge(project) {
  return project.example === false ? "" : '<span class="sample">Example</span>';
}
function card(project, source) {
  const skill = bySkill(project.skills[0]);
  const link = project.href + (source ? "?from=" + source : "");
  const thumb = project.image ? `<img src="${safe(project.image)}" loading="lazy" alt="">` : "";
  return `<a class="row" href="${safe(link)}">
    ${thumb}<div>${exampleBadge(project)}<small>${skill?.name || ""}</small>
    <strong>${safe(project.title)} ${arrow}</strong>
    <p>${safe(project.summary)}</p></div></a>`;
}

function renderRoute() {
  const [view, id, from] = location.hash.slice(1).split("/");
  // Resolve the links shared from the original map.
  if (view === "project") {
    const match = projects.find((p) => p.id === id);
    if (match) {
      location.replace(match.href + (bySkill(from) ? "?from=" + from : ""));
      return;
    }
  }
  const skill = view === "skill" && bySkill(id);
  if (!skill && view !== "projects") {
    modal.close();
    document.title = siteName;
    return;
  }
  const heading = skill?.name || "All projects";
  document.title = heading + " · " + siteName;
  const matches = projects.filter((p) => !skill || p.skills.includes(skill.id));
  const filters = skills.map((s) => `<a href="#skill/${s.id}">${s.name}</a>`).join("");
  $("panel").innerHTML = `<div class="topbar">
    <button id="back">${icon("M15 5l-7 7 7 7")}Back to map</button>
    <button class="close" id="close" aria-label="Close and return to map">${icon("M6 6l12 12M18 6 6 18")}</button></div>
    <h2 id="panel-title">${safe(heading)}</h2>
    ${skill ? "<p>" + skill.description + "</p>" : '<div class="tags">' + filters + "</div>"}
    ${matches.map((p) => card(p, skill?.id)).join("") || "<p>No public projects in this category yet.</p>"}
    <div class="actions">${skill ? '<a href="#projects">All projects</a>' : '<a href="#map">Back to map</a>'}
    ${publicProfile ? '<a target="_blank" rel="noopener" href="' + safe(profile.linkedin) + '">LinkedIn ↗</a>' : ""}</div>`;
  $("back").onclick = $("close").onclick = () => (location.hash = "map");
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $("back").focus({ preventScroll: true });
}
modal.addEventListener("cancel", (event) => {
  event.preventDefault();
  location.hash = "map";
});
modal.addEventListener("click", (event) => {
  if (event.target === modal) location.hash = "map";
});
window.addEventListener("hashchange", renderRoute);
renderRoute();
document.body.classList.add("fallback");
