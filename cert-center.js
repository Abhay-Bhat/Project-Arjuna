let certDB;
const certTable = "forge_cert_records";
async function readCenter(account) {
  try {
    let rows = [];
    if (account)
      rows = await cloudRows(() =>
        client.from(certTable).select("*").eq("owner", account.id).order("id"),
      );
    else if (db) {
      certDB ??= await localDatabase("arjuna-certifications");
      rows = await localRead("items", undefined, certDB);
    }
    return {
      records: portfolio(rows.map((r) => ({ ...r.payload, id: r.id, version: r.version }))),
    };
  } catch (error) {
    return { error: error.message };
  }
}
async function persistCert(record, generation) {
  if (generation !== state.generation) throw Error("Account changed");
  const { id, version, ...payload } = record;
  if (state.account) {
    const values = { owner: state.account.id, id, version: version + 1, payload };
    const table = client.from(certTable);
    const { data, error } = await (
      version
        ? table.update(values).eq("owner", values.owner).eq("id", id).eq("version", version)
        : table.insert(values)
    ).select("id");
    if (error && error.code !== "23505") throw error;
    if (!data?.length) throw Error("Newer changes exist. Copy your draft and reopen this record.");
  } else if (!configured && certDB) await localSave({ id, version, payload }, certDB);
  else throw Error("Sign in before saving.");
  await refresh();
}
const centerView = {
  layout: "Cards",
  scenario: "plan-0",
  year: "2027",
  filters: {},
  selected: null,
};
window.addEventListener("hashchange", () => {
  centerView.selected = null;
  render();
});
const esc = escapeText;
const todayKey = () => dateKey(new Date());
const labelPct = (n) => (n == null ? "—" : n + "%");
const recordsOf = (kind) => state.center.records.filter((r) => r.kind === kind);
const readiness = (c) => assess(c, state.center.records, todayKey());
const colorFor = (status) =>
  ["Passed", "Ready for consideration", "Completed"].includes(status)
    ? "green"
    : /Failed|Expired/.test(status)
      ? "red"
      : /required|Deferred|Paused/.test(status)
        ? "amber"
        : "blue";
