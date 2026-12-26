let learningDB;
async function readLearning(account) {
  try {
    let records = [];
    if (account)
      records = await cloudRows(() =>
        client.from("forge_learning").select("*").eq("owner", account.id).order("id"),
      );
    else if (db) {
      learningDB ??= await localDatabase("skillforge-learning");
      records = await localRead("items", undefined, learningDB);
    }
    return new Map(records.map((r) => [r.id, { ...r.payload, id: r.id, version: r.version }]));
  } catch (e) {
    return { error: e.message };
  }
}
const learningRecords = () => (state.learning instanceof Map ? [...state.learning.values()] : []);
async function saveLearning(record, generation) {
  if (generation !== state.generation) throw Error("Account changed.");
  const { id, version = 0, ...payload } = record;
  if (state.account) {
    const owner = state.account.id;
    const row = { id, owner, version: version + 1, payload };
    const table = client.from("forge_learning");
    const { data, error } = await (
      version
        ? table.update(row).eq("owner", owner).eq("id", id).eq("version", version)
        : table.insert(row)
    ).select("id");
    if (error && error.code !== "23505") throw error;
    if (!data?.length)
      throw Error("Another device updated this item. Copy your notes before reopening.");
  } else if (learningDB && !configured) await localSave({ id, version, payload }, learningDB);
  else throw Error("Storage not available.");
  await refresh();
}
const symbols = {
  skills: "M3 21V12h4v9zm7 0V7h4v14zm7 0V3h4v18z",
  network: "M12 4v7M4 17v-6h16v6M12 11v6M9 2h6v4H9zM1 17h6v5H1zM9 17h6v5H9zM17 17h6v5h-6z",
  architecture: "M3 5h18v5H3zM3 14h18v5H3zM6 7h2M6 16h2",
  clouds: "M7 19a5 5 0 1 1 0-10 6 6 0 0 1 12 2 4 4 0 0 1 0 8z",
  platform: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  ai: "M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3",
  roadmap: "M4 20V4l6 3 5-3 5 3v14l-5-3-5 3zM10 7v14M15 4v14",
  curriculum: "M2 4l10 3 10-3v15l-10 3-10-3zM12 7v15",
  sessions: "M12 2a10 10 0 1 0 .01 0M12 6v6l5 3",
  labs: "M8 3h8M10 3v7L3 21h18l-7-11V3M8 15h8",
  coverage: "M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18",
  certifications: "M12 2a7 7 0 1 0 .01 0M8 15l-2 7 6-3 6 3-2-7",
};
function mark(key) {
  return symbols[key]
    ? `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path d="${symbols[key]}"/></svg>`
    : `<img class="techlogo" width="32" height="32" src="./assets/logos/${key}.svg" alt="">`;
}
const monthLogo = (i) =>
  i === 11 ? mark("certifications") : domainLogo(syllabus.annual[i].domain);
const domainLogo = (id) => mark(curriculum[id - 1]?.logo || "curriculum");
function certLogo(c) {
  return mark(
    {
      pca: "prometheus",
      cgoa: "argocd",
      tf: "terraform",
      vault: "vault",
      actions: "githubactions",
      foundations: "github",
      azure: "azure",
      gcp: "googlecloud",
    }[c.id] ||
      { CNCF: "kubernetes", AWS: "amazonwebservices", "Red Hat": "redhat" }[c.provider] ||
      "certifications",
  );
}
function workspaceNav(key) {
  return `<div class="workspaceNav">${Object.entries({
    roadmap: "Roadmap",
    curriculum: "Curriculum",
    skills: "Skills",
    sessions: "Study log",
    labs: "Labs",
    coverage: "Exam mapping",
  })
    .map(
      ([id, name]) =>
        `<a href="#${id}" ${id === key ? 'aria-current="page"' : ""}>${mark(id)}${name}</a>`,
    )
    .join(
      "",
    )}</div>${state.learning?.error ? '<p role="alert">Learning data unavailable. Check learning.sql and reload.</p>' : ""}`;
}
const sessions = () =>
  learningRecords().filter((r) => r.kind === "session" && r.status === "Completed");
