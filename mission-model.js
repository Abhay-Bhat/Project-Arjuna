const Mission = ((subjects) => {
  const add = (d, n) => new Date(Date.parse(d) + 86400000 * n).toISOString().slice(0, 10);
  const diff = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 86400000);
  const weekday = (d) => (new Date(d).getUTCDay() + 6) % 7;
  const monday = (d) => add(d, -weekday(d));
  const today = () =>
    new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(new Date());
  const sum = (a, f = (x) => x.minutes) => a.reduce((n, x) => n + Number(f(x) || 0), 0);
  const notice =
    "https://upsc.gov.in/uploads/2026/05/Civil-Services-Preliminary-Examination-2026-Notice-E.pdf";
  const calendar = "https://www.upsc.gov.in/examination-calendar/";
  const events = Object.fromEntries(
    [
      ["notice", "Notification", "", "2028-01", "2028-02"],
      ["apply", "Application deadline", "", "2028-01", "2028-02"],
      ["card", "Admit card"],
      ["pre", "Prelims", "2028-05-28", "2028-05", "2028-06"],
      ["result", "Prelims result"],
      ["main", "Mains begins", "2028-08-18", "2028-08", "2028-09"],
      ["written", "Mains result"],
      ["daf", "DAF"],
      ["interview", "Personality test", "", "2029-01", "2029-04"],
      ["final", "Final result", "", "2029-04", "2029-05"],
    ].map(([id, name, estimate = "", from = "", to = ""]) => [
      id,
      {
        id,
        name,
        estimate,
        from,
        to,
        official: null,
        status: estimate || from ? "Estimated" : "Pending",
        precision: estimate ? "day" : from ? "month" : "unknown",
        source: calendar,
        verified: null,
      },
    ]),
  );
  const rules = Object.fromEntries(
    ["P", "C", "A", "B", "E", "M1", "M2", "M3", "M4", "O1", "O2", "PT"].map((id, i) => [
      id,
      {
        marks: i < 2 ? 200 : i < 4 ? 300 : i === 11 ? 275 : 250,
        duration: i < 2 ? 120 : i === 11 ? 0 : 180,
        threshold: [0, 33, 25, 25][i] || 0,
        penalty: i < 2 ? 3 : 0,
      },
    ]),
  );
  const defaults = {
    events,
    rules,
    cycle: 2028,
    rest: 6,
    cap: 18,
    normal: 18,
    technical: 5.5,
    weekend: 6,
    critical: 1,
    weeks: {},
    shortlisted: false,
    profile:
      "IAS preferred · English medium · Kannada qualifying if applicable · Sociology · First attempt in 2028",
    review: "2027-01-17",
    general: "2028-11-17",
    optional: "2027-05-19",
  };
  const byId = Object.fromEntries(subjects.map((s) => [s.id, s]));
  const leaves = [];
  for (const s of subjects) {
    let prior = "";
    const count = Object.values(s.modules).flat().length;
    let n = 0;
    Object.entries(s.modules).forEach(([module, items], i) =>
      items.forEach((title, j) => {
        const parent = s.id + "-" + (i + 1),
          id = parent + "-" + (j + 1);
        const minutes =
          Math.floor(((n + 1) * s.hours * 60) / count) - Math.floor((n * s.hours * 60) / count);
        const method =
          s.id === "geo"
            ? "Draw and label a map or process"
            : s.id === "ethics"
              ? "Justify a decision in a case"
              : s.id === "csat"
                ? "Solve a timed PYQ and explain errors"
                : s.id.startsWith("o")
                  ? "Compare theories with an Indian example and critique"
                  : s.papers.includes("P")
                    ? "Solve a PYQ and explain the distractors"
                    : "Outline an English answer with evidence";
        leaves.push({
          id,
          parent,
          subject: s.id,
          module,
          title,
          papers: s.papers,
          prior,
          minutes,
          mode: s.id === "csat" ? "C" : "B",
          priority: ["eco", "csat"].includes(s.id) ? "Reinforce" : "Core",
          outcome: "Explain " + title + " in the context of " + module + " from memory.",
          task: method + " on " + title + ".",
          resources: s.resources,
        });
        prior = id;
        n++;
      }),
    );
  }
  // Source ranges use printed page numbers. Keys are local aliases in notice order.
  const clauses = [];
  function map(paper, pages, lines) {
    for (const [index, line] of lines.split("|").entries()) {
      const [name, keys] = line.split("=");
      const refs = keys.split(" ");
      const matches = leaves.filter((l) =>
        refs.some((k) => [l.subject, l.parent, l.id].includes(k)),
      );
      const id = paper + "." + (index + 1);
      for (const l of matches) (l.clauses ??= []).push(id);
      clauses.push({
        id,
        paper,
        name,
        refs,
        pages,
        section: paper === "PT" ? "II" : "III",
        year: 2026,
        source: notice,
        checked: "2026-12-26",
        status: "Baseline reviewed",
        attempt: "2028 pending",
        count: matches.length,
      });
    }
  }
  map(
    "P",
    "32",
    "News=ca|Indian history=modern art|Geography=geo|Polity and governance=pol gov|Development=eco society|Ecology=env|Science=sci",
  );
  map(
    "C",
    "32",
    "Reading=csat-5|Communication=csat-6-1|Logic=csat-4|Decisions=csat-6-2|Mental ability=csat-6-3 csat-7|Numbers and data=csat-1 csat-2 csat-3",
  );
  map(
    "A",
    "33",
    "Reading=kn-1-1|Precis=kn-1-2|Usage=kn-1-3|Short essay=kn-1-4|Translation=kn-1-5 kn-1-6",
  );
  map("B", "33", "Reading=en-1-1|Precis=en-1-2|Usage=en-1-3 en-1-4|Short essay=en-1-5");
  map("E", "33", "Argument and expression=essay");
  map(
    "M1",
    "33–34",
    "Culture=art|Modern India=modern|Freedom movements=modern-3 modern-5 modern-6 modern-7|Integration=modern-9|Global history=world|Society=society-1 o2|Women and demography=society-2 society-3 geo-6 o2-14|Globalisation=society-4|Empowerment=society-5 o2-15|Physical geography=geo-1 geo-2 geo-3 geo-4 geo-5|Resources and industry=geo-7 geo-9|Geophysical change=geo-1 geo-8",
  );
  map(
    "M2",
    "34–35",
    "Constitution=pol-1 pol-2 pol-3 pol-4|Federal structure=pol-9 pol-10|Balance of powers=pol-7 pol-13|Comparisons=pol-13|Legislatures=pol-6 pol-8|Executive and courts=pol-5 pol-7 pol-8 pol-11|Election law=pol-11|Constitutional offices=pol-12|Other bodies=pol-12|Policy=gov-2|Development actors=gov-3|Welfare=society-6|Services=society-7|Hunger=society-7 eco-5|Accountability=gov-1 gov-4 gov-5|Civil services=gov-6|Neighbours=ir-2|Diplomacy=ir-1 ir-3 ir-4 ir-5 ir-6|Diaspora=ir-7|Institutions=ir-5",
  );
  map(
    "M3",
    "35–36",
    "Planning and jobs=eco-1 eco-2 eco-5 eco-9|Inclusion=eco-5 eco-9|Budgets=eco-3 eco-10|Farms and distribution=eco-6 geo-7|Food and subsidy policy=eco-6|Processing=eco-7|Land=eco-6 modern-9|Industry=eco-4 eco-8|Infrastructure=eco-8|Investment=eco-8|Science in society=sci-1 sci-6|Indian innovation=sci-7|Technologies and IP=sci-2 sci-3 sci-4 sci-5 sci-8|Conservation=env|Disasters=disaster|Extremism=security-1|External actors=security-2|Networks and financial crime=security-3 security-4 security-5|Borders=security-6|Agencies=security-7",
  );
  map(
    "M4",
    "36–37",
    "Ethics and values=ethics-1 ethics-2|Attitude=ethics-3|Service values=ethics-4|Emotional intelligence=ethics-5|Philosophers=ethics-6|Administrative dilemmas=ethics-7|Probity=ethics-8|Cases=ethics-9",
  );
  map(
    "O1",
    "144–146",
    "Discipline=o1-1|Science=o1-2|Methods=o1-3|Thinkers=o1-4 o1-5 o1-6 o1-7 o1-8 o1-9|Stratification=o1-10|Work=o1-11|Politics=o1-12|Religion=o1-13|Kinship=o1-14|Change=o1-15",
  );
  map(
    "O2",
    "146–148",
    Object.keys(byId.o2.modules)
      .map((k, i) => k + "=o2-" + (i + 1))
      .join("|"),
  );
  map("PT", "31–32", "Personality and awareness=interview ca");

  const topics = Object.fromEntries(leaves.map((l) => [l.id, l]));
  const anchor = (e) => e.official || e.estimate;
  function phases(c) {
    const p = anchor(c.events.pre),
      m = anchor(c.events.main);
    if (!p || !m || p < "2028-01-01" || p > "2028-12-31" || m <= p || m > "2029-12-31")
      throw Error("Choose a 2028 Prelims date followed by Mains.");
    const end = add(p, -113),
      first = end < "2027-12-31" ? end : "2027-12-31";
    return [
      [
        "Foundation",
        "2027-01-01",
        "2027-03-31",
        "Polity, modern history and thinkers · topic tests and recall",
      ],
      ["Core GS", "2027-04-01", "2027-06-30", "Geography, ecology and economy · cumulative review"],
      [
        "Answer writing",
        "2027-07-01",
        first < "2027-09-30" ? first : "2027-09-30",
        "Society, governance, culture and science · timed answers",
      ],
      [
        "First-pass audit",
        "2027-10-01",
        first,
        "IR, security, disaster, world, ethics and essay · audit GS and Sociology",
      ],
      [
        "Residual closure",
        add(first, 1),
        end,
        "Close gaps, consolidate PYQs and practise qualifying languages",
        "pre",
        -113,
      ],
      [
        "Prelims transition",
        add(p, -112),
        add(p, -85),
        "First revision, sectionals and CSAT",
        "pre",
        -112,
      ],
      [
        "Prelims intensive",
        add(p, -84),
        add(p, -29),
        "Mixed PYQs, full mocks and analysis",
        "pre",
        -84,
      ],
      [
        "Final revision",
        add(p, -28),
        add(p, -1),
        "Target errors, logistics and rest · no bulky new sources",
        "pre",
        -28,
      ],
      ["Prelims", p, p, "Examination day", "pre", 0],
      [
        "Mains intensive",
        add(p, 1),
        add(m, -1),
        "Timed papers and feedback · leave only if qualified",
        "main",
        -1,
      ],
      ["Mains", m, m, "Monitor timetable, then recover · DAF only if shortlisted", "main", 0],
    ]
      .map(([title, start, end, evidence, dependency, offset], i) => ({
        title,
        start,
        end,
        evidence,
        dependency,
        offset,
        i,
      }))
      .filter((x) => x.end >= x.start);
  }
  const buffers = [9, 12, 20, 26, 32, 39, 45, 51];
  function capacity(d, c) {
    const w = monday(d),
      num = 1 + Math.floor(diff(w, "2027-01-04") / 7),
      trial = num >= 1 && num <= 2;
    const o = c.weeks[w] || {},
      mode = o.mode || "Normal";
    const normal = w < "2028" ? c.normal : c.cap;
    const up = Math.min(
      normal,
      trial ? 12 : 18,
      mode === "Busy" ? 9 : mode === "Critical" ? c.critical : 18,
    );
    const tech = Math.min(
      c.technical,
      trial ? 2.5 : 5.5,
      mode === "Busy" ? 2 : mode === "Critical" ? 0 : 5.5,
    );
    const p = anchor(c.events.pre),
      m = anchor(c.events.main);
    const limit = add(w, 6) > p && w <= m ? 0 : add(w, 6) >= add(p, -112) && w <= p ? 2 : 5.5;
    const rest = Number(o.rest ?? c.rest),
      day = weekday(d);
    const slot = day === rest ? 6 : day === 6 ? rest : day;
    const available = [150, 150, 150, 150, 120, c.weekend * 60, 0][slot];
    return {
      w,
      num,
      mode,
      trial,
      rest,
      slot,
      buffer: buffers.includes(num),
      up,
      tech,
      limit,
      available: Math.floor((available * up) / 18),
      recommended: Math.min(tech, limit),
    };
  }
  // Keep the target envelope independent of actual availability. A smaller ceiling produces visible debt.
  const gs = [
    [["pol", 34]],
    [
      ["pol", 16],
      ["modern", 17],
    ],
    [["modern", 18]],
    [["geo", 45]],
    [["env", 30]],
    [["eco", 37]],
    [
      ["eco", 13],
      ["society", 25],
    ],
    [
      ["gov", 15],
      ["art", 20],
    ],
    [
      ["art", 15],
      ["sci", 25],
    ],
    [
      ["ir", 20],
      ["security", 15],
    ],
    [
      ["disaster", 8],
      ["world", 15],
      ["ethics", 10],
    ],
    [
      ["ethics", 25],
      ["essay", 12],
    ],
  ];
  const sociology = [
    [1],
    [2, 3],
    [4, 5],
    [6, 7, 8, 9],
    [10, 11],
    [12, 13, 14],
    [15],
    [1, 2],
    [3, 4, 5, 6, 7, 8],
    [9, 10],
    [11, 12],
    [13, 14, 15],
  ];
  const targets = gs.map((pairs, i) => {
    const o = i < 7 ? "o1" : "o2";
    return {
      gs: pairs.flatMap(([id, h]) => {
        const all = leaves.filter((l) => l.subject === id);
        const start = sum(
          gs
            .slice(0, i)
            .flat()
            .filter((a) => a[0] === id),
          (a) => a[1],
        );
        const cut = (n) => Math.round((all.length * n) / byId[id].hours);
        return all.slice(cut(start), cut(start + h));
      }),
      optional: leaves.filter(
        (l) => l.subject === o && sociology[i].includes(Number(l.parent.split("-")[1])),
      ),
      csat: leaves
        .filter((l) => l.subject === "csat")
        .filter((l, j, a) => Math.floor((j * 12) / a.length) === i),
    };
  });
  // Weight dense optional modules by the month budget, retaining the 105/75 hour split.
  targets.forEach(({ optional }, m) => {
    const budget = [9, 22, 11, 15, 16, 16, 16, 10, 13, 21, 12, 19][m] * 60;
    optional.forEach(
      (topic, i) =>
        (topic.minutes =
          Math.floor(((i + 1) * budget) / optional.length) -
          Math.floor((i * budget) / optional.length)),
    );
  });
  function generate(c) {
    const periods = phases(c),
      days = [];
    for (let date = "2027-01-01"; date <= anchor(c.events.main); date = add(date, 1)) {
      const phase = periods.find((a) => date >= a.start && date <= a.end);
      const cap = capacity(date, c);
      const day = { date, phase, cap, tasks: [] };
      days.push(day);
      if (
        cap.slot === 6 ||
        [8, 10].includes(phase.i) ||
        date < "2027-01-04" ||
        (phase.i < 4 && cap.buffer)
      )
        continue;
      const put = (key, title, minutes, links = [], dependency = "") =>
        day.tasks.push({
          id: "day-" + date + "-" + key,
          date,
          key,
          title,
          minutes,
          links,
          dependency,
        });
      const i = phase.i,
        k = cap.slot;
      put("news", "Indian Express · link an issue to the syllabus", 15);
      if (i < 4) continue;
      const j = Math.floor(diff(date, phase.start) / 7),
        sat = k === 5;
      const paper = [
        "GS I",
        "GS II",
        "GS III",
        "GS IV",
        "Sociology I",
        "Sociology II",
        "Essay",
        "English",
        "Kannada",
      ][j % 9];
      const name = [
        [],
        [],
        [],
        [],
        [
          "Close outstanding GS gaps",
          "Sociology gap audit",
          "English précis",
          "Kannada translation",
          "Check application and PYQs",
          "Cumulative PYQ review",
        ],
        [
          "Polity and history revision",
          "Timed CSAT",
          "Economy and maps",
          "Environment and science",
          "Current affairs consolidation",
          "Sectional test and analysis",
        ],
        [
          "Mixed GS PYQs",
          "Timed CSAT",
          "Revise weak areas",
          "Mixed GS PYQs",
          "Current affairs consolidation",
          j % 2 ? "Full CSAT mock" : "Full GS mock",
        ],
        [
          "Error log recall",
          "CSAT strategy",
          "High-risk topics",
          "Final current affairs",
          "Travel and documents",
          "Mock review and rest",
        ],
        [],
        [
          "GS " + ["I", "II", "III", "IV"][j % 4] + " answer",
          "Sociology I comparison",
          "Sociology II application",
          "Essay outline",
          j % 2 ? "Kannada translation" : "English précis",
          "Timed paper · " + paper,
        ],
      ][i][k];
      put("recall", "Recall prior errors", 15);
      put(
        "core",
        name,
        sat ? (i === 9 ? 180 : 120) : i === 7 ? 45 : k === 4 ? 60 : 90,
        [],
        phase.title,
      );
      put(
        "review",
        sat ? "Analyse errors and record feedback" : "Check evidence and revise",
        sat ? 60 : 15,
        [],
        "core",
      );
    }
    for (let m = 0; m < 12; m++) {
      const active = days.filter(
        (d) => d.phase.i < 4 && Number(d.date.slice(5, 7)) === m + 1 && d.tasks.length,
      );
      if (!active.length) continue;
      const weekends = active.filter((x) => x.cap.slot === 5);
      const weight = (d) =>
        [150, 150, 150, 150, 120, 360][d.cap.slot] * (d.cap.trial ? 2 / 3 : 1) -
        15 -
        (d.cap.slot === 5 ? Math.ceil(220 / weekends.length) : 0);
      const total = sum(active, weight);
      let elapsed = 0;
      for (const d of active) {
        const end = elapsed + weight(d);
        const put = (key, title, minutes, ls = []) => {
          if (minutes)
            d.tasks.push({
              id: "day-" + d.date + "-" + key,
              date: d.date,
              key,
              title,
              minutes,
              links: ls.map((l) => l.id),
              dependency: ls[0]?.prior || "",
            });
        };
        const share = (n) => Math.floor((n * end) / total) - Math.floor((n * elapsed) / total);
        put("recall", "Spaced recall · prior work", share(215));
        for (const [key, pool] of Object.entries(targets[m])) {
          let a = 0;
          const ls = pool.filter((l) => {
            const b = a;
            a += l.minutes;
            return (
              a > Math.floor((sum(pool) * elapsed) / total) &&
              b < Math.floor((sum(pool) * end) / total)
            );
          });
          if (ls.length)
            put(key, byId[ls[0].subject].name + " · " + ls[0].module, share(sum(pool)), ls);
        }
        if (d.cap.slot === 5) {
          const idx = weekends.indexOf(d);
          put(
            "test",
            "Post-learning topic test and analysis",
            Math.floor((220 * (idx + 1)) / weekends.length) -
              Math.floor((220 * idx) / weekends.length),
          );
        }
        if (d === active.at(-1)) d.tasks[0].title = "Indian Express · monthly consolidation";
        elapsed = end;
      }
    }
    const press = days.filter((d) => d.phase.i < 4 && d.tasks.length);
    if (press.length >= 260)
      for (const d of press.slice(0, 3 * (264 - press.length))) d.tasks[0].minutes += 5;
    for (const d of days) {
      let left = d.cap.available;
      const order =
        d.cap.mode === "Busy"
          ? ["recall", "gs", "core", "optional", "news", "csat", "review", "test"]
          : ["recall", "news", "gs", "core", "optional", "csat", "review", "test"];
      d.tasks.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
      for (const t of d.tasks) {
        t.allocated =
          d.cap.mode === "Critical" && t.key !== "recall" ? 0 : Math.min(t.minutes, left);
        left -= t.allocated;
        t.deferred = t.minutes - t.allocated;
      }
    }
    return days;
  }
  function conflicts(rows, certs, c) {
    const start = add(anchor(c.events.pre), -112),
      end = anchor(c.events.main);
    return [
      ...rows.filter((r) => !["Completed", "Deferred"].includes(r.status)),
      ...certs.filter((r) => r.kind === "cert" && r.booked).map((r) => ({ ...r, date: r.booked })),
    ].filter((r) => r.date >= start && r.date <= end);
  }
  function score(rule, right, wrong, count) {
    return (rule.marks / count) * (right - (rule.penalty ? wrong / rule.penalty : 0));
  }
  return {
    clauses,
    subjects,
    byId,
    leaves,
    topics,
    add,
    diff,
    monday,
    today,
    sum,
    notice,
    calendar,
    events,
    rules,
    defaults,
    anchor,
    phases,
    capacity,
    generate,
    conflicts,
    score,
  };
})(typeof module === "undefined" ? missionSeed : require("./mission-seed.js"));
if (typeof module !== "undefined") module.exports = Mission;
