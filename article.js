const back = document.getElementById("back");
const originSkill = new URLSearchParams(location.search).get("from");
const skill = skills.find((s) => s.id === originSkill);
if (skill) {
  back.href = "../../index.html#skill/" + skill.id;
  back.textContent = skill.name;
}
for (const link of document.querySelectorAll(".tags a")) {
  const category = skills.find((s) => s.id === link.textContent);
  if (category) link.textContent = category.name;
}
const share = document.getElementById("share");
share.onclick = async () => {
  const url = new URL(location.href);
  url.search = "";
  url.hash = "";
  try {
    await navigator.clipboard.writeText(url.href);
    share.textContent = "Link copied";
  } catch {
    prompt("Copy this project link", url.href);
  }
};