const loggedHours = (i) =>
  sumBy(
    sessions().filter((r) => monthOf(r) === i),
    "minutes",
  ) / 60;
const hoursText = (h) => Number(h.toFixed(1));
function dashboardCharts(overview) {
  const completed = learningRecords().filter((r) => r.status === "Completed");
  const total = sumBy(sessions(), "minutes") / 60;
  const max = Math.max(24, ...syllabus.annual.map((_, i) => loggedHours(i)));
  const allocation = [
    ["Concepts", 30, "#3975dc"],
    ["Coding", 30, "#7955d8"],
    ["CLI & review", 30, "#099798"],
    ["Implementation", 120, "#2550b7"],
    ["Troubleshooting", 60, "#e47e22"],
    ["Assessment", 30, "#da547d"],
    ["Interview prep", 30, "#169963"],
  ];
  let offset = 0;
  return `<div class="charts">
 <section class="graph"><div class="flex"><div><h2>Monthly study hours</h2><p>${hoursText(total)} h logged · 242 h planned</p></div><a class="loglink" href="#sessions">Log time ↗</a></div>
 <div class="plot">${syllabus.annual.map((m, i) => `<button class="hourBar q${Math.floor(i / 3)}" data-bar="${i}" aria-label="${monthNames[i]} · ${m.hours} planned, ${hoursText(loggedHours(i))} logged" title="${m.title} · ${hoursText(loggedHours(i))} / ${m.hours} h"><span class="pairbars"><i style="height:${(100 * m.hours) / max}%"><b>${m.hours}</b></i><i class="logged" style="height:${(100 * loggedHours(i)) / max}%"></i></span>${monthNames[i].slice(0, 3)}</button>`).join("")}</div>
 <div class="chartlegend">${["Q1", "Q2", "Q3", "Q4", "Logged"].map((q, i) => `<small class="q${i}">${q}</small>`).join("")}</div></section>
 <section class="graph"><h2>Weekly allocation</h2><p>Baseline · 44 productive weeks</p>
 <div class="mix"><svg viewBox="0 0 120 120" role="img" aria-label="330 planned minutes per week">${allocation
   .map(([name, n, color]) => {
     const ring = `<circle cx="60" cy="60" r="49" fill="none" stroke="${color}" stroke-width="15" pathLength="330" stroke-dasharray="${n - 1} 330" stroke-dashoffset="-${offset}" transform="rotate(-90 60 60)"><title>${name} · ${n} min</title></circle>`;
     offset += n;
     return ring;
   })
   .join(
     "",
   )}<text x="60" y="59" text-anchor="middle" font-size="20" font-weight="750" fill="currentColor">5.5 h</text><text x="60" y="74" text-anchor="middle" fill="currentColor" font-size="10">per week</text></svg>
 <div>${allocation.map(([name, n, color]) => `<small style="--tone:${color}">${name}<b>${n}m</b></small>`).join("")}</div></div></section>
 ${overview}</div>
 <div class="trackerRow">${[
   ["curriculum", "Topics completed", completed.filter((r) => r.kind === "topic").length],
   ["labs", "Practical labs", completed.filter((r) => r.kind === "lab").length + " / 40"],
   ["sessions", "Study sessions", sessions().length],
   ["coverage", "Exam pathways", new Set(alignment.map((r) => r.cert)).size],
 ]
   .map(
     ([id, label, n], i) =>
       `<a class="q${i}" href="#${id}">${mark(id)}<span><small>${label}</small><b>${n}</b></span></a>`,
   )
   .join("")}</div>`;
}
function monthlyPlan() {
  const m = syllabus.annual[view.month],
    h = loggedHours(view.month);
  return `<details class="sequence" ${view.period === "Month" ? "open" : ""}><summary>${monthNames[view.month]} · ${m.title} · ${hoursText(h)} / ${m.hours} h ${h > m.hours ? "· Over allocation" : ""}</summary>
 <div class="phases">${m.groups.map((list, i) => `<div><b>${m.groups.length === 1 ? "Focus" : "Week " + (i + 1)}</b><p>${list.join(" · ")}</p></div>`).join("")}</div>
 <p>Suggested study dates · ${m.studyDays.map((d) => Number(d.slice(-2))).join(", ")} ${monthNames[view.month]}</p><a href="#curriculum" id="exploreMonth">Explore topics →</a></details>`;
}
function bindDashboard(main) {
  main.querySelectorAll("[data-bar]").forEach(
    (b) =>
      (b.onclick = () => {
        main.querySelector('[data-month="' + b.dataset.bar + '"]').click();
        document.querySelector(".sequence").scrollIntoView({ block: "center" });
      }),
  );
  const explore = main.querySelector("#exploreMonth");
  if (explore)
    explore.onclick = () => {
      filters.domain = String(syllabus.annual[view.month].domain);
      filters.month = "";
      filters.query = "";
    };
}

