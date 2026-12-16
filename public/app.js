const systems = document.querySelector("#systems");
const team = document.querySelector("#team");
const work = document.querySelector("#work");
const receipt = document.querySelector("#receipt");
const run = document.querySelector("#run");
const offers = document.querySelector("#offers");
const benchMount = document.querySelector("#bench-mount");
const sidecar = document.querySelector("#sidecar");
const toggle = document.querySelector("#sidecar-toggle");
const close = document.querySelector("#sidecar-close");

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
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

function offerLink(offer) {
  const href = String(offer.href || "");
  if (!href.startsWith("https://") && !href.startsWith("mailto:")) return "";
  return `<a href="${esc(href)}">${esc(offer.action)}</a>`;
}

function setSidecar(open) {
  sidecar.hidden = !open;
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
}

const desk = await fetch("/api/desk").then((response) => response.json());
let session = (await fetch("/api/session").then((response) => response.json())).session;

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
offers.innerHTML = desk.offers
  .map(
    (offer) =>
      `<article><h3>${esc(offer.name)}</h3><p>${esc(offer.for)}</p><p>${esc(offer.summary)}</p>${offerLink(offer)}</article>`
  )
  .join("");

function paintBench() {
  if (!session) {
    benchMount.innerHTML = `
      <h2>Bench</h2>
      <p id="bench-note">Team login opens the bench. Guests keep the offers.</p>
      <form id="login">
        <label>Handle <input name="handle" autocomplete="username" required /></label>
        <label>Password <input name="password" type="password" autocomplete="current-password" required /></label>
        <button type="submit">Sign in</button>
        <p id="login-error"></p>
      </form>`;
    benchMount.querySelector("#login").addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = new FormData(event.target);
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ handle: form.get("handle"), password: form.get("password") }),
      });
      if (!response.ok) {
        benchMount.querySelector("#login-error").textContent = "That login was refused.";
        return;
      }
      session = (await fetch("/api/session").then((item) => item.json())).session;
      paintBench();
    });
    return;
  }
  const models = desk.models.map((model) => `<option value="${esc(model)}">${esc(model)}</option>`).join("");
  benchMount.innerHTML = `
    <h2>Bench</h2>
    <p>Signed in as ${esc(session.handle)}. The draft is data in the effect program.</p>
    <form id="bench">
      <label>Model <select name="model">${models}</select></label>
      <label>Draft <textarea name="message" rows="5" maxlength="500"></textarea></label>
      <button type="submit">Run on the bench</button>
      <button type="button" id="sign-out">Sign out</button>
    </form>
    <pre id="bench-out">No bench run yet.</pre>`;
  benchMount.querySelector("#sign-out").addEventListener("click", async () => {
    await fetch("/api/logout", { method: "POST" });
    session = null;
    paintBench();
  });
  benchMount.querySelector("#bench").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const response = await fetch("/api/bench", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message: form.get("message"), model: form.get("model") }),
    });
    benchMount.querySelector("#bench-out").textContent = JSON.stringify(await response.json(), null, 2);
  });
}

paintBench();
toggle.addEventListener("click", () => setSidecar(sidecar.hidden));
close.addEventListener("click", () => setSidecar(false));

run.addEventListener("click", async () => {
  receipt.textContent = "Running…";
  const body = await fetch("/api/receipt", { method: "POST" }).then((response) => response.json());
  receipt.textContent = JSON.stringify(body, null, 2);
});
