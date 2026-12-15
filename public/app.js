const systems = document.querySelector("#systems");
const team = document.querySelector("#team");
const work = document.querySelector("#work");
const receipt = document.querySelector("#receipt");
const run = document.querySelector("#run");

function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  }[ch]));
}

function card(system) {
  const href = String(system.href || "");
  const link = href.startsWith("https://") ? `<a href="${esc(href)}">Open</a>` : "";
  const mark = String(system.mark || "").startsWith("/brand/")
    ? `<img src="${esc(system.mark)}" alt="" />`
    : "";
  return `<article>${mark}<h3>${esc(system.name)}</h3><p>${esc(system.role)}</p><p>${esc(system.note)}</p>${link}</article>`;
}

const desk = await fetch("/api/desk").then((response) => response.json());
systems.innerHTML = desk.systems.map(card).join("");
team.innerHTML = desk.members
  .map((member) => `<li><strong>${esc(member.handle)}</strong> · ${esc(member.role)}<br />${esc(member.focus)}</li>`)
  .join("");
work.innerHTML = desk.work
  .map(
    (item) =>
      `<article><p class="state">${esc(item.state)}</p><h3>${esc(item.name)}</h3><p>${esc(item.lane)}</p><p>${esc(item.summary)}</p></article>`
  )
  .join("");

run.addEventListener("click", async () => {
  receipt.textContent = "Running…";
  const body = await fetch("/api/receipt", { method: "POST" }).then((response) => response.json());
  receipt.textContent = JSON.stringify(body, null, 2);
});