const filters = { domain: "", month: "", priority: "", cert: "", query: "" };
const savedItem = (r) => state.learning?.get?.(r.id) || r;
const topicsFor = (m) => [
  ...m.topics.map(savedItem),
  ...learningRecords().filter((r) => r.module === m.id && r.custom),
];
const examName = (id) => certSeed.find((r) => r.id === id)?.title || id;
const choices = (arr, selected) =>
  arr
    .map(
      ([id, name]) =>
        `<option value="${esc(id)}" ${String(id) === selected ? "selected" : ""}>${esc(name)}</option>`,
    )
    .join("");
function learningPage() {
  const key = location.hash.slice(1);
  const main = document.querySelector("main");
  main.innerHTML = `<div class="flex heading"><div><div class="kicker">DevOps SkillForge / 2027</div><h1>${{ curriculum: "Curriculum Explorer", skills: "Skills matrix", labs: "Practical labs", sessions: "Study log", coverage: "Certification coverage" }[key]}</h1></div><div class="actions"><span id="sync">${esc(state.mode)}</span><a class="certlink" href="#certifications">Certifications →</a><button id="learnExport">Export JSON</button></div></div>${workspaceNav(key)}<div id="learnBody"></div>`;
  main.querySelector("#learnExport").onclick = () =>
    download("json", JSON.stringify({ schema: "learning-1", records: learningRecords() }, null, 2));
  const root = main.querySelector("#learnBody");
  if (key === "sessions") {
    root.innerHTML = `<div class="flex"><h2>Personal study · ${hoursText(sumBy(sessions(), "minutes") / 60)} h</h2><div class="actions"><button id="capacitySettings">Capacity</button><button class="primary" id="logSession">＋ Log time</button></div></div><p>Each session contributes once to monthly hours. Certification activity and workplace time stay separate.</p>
 ${
   learningRecords()
     .filter((r) => r.kind === "session")
     .sort((a, b) => b.date.localeCompare(a.date))
     .map(
       (r) =>
         `<button class="studyrow" data-session="${esc(r.id)}">${domainLogo(r.domain)} <strong>${esc(r.title)}</strong>${esc(r.date)} · ${Number(r.minutes)} min · ${esc(r.status)}</button>`,
     )
     .join("") ||
   '<p class="empty">No sessions yet. Log your first study session to update the chart.</p>'
 }`;
    const cka = state.center?.records?.find((r) => r.id === "cka");
    if (cka) {
      const passes = assess(cka, state.center.records, todayKey()).mocks.filter(
        (a) => a.score >= 80,
      ).length;
      root.insertAdjacentHTML(
        "beforeend",
        "<p>CKA readiness · " +
          passes +
          " timed mocks at 80% or higher against a target of two.</p>",
      );
    }
    root.querySelector("#capacitySettings").onclick = technicalCapacity;
    root.querySelector("#logSession").onclick = () =>
      studyEditor({
        kind: "session",
        title: "",
        minutes: 30,
        date: now.getFullYear() === 2027 ? todayKey() : syllabus.annual[view.month].studyDays[0],
        domain: syllabus.annual[view.month].domain,
        status: "Completed",
      });
    root
      .querySelectorAll("[data-session]")
      .forEach((b) => (b.onclick = () => studyEditor(state.learning.get(b.dataset.session))));
    return;
  }
  if (key === "skills") return skillMatrix(root);
  if (key === "coverage") return coverageMatrix(root);
  const labs = key === "labs";
  root.innerHTML = `<div class="actions explorer"><input id="topicQuery" type="search" aria-label="Search curriculum" placeholder="Search topics or commands" value="${esc(filters.query)}">
 <select aria-label="Technology" data-select="domain"><option value="">All technologies</option>${choices(
   curriculum.map((d) => [d.id, d.name]),
   filters.domain,
 )}</select>
 ${
   labs
     ? ""
     : `<select aria-label="Priority" data-select="priority"><option value="">Priority</option>${selectOptions(priorities, filters.priority)}</select>
 <select aria-label="Month" data-select="month"><option value="">All months</option>${choices(
   monthNames.map((n, i) => [i + 1, n]),
   filters.month,
 )}</select>
 <select aria-label="Certification" data-select="cert"><option value="">All exams</option>${choices(
   certSeed.map((c) => [c.id, c.title]),
   filters.cert,
 )}</select>`
 }
 <button id="clearFilters">Reset</button></div>
 <p>${labs ? "Use disposable personal labs. Record your results and verification evidence." : "Reference catalog · Select a domain to browse modules. Only the monthly roadmap is scheduled."}</p>
 <div id="tree"></div>`;
  const tree = root.querySelector("#tree");
  const draw = () => {
    const search = filters.query.toLowerCase().trim();
    const matches = (text) => text.toLowerCase().includes(search);
    if (labs) {
      const results = syllabus.labs.filter(
        (l) =>
          (!filters.domain || l.domain === Number(filters.domain)) && matches(l.id + " " + l.title),
      );
      tree.innerHTML =
        results
          .map(
            (l) =>
              `<button data-lab="${l.id}" class="studyrow">${domainLogo(l.domain)}<small>${l.id}</small><strong>${esc(l.title)}</strong>${tag(savedItem(l).status || "Not started")}</button>`,
          )
          .join("") || "<p>No matching labs</p>";
      tree.querySelectorAll("[data-lab]").forEach(
        (b) =>
          (b.onclick = () =>
            studyEditor({
              kind: "lab",
              minutes: 60,
              ...savedItem(syllabus.labs.find((l) => l.id === b.dataset.lab)),
            })),
      );
      return;
    }
    const open = new Set([...tree.querySelectorAll("details[open]")].map((el) => el.id));
    const actions = new Map();
    tree.innerHTML =
      curriculum
        .map((d) => {
          if (
            (filters.domain && d.id !== Number(filters.domain)) ||
            (filters.month && d.month !== Number(filters.month)) ||
            (filters.priority && d.priority !== filters.priority)
          )
            return "";
          let count = 0,
            done = 0;
          const groups = d.modules
            .map((m, index) => {
              if (
                filters.cert &&
                !alignment.some((r) => r.cert === filters.cert && r.links.includes(m.id))
              )
                return "";
              const topics = topicsFor(m).filter((t) =>
                matches([d.name, m.title, m.id, ...m.commands, t.title, t.notes || ""].join(" ")),
              );
              if (!topics.length) return "";
              count += topics.length;
              const finished = topics.filter((t) => t.status === "Completed").length;
              done += finished;
              actions.set(m.id, () =>
                studyEditor(
                  {
                    title: "",
                    kind: "topic",
                    custom: true,
                    minutes: 15,
                    module: m.id,
                    domain: d.id,
                  },
                  m,
                  d,
                ),
              );
              topics.forEach((t) =>
                actions.set(t.id, () =>
                  studyEditor({ kind: "topic", module: m.id, domain: d.id, ...t }, m, d),
                ),
              );
              return `<details id="${m.id}" ${open.has(m.id) || search ? "open" : ""}><summary>${esc(m.id + " · " + m.title)} <small>${finished}/${topics.length}</small></summary>
 ${index ? `<small>Suggested sequence · ${d.modules[index - 1].id} → ${m.id}</small>` : ""}
 ${m.commands.length ? `<p><code>${esc(m.commands.join(" · "))}</code></p>` : ""}
 <div class="topicbuttons">${topics.map((t) => `<button data-topic="${esc(t.id)}" class="topicPill s${Math.max(0, statuses.indexOf(t.status))}">${domainLogo(d.id)} ${esc(t.title)} · ${Number(t.minutes)}m ${t.status && t.status !== "Not started" ? " · " + esc(t.status) : ""}</button>`).join("")}<button data-topic="${m.id}">＋ Topic</button></div></details>`;
            })
            .join("");
          return count
            ? `<details id="domain${d.id}" class="domain" ${open.has("domain" + d.id) || filters.domain || search ? "open" : ""}><summary>${domainLogo(d.id)}<b>${esc(d.name)}</b><small>${d.priority} · ${monthNames[d.month - 1] || "Flexible"}</small><span>${done} / ${count}</span><progress value="${done}" max="${count}" aria-label="Topics completed"></progress></summary>${groups}</details>`
            : "";
        })
        .join("") || "<p>No matching topics. Reset filters to see all domains.</p>";
    tree
      .querySelectorAll("[data-topic]")
      .forEach((b) => (b.onclick = actions.get(b.dataset.topic)));
  };
  root.querySelector("#clearFilters").onclick = () => {
    Object.keys(filters).forEach((k) => (filters[k] = ""));
    learningPage();
  };
  root.querySelector("#topicQuery").oninput = (e) => {
    filters.query = e.target.value;
    draw();
  };
  root.querySelectorAll("[data-select]").forEach(
    (s) =>
      (s.onchange = () => {
        filters[s.dataset.select] = s.value;
        draw();
      }),
  );
  draw();
}
function studyEditor(r, m, d) {
  if (configured && !state.account) return showAccount();
  const generation = state.generation;
  const session = r.kind === "session";
  const field = (key, label, type = "text") =>
    `<label>${label}<input type="${type}" name="${key}" value="${esc(r[key])}"></label>`;
  const mapped = m ? alignment.filter((a) => a.links.includes(m.id)) : [];
  modal(
    session ? "Study session" : r.kind === "lab" ? "Lab record" : "Learning objective",
    `
 <form id="learningForm">
 ${m ? `<small>${esc(d.name + " / " + m.id + " / " + m.title)}</small>` : ""}
 <label>Title<input name="title" maxlength="220" required value="${esc(r.title)}"></label>
 <div class="pair"><label>${session ? "Actual" : "Estimated"} minutes<input type="number" name="minutes" required min="1" max="${session ? 1440 : 525600}" value="${Number(r.minutes)}"></label><label>Status<select name="status">${selectOptions(statuses, r.status || statuses[0])}</select></label></div>
 ${
   session
     ? `<div class="pair"><label>Study date<input name="date" type="date" required min="2027-01-01" max="2027-12-31" value="${esc(r.date)}"></label><label>Technology<select name="domain">${choices(
         curriculum.map((t) => [t.id, t.name]),
         String(r.domain),
       )}</select></label></div>`
     : `<p>${esc(r.objective || "Describe the approach, demonstrate the result and verify it independently.")}</p>
 ${field("review", "Last reviewed", "date")}${field("revision", "Next review", "date")}${field("resource", "Resource URL", "url")}${field("evidence", "Evidence or verification notes")}`
 }
 <label>Notes<textarea name="notes" maxlength="5000">${esc(r.notes)}</textarea></label>
 ${
   m
     ? `<details><summary>Related practice and mapping</summary><p>${esc(
         syllabus.labs
           .filter((l) => l.domain === d.id)
           .map((l) => l.id + " " + l.title)
           .join(" · ") || "No domain labs yet",
       )}</p><p>${esc(mapped.map((a) => a.cert.toUpperCase() + " · " + a.title).join(" / ") || "No provisional mappings")}</p><p>Interview prompt · How would you demonstrate ${esc(r.title || m.title)} and check the result?</p></details>`
     : ""
 }
 <button class="primary">Save record</button></form>`,
  );
  const form = dialog.querySelector("form");
  form.onsubmit = async (e) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    const button = form.querySelector("button");
    try {
      button.disabled = true;
      if (!values.title.trim()) throw Error("Enter a title.");
      await saveLearning(
        {
          ...r,
          ...values,
          domain: Number(values.domain || r.domain),
          minutes: Number(values.minutes),
          id: r.id || crypto.randomUUID(),
        },
        generation,
      );
      if (dialog.contains(form)) dialog.close();
      notify("Learning record saved");
    } catch (err) {
      dialog.querySelector("#error").textContent = err.message;
    } finally {
      button.disabled = false;
    }
  };
}