function tag(label) {
  return `<span class="ctag ${colorFor(label)}">${esc(label)}</span>`;
}
function meter(name, value) {
  return `<div class="meter"><div class="flex"><small>${esc(name)}</small><b>${labelPct(value)}</b></div><progress aria-label="${esc(name)}" max="100" value="${value || 0}"></progress></div>`;
}
function renderCenter() {
  const main = document.querySelector("main");
  main.innerHTML = `<div class="flex heading"><div><a href="#roadmap" class="back">← Technical roadmap</a><h1>Certification Center</h1></div><div class="actions"><span id="sync">${esc(state.mode)}</span><button id="addCert" class="primary">＋ Certification</button></div></div><div id="center"></div>`;
  const root = main.querySelector("#center");
  if (configured && !state.account) {
    root.textContent = "Sign in to open your certification records.";
    main.querySelector("#addCert").onclick = () => showAccount();
    return;
  }
  if (!state.center || state.center.error) {
    root.textContent = state.center?.error
      ? "Certification data unavailable. Check certifications.sql and refresh. " +
        state.center.error
      : "Loading catalog…";
    main.querySelector("#addCert").disabled = true;
    return;
  }
  const certs = recordsOf("cert");
  const selected = certs.find((c) => c.id === centerView.selected);
  main.querySelector("#addCert").onclick = () => editor({ ...certDefaults });
  if (selected) return detail(root, selected);
  const year = Number(centerView.year);
  const annual = certs.filter((c) => c.year === year && activeCert(c));
  const primary = annual.filter((c) => c.priority === "Primary");
  const optional = annual.filter((c) => c.priority !== "Primary");
  const completion = (list) =>
    percent(list.filter((c) => readiness(c).status === "Passed").length, list.length);
  const work = capacity(annual);
  const all = recordsOf("activity").filter(
    (a) => a.outcome === "Completed" && a.date.startsWith(centerView.year),
  );
  const years = [
    ...new Set([
      "2027",
      "2028",
      ...certs.map((c) => String(c.year)),
      ...certs.flatMap((c) => certificationEvents(c).map(([day]) => day.slice(0, 4))),
    ]),
  ].sort();
  const scenarios = recordsOf("scenario");
  const scenario = scenarios.find((s) => s.id === centerView.scenario) || scenarios[0];
  const sample = certs.filter((c) => scenario.members.includes(c.id));
  const preview = capacity(sample);
  const by = (key) => (c) => (key === "readiness" ? readiness(c).status : c[key]);
  const filters = {
    provider: "Provider",
    technology: "Technology",
    priority: "Priority",
    activation: "Activation",
    readiness: "Readiness",
  };
  const risks = [];
  const today = todayKey();
  for (const c of certs) {
    const a = readiness(c);
    if (c.expiry && new Date(c.expiry) - new Date(today) <= 90 * 86400000)
      risks.push(c.title + " · Review renewal by " + c.expiry);
    if (c.id === "cka" && !a.practicalOK)
      risks.push("Postpone CKA until independent practical evidence is validated.");
    if (c.id === "ex280" && c.experienceConfirmed === "Yes" && a.practicalOK)
      risks.push("OpenShift experience and practical evidence support considering EX280.");
    if (c.id === "clf" && a.coverage === 100 && c.direct === "Yes")
      risks.push("Consider skipping Cloud Practitioner for direct Associate preparation.");
  }
  if (state.rows.some((r) => r.priority === "P0" && r.date < today && r.status !== "Completed"))
    risks.push("Mandatory milestones are behind schedule. Defer optional exams.");
  if (state.rows.some((r) => r.id === "track-7" && r.status === "Completed"))
    risks.push("AWS foundations completed. Consider Solutions Architect preparation.");
  if (
    all.some(
      (r) =>
        r.topics?.includes("track-8") &&
        r.independent === "Yes" &&
        r.validation === "Validated" &&
        r.evidence,
    )
  )
    risks.push("Independent Terraform evidence recorded. Consider Terraform Associate.");
  root.innerHTML = `<div class="flex"><h2>Portfolio · ${annual.length} commitments</h2><select id="cyear" aria-label="Planning year">${selectOptions(years, centerView.year)}</select></div>
 <div class="certgrid summary"><section class="panel">${year === 2027 ? meter("Core roadmap", stats(state.rows).percent) : ""}${meter("Primary credentials", completion(primary))}${meter("Optional credentials", completion(optional))}${meter("Portfolio passed", completion(annual))}</section>
 <section class="panel"><div class="capacity-chart"><svg viewBox="0 0 100 100" width="94" height="94" role="img" aria-label="Core hours in blue, extra hours in amber">
<circle cx="50" cy="50" r="40" fill="none" stroke="#d88412" stroke-width="12"/>
<circle cx="50" cy="50" r="40" fill="none" stroke="#3975d9" stroke-width="12" pathLength="100" stroke-dasharray="${24200 / work.total} 100" transform="rotate(-90 50 50)"/>
<text x="50" y="55" fill="currentColor" text-anchor="middle" font-size="17" font-weight="700">${Math.round((work.total * 100) / 242)}%</text></svg><div><h2>${work.total} / 242 h</h2><small>Personal workload</small></div></div>
 <p>242 h core · ${work.overlap} h shared estimates · ${work.extra} h extra</p>
 <p>Workplace hours are reserved for approved projects.</p>
 ${work.left < 0 ? tag(-work.left + " h over capacity · defer optional exams") : tag("0 h unallocated")}
 </section><section class="panel"><h2>${optional.length} optional commitments</h2>
 ${primary.map((c) => `<p>${esc(c.title)} ${tag(readiness(c).status)}</p>`).join("")}
 <p>${certs.filter((c) => c.priority === "Future" && c.activation === "Catalog only").length} future options · ${sumBy(all, "hours").toFixed(1)} h logged · ${all.filter((r) => r.type === "Practical assessment").length} assessments</p>
 </section></div>
 <details class="panel" open><summary>Compare certification plans</summary>
 <div class="flex"><select id="scenario" aria-label="Scenario">${scenarios.map((s) => `<option value="${esc(s.id)}" ${s === scenario ? "selected" : ""}>${esc(s.title)}</option>`).join("")}</select><strong>${preview.total} h · ${preview.extra} h extra</strong><button id="customize">Customize</button></div>
 <p>${sample.map((c) => esc(c.title) + " · " + esc(c.window || "Unscheduled")).join(" / ") || "Select certifications to preview."}</p>
 ${preview.extra ? tag("Defer or free " + preview.extra + " h") : ""}
 ${preview.clashes.map((pair) => `<p>Overlap · ${esc(pair)}</p>`).join("")}</details>
 <details class="panel"><summary>Planning advice (${risks.length + work.clashes.length})</summary>${[...risks, ...work.clashes.map((v) => "Concurrent commitments · " + v)].map((v) => `<p>${esc(v)}</p>`).join("") || "No alerts"}</details>
 <div class="actions certtools">${["Cards", "List", "Pathway", "Timeline", "Calendar"].map((v) => `<button data-layout="${v}" aria-pressed="${centerView.layout === v}">${v}</button>`).join("")}
 <button id="exportCert">Export JSON</button></div>
 <div class="actions">${Object.entries(filters)
   .map(
     ([k, label]) =>
       `<select data-key="${k}" aria-label="${label}"><option value="">All · ${label}</option>${selectOptions([...new Set(certs.map(by(k)))].sort(), centerView.filters[k])}</select>`,
   )
   .join("")}
 <label class="check"><input id="limitYear" type="checkbox" ${centerView.limit ? "checked" : ""}>Only ${year}</label></div><div id="catalog"></div>`;
  const show = () => {
    const list = certs.filter(
      (c) =>
        (centerView.limit
          ? c.year === year
          : !["Timeline", "Calendar"].includes(centerView.layout) ||
            c.year === year ||
            certificationEvents(c).some(([date]) => date.startsWith(centerView.year))) &&
        Object.entries(centerView.filters).every(([k, v]) => !v || by(k)(c) === v),
    );
    const target = root.querySelector("#catalog");
    target.innerHTML = list.length
      ? displayCatalog(list, year)
      : "<p>No matching certifications.</p>";
    target.querySelectorAll("[data-cert]").forEach(
      (b) =>
        (b.onclick = () => {
          centerView.selected = b.dataset.cert;
          renderCenter();
          window.scrollTo(0, 0);
        }),
    );
  };
  root.querySelector("#cyear").onchange = (e) => {
    centerView.year = e.target.value;
    renderCenter();
  };
  root.querySelector("#scenario").onchange = (e) => {
    centerView.scenario = e.target.value;
    renderCenter();
  };
  root.querySelector("#customize").onclick = () => editor(scenario);
  root.querySelector("#exportCert").onclick = () =>
    download(
      "json",
      JSON.stringify({ format: "cert-center-1", records: state.center.records }, null, 2),
    );
  root.querySelectorAll("[data-layout]").forEach(
    (b) =>
      (b.onclick = () => {
        centerView.layout = b.dataset.layout;
        renderCenter();
      }),
  );
  root.querySelectorAll("[data-key]").forEach(
    (el) =>
      (el.onchange = () => {
        centerView.filters[el.dataset.key] = el.value;
        show();
      }),
  );
  root.querySelector("#limitYear").onchange = (e) => {
    centerView.limit = e.target.checked;
    show();
  };
  show();
}
function certificationEvents(c) {
  const a = readiness(c);
  return [
    [c.start, "Preparation starts"],
    [c.end, "Preparation ends"],
    [c.proposed, "Proposed exam"],
    [c.through, "Window ends"],
    [c.booked, "Confirmed booking"],
    [c.expiry, "Expiry"],
    [c.renewal, "Renewal"],
    ...a.objectives.map((o) => [o.date, "Objective · " + o.title]),
    ...a.activities.map((r) => [r.date, r.type + " · " + r.title]),
    ...a.attempts.map((r) => [r.date, r.result]),
  ].filter(([date]) => date);
}
function displayCatalog(list, year) {
  const button = (c, body) => `<button class="certitem" data-cert="${esc(c.id)}">${body}</button>`;
  if (centerView.layout === "Timeline") {
    return `<p>Blue · preparation / Amber · proposed / Green · booked / Red · expiry / Violet · activity</p><div class="gantt"><div class="gline"><b>${year}</b>${monthNames.map((m) => `<small>${m.slice(0, 3)}</small>`).join("")}</div>${list
      .map((c) =>
        button(
          c,
          `<span class="gline"><span>${esc(c.title)} · ${esc(c.activation)}</span>${monthNames
            .map((m, i) => {
              const start = new Date(Date.UTC(year, i, 1)).toISOString().slice(0, 10);
              const end = new Date(Date.UTC(year, i + 1, 0)).toISOString().slice(0, 10);
              const between = (a, b) => a && a <= end && (b || a) >= start;
              const events = certificationEvents(c).filter(([date]) => between(date));
              return `<span title="${esc(events.map((e) => e.join(" ")).join(" · "))}">${between(c.start, c.end) ? '<i class="prep">P</i>' : ""}${between(c.proposed, c.through) ? '<i class="proposal">?</i>' : ""}${between(c.booked) ? '<i class="booked">✓</i>' : ""}${between(c.expiry) ? '<i class="expire">!</i>' : ""}${events.length ? '<i class="event">' + events.length + "</i>" : ""}</span>`;
            })
            .join("")}</span>`,
        ),
      )
      .join("")}</div>`;
  }
  if (centerView.layout === "Calendar") {
    const events = list
      .flatMap((c) => certificationEvents(c).map(([date, label]) => ({ c, date, label })))
      .sort((a, b) => a.date.localeCompare(b.date));
    return `<div class="certgrid">${monthNames
      .map(
        (m, i) =>
          `<section class="panel"><h3>${m}</h3>${
            events
              .filter((e) => e.date.startsWith(year + "-" + String(i + 1).padStart(2, "0")))
              .map((e) =>
                button(
                  e.c,
                  esc(e.date + " · " + e.label + " · " + e.c.title + " · " + e.c.activation),
                ),
              )
              .join("") || "—"
          }</section>`,
      )
      .join("")}</div>`;
  }
  const card = (c) => {
    const a = readiness(c);
    return button(
      c,
      `<small>${esc(c.provider)} &middot; ${esc(c.priority)}</small>
       <strong class="certname">${certLogo(c)}${esc(c.title)}</strong>
       <span>${tag(c.activation === "Catalog only" ? c.activation : a.status)} ${Number(c.year)}</span>
       ${a.coverage == null ? "" : meter("Curriculum", a.coverage)}
       ${c.booked || c.window ? `<small>${esc(c.booked ? "Booked " + c.booked : c.window)}</small>` : ""}`,
    );
  };
  if (centerView.layout === "Pathway")
    return [...new Set(list.map((c) => c.provider))]
      .map(
        (provider) =>
          `<h3>${esc(provider)} · by priority</h3><div class="certgrid">${list
            .filter((c) => c.provider === provider)
            .sort((a, b) => certPriorities.indexOf(a.priority) - certPriorities.indexOf(b.priority))
            .map(card)
            .join("")}</div>`,
      )
      .join("");
  return `<div class="${centerView.layout === "List" ? "certlist" : "certgrid"}">${list.map(card).join("")}</div>`;
}
function detail(root, c) {
  const a = readiness(c);
  const entries = [...a.objectives, ...a.activities, ...a.attempts];
  const defaults = {
    objective: { kind: "objective", cert: c.id, weight: 1, required: "Yes", independent: "No" },
    activity: {
      kind: "activity",
      type: "Learning topic",
      date: todayKey(),
      source: "Core",
      outcome: "Planned",
      validation: "Pending",
      independent: "No",
      links: [],
      topics: [],
      charged: c.id,
      hours: 0,
    },
    attempt: {
      kind: "attempt",
      cert: c.id,
      date: todayKey(),
      result: "Pending",
      title: "Exam attempt",
    },
  };
  root.innerHTML = `<button id="return">← Catalog</button>
 <section class="panel"><div class="flex"><h2 class="certname">${certLogo(c)}${esc(c.title)}</h2><button id="edit">Edit certification</button></div>
 <p>${esc(c.priority)} · ${esc(c.activation)} ${tag(a.status)}</p>
 <p>${esc(c.verified && c.official ? "Information checked " + c.verified : "Unverified exam information · check official sources before booking")}</p>
 <p>${esc(c.window)} · ${esc(c.booked ? "Booked " + c.booked : "No confirmed booking")}</p>
 <p>${esc(c.notes)}</p>
 <p>${Number(c.extra)} extra hours planned${c.expiry ? " &middot; Expires " + esc(c.expiry) : ""}${c.renewal ? " &middot; Review renewal " + esc(c.renewal) : ""}</p>
 <div class="certgrid"><div>${meter("Curriculum", a.coverage)}${meter("Shared core coverage", a.shared)}</div>
 <div><b>Practical assessments · ${a.practical.length}/${Number(c.practical)}</b><p>${a.practical.length ? (sumBy(a.practical, "score") / a.practical.length).toFixed(1) + "% average" : "No validated scores"} · ${a.practicalOK ? "Practical criteria met" : "Evidence needed"}</p><p>Prerequisites · ${esc(c.prereq)}</p></div>
 <div><b>Timed mocks · ${a.passes}/${Number(c.mocks)} at ≥ ${Number(c.threshold)}%</b><p>Personal threshold only. Check the official passing rules separately.</p><p>${a.mocks.map((r) => Number(r.score) + "%").join(" · ")}</p></div></div>
 <p>${a.actual.toFixed(1)} h linked · ${a.additional.toFixed(1)} h exam specific · ${a.remaining.toFixed(1)} h extra remaining</p>
 <p>Knowledge gaps · ${esc(a.gaps.map((o) => o.title).join(", ") || (a.objectives.length ? "None" : "Add objectives"))}</p>
 <p>Practical requirements · ${esc(a.unmet.map((o) => o.title).join(", ") || "No outstanding required objectives")}</p>
 <p>${["fee", "practiceCost", "courses", "labs", "discount", "refund"].some((k) => c[k] !== undefined && c[k] !== "") ? "Net expenses · " + esc(c.currency) + " " + netCost(c).toFixed(2) : "No expenses recorded"}</p></section>
 <div class="actions certtools"><button data-create="objective">＋ Objective</button><button data-create="activity" ${a.objectives.length ? "" : "disabled"}>＋ Evidence or activity</button><button data-create="attempt">＋ Exam attempt</button></div>
 <p>Map one activity to several objectives to share evidence. Enter study time once.</p>
 ${["objective", "activity", "attempt"]
   .map(
     (k) =>
       `<h3>${k} history</h3>${
         entries
           .filter((r) => r.kind === k)
           .map(
             (r) =>
               `<button class="certitem" data-entry="${esc(r.id)}">${esc([r.date, r.type, r.title, r.outcome, r.result, r.evidence].filter(Boolean).join(" · "))}</button>`,
           )
           .join("") || "No records yet."
       }`,
   )
   .join("")}`;
  root.querySelector("#return").onclick = () => {
    centerView.selected = null;
    renderCenter();
  };
  root.querySelector("#edit").onclick = () => editor(c);
  root
    .querySelectorAll("[data-entry]")
    .forEach((b) => (b.onclick = () => editor(entries.find((r) => r.id === b.dataset.entry))));
  root
    .querySelectorAll("[data-create]")
    .forEach((b) => (b.onclick = () => editor(defaults[b.dataset.create])));
}
function editor(r) {
  if (configured && !state.account) return showAccount();
  const generation = state.generation;
  const certs = recordsOf("cert");
  const input = (key, label, type = "text", extra = "") =>
    `<label>${label}<input name="${key}" type="${type}" value="${esc(r[key])}" ${extra}></label>`;
  const number = (k, l, min = 0, max = 10000, step = 0.01, required = true) =>
    input(k, l, "number", `min="${min}" max="${max}" step="${step}" ${required ? "required" : ""}`);
  const select = (k, l, choices) =>
    `<label>${l}<select name="${k}">${selectOptions(choices, r[k])}</select></label>`;
  const dates = (labels) =>
    Object.entries(labels)
      .map(([k, l]) => input(k, l, "date"))
      .join("");
  const strings = (labels) =>
    Object.entries(labels)
      .map(([k, l]) => input(k, l))
      .join("");
  const links = (k, label, items) =>
    `<details ${k === "topics" ? "" : "open"}><summary>${label}</summary>${items.map((item) => `<label class="check"><input type="checkbox" name="${k}" value="${esc(item.id)}" ${r[k]?.includes(item.id) ? "checked" : ""}>${esc(item.title)}</label>`).join("")}</details>`;
  let fields = "";
  if (r.kind === "cert") {
    fields = `<div class="pair">${input("provider", "Provider", "text", "required")}${input("technology", "Technology", "text", "required")}
 ${select("priority", "Priority", certPriorities)}${select("activation", "Activation", activationStates)}
 ${number("year", "Planning year", 2027, 2100, 1)}${input("window", "Target window")}
 ${dates({ start: "Preparation start", end: "Preparation end", proposed: "Proposed exam from", through: "Proposed exam until", booked: "Confirmed exam", renewal: "Renewal review", issued: "Issue date", expiry: "Expiration" })}
 ${number("extra", "Additional hours")}${number("overlap", "Shared core hours")}</div>
 ${links("topics", "Roadmap links", state.rows)}
 <details><summary>Personal readiness criteria</summary>
 <div class="pair">${number("threshold", "Mock threshold %", 1, 100)}${number("mocks", "Timed mocks required", 0, 100, 1)}${number("practical", "Validated assessments", 1, 100, 1)}
 ${select("prereq", "Prerequisites", ["Unverified", "Pending", "Met", "None"])}
 ${select("direct", "Prefer direct Associate", ["No", "Yes"])}${select("experienceConfirmed", "Work experience confirmed", ["No", "Yes"])}</div></details>
 <details><summary>Official information and learning links</summary>
 ${strings({ level: "Level", code: "Exam code", examVersion: "Exam version", availability: "Availability", prerequisites: "Official prerequisites", experience: "Recommended experience", skills: "Skills", resources: "Learning resources", projects: "Projects", linkedLabs: "Practical labs", renewalRules: "Renewal requirements" })}
 ${input("official", "Official URL", "url")}${input("syllabus", "Syllabus URL", "url")}${input("credential", "Credential URL", "url")}${dates({ verified: "Last verification" })}</details>
 <details><summary>Certification expenses</summary><div class="pair">
 ${input("currency", "Currency", "text", 'pattern="[A-Z]{3}" required')}
 ${Object.entries({
   fee: "Exam fee",
   practiceCost: "Practice exams",
   courses: "Courses",
   labs: "Lab expenses",
   discount: "Discounts",
   refund: "Reimbursed",
 })
   .map(([k, l]) => number(k, l, 0, 1e8, 0.01, false))
   .join("")}
 ${select("eligible", "Eligible", ["Unknown", "Yes", "No"])}${select("reimbursement", "Reimbursement", ["None", "Pending", "Partial", "Paid", "Rejected"])}</div></details>`;
  } else if (r.kind === "scenario") fields = links("members", "Preview only", certs);
  else if (r.kind === "objective")
    fields =
      number("weight", "Relative weight", 0.01) +
      input("date", "Due date", "date") +
      select("required", "Require validation", ["Yes", "No"]) +
      select("independent", "Independent work required", ["Yes", "No"]);
  else if (r.kind === "attempt")
    fields =
      input("date", "Actual exam date", "date", "required") +
      select("result", "Result", ["Pending", "Passed", "Failed"]) +
      input("score", "Score or feedback");
  else
    fields = `${input("date", "Activity date", "date", "required")}
 ${select("type", "Activity type", ["Skill", "Learning topic", "Lab", "Coding exercise", "Troubleshooting", "Project milestone", "Practical assessment", "Interview question", "Timed mock"])}
 ${select("outcome", "Outcome", ["Planned", "Completed", "Deferred"])}
 ${number("hours", "Actual hours", 0, 1000)}${number("score", "Score % (assessments and mocks)", 0, 100, 0.01, false)}
 ${select("independent", "Independent", ["No", "Yes"])}${select("validation", "Validation", ["Pending", "Validated"])}
 ${input("evidence", "Evidence or reference")}${select("source", "Time allocation", ["Core", "Exam specific"])}
 <label>Charge extra hours to<select name="charged">${certs.map((c) => `<option value="${esc(c.id)}" ${c.id === r.charged ? "selected" : ""}>${esc(c.title)}</option>`).join("")}</select></label>
 ${links("topics", "Roadmap links", state.rows)}
 ${links(
   "links",
   "Certification objectives",
   recordsOf("objective").map((o) => ({
     ...o,
     title: (certs.find((c) => c.id === o.cert)?.title || "") + " · " + o.title,
   })),
 )}`;
  modal(
    (r.id ? "Edit " : "New ") + (r.kind === "cert" ? "certification" : r.kind),
    `<form id="certform">
 ${input("title", "Name", "text", "required maxlength=200")}${fields}
 <label>Notes<textarea name="notes" maxlength="4000">${esc(r.notes)}</textarea></label>
 <button class="primary">Save ${r.kind === "cert" ? "certification" : r.kind}</button></form>`,
  );
  const form = dialog.querySelector("#certform");
  const error = dialog.querySelector("#error");
  form.onsubmit = async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const next = {
      ...r,
      ...Object.fromEntries(data),
      id: r.id || crypto.randomUUID(),
      version: r.version || 0,
    };
    const save = form.querySelector("button");
    try {
      for (const el of form.querySelectorAll("[type=number]"))
        if (el.value !== "") next[el.name] = Number(el.value);
      for (const key of ["links", "members", "topics"])
        if (Array.isArray(r[key])) next[key] = data.getAll(key);
      if (!next.title.trim()) throw Error("Enter a name.");
      if (next.kind === "cert") {
        for (const [a, b] of [
          ["start", "end"],
          ["proposed", "through"],
          ["issued", "expiry"],
        ])
          if (next[a] && next[b] && next[a] > next[b]) throw Error("End date precedes start.");
        if (
          activeCert(next) &&
          next.priority !== "Primary" &&
          (!activeCert(r) ||
            r.year !== next.year ||
            r.priority !== next.priority ||
            r.extra !== next.extra)
        ) {
          const work = capacity([
            ...certs.filter((c) => c.id !== next.id && c.year === next.year && activeCert(c)),
            next,
          ]);
          if (
            work.left < 0 &&
            !confirm(
              "This plan exceeds personal capacity by " +
                work.extra +
                " hours. Defer this optional commitment unless you can free time. Activate anyway?",
            )
          )
            return;
        }
      }
      if (next.kind === "activity") {
        if (!next.links.length) throw Error("Select at least one objective.");
        if (
          next.source === "Exam specific" &&
          !recordsOf("objective").some((o) => next.links.includes(o.id) && o.cert === next.charged)
        )
          throw Error("Choose an allocation linked to one selected objective.");
        if (
          next.outcome === "Completed" &&
          ["Practical assessment", "Timed mock"].includes(next.type) &&
          next.score === ""
        )
          throw Error("Enter the assessment score.");
        if (next.validation === "Validated" && !next.evidence.trim())
          throw Error("Validation requires evidence.");
      }
      save.disabled = true;
      await persistCert(next, generation);
      if (dialog.contains(form)) {
        dialog.close();
        if (next.kind === "cert") {
          centerView.selected = next.id;
          renderCenter();
        }
        notify("Saved " + next.title);
      }
    } catch (err) {
      error.textContent = err.message;
      error.scrollIntoView({ block: "nearest" });
    } finally {
      save.disabled = false;
    }
  };
}
