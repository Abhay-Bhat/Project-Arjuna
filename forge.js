const statuses = ["Not started", "In progress", "Blocked", "Completed", "Deferred"];
const priorities = ["P0", "P1", "P2"];
const monthNames = Array.from({ length: 12 }, (_, m) =>
  new Date(2027, m, 1).toLocaleString("en", { month: "long" }),
);
const now = new Date();
const focus = now.getFullYear() < 2027 ? 0 : now.getFullYear() > 2027 ? 11 : now.getMonth();
const dateKey = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const view = {
  period: "Year",
  layout: "Timeline",
  month: focus,
  week: now.getFullYear() === 2027 ? dateKey(now) : "2027-01-01",
  status: "",
  search: "",
};
const escapeText = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const monthOf = (row) => Number(row.date.slice(5, 7)) - 1;
const shortDate = (date) =>
  new Date(date + "T12:00").toLocaleDateString("en-GB", { month: "short", day: "numeric" });
const selectOptions = (options, selected) =>
  options
    .map((text) => `<option ${text === selected ? "selected" : ""}>${escapeText(text)}</option>`)
    .join("");
function stats(rows) {
  const count = (status) => rows.filter((r) => r.status === status).length;
  const done = count("Completed");
  return {
    done,
    total: rows.length,
    percent: rows.length ? Math.round((100 * done) / rows.length) : null,
    active: count("In progress"),
    blocked: count("Blocked"),
    hours: Math.round(rows.reduce((sum, r) => sum + r.minutes, 0) / 6) / 10,
  };
}
function summaryList() {
  const s = stats(state.rows);
  return `<dl><div><dt>Annual progress</dt><dd>${s.percent}%</dd></div>
    <div><dt>Milestones completed</dt><dd>${s.done} / ${s.total}</dd></div>
    <div><dt>Blocked</dt><dd>${s.blocked}</dd></div></dl>`;
}
function filterRows() {
  const start = new Date(view.week + "T12:00");
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return state.rows.filter((row) => {
    const m = monthOf(row);
    const match = {
      Year: true,
      Quarter: Math.floor(m / 3) === Math.floor(view.month / 3),
      Month: m === view.month,
      Week: row.date >= dateKey(start) && row.date <= dateKey(end),
    }[view.period];
    return (
      match &&
      (!view.status || row.status === view.status) &&
      [row.title, row.technology, row.description, row.criteria, row.priority, row.goal]
        .join(" ")
        .toLowerCase()
        .includes(view.search.toLowerCase())
    );
  });
}
function renderForge() {
  if (location.hash === "#certifications") return renderCenter();
  if (["#curriculum", "#labs", "#coverage", "#sessions", "#skills"].includes(location.hash))
    return learningPage();
  const s = stats(state.rows);
  const objective = state.rows.find((r) => r.id === "track-" + (view.month + 1));
  const main = document.querySelector("main");
  const active = document.activeElement;
  const restoreSearch = active?.id === "search" ? active.selectionStart : null;
  main.innerHTML = `
    <div class="flex heading"><div><div class="kicker">Technical plan &nbsp; / &nbsp; 2027</div>
      <h1>DevOps SkillForge</h1></div>
      <div class="actions"><span id="sync">${escapeText(state.mode)}</span>
      <a class="certlink" href="#certifications">Certifications →</a><button id="shareWork">Portfolio</button><button id="backup">Import / export</button><button id="add" class="primary">＋ Milestone</button></div></div>
    <div class="planNav">${workspaceNav("roadmap")}<button id="toggleCharts" aria-controls="charts" aria-expanded="${!view.hideCharts}">${view.hideCharts ? "Show" : "Hide"} charts</button></div>
    <div id="charts" class="insights" ${view.hideCharts ? "hidden" : ""}>
    ${dashboardCharts(`
    <section class="overview" aria-label="Annual overview">
      <div class="annual"><div class="flex">Annual progress <strong>${s.percent}%</strong></div>
      <progress max="100" value="${s.percent}" aria-label="Annual completion"></progress>
      <small>${s.done} of ${s.total} milestones complete</small></div>
      <button data-filter="In progress"><b>${s.active}</b>In progress</button>
      <button data-filter="Blocked"><b>${s.blocked}</b>Blocked</button>
      <button id="focus"><small>${monthNames[view.month]} objective ↗</small><b>${escapeText(objective.title)}</b></button>
    </section>`)}
    </div>
    <div class="months" aria-label="Monthly progress">${monthNames
      .map((name, i) => {
        const m = stats(state.rows.filter((r) => monthOf(r) === i));
        return `<button data-month="${i}" aria-label="${name}, ${m.done} of ${m.total} completed"
        aria-pressed="${i === view.month}">${monthLogo(i)}${name.slice(0, 3)}<progress max="100" value="${m.percent || 0}"></progress></button>`;
      })
      .join("")}</div>
    ${view.period === "Month" ? monthlyPlan() : ""}
    <div id="roadmap-list"><h2>Milestones</h2><div class="actions tools">
      <input id="search" type="search" aria-label="Search milestones" placeholder="Search milestones" value="${escapeText(view.search)}">
      <select id="status" aria-label="Filter status"><option value="">All statuses</option>${selectOptions(statuses, view.status)}</select>
      <select id="layout" aria-label="Layout">${selectOptions(["Timeline", "Board"], view.layout)}</select>
    </div>
    <div class="actions periods">${["Year", "Quarter", "Month", "Week"].map((p) => `<button data-period="${p}" aria-pressed="${p === view.period}">${p}</button>`).join("")}
    ${view.period === "Week" ? `<input aria-label="Week containing" type="date" id="week" min="2027-01-01" max="2027-12-31" value="${view.week}">` : ""}
    ${view.period === "Quarter" ? `<select aria-label="Quarter" id="quarter">${selectOptions(["Q1", "Q2", "Q3", "Q4"], "Q" + (1 + Math.floor(view.month / 3)))}</select>` : ""}
    </div><small id="count"></small></div>
    <div id="results"></div>`;
  const overview = main.querySelector(".insights");
  main.querySelector("#toggleCharts").onclick = (event) => {
    view.hideCharts = overview.hidden = !overview.hidden;
    event.currentTarget.textContent = view.hideCharts ? "Show charts" : "Hide charts";
    event.currentTarget.setAttribute("aria-expanded", String(!view.hideCharts));
  };
  bindDashboard(main);
  main.querySelector("#add").onclick = () => editMilestone();
  main.querySelector("#focus").onclick = () => editMilestone(objective);
  main.querySelector("#shareWork").onclick = preparePortfolio;
  main.querySelector("#backup").onclick = backup;
  main.querySelectorAll("[data-month]").forEach(
    (b) =>
      (b.onclick = () => {
        Object.assign(view, {
          month: Number(b.dataset.month),
          period: "Month",
          status: "",
          search: "",
        });
        renderForge();
      }),
  );
  main.querySelectorAll("[data-filter]").forEach(
    (b) =>
      (b.onclick = () => {
        Object.assign(view, { status: b.dataset.filter, search: "", period: "Year" });
        renderForge();
      }),
  );
  main.querySelectorAll("[data-period]").forEach(
    (b) =>
      (b.onclick = () => {
        view.period = b.dataset.period;
        renderForge();
      }),
  );
  for (const key of ["status", "layout", "search", "week", "quarter"]) {
    const input = main.querySelector("#" + key);
    if (input)
      input.oninput = () => {
        if (key === "quarter") {
          view.month = input.selectedIndex * 3;
          renderForge();
          return;
        }
        if (key === "week" && (!input.value || !input.validity.valid)) return;
        view[key] = input.value;
        renderResults();
      };
  }
  renderResults();
  if (restoreSearch !== null) {
    const input = main.querySelector("#search");
    input.focus({ preventScroll: true });
    input.setSelectionRange(restoreSearch, restoreSearch);
  }
}
function milestoneCard(row) {
  const seed = initialRoadmap.find((item) => item.id === row.id);
  const sameTopic = seed && row.title === seed.title && row.technology === seed.technology;
  const caption =
    sameTopic && row.description === seed.description
      ? seed.goal
      : row.description || (row.technology !== row.title ? row.technology : "");
  const board = view.layout === "Board";
  const icon = sameTopic ? monthLogo(initialRoadmap.indexOf(seed)) : mark("roadmap");
  return `<button class="milestone" data-id="${row.id}">
    ${icon}<span class="detail"><b>${escapeText(row.title)}</b>${caption ? `<span>${escapeText(caption)}</span>` : ""}</span>
    <span class="when"><time datetime="${row.date}">${shortDate(row.date)}</time><small>${row.priority}</small></span>
    ${board ? "" : `<span class="badge s${statuses.indexOf(row.status)}">${row.status}</span><span aria-hidden="true" class="chevron">&rsaquo;</span>`}
    </button>`;
}
function renderResults() {
  const rows = filterRows();
  const s = stats(rows);
  document.querySelector("#count").textContent =
    s.done + " of " + s.total + " complete" + (s.hours ? " · " + s.hours + " h estimated" : "");
  const el = document.querySelector("#results");
  el.innerHTML = !rows.length
    ? '<p class="empty">No matching milestones. Try a different period or status.</p>'
    : view.layout === "Board"
      ? `<div class="board">${statuses
          .map((status) => {
            const group = rows.filter((r) => r.status === status);
            return `<section class="lane lane-${statuses.indexOf(status)}" ${group.length ? "" : "hidden"}><h3>${status}<span>${group.length}</span></h3><div class="laneCards">${group.map(milestoneCard).join("")}</div></section>`;
          })
          .join("")}</div>`
      : rows
          .map(
            (row, i) =>
              `${!i || Math.floor(monthOf(rows[i - 1]) / 3) !== Math.floor(monthOf(row) / 3) ? `<h3>Quarter ${1 + Math.floor(monthOf(row) / 3)}</h3>` : ""}${milestoneCard(row)}`,
          )
          .join("");
  el.querySelectorAll("[data-id]").forEach(
    (b) => (b.onclick = () => editMilestone(rows.find((r) => r.id === b.dataset.id))),
  );
}
function validateRow(row) {
  const idPattern =
    /^(track-([1-9]|1[012])|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;
  const validID = (id) => typeof id === "string" && idPattern.test(id);
  if (
    !validID(row.id) ||
    !Array.isArray(row.dependencies) ||
    row.dependencies.length > 100 ||
    row.dependencies.some((id) => !validID(id) || id === row.id) ||
    !statuses.includes(row.status) ||
    !priorities.includes(row.priority) ||
    !Number.isInteger(row.minutes) ||
    row.minutes < 0 ||
    row.minutes > 525600 ||
    typeof row.date !== "string" ||
    !/^2027-\d\d-\d\d$/.test(row.date) ||
    dateKey(new Date(row.date + "T12:00")) !== row.date
  )
    throw Error("Invalid milestone fields.");
  for (const [field, max] of Object.entries({
    title: 150,
    technology: 100,
    description: 4000,
    criteria: 4000,
    evidence: 4000,
  })) {
    if (
      typeof row[field] !== "string" ||
      row[field].length > max ||
      (max < 4000 && !row[field].trim())
    )
      throw Error("Check " + field);
  }
}
function detailText(r) {
  return [
    r.title,
    r.status,
    r.priority,
    r.date,
    r.technology,
    r.minutes + " min",
    r.description,
    r.criteria,
    r.evidence,
    r.dependencies.map((id) => state.rows.find((item) => item.id === id)?.title || id).join(", "),
  ]
    .filter(Boolean)
    .join("\n");
}
function editMilestone(existing) {
  if (configured && !state.account) return showAccount();
  const generation = state.generation;
  const row = existing || {
    id: crypto.randomUUID(),
    title: "",
    technology: "",
    minutes: 0,
    date: dateKey(new Date(2027, view.month + 1, 0)),
    priority: "P1",
    status: statuses[0],
    dependencies: [],
    version: 0,
  };
  modal(
    existing ? "Edit milestone" : "New milestone",
    `
    <form id="editor">
      <label>Title<input name="title" required maxlength="150" value="${escapeText(row.title)}"></label>
      <div class="pair"><label>Technology<input required maxlength="100" name="technology" value="${escapeText(row.technology)}"></label>
        <label>Priority<select name="priority">${selectOptions(priorities, row.priority)}</select></label>
        <label>Target date<input type="date" name="date" required min="2027-01-01" max="2027-12-31" value="${row.date}"></label>
        <label>Estimate in minutes<input type="number" required min="0" max="525600" name="minutes" value="${row.minutes}"></label></div>
      <label>Status<select name="status">${selectOptions(statuses, row.status)}</select></label>
      ${[
        ["description", "What to study"],
        ["criteria", "What to deliver"],
        ["evidence", "Evidence and notes"],
      ]
        .map(
          ([key, name]) =>
            `<label>${name}<textarea maxlength="4000" name="${key}">${escapeText(row[key])}</textarea></label>`,
        )
        .join("")}
      <small>Use personal lab evidence. Keep credentials and confidential information out.</small>
      <details><summary>Dependencies (${row.dependencies.length})</summary>
        ${state.rows
          .filter((r) => r.id !== row.id)
          .map(
            (r) =>
              `<label class="check"><input type="checkbox" name="dependencies" value="${r.id}" ${row.dependencies.includes(r.id) ? "checked" : ""}>${escapeText(r.title)}</label>`,
          )
          .join("")}
      </details>
      <div id="previous"></div>
      <div class="actions"><button class="primary">Save milestone</button>
      ${existing ? '<button type="button" id="history">History</button>' : ""}</div>
    </form>`,
  );
  const form = dialog.querySelector("form");
  const error = dialog.querySelector("#error");
  const previous = form.querySelector("#previous");
  let version = row.version;
  if (existing)
    form.querySelector("#history").onclick = async () => {
      try {
        const past = await historyFor(row.id);
        if (row.version && initialRoadmap.some((r) => r.id === row.id))
          past.push(initialRoadmap.find((r) => r.id === row.id));
        previous.innerHTML = past.length
          ? past
              .map(
                (r) =>
                  `<details><summary>${r.version ? "v" + r.version + " · " + new Date(r.changed).toLocaleString() : "Original plan"} · ${escapeText(r.status)}</summary><pre>${escapeText(detailText(r))}</pre></details>`,
              )
              .join("")
          : "<p>No earlier revisions.</p>";
      } catch (e) {
        error.textContent = e.message;
      }
    };
  form.onsubmit = async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const next = {
      ...row,
      ...Object.fromEntries(data),
      version,
      minutes: Number(data.get("minutes")),
      dependencies: data.getAll("dependencies"),
    };
    const button = form.querySelector(".primary");
    button.disabled = true;
    try {
      validateRow(next);
      await saveRecord(next, generation);
      if (dialog.contains(form)) dialog.close();
      notify("Milestone saved");
    } catch (e) {
      error.textContent = e.message;
      if (e.message === conflict) {
        await refresh();
        const latest = state.rows.find((r) => r.id === row.id);
        if (latest) {
          previous.innerHTML = `<strong>Saved version ${latest.version}</strong><pre>${escapeText(detailText(latest))}</pre>
            <button type="button" id="compare">Keep my draft and edit against v${latest.version}</button>`;
          previous.querySelector("button").onclick = () => {
            version = latest.version;
            error.textContent =
              "Review every field before saving. This will replace the displayed version.";
            previous.querySelector("button").disabled = true;
          };
        }
      }
      error.scrollIntoView({ block: "nearest" });
    } finally {
      button.disabled = false;
    }
  };
}
function download(ext, content) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([content], { type: ext === "csv" ? "text/csv" : "application/json" }),
  );
  a.download = "skillforge-2027-" + dateKey(new Date()) + "." + ext;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function backup() {
  if (configured && !state.account) return showAccount();
  const generation = state.generation;
  modal(
    "Roadmap data",
    `<p>Export the current milestones. Revision history stays in your workspace.</p>
    <div class="actions"><button id="json">Export JSON</button><button id="csv">Export CSV</button></div>
    <label>Restore from JSON<input type="file" accept=".json" id="file"></label>
    <p>Only new or unedited milestones can be imported. Existing edits are preserved.</p><div id="preview"></div>`,
  );
  dialog.querySelector("#json").onclick = () =>
    download("json", JSON.stringify({ format: "forge-1", rows: state.rows.map(clean) }, null, 2));
  dialog.querySelector("#csv").onclick = () => {
    const cell = (value) => {
      const s = String(value);
      return '"' + (/^[\s]*[=+@-]/.test(s) ? "'" : "") + s.replaceAll('"', '""') + '"';
    };
    download(
      "csv",
      [
        keyFields.join(","),
        ...state.rows.map((r) => keyFields.map((k) => cell(r[k])).join(",")),
      ].join("\r\n"),
    );
  };
  const preview = dialog.querySelector("#preview");
  const error = dialog.querySelector("#error");
  dialog.querySelector("#file").onchange = async (e) => {
    preview.replaceChildren();
    error.textContent = "";
    try {
      const file = e.target.files[0];
      if (!file || file.size > 10000000) throw Error("Choose a JSON file under 10 MB.");
      const data = JSON.parse(await file.text());
      if (data.format !== "forge-1" || !Array.isArray(data.rows))
        throw Error("Unknown backup format.");
      const ids = new Set();
      const rows = data.rows
        .map((r) => {
          validateRow(r);
          if (ids.has(r.id)) throw Error("Duplicate milestone.");
          ids.add(r.id);
          return { ...clean(r), version: 1 };
        })
        .filter(
          (r) =>
            !state.rows.some(
              (old) =>
                old.id === r.id &&
                (old.version ||
                  JSON.stringify(clean(old)) === JSON.stringify({ ...r, version: 0 })),
            ),
        );
      if (
        rows.some((row) =>
          row.dependencies.some((id) => !ids.has(id) && !state.rows.some((r) => r.id === id)),
        )
      )
        throw Error("Backup contains missing dependencies.");
      preview.innerHTML = `<p>${rows.length} to import · ${ids.size - rows.length} skipped</p>${rows.length ? '<button class="primary">Confirm import</button>' : ""}`;
      if (rows.length)
        preview.querySelector("button").onclick = async (ev) => {
          ev.target.disabled = true;
          try {
            if (state.generation !== generation) throw Error("Account changed.");
            if (state.account) {
              const result = await client
                .from(table)
                .insert(rows.map((r) => ({ ...r, owner: state.account.id })));
              if (result.error) throw result.error;
            } else {
              await new Promise((resolve, reject) => {
                const tx = db.transaction("items", "readwrite");
                for (const r of rows)
                  tx.objectStore("items").add({ ...r, changed: new Date().toISOString() });
                tx.oncomplete = resolve;
                tx.onabort = () => reject(Error("Import cancelled. Check for concurrent edits."));
              });
              tabSignal?.postMessage("refresh");
            }
            await refresh();
            dialog.close();
            notify("Backup imported");
          } catch (e) {
            error.textContent = e.message;
          }
        };
    } catch (e) {
      error.textContent = e.message;
    }
  };
}