const guides = {
  cka: {
    version: "CKA",
    weights: [25, 15, 20, 10, 30],
    url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf",
  },
  saa: {
    version: "SAA-C03",
    weights: [30, 26, 24, 20],
    url: "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html",
  },
  actions: {
    version: "GH-200",
    url: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/gh-200",
  },
  foundations: {
    version: "GH-900",
    url: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/gh-900",
  },
  tf: {
    version: "004",
    url: "https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-review-004",
  },
  rhcsa: {
    version: "EX200",
    url: "https://www.redhat.com/en/services/training/ex200-red-hat-certified-system-administrator-rhcsa-exam",
  },
};
function coverageMatrix(root) {
  const modules = curriculum.flatMap((d) => d.modules);
  const rows = alignment.map((row) => {
    const topics = row.links.flatMap((id) => modules.find((m) => m.id === id)?.topics || []);
    const completed = topics.filter((t) => savedItem(t).status === "Completed").length;
    const labs = row.links.filter((id) => id.startsWith("LAB"));
    return { ...row, topics, completed, labs };
  });
  root.innerHTML = `<div class="flex"><select id="examMap" aria-label="Exam">${choices(
    certSeed.map((c) => [c.id, c.title]),
    "cka",
  )}</select><button id="matrixCSV">Export matrix CSV</button></div><div id="matrix"></div>`;
  const select = root.querySelector("#examMap");
  function draw() {
    const guide = guides[select.value];
    const cert = certSeed.find((c) => c.id === select.value);
    root.querySelector("#matrix").innerHTML =
      `<p>Module links are provisional. Topic completion is separate from practical exam readiness.</p>
 <section class="graph"><div class="flex"><h2 class="certname">${certLogo(cert)} ${esc(cert.title)}</h2>${guide ? `<a class="back" href="${guide.url}" target="_blank" rel="noopener">${guide.version} guide ↗</a>` : "Verification pending"}</div>
 ${guide?.weights ? "<p>Published domain weights · checked 26 Dec 2026</p>" : ""}
 ${rows
   .filter((r) => r.cert === select.value)
   .map(
     (
       r,
       i,
     ) => `<details class="maprow q${i % 4}"><summary>${esc(r.title)} ${guide?.weights ? " · " + guide.weights[i] + "% exam weight" : ""}
 <span>${r.completed} / ${r.topics.length} topics</span>
 ${guide?.weights ? `<div class="weight"><i style="width:${guide.weights[i]}%"></i></div>` : ""}</summary><p>${esc(r.notes.join(" · "))}</p>
 <div class="topicbuttons">${r.links.map((id) => `<button data-module="${esc(id)}">${esc(id)} ${esc(modules.find((m) => m.id === id)?.title || "Lab")}</button>`).join("")}</div></details>`,
   )
   .join("")}</section>`;
    root.querySelectorAll("[data-module]").forEach(
      (b) =>
        (b.onclick = () => {
          Object.keys(filters).forEach((k) => (filters[k] = ""));
          filters.query = b.dataset.module;
          location.hash = filters.query.startsWith("LAB") ? "labs" : "curriculum";
        }),
    );
  }
  select.onchange = draw;
  draw();
  root.querySelector("#matrixCSV").onclick = () => {
    const csv = [
      [
        "Certification",
        "Exam version",
        "Objective group",
        "Curriculum topic",
        "Lab",
        "Assessment",
        "Coverage type",
        "Verification status",
      ],
    ];
    for (const r of rows)
      for (const t of r.topics)
        csv.push([
          examName(r.cert),
          guides[r.cert]?.version || "",
          r.title,
          t.id + " " + t.title,
          r.labs.join(" "),
          "",
          ["azure", "gcp"].includes(r.cert) ? "Supporting" : "Partial",
          "Provisional",
        ]);
    download(
      "csv",
      csv
        .map((line) => line.map((v) => '"' + v.replaceAll('"', '""') + '"').join(","))
        .join("\r\n"),
    );
  };
}
const levelGuide = [
  "No exposure",
  "Explain concepts",
  "Guided practice",
  "Independent implementation",
  "Diagnose independently and explain root cause",
  "Design, optimize and mentor",
];
function skillMatrix(root) {
  const targets = [4, 3, 4, 3, 3, 4, 3, 4, 4, 3, 3, 3, 3, 1, 2, 2, 1, 2, 3, 1, 1, 1];
  const skills = curriculum.map((d, i) => ({
    name: { 6: "Jenkins", 15: "Prometheus", 17: "Vault", 20: "Multi-cloud" }[d.id] || d.name,
    logo: d.logo,
    target: targets[i],
  }));
  skills.push(
    { name: "Groovy", logo: "groovy", target: 3 },
    { name: "Grafana", logo: "grafana", target: 2 },
    { name: "Hybrid cloud", logo: "clouds", target: 1 },
  );
  const assessments = learningRecords()
    .filter((r) => r.kind === "skill")
    .sort((a, b) => b.date.localeCompare(a.date) || b.created - a.created);
  const cells = (n, color) =>
    `<span class="levelcells">${[1, 2, 3, 4, 5].map((v) => `<i class="${v <= n ? color : ""}"></i>`).join("")}<strong>${Number.isInteger(n) ? "L" + n : "—"}</strong></span>`;
  root.innerHTML = `<div class="graph"><h2>Competency heatmap</h2><p>Blue · self-assessed &nbsp; Green · validated with evidence &nbsp; Violet · target. A dash means unassessed.</p>
 <details><summary>Level guide</summary>${levelGuide.map((s, i) => `<p>L${i} · ${s}</p>`).join("")}</details>
 ${skills
   .map((s, i) => {
     const rows = assessments.filter((r) => r.title === s.name);
     return `<button class="skillrow" data-skill="${i}"><span>${mark(s.logo)} ${s.name}</span><span>Self ${cells(rows[0]?.self, "self")}</span><span>Validated ${cells(rows.find((r) => r.evidence)?.level, "verified")}</span><span>Target ${cells(rows[0]?.target ?? s.target, "goal")}</span></button>`;
   })
   .join("")}</div>`;
  root.querySelectorAll("[data-skill]").forEach(
    (b) =>
      (b.onclick = () => {
        if (configured && !state.account) return showAccount();
        const generation = state.generation;
        const skill = skills[Number(b.dataset.skill)];
        const rows = assessments.filter((r) => r.title === skill.name);
        const options = levelGuide.map((t, i) => [i, "L" + i + " · " + t]);
        modal(
          skill.name + " assessment",
          `<form id="skillform">
 <label>Practice date<input type="date" name="date" required value="${todayKey()}"></label>
 <label>Self assessment<select name="self">${choices(options, String(rows[0]?.self ?? 0))}</select></label>
 <label>Target<select name="target">${choices(options, String(rows[0]?.target ?? skill.target))}</select></label>
 <label>Validated level<select name="level"><option value="">No assessment evidence</option>${choices(options, "")}</select></label>
 <label>Evidence for the selected level<textarea name="evidence" maxlength="2000"></textarea></label>
 <button class="primary">Record assessment</button></form>
 <h3>Assessment history</h3>${rows.map((a) => `<p>${esc(a.date)} · Self L${Number(a.self)} · ${a.evidence ? "Validated L" + Number(a.level) + " · " + esc(a.evidence) : "Self-assessment only"}</p>`).join("") || "No assessments yet"}`,
        );
        dialog.querySelector("form").onsubmit = async (e) => {
          e.preventDefault();
          const form = e.target;
          const v = Object.fromEntries(new FormData(form));
          const save = form.querySelector("button");
          try {
            if ((v.level !== "") !== Boolean(v.evidence.trim()))
              throw Error(
                "Record both a validated level and assessment evidence, or leave both empty.",
              );
            save.disabled = true;
            await saveLearning(
              {
                kind: "skill",
                title: skill.name,
                id: crypto.randomUUID(),
                date: v.date,
                created: Date.now(),
                self: Number(v.self),
                target: Number(v.target),
                level: v.level === "" ? null : Number(v.level),
                evidence: v.evidence.trim(),
                status: "Completed",
                minutes: 0,
              },
              generation,
            );
            if (dialog.contains(form)) dialog.close();
          } catch (err) {
            dialog.querySelector("#error").textContent = err.message;
          } finally {
            save.disabled = false;
          }
        };
      }),
  );
}

