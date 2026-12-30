const sections = [
  {
    id: "technical",
    name: "Technical Plan",
    image: "career",
    icon: "m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18",
    summary: "DevOps SkillForge · 2027 roadmap",
    metrics: ["Annual progress", "Milestones completed", "Blocked"],
    areas: ["Learning roadmap", "Skills", "Projects"],
  },
  {
    id: "upsc",
    name: "UPSC",
    image: "upsc",
    icon: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
    summary: "Mission 2028 · GS and Sociology",
    metrics: ["Subjects", "Study hours", "Revisions"],
    areas: ["Subjects", "Study plan", "Revision"],
  },
  {
    id: "financials",
    name: "Finance",
    image: "finance",
    icon: "M21 8H5a2 2 0 0 1 0-4h13v4M3 6v12a2 2 0 0 0 2 2h16V8m0 4h-6v4h6",
    summary: "Private vault · unlock to review",
    metrics: ["Income", "Expenses", "Savings"],
    areas: ["Income", "Expenses", "Savings"],
  },
];

const page = document.body.dataset.page;
const current = sections.find((section) => section.id === page);
const pages = [{ id: "index", name: "Home" }, ...sections];
document.querySelector("nav").innerHTML = pages
  .map(
    ({ id, name }) =>
      `<a href="./${id}.html" ${id === page ? 'aria-current="page"' : ""}>${name}</a>`,
  )
  .join("");