// Read the existing availability and workplace records only when this panel opens.
async function technicalCapacity() {
  const generation = state.generation;
  const result = await capacityStore.read(state.account);
  if (generation !== state.generation) return;
  if (result.error) return notify("Capacity records unavailable. Check storage and sign-in.");
  const rows = result.data;
  const budget = rows["technical-capacity"] || {
    kind: "plan",
    id: "technical-capacity",
    version: 0,
    hours: rows.plan?.config?.technical ?? 5.5,
  };
  const logs = Object.values(rows)
    .filter((r) => r.track === "Workplace")
    .sort((a, b) => b.date.localeCompare(a.date));
  function editor(r) {
    const limit = r.id === budget.id;
    modal(
      limit ? "Technical capacity" : "Workplace session",
      '<form id="capacityForm">' +
        (limit
          ? '<label>Personal hours per week<input type="number" name="hours" required min="0" max="5.5" step="0.5" value="' +
            Number(r.hours) +
            '"></label><p>Home applies the on-call and availability limits. Existing milestones stay unchanged.</p>'
          : '<label>Activity<input name="title" required maxlength="200" value="' +
            esc(r.title) +
            '"></label><label>Date<input name="date" type="date" required max="' +
            todayKey() +
            '" value="' +
            esc(r.date) +
            '"></label><label>Approved minutes<input name="minutes" type="number" min="0" max="1440" required value="' +
            Number(r.minutes) +
            '"></label><label>Interruptions in minutes<input name="interruptions" type="number" min="0" max="1440" required value="' +
            Number(r.interruptions || 0) +
            '"></label>') +
        '<button class="primary">Save</button></form>' +
        (limit
          ? '<div class="flex"><h3>Approved workplace time</h3><div class="actions"><button id="capacityBackup">Export capacity</button><button id="officeLog">Log workplace time</button></div></div>' +
            logs
              .map(
                (r) =>
                  '<button class="studyrow" data-office="' +
                  esc(r.id) +
                  '">' +
                  esc(r.title) +
                  " · " +
                  esc(r.date) +
                  " · " +
                  Number(r.minutes) +
                  " min</button>",
              )
              .join("")
          : ""),
    );
    if (limit) {
      dialog.querySelector("#capacityBackup").onclick = () =>
        download("json", JSON.stringify({ schema: "technical-capacity-1", budget, logs }, null, 2));
      dialog.querySelector("#officeLog").onclick = () =>
        editor({
          id: crypto.randomUUID(),
          kind: "log",
          status: "Completed",
          track: "Workplace",
          area: "log",
          date: todayKey(),
          minutes: 30,
        });
      dialog
        .querySelectorAll("[data-office]")
        .forEach((b) => (b.onclick = () => editor(rows[b.dataset.office])));
    }
    dialog.querySelector("form").onsubmit = async (ev) => {
      ev.preventDefault();
      const form = ev.target;
      const v = Object.fromEntries(new FormData(form));
      for (const input of form.querySelectorAll("input[type=number]"))
        v[input.name] = Number(input.value);
      form.querySelector("button").disabled = true;
      try {
        await capacityStore.save({ ...r, ...v }, generation);
        if (form.isConnected) {
          dialog.close();
          notify("Saved");
        }
      } catch (err) {
        if (form.isConnected) {
          dialog.querySelector("#error").textContent = err.message;
          form.querySelector("button").disabled = false;
        }
      }
    };
  }
  editor(budget);
}