function icon(section) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="${section.icon}"/>
  </svg>`;
}

function metrics(section) {
  if (section.id === "financials") return '<dl><div><dt>Net worth</dt><dd>••••</dd></div><div><dt>Cash flow</dt><dd>••••</dd></div><div><dt>Goals</dt><dd>••••</dd></div></dl>';
  if (section.id === "upsc") return MissionUI.metrics();
  if (section.id === "technical") return summaryList();
  return `<dl>${section.metrics
    .map(
      (label) =>
        `<div><dt>${label}</dt><dd><span aria-hidden="true">—</span><span class="sr">No data</span></dd></div>`,
    )
    .join("")}</dl>`;
}

function card(section) {
  if (section.id === "financials") return `<article class="card financials">
    <img src="./assets/img/finance.jpg" alt="">
    <div class="content">
      <div class="title">${icon(section)}<h2><a href="./financials.html">Finance</a></h2>
        <button id="home-reveal" type="button" aria-pressed="false">Reveal</button>
      </div>
      <p role="status">Private vault · hidden</p>
      ${metrics(section)}
    </div>
  </article>`;
  return `<a class="card ${section.id}" href="./${section.id}.html">
    <img src="./assets/img/${section.image}.jpg" alt="">
    <div class="content">
      <div class="title">${icon(section)}<h2>${section.name}</h2><span class="arrow" aria-hidden="true">→</span></div>
      <p>${section.summary}</p>
      ${metrics(section)}
    </div>
  </a>`;
}

const date = new Intl.DateTimeFormat("en", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(new Date());

function render() {
  if (page === "index") HomeFinance.hide();
  document.querySelector("#account").textContent = state.account
    ? "Account"
    : studyCloud
      ? "Sign in"
      : "Local mode";
  if (page === "financials") return Finance.render();
  if (page === "upsc") return MissionUI.render();
  if (page === "technical") return renderForge();
  document.querySelector("main").innerHTML = current
    ? `
  <div class="flex heading"><div><div class="kicker">Personal finance</div><h1>${current.name}</h1></div><a class="back" href="./index.html">← Dashboard</a></div>
  <section class="panel ${current.id}" aria-label="Summary">${metrics(current)}</section>
  <div class="grid">
    ${current.areas
      .map(
        (area) => `<section class="panel">
      <h2>${area}</h2>
      <p class="empty">No entries yet</p>
    </section>`,
      )
      .join("")}
  </div>`
    : `
  <div class="intro">
    <div><div class="kicker">Overview</div><h1>Personal Mission Control</h1></div>
    <time>${date}</time>
  </div>
  <div class="grid">${sections.map(card).join("")}</div>
  ${MissionUI.home()}
  <a class="homechart" href="./technical.html"><div><small>DEVOPS SKILLFORGE  ·  2027</small><h2>Technical learning plan ↗</h2><p>242 planned hours · ${stats(state.rows).percent}% of milestones complete</p></div>
  <div class="homebars">${syllabus.annual.map((m, i) => `<span class="q${Math.floor(i / 3)}" title="${m.title} · ${m.hours} h"><b>${m.hours}</b><i style="height:${m.hours * 2}px"></i>${monthNames[i].slice(0, 3)}</span>`).join("")}</div></a>
  <p class="legend">Financial values stay masked on Overview.</p>`;
}
const dialog = document.querySelector("dialog");
const output = document.querySelector("output");
const theme = document.querySelector("#theme");
function setTheme(mode) {
  document.documentElement.dataset.theme = mode;
  theme.textContent = mode === "dark" ? "☀ Light" : "☾ Dark";
}
setTheme(
  localStorage.getItem("arjuna-theme") ||
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
);
theme.onclick = () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("arjuna-theme", next);
  setTheme(next);
};
let noticeTimer;
function notify(message) {
  clearTimeout(noticeTimer);
  output.textContent = message;
  output.hidden = false;
  noticeTimer = setTimeout(() => (output.hidden = true), 5500);
}
function modal(title, body) {
  dialog.innerHTML = `<div class="flex"><h2 id="dialogTitle">${escapeText(title)}</h2>
    <button type="button" aria-label="Close" id="close">×</button></div>
    ${body}<p role="alert" id="error"></p>`;
  dialog.querySelector("#close").onclick = () => dialog.close();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function useLocal() {
  sessionStorage.removeItem("arjuna-open-login");
  location.replace(location.pathname + location.hash);
}
function showAccount(action = "login") {
  if (studyCloud && !configured) {
    sessionStorage.setItem("arjuna-open-login","yes");
    location.reload();
    return;
  }
  if (!configured) {
    modal(
      "Local workspace",
      `<p>Changes stay in this browser. Export a backup before clearing site data or switching devices.</p>
      <p>${page === "financials" ? "Finance stays encrypted on this device. Open Home, Technical Plan or UPSC to sign in for study sync." : "Cloud sign-in is unavailable in this installation."}</p>`,
    );
    return;
  }
  if (!client) {
    modal("Cloud unavailable", "<p>Check your connection or return to this browser’s local study records.</p><button id='useLocal'>Use local mode</button>");
    dialog.querySelector("#useLocal").onclick = useLocal;
    return;
  }
  if (state.account && action !== "change") {
    modal(
      "Account",
      `<p>${escapeText(state.account.email)}</p><p>${escapeText(state.mode)}</p>
      <div class="actions"><button id="password">Change password</button><button id="logout">Sign out</button></div>`,
    );
    dialog.querySelector("#password").onclick = () => showAccount("change");
    dialog.querySelector("#logout").onclick = async () => {
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error) dialog.querySelector("#error").textContent = error.message;
      else {
        dialog.close();
        accountChanged(null);
        useLocal();
      }
    };
    return;
  }
  const actions = {
    login: "Sign in",
    register: "Create account",
    reset: "Send reset link",
    change: "Update password",
  };
  modal(
    actions[action],
    `${action === "login" ? "<p>Sync Technical and UPSC with your Project Arjuna account. Existing local records stay separate. Finance stays on this device.</p>" : ""}<form id="auth">
    ${action === "change" ? "" : '<label>Email<input name="email" type="email" autocomplete="email" required></label>'}
    ${action === "reset" ? "" : `<label>Password<input type="password" name="password" required minlength="${action === "login" ? 1 : 12}" autocomplete="${action === "login" ? "current" : "new"}-password"></label>`}
    ${["register", "change"].includes(action) ? "<p>Use at least 12 characters.</p>" : ""}
    <button class="primary">${actions[action]}</button>
    </form><div class="actions">${action === "login" ? '<button data-account="register">Create account</button><button data-account="reset">Forgot password?</button><button id="useLocal">Use local mode</button>' : '<button data-account="login">Back</button>'}</div>`,
  );
  if (action === "login") dialog.querySelector("#useLocal").onclick = useLocal;
  dialog
    .querySelectorAll("[data-account]")
    .forEach((b) => (b.onclick = () => showAccount(b.dataset.account)));
  dialog.querySelector("form").onsubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const values = Object.fromEntries(new FormData(form));
    const redirectTo = new URL("technical.html", location.href).href;
    form.querySelector("button").disabled = true;
    try {
      const { data, error } = await {
        login: () => client.auth.signInWithPassword(values),
        register: () => client.auth.signUp({ ...values, options: { emailRedirectTo: redirectTo } }),
        reset: () => client.auth.resetPasswordForEmail(values.email, { redirectTo }),
        change: () => client.auth.updateUser(values),
      }[action]();
      if (error) throw error;
      if (action === "login" && data.session && location.hash === "#finance-login") {
        location.replace("./financials.html");
        return;
      }
      dialog.close();
      notify(
        action === "reset" || (action === "register" && !data.session)
          ? "Check your email for the next step."
          : "Account updated.",
      );
    } catch (error) {
      dialog.querySelector("#error").textContent = error.message;
    } finally {
      form.querySelector("button").disabled = false;
    }
  };
}
document.querySelector("#account").onclick = () => showAccount();
connectStore().catch((error) => {
  syncStatus("Unavailable");
  notify(error.message);
});
