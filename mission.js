const MissionUI = (() => {
  const M = Mission,
    { add, diff, sum, anchor, monday, today } = M,
    e = escapeText;
  let backlogPage = 0,
    selected = today() < "2027-01-01" ? "2027-01-04" : today(),
    scale = "Week",
    subject = "pol",
    query = "",
    filter = "All",
    cache;
  const tabs = [
    "Overview",
    "Roadmap",
    "Curriculum",
    "Coaching",
    "Planner",
    "Current Affairs",
    "Revision",
    "PYQs & Tests",
    "Mains Practice",
    "Sociology",
    "CSAT",
    "Resources",
    "Mentor",
    "Analytics",
    "Exam Cycle",
  ];
  const tabArt = {
    Overview: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    Roadmap: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16",
    Curriculum: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
    Coaching: "M2 8l10-5 10 5-10 5zM6 10v6q6 5 12 0v-6m4-2v9",
    Planner: "M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 15l3 3 5-5",
    "Current Affairs":
      "M5 4h16v15a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8h3zm4 4h4v5H9zm7 0h2m-2 4h2m-9 5h9",
    Revision: "M3 10a9 9 0 1 1 2 8M3 4v6h6m3-3v5l3 2",
    "PYQs & Tests": "M7 5H4v16h16V5h-3M8 3h8v4H8zM8 14l3 3 5-6",
    "Mains Practice": "M3 21l2-6L17 3l4 4L9 19zM14 6l4 4M4 21h17",
    Sociology:
      "M12 3a3 3 0 1 0 .01 0M7 21v-4a5 5 0 0 1 10 0v4M5 6a3 3 0 0 0 0 6m14-6a3 3 0 0 1 0 6M2 20v-3q0-2 2-2m18 5v-3q0-2-2-2",
    CSAT: "M5 2h14v20H5zM8 6h8v3H8zm0 7h1m3 0h1m3 0h.1M8 17h1m3 0h1m3 0h.1",
    Resources: "M2 6h7l2 2h11v12H2zM2 11h20",
    Mentor: "M3 4h18v13H9l-6 4zM7 9h10M7 13h6",
    Analytics: "M3 20h18M6 16v-5m6 5V4m6 12V8",
    "Exam Cycle": "M12 3a9 9 0 1 0 .01 0M12 7v5l4 2",
  };
  const tabIcon = (t) =>
    '<svg class="study-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    tabArt[t] +
    '"/></svg>';
  const slug = (s) => s.toLowerCase().replace(/[^a-z]+/g, "-");
  const dow = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const h = (n) => +(n / 60).toFixed(1) + " h";
  const fmt = (d, year = false) =>
    d
      ? new Date(d).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: year ? "numeric" : undefined,
          timeZone: "UTC",
        })
      : "Pending";
  const section = (name, body, tools = "") =>
    '<section class="msbox"><div class="msline"><h2>' +
    e(name) +
    "</h2>" +
    tools +
    "</div>" +
    body +
    "</section>";
  const btn = (name, action, value = "", cls = "") =>
    '<button type="button" class="' +
    cls +
    '" data-ms="' +
    action +
    '" data-val="' +
    e(value) +
    '">' +
    e(name) +
    "</button>";
  const link = (name, tab) =>
    '<a class="mlink" href="./upsc.html#' + slug(tab) + '">' + e(name) + " ↗</a>";
  const bar = (n, total) =>
    '<progress max="' + (total || 1) + '" value="' + Number(n) + '"></progress>';
  const row = (a, b) => '<div class="msline mrow"><div>' + a + "</div><div>" + b + "</div></div>";
  const grid = (...a) =>
    '<div class="msgrid cols-' + Math.min(a.length, 4) + '">' + a.join("") + "</div>";
  const note = (s) => '<p class="msnote">' + e(s) + "</p>";
  const label = (s, b) => "<label>" + e(s) + b + "</label>";
  const input = (name, title, value = "", type = "text", attrs = "") =>
    label(
      title,
      '<input name="' +
        name +
        '" value="' +
        e(value) +
        '" type="' +
        type +
        '" maxlength="400" ' +
        attrs +
        ">",
    );
  const num = (key, title, v, min = 0, max = 1440, step = 1) =>
    input(
      key,
      title,
      v,
      "number",
      'required min="' + min + '" max="' + max + '" step="' + step + '"',
    );
  const pick = (key, title, v, options) =>
    label(
      title,
      '<select name="' +
        key +
        '">' +
        options
          .map((x) => {
            const [a, b] = Array.isArray(x) ? x : [x, x];
            return (
              '<option value="' +
              e(a) +
              '" ' +
              (String(a) === String(v) ? "selected" : "") +
              ">" +
              e(b) +
              "</option>"
            );
          })
          .join("") +
        "</select>",
    );
  const subs = M.subjects.map((s) => [s.id, s.name]);
  const records = () => state.mission?.data || {};
  const saved = (id) => records()[id] || {};
  const all = () =>
    Object.values(records()).filter(
      (r) => page === "index" || (r.track !== "Workplace" && r.id !== "technical-capacity"),
    );
  const config = () => {
    const base = saved("plan").config || M.defaults;
    return page === "index"
      ? { ...base, technical: saved("technical-capacity").hours ?? base.technical }
      : base;
  };
  const certs = () => state.center?.records || [];
  const tech = () => sessions();
  const complete = (id) => saved(id).status === "Completed";
  const counted = (r) =>
    ["activity", "practice", "log"].includes(r.kind) && r.track !== "Workplace";
  const actual = (a, b) => sum(all().filter((r) => counted(r) && r.date >= a && r.date <= b));
  const { read, save } = capacityStore;
  function form(title, body, submit, action = "Save") {
    const g = state.generation;
    modal(
      title,
      '<form class="msform">' + body + '<button class="primary">' + e(action) + "</button></form>",
    );
    const f = dialog.querySelector("form");
    f.onsubmit = async (event) => {
      event.preventDefault();
      const b = f.querySelector(".primary");
      b.disabled = true;
      try {
        const values = Object.fromEntries(new FormData(f));
        for (const el of f.querySelectorAll("[type=number]")) values[el.name] = +values[el.name];
        await submit(values, g, f);
        if (f.isConnected) {
          dialog.close();
          notify("Saved");
        }
      } catch (err) {
        if (f.isConnected) dialog.querySelector("#error").textContent = err.message;
      } finally {
        b.disabled = false;
      }
    };
  }
  function schedule(c = config(), history = saved("plan").history || []) {
    const days = M.generate(c);
    const old = new Map(),
      seen = new Set();
    for (const rev of history) {
      if (rev.effective <= days[0].date || seen.has(rev.effective)) continue;
      const prior = M.generate(rev.before);
      for (const d of prior) if (d.date < rev.effective && !old.has(d.date)) old.set(d.date, d);
      seen.add(rev.effective);
    }
    const map = new Map(days.map((d) => [d.date, d]));
    for (const [date, d] of old) map.set(date, d);
    for (const r of all().filter((x) => x.kind === "activity")) {
      let day = map.get(r.planned);
      if (!day) {
        day = {
          date: r.planned,
          phase: { i: -1, title: "Archived activity" },
          cap: M.capacity(r.planned, c),
          tasks: [],
        };
        map.set(r.planned, day);
      }
      const i = day.tasks.findIndex((t) => t.id === r.id);
      if (i >= 0) day.tasks[i] = r.snapshot;
      else day.tasks.push(r.snapshot);
    }
    return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
  }
  function plan() {
    if (cache?.owner !== state.mission || !cache)
      cache = { owner: state.mission, days: schedule() };
    return cache.days;
  }
  const week = (d, days = plan()) =>
    days.filter((x) => x.date >= monday(d) && x.date < add(monday(d), 7));
  const tasks = (ds) => ds.flatMap((d) => d.tasks);
  const hours = (ds) => sum(tasks(ds), (t) => t.allocated);
  const debt = (ds) =>
    sum(
      tasks(ds).filter((t) => !complete(t.id)),
      (t) => t.deferred,
    );
  const core = () =>
    M.leaves.filter((l) => !["csat", "en", "kn", "ca", "interview"].includes(l.subject));
  const done = (ls) => ls.filter((l) => complete(l.id)).length;
  function metrics() {
    const ls = core();
    if (state.mission?.error) return note("UPSC data unavailable");
    return (
      "<dl><div><dt>First pass</dt><dd>" +
      done(ls) +
      " / " +
      ls.length +
      "</dd></div><div><dt>Study time</dt><dd>" +
      h(actual("2027", today())) +
      "</dd></div><div><dt>Recall due</dt><dd>" +
      due().length +
      "</dd></div></dl>"
    );
  }
  const due = () => all().filter((r) => r.track !== "Workplace" && r.next && r.next <= today());
  const conflicts = (c) => M.conflicts(state.rows, certs(), c);
  const markDate = (event) =>
    e(event.official ? "Official · user verified" : "Estimated") + " · " + fmt(anchor(event), true);
  function countdown(event) {
    const n = diff(anchor(event), today());
    return (
      "<div><small>" +
      event.name +
      " · " +
      (event.official ? "Official" : "Provisional") +
      "</small><strong>" +
      fmt(anchor(event), true) +
      "</strong>" +
      (n < 0 ? -n + " days past" : n + " days left") +
      "</div>"
    );
  }
  function studyWeek(d) {
    const c = config(),
      cap = M.capacity(d, c),
      w = week(d),
      a = monday(d),
      b = add(a, 6);
    return section(
      "Study week",
      note(fmt(a) + " – " + fmt(b, true) + " · " + cap.mode + (cap.trial ? " trial" : "")) +
        row("Scheduled", h(hours(w))) +
        row("Logged", h(actual(a, b)) + " / " + cap.up + " h") +
        bar(actual(a, b), cap.up * 60) +
        row("Rest day", dow[cap.rest]) +
        row("Outside capacity", h(debt(w))) +
        '<div class="msactions">' +
        btn("Change on-call week", "week", d) +
        btn("Log time", "log", d) +
        "</div>",
    );
  }
  function shared(d) {
    const c = config(),
      cap = M.capacity(d, c),
      w = week(d),
      a = monday(d),
      b = add(a, 6);
    const range = (r) => r.date >= a && r.date <= b;
    const personal =
        sum(tech().filter(range)) +
        60 *
          sum(
            certs().filter(
              (r) =>
                r.kind === "activity" &&
                r.source === "Exam specific" &&
                r.outcome === "Completed" &&
                range(r),
            ),
            (r) => r.hours,
          ),
      office = sum(all().filter((r) => r.track === "Workplace" && range));
    const commitments = state.rows.filter(
      (r) => range(r) && !["Completed", "Deferred"].includes(r.status),
    );
    const cert = certs().filter((r) => r.kind === "cert" && r.booked >= a && r.booked <= b);
    const pressure =
      personal > cap.recommended * 60 ||
      sum(commitments) > cap.recommended * 60 ||
      cert.length ||
      (cap.limit < cap.tech && commitments.length);
    const month = Number(d.slice(5, 7)) - 1;
    return section(
      "Shared capacity",
      note(
        fmt(a) +
          " – " +
          fmt(b, true) +
          " · " +
          cap.mode +
          (cap.trial ? " trial" : "") +
          " · " +
          dow[cap.rest] +
          " off",
      ) +
        row(
          "UPSC · " + h(hours(w)) + " scheduled",
          h(actual(a, b)) + " / " + cap.up + " h logged",
        ) +
        bar(actual(a, b), cap.up * 60) +
        row("Technical · personal", h(personal) + " / " + cap.recommended + " h advised") +
        bar(personal, cap.recommended * 60) +
        row("Approved workplace only", h(office) + " / 2 h") +
        (office > 120 ? note("Workplace allowance exceeded") : "") +
        (d.startsWith("2027")
          ? note(
              "Technical target · " +
                syllabus.annual[month].title +
                " · " +
                syllabus.annual[month].hours +
                " h this month",
            )
          : "") +
        (state.center?.error || state.learning?.error
          ? note("Technical logs or certifications unavailable. Recheck capacity.")
          : "") +
        (pressure || debt(w) || actual(a, b) > cap.up * 60
          ? '<p class="mswarn">' +
            e(
              (pressure ? "Technical conflict · " : "") +
                debt(w) +
                " UPSC minutes outside capacity. Defer optional credentials and projects first.",
            ) +
            "</p>"
          : "") +
        (cap.tech >= 5.5 && cap.up === 18 && c.weekend === 6
          ? note(
              "Saturday could reach 10 h with Technical work. Lower the weekend ceiling if unavailable.",
            )
          : "") +
        [...commitments, ...cert].map((x) => row(e(x.title), fmt(x.booked || x.date))).join("") +
        link("Review study week", "Planner"),
    );
  }
  function upcoming() {
    const c = config();
    const upcoming = [
      ...(page === "index"
        ? state.rows.filter((r) => !["Completed", "Deferred"].includes(r.status))
        : []),
      ...Object.values(c.events).map((r) => ({
        date: anchor(r),
        title: r.name + " · " + r.status,
      })),
      ...M.phases(c)
        .filter((p) => p.i < 8)
        .map((p) => ({ date: p.end, title: p.title + " · target" })),
      { date: "2028-02-01", title: "Verify application deadline" },
    ]
      .filter((r) => r.date >= today())
      .sort((a, b) => a.date.localeCompare(b.date));
    return section(
      "Upcoming deadlines",
      upcoming
        .slice(0, 4)
        .map((x) => row(e(x.title), fmt(x.date, true)))
        .join(""),
    );
  }
  function agenda(d) {
    const day = plan().find((x) => x.date === d),
      r =
        page === "index"
          ? state.rows.filter((x) => x.date === d && !["Completed", "Deferred"].includes(x.status))
          : [];
    return section(
      "Today · " + fmt(d),
      (!day
        ? note(
            d < "2027"
              ? "Preparation starts in January 2027."
              : "Check the exam cycle for updates.",
          )
        : day.tasks.length
          ? day.tasks
              .map((t) => row(e(t.title), complete(t.id) ? "Done" : t.allocated + " min"))
              .join("")
          : note(day.cap.slot === 6 ? "Rest day" : "Buffer or exam day")) +
        r.map((t) => row(e(t.title), "Technical")).join("") +
        note(due().length + " reviews due") +
        link("Open planner", "Planner"),
    );
  }
  function home() {
    const c = config(),
      protectedRows = conflicts(c);
    const reduced = state.rows.filter(
      (r) =>
        !["Completed", "Deferred"].includes(r.status) &&
        !protectedRows.includes(r) &&
        r.date >= today() &&
        M.capacity(r.date, c).mode !== "Normal",
    );
    const conflictsList = [...protectedRows, ...reduced];
    return (
      '<div class="mission homeSummary">' +
      (state.mission?.error ? note("UPSC data unavailable · " + state.mission.error) : "") +
      grid(
        section(
          "Exam calendar",
          '<div class="msdates">' +
            countdown(c.events.pre) +
            countdown(c.events.main) +
            "</div>" +
            link("View roadmap", "Roadmap"),
        ),
        section(
          "Plan conflicts",
          row("Protected periods", String(protectedRows.length)) +
            row("On-call weeks", String(reduced.length)) +
            conflictsList.map((r) => row(e(r.title), fmt(r.date, true))).join("") +
            note(
              "Personal study · " +
                c.technical +
                " h Technical and " +
                c.normal +
                " h UPSC per normal week. Workplace time is separate.",
            ) +
            '<a class="mlink" href="./technical.html#sessions">Technical study log ↗</a>',
        ),
      ) +
      grid(agenda(today()), shared(today()), upcoming()) +
      "</div>"
    );
  }
  function chart() {
    const annual = plan().filter((d) => d.date.startsWith("2027"));
    const months = monthNames.map((name, i) => {
      const ts = tasks(annual.filter((d) => Number(d.date.slice(5, 7)) === i + 1));
      const slices = [
        [
          "GS",
          sum(
            ts.filter((t) => t.key === "gs"),
            (t) => t.allocated,
          ),
        ],
        [
          "Sociology",
          sum(
            ts.filter((t) => t.key === "optional"),
            (t) => t.allocated,
          ),
        ],
        [
          "Other",
          sum(
            ts.filter((t) => !["gs", "optional"].includes(t.key)),
            (t) => t.allocated,
          ),
        ],
        ["Shortfall", sum(ts, (t) => t.deferred)],
      ];
      const description = name + " · " + slices.map(([k, n]) => k + " " + h(n)).join(" · ");
      return (
        '<button type="button" data-ms="month" data-val="2027-' +
        String(i + 1).padStart(2, "0") +
        '-01" title="' +
        e(description) +
        '" aria-label="' +
        e(description) +
        '"><b>' +
        Math.round(sum(ts, (t) => t.allocated) / 60) +
        "</b><span>" +
        slices.map(([, n]) => '<i style="height:' + Math.round(n / 60) + 'px"></i>').join("") +
        "</span>" +
        name.slice(0, 3) +
        "</button>"
      );
    });
    return section(
      "2027 · scheduled hours",
      '<div class="msplot">' +
        months.join("") +
        '</div><div class="mskey"><span>GS and Essay</span><span>Sociology</span><span>Other study</span><span>Outside capacity</span></div>' +
        note(
          h(hours(annual)) +
            " scheduled of 792 h · " +
            h(debt(annual)) +
            " outside available blocks. Select a month to review its daily plan.",
        ),
      link("Roadmap", "Roadmap"),
    );
  }

  function overview() {
    const c = config(),
      ph = M.phases(c),
      ls = core();
    const interval = diff(anchor(c.events.main), anchor(c.events.pre)) - 1;
    return (
      '<div class="mshero"><div class="msdates">' +
      countdown(c.events.pre) +
      countdown(c.events.main) +
      "<div><small>First pass · internal target</small><strong>" +
      fmt(ph.filter((p) => p.i <= 3).at(-1)?.end, true) +
      "</strong>" +
      done(ls) +
      " / " +
      ls.length +
      " topics with evidence</div><div><small>Prelims focus · 16 weeks</small><strong>" +
      fmt(add(anchor(c.events.pre), -112)) +
      " – " +
      fmt(add(anchor(c.events.pre), -1), true) +
      "</strong>Close gaps by " +
      fmt(add(anchor(c.events.pre), -113), true) +
      "</div></div>" +
      bar(done(ls), ls.length) +
      "</div>" +
      chart() +
      grid(agenda(today()), studyWeek(today() < "2027" ? "2027-01-04" : today()), upcoming()) +
      grid(
        section(
          "Preparation priorities",
          row("GS and Essay", "415 h") +
            row("Sociology", "180 h") +
            row("Current affairs", "66 h") +
            row("CSAT", "44 h") +
            row("Recall and evaluation", "87 h") +
            link("Review capacity", "Analytics"),
        ),
        section(
          "Mains runway",
          "<h3>" +
            interval +
            " days · about " +
            Math.round((interval * c.cap) / 7) +
            " h</h3>" +
            note(
              "Unconfirmed ceiling before disruptions. Build answer writing in 2027. Resume Mains the day after Prelims without waiting for results. No leave assumed.",
            ) +
            link("Manage dates", "Exam Cycle"),
        ),
        section(
          "Study boundaries",
          note(
            "No office or commute study. Keep one day free and protect sleep. Review the trial on " +
              fmt(c.review, true) +
              ". Busy weeks favour recall, GS, optional and essential news. Critical weeks allow optional recall only.",
          ) +
            btn("Preferences", "settings") +
            btn("Export records", "backup"),
        ),
      )
    );
  }
  function roadmap() {
    const c = config(),
      days = plan();
    return (
      section(
        "Milestones",
        note(
          "Internal targets follow " +
            markDate(c.events.pre) +
            " Prelims and " +
            markDate(c.events.main) +
            " Mains.",
        ) +
          M.phases(c)
            .map((p) => {
              const ds = days.filter((x) => x.phase.i === p.i),
                ts = tasks(ds);
              return (
                '<div class="msphase p' +
                p.i +
                '">' +
                btn(fmt(p.start) + " – " + fmt(p.end, true), "goto", p.start) +
                "<div><b>" +
                e(p.title) +
                "</b>" +
                note(p.evidence) +
                "</div><div>" +
                done(ts) +
                " / " +
                ts.length +
                " activities" +
                bar(done(ts), ts.length) +
                (p.end < today() && done(ts) < ts.length ? "Past target" : "") +
                "</div></div>"
              );
            })
            .join("") +
          note(
            "Recovery after Mains. DAF and personality preparation only if shortlisted. A new attempt in 2029 requires a separate decision.",
          ),
      ) +
      section(
        "Monthly plan",
        grid(
          ...[...new Set(days.map((d) => d.date.slice(0, 7)))].map((month) => {
            const ds = days.filter((d) => d.date.startsWith(month)),
              ts = tasks(ds);
            const focus = [
              ...new Set(
                ts.flatMap((t) =>
                  t.links.map((id) => {
                    const l = M.topics[id];
                    return l.subject.startsWith("o") ? l.module : M.byId[l.subject].name;
                  }),
                ),
              ),
            ];
            return (
              "<article>" +
              btn(month, "month", month + "-01") +
              note(focus.join(" · ") || [...new Set(ds.map((x) => x.phase.title))].join(" · ")) +
              row(h(hours(ds)) + " scheduled", h(debt(ds)) + " short") +
              bar(done(ts), ts.length) +
              "</article>"
            );
          }),
        ),
      )
    );
  }
  function taskRow(t) {
    let links = t.links;
    if (t.key === "core" && /gaps|gap audit/.test(t.title)) {
      const optional = t.title.includes("Sociology");
      const missing = core().filter(
        (l) => l.subject.startsWith("o") === optional && !complete(l.id),
      );
      links = missing.slice(0, 3).map((l) => l.id);
    }
    return (
      '<div class="mrow">' +
      btn((complete(t.id) ? "✓ " : "") + t.title, "activity", t.id) +
      note(
        t.allocated +
          " / " +
          t.minutes +
          " min" +
          (t.deferred ? " · " + t.deferred + " deferred" : "") +
          (t.dependency ? " · follows " + t.dependency : ""),
      ) +
      links.map((id) => btn(M.topics[id].title, "topic", id, "chip")).join("") +
      "</div>"
    );
  }
  function planner() {
    const days = plan(),
      ds =
        scale === "Week"
          ? week(selected)
          : days.filter((d) =>
              scale === "Day" ? d.date === selected : d.date.startsWith(selected.slice(0, 7)),
            );
    const backlog = tasks(days).filter((t) => t.date < today() && !complete(t.id));
    return (
      section(
        "Study planner",
        '<div class="msline">' +
          btn("Previous", "step", "-1") +
          input("day", "Anchor day", selected, "date") +
          btn("Next", "step", 1) +
          '</div><div class="msactions msperiod">' +
          ["Month", "Week", "Day"]
            .map((x) => btn(x, "scale", x, x === scale ? "primary" : ""))
            .join("") +
          "</div>" +
          note(
            h(hours(ds)) +
              " scheduled · " +
              h(debt(ds)) +
              " outside capacity · " +
              backlog.length +
              " unfinished earlier activities. Log each session once.",
          ) +
          "<details><summary>Carry-over queue · " +
          backlog.length +
          "</summary>" +
          btn("Earlier", "queue", "-1") +
          btn("Later", "queue", "1") +
          note("Page " + (backlogPage + 1) + " of " + Math.max(1, Math.ceil(backlog.length / 20))) +
          backlog
            .slice(20 * backlogPage, 20 * backlogPage + 20)
            .map((t) => "<small>" + t.date + "</small>" + taskRow(t))
            .join("") +
          "</details>",
      ) +
      grid(
        studyWeek(selected),
        ...ds.map((d) =>
          section(
            dow[(new Date(d.date).getUTCDay() + 6) % 7] + " · " + fmt(d.date),
            note(d.phase.title + " · " + d.cap.mode + " · " + h(hours([d]))) +
              (scale === "Month"
                ? btn(h(hours([d])) + " · " + d.tasks.length + " activities", "day", d.date)
                : d.tasks.map(taskRow).join("") ||
                  note(
                    d.cap.slot === 6
                      ? "Protected rest"
                      : d.cap.buffer
                        ? "Buffer · no catch-up assumed"
                        : "Review calendar",
                  )),
          ),
        ),
      )
    );
  }

  function cycle() {
    const c = config();
    return (
      section(
        "Exam calendar · IST",
        note(
          "2028 · internal application check on 1 February. Verify eligibility, exemptions and deadlines against the notification.",
        ) +
          Object.values(c.events)
            .map((x) =>
              row(
                "<b>" +
                  e(x.name) +
                  "</b>" +
                  note(
                    (x.from ? x.from + " – " + x.to + " · " : "") +
                      (x.estimate ? "Estimate " + fmt(x.estimate, true) : ""),
                  ) +
                  (x.official
                    ? '<a class="mlink" href="' +
                      e(
                        /^https:\/\/([a-z]+\.)?upsc\.gov\.in\//.test(x.source)
                          ? x.source
                          : M.calendar,
                      ) +
                      '">Verified ' +
                      e(x.verified?.slice(0, 10)) +
                      "</a>"
                    : ""),
                btn(x.official ? "Official · " + fmt(x.official, true) : x.status, "event", x.id),
              ),
            )
            .join("") +
          '<a class="mlink" href="' +
          M.calendar +
          '">UPSC calendar ↗</a> ' +
          btn("Preferences", "settings"),
      ) +
      section(
        "Paper rules · 2026 baseline",
        note(
          "Attendance in both Prelims papers is required. GS cutoff set by UPSC. Prelims does not count for merit. A and B are qualifying papers subject to exemptions. Zero threshold below means no fixed minimum entered.",
        ) +
          Object.entries(c.rules)
            .map(([id, r]) =>
              row(
                e(
                  {
                    P: "Prelims GS",
                    C: "CSAT",
                    A: "Indian language",
                    B: "English",
                    E: "Essay",
                    PT: "Interview",
                  }[id] || id,
                ) +
                  " · " +
                  r.marks +
                  " marks · " +
                  r.duration +
                  " min",
                btn(
                  (r.threshold ? r.threshold + "%" : "Review") +
                    (r.penalty ? " · −1/" + r.penalty : ""),
                  "rule",
                  id,
                ),
              ),
            )
            .join("") +
          note(
            "Written merit " +
              sum(Object.entries(c.rules).slice(4, -1), (a) => a[1].marks) +
              " · including interview " +
              sum(Object.entries(c.rules).slice(4), (a) => a[1].marks),
          ),
      ) +
      section(
        "Plan history",
        (saved("plan").history || [])
          .slice()
          .reverse()
          .map((r) =>
            row(
              e(r.reason),
              e(r.effective) +
                " · previous anchors " +
                e(anchor(r.before.events.pre)) +
                " / " +
                e(anchor(r.before.events.main)),
            ),
          )
          .join("") || note("No revisions yet. Export includes prior configurations."),
      )
    );
  }
  function preview(c, r, reason) {
    const old = plan(),
      days = M.generate(c),
      b = tasks(days),
      prior = new Map(tasks(old).map((t) => [t.id, t]));
    const changed = b.filter((t) => JSON.stringify(t) !== JSON.stringify(prior.get(t.id)));
    const ids = new Set(b.map((t) => t.id));
    const removed = [...prior.values()].filter((t) => !ids.has(t.id));
    const affected = [...changed, ...removed].filter((t) => !saved(t.id).kind && t.date >= today());

    const affectedWeeks = [...new Set(affected.map((t) => monday(t.date)))];
    const history = [
      ...(r.history || []),
      { effective: today(), at: new Date().toISOString(), reason, before: config() },
    ];
    const after = schedule(c, history);
    const mainsDays = diff(anchor(c.events.main), anchor(c.events.pre)) - 1;
    const affectedSet = new Set(affectedWeeks);
    const pressure = after.filter((d) => affectedSet.has(d.cap.w));
    form(
      "Review schedule changes",
      note(reason) +
        note(
          mainsDays +
            " days for Mains · " +
            Math.round((mainsDays * c.cap) / 7) +
            " h at forecast ceiling. Affected weeks have " +
            h(hours(pressure)) +
            " scheduled and " +
            h(debt(pressure)) +
            " outside capacity.",
        ) +
        M.phases(c)
          .filter((x) => x.i >= 3)
          .map((x) => row(x.title, x.start + " – " + x.end))
          .join("") +
        note(
          affected.length +
            " future task changes · " +
            h(debt(old)) +
            " → " +
            h(debt(after)) +
            " outside capacity. Logged activities and previous dates stay in history.",
        ) +
        "<details><summary>Review affected tasks</summary>" +
        affected
          .map((t) =>
            row(
              e(t.date + " · " + t.title),
              ids.has(t.id) ? t.allocated + " min" : "Removed from future plan",
            ),
          )
          .join("") +
        "</details>" +
        note(
          "The final 16 weeks are reserved for Prelims. Review the updated weekly allocation on Home.",
        ),
      (_, g) => save({ ...r, id: "plan", kind: "plan", config: c, history }, g),
      "Apply changes",
    );
  }
  function configure(type, id) {
    const r = saved("plan"),
      c = structuredClone(config()),
      x = c.events[id],
      w = monday(type === "week" ? id : today()),
      cap = M.capacity(type === "week" ? id : today(), c);
    let fields = "";
    if (type === "event")
      fields =
        note(x.name + " · retain the estimate for comparison. Clear official date to restore it.") +
        input(
          "estimate",
          "Estimated date",
          x.estimate,
          "date",
          ["pre", "main"].includes(id) ? "required" : "",
        ) +
        input("from", "Window opens", x.from, "month") +
        input("to", "Window ends", x.to, "month") +
        input("official", "Official date", x.official, "date") +
        input("source", "Official UPSC notice", x.source, "url") +
        pick("verified", "I checked the official source", "No", ["No", "Yes"]);
    if (type === "rule")
      fields = Object.entries(c.rules[id])
        .map(([k, v]) => num(k, k, v, k === "marks" ? 1 : 0, k === "threshold" ? 100 : 2000))
        .join("");
    if (type === "week")
      fields =
        note("Week beginning " + w + " · rest moves only by explicit choice.") +
        pick("mode", "On-call load", cap.mode, ["Normal", "Busy", "Critical"]) +
        pick(
          "rest",
          "Rest day",
          cap.rest,
          dow.map((x, i) => [i, x]),
        );
    if (type === "settings")
      fields =
        input("profile", "Study profile", c.profile) +
        input("education", "Education and background", c.education) +
        input("focus", "Learning needs", c.focus || "GS foundations, economics and CSAT fluency") +
        input("work", "Office and commute", c.work || "08:00–18:00 · five days · no study") +
        num("normal", "2027 normal hours", c.normal, 0, 18, 0.5) +
        num("cap", "2028 forecast only · hours", c.cap, 0, 18, 0.5) +
        num("critical", "Critical recall ceiling", c.critical, 0, 2, 0.5) +
        num("weekend", "Long block availability", c.weekend, 0, 6, 0.5) +
        pick(
          "rest",
          "Default rest day",
          c.rest,
          dow.map((x, i) => [i, x]),
        ) +
        input("review", "Trial review", c.review, "date") +
        input("general", "General access ends", c.general, "date") +
        input("optional", "Optional access ends", c.optional, "date") +
        pick("eligible", "Eligibility confirmed", c.eligible || "Pending", [
          "Pending",
          "Self-confirmed",
        ]) +
        pick("shortlisted", "Interview shortlist", String(c.shortlisted), [
          ["false", "Pending"],
          ["true", "Confirmed"],
        ]);
    form(
      "Edit " + (x?.name || type),
      fields + input("reason", "Reason for revision", "", "text", "required"),
      (v) => {
        const reason = v.reason;
        delete v.reason;
        if (type === "event") {
          if (
            v.official &&
            (v.verified !== "Yes" ||
              !/^https:\/\/([a-z0-9-]+\.)*upsc\.gov\.in\//i.test(v.source) ||
              v.source === M.calendar)
          )
            throw Error("Provide the specific official UPSC notice URL and confirm verification.");
          if (v.from && v.to && v.from > v.to) throw Error("Invalid window.");
          Object.assign(x, v, {
            official: v.official || null,
            verified: v.official ? new Date().toISOString() : null,
            status: v.official ? "Official" : v.estimate || v.from ? "Estimated" : "Pending",
            precision: v.official || v.estimate ? "day" : v.from ? "month" : "unknown",
          });
        } else if (type === "week") c.weeks[w] = { mode: v.mode, rest: +v.rest };
        else if (type === "rule") c.rules[id] = v;
        else Object.assign(c, v, { rest: +v.rest, shortlisted: v.shortlisted === "true" });
        preview(c, r, reason);
      },
      "Preview changes",
    );
  }
  function curriculum(only) {
    const s = M.byId[only || subject],
      ls = M.leaves.filter((l) => l.subject === s.id);
    const visible = ls.filter(
      (l) =>
        (filter === "All" || filter === (saved(l.id).status || "Unrecorded")) &&
        (l.module + " " + l.title).toLowerCase().includes(query.toLowerCase()),
    );
    return section(
      s.name,
      (only
        ? ""
        : pick(
            "subject",
            "Subject",
            subject,
            subs.filter(([id]) => id !== "interview" || config().shortlisted),
          )) +
        '<div class="msline">' +
        input("query", "Find a concept", query, "search") +
        pick("filter", "Progress", filter, [
          "All",
          "Unrecorded",
          "In progress",
          "Completed",
          "Revisit",
        ]) +
        btn("Search", "search") +
        "</div>" +
        note(
          s.papers.join(" · ") +
            " — " +
            done(ls) +
            " / " +
            ls.length +
            " first pass · " +
            s.hours +
            " h annual envelope",
        ) +
        bar(done(ls), ls.length) +
        note(s.resources) +
        Object.keys(s.modules)
          .map((k) => {
            const items = visible.filter((l) => l.module === k);
            return items.length
              ? "<details " +
                  (query ? "open" : "") +
                  "><summary>" +
                  e(k) +
                  " · " +
                  done(items) +
                  " / " +
                  items.length +
                  "</summary>" +
                  items
                    .map((l) =>
                      row(btn(l.title, "topic", l.id), e(saved(l.id).status || "Unrecorded")),
                    )
                    .join("") +
                  "</details>"
              : "";
          })
          .join(""),
    );
  }
  function topic(id) {
    const l = M.topics[id],
      r = saved(id);
    const related = M.leaves.filter(
      (x) => x.subject !== l.subject && x.title.toLowerCase() === l.title.toLowerCase(),
    );
    form(
      l.title,
      note(
        l.id +
          " · " +
          l.papers +
          " · " +
          l.priority +
          " · " +
          l.minutes +
          " min · follows " +
          (l.prior || "start"),
      ) +
        note("2026 mapping · " + l.clauses.join(", ") + " · pending 2028 review") +
        note(l.outcome) +
        note(l.task) +
        note(l.resources) +
        related.map((x) => btn("Related · " + M.byId[x.subject].name, "topic", x.id)).join("") +
        pick("status", "First pass", r.status || "In progress", [
          "In progress",
          "Completed",
          "Revisit",
        ]) +
        pick("mode", "Learning route", r.mode || l.mode, ["A", "B", "C"]) +
        note("A coaching · B reading · C practice. Record time only in the planner.") +
        input("evidence", "Notewise page or application evidence", r.evidence, "text", "required") +
        input("pyq", "PYQ year and question", r.pyq) +
        input("next", "Recall due", r.next || add(today(), 7), "date"),
      (v, g) => save({ ...r, ...v, kind: "topic", id, date: today() }, g),
    );
  }
  function log(type, id) {
    const t = type === "activity" ? tasks(plan()).find((t) => t.id === id) : null;
    const r = saved(id);
    const practice = !t && type !== "log";
    const kind = t ? "activity" : practice ? "practice" : "log";
    const test = ["PYQs & Tests", "CSAT"].includes(type);
    const title = t?.title || type;
    form(
      title,
      (t
        ? note(
            "Planned " +
              t.date +
              " · " +
              t.allocated +
              " min available. Mark syllabus evidence separately.",
          )
        : input("title", "Activity", r.title, "text", "required")) +
        (practice
          ? input("topic", "Syllabus ID or static link", r.topic) +
            input("paper", "Paper or issue", r.paper) +
            input("source", "Source, test or year", r.source)
          : "") +
        input("date", "Actual date", r.date || today(), "date", 'required max="' + today() + '"') +
        num("minutes", "Total actual minutes · exclude interruptions", r.minutes || 0) +
        num("interruptions", "Interrupted minutes", r.interruptions || 0) +
        pick("status", "Status", r.status || "Completed", [
          "In progress",
          "Completed",
          "Deferred",
        ]) +
        (test
          ? note("Post-learning only · no AI in formal tests. Blanks score zero.") +
            pick("code", "Scoring", r.code || (type === "CSAT" ? "C" : "P"), [
              ["P", "GS"],
              ["C", "CSAT"],
            ]) +
            num("count", "Questions", r.count || 100, 1) +
            num("right", "Correct", r.right || 0) +
            num("wrong", "Wrong", r.wrong || 0)
          : "") +
        (type === "Mains Practice"
          ? num("score", "Evaluated marks", r.score || 0, 0, 300, 0.5) +
            input("feedback", "Feedback reference", r.feedback)
          : "") +
        input("evidence", "Notewise reference or evidence", r.evidence) +
        input("url", "Optional source or private answer file URL", r.url, "url") +
        input("next", "Review date", r.next, "date"),
      (v, g) => {
        if (test) {
          if (v.right + v.wrong > v.count) throw Error("Responses exceed question count.");
          v.score = +M.score(config().rules[v.code], v.right, v.wrong, v.count).toFixed(2);
        }
        if (v.url && !/^https:\/\//i.test(v.url)) throw Error("Use HTTPS.");
        return save(
          {
            ...r,
            ...v,
            id: t?.id || r.id || crypto.randomUUID(),
            kind,
            area: type,
            ...(t ? { title, snapshot: t, planned: t.date } : {}),
          },
          g,
        );
      },
    );
  }
  function practice(area) {
    const list = all().filter((r) => r.area === area);
    return section(
      area,
      note(
        {
          CSAT: "Practise after learning. Target 100/200 on full mocks as a personal margin. Review errors before reassessment.",
          "Current Affairs":
            "Indian Express · 15–20 minutes. Connect each issue to a static concept and consolidate monthly.",
          "Mains Practice":
            "English answers in Notewise. Practise GS, Sociology, Essay and qualifying papers. Use full papers and mentor feedback.",
          "PYQs & Tests":
            "Use owned topic tests after coverage. Review official papers, keys and cutoffs. No AI in formal tests.",
        }[area],
      ) +
        list
          .map((r) =>
            row(
              btn(r.title, "practice", r.id),
              e(r.date) +
                " · " +
                r.minutes +
                " min" +
                (r.score != null ? " · " + r.score + " marks" : ""),
            ),
          )
          .join(""),
      btn("Add entry", "new", area, "primary"),
    );
  }
  function coaching() {
    const list = all().filter((r) => r.kind === "lecture");
    const estimate = (r) => r.video / r.speed + r.pause + r.reading + r.practice;
    return section(
      "Coaching inventory",
      note(
        "566 classes · 1,981 raw hours · 990.5 h even at 2×. GS and Essay 1,267 h · Sociology 472.5 h · CSAT 241.5 h. Watch selectively. Start at 1× and increase only with comprehension.",
      ) +
        note(
          list.length +
            " imported · " +
            h(sum(list, estimate)) +
            " selected effort. Log actual study time once in Planner.",
        ) +
        M.subjects
          .filter((s) => s.classes)
          .map((s) => {
            const rows = list.filter((r) => r.subject === s.id);
            return (
              "<details><summary>" +
              e(s.name) +
              " · " +
              s.classes +
              " classes · " +
              s.classes * 3.5 +
              " h</summary>" +
              row(
                done(rows) + " watched",
                rows.filter((r) => r.status === "Skipped by design").length +
                  " skipped with evidence",
              ) +
              rows
                .map((r) =>
                  row(btn(r.title, "lecture", r.id), e(r.status) + " · " + h(estimate(r))),
                )
                .join("") +
              "</details>"
            );
          })
          .join(""),
      btn("Add lecture", "lecture") + btn("Import CSV", "csv"),
    );
  }
  function lecture(id) {
    const r = saved(id);
    form(
      "Lecture",
      pick("subject", "Subject", r.subject || "pol", subs.slice(0, 18)) +
        input("title", "Actual lecture title", r.title, "text", "required") +
        input("module", "Module", r.module) +
        input("topic", "Mapped topic IDs", r.topic) +
        input("language", "Language", r.language) +
        input("url", "Class URL", r.url, "url") +
        input("availability", "Availability", r.availability) +
        num("duration", "Raw minutes", r.duration || 0) +
        num("video", "Selected minutes", r.video || 0) +
        num("speed", "Playback speed", r.speed || 1, 1, 3, 0.25) +
        num("pause", "Pause and Notewise minutes", r.pause || 0) +
        num("reading", "Reading minutes", r.reading || 0) +
        num("practice", "Practice minutes", r.practice || 0) +
        pick("status", "Status", r.status || "Unrecorded", [
          "Unrecorded",
          "In progress",
          "Completed",
          "Skipped by design",
        ]) +
        input("evidence", "Alternate learning evidence", r.evidence),
      (v, g) => {
        if (v.video > v.duration) throw Error("Selection exceeds duration.");
        if (v.status === "Skipped by design" && !v.evidence.trim())
          throw Error("Add alternate learning evidence.");
        return save({ ...r, ...v, id: id || crypto.randomUUID(), kind: "lecture" }, g);
      },
    );
  }
  function csv() {
    const keys = "id,subject,title,module,duration,language,url,availability,topic";
    form(
      "Import lectures",
      note("UTF-8 · stable IDs, minutes, one line per lecture. Existing IDs are skipped.") +
        note(keys) +
        note(
          subs
            .slice(0, 18)
            .map((s) => s[0])
            .join(", "),
        ) +
        input("file", "CSV", "", "file", "required"),
      async (v, g) => {
        const [head, ...rows] = (await v.file.text()).trim().split(/\r?\n/);
        if (head !== keys) throw Error("Use the exact header shown.");
        const data = rows.map((line) => {
          const values = line
            .split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
            .map((x) => x.replace(/^"|"$/g, "").replaceAll('""', '"'));
          const r = Object.fromEntries(keys.split(",").map((k, i) => [k, values[i]]));
          if (
            values.length !== 9 ||
            !r.title ||
            !M.byId[r.subject]?.classes ||
            !/^[-a-zA-Z0-9]{1,80}$/.test(r.id) ||
            !/^\d{1,4}$/.test(r.duration)
          )
            throw Error("Invalid lecture row.");
          return {
            ...r,
            id: "lecture-" + r.id,
            kind: "lecture",
            duration: +r.duration,
            status: "Unrecorded",
            speed: 1,
            video: 0,
            reading: 0,
            pause: 0,
            practice: 0,
          };
        });
        for (const r of data) if (!saved(r.id).kind) await save(r, g);
      },
    );
  }

  function analytics() {
    const days = plan(),
      c = config(),
      now = today(),
      remaining = sum(core().filter((l) => !complete(l.id)));
    const rate = actual(add(now, -28), add(now, -1)) / 4;
    const first = M.phases(c)
      .filter((p) => p.i <= 3)
      .at(-1)?.end;
    const weeks = Math.max(0, diff(first, now < "2027" ? "2027-01-01" : now) / 7);
    const slots = tasks(days.filter((d) => d.date >= now && d.date <= first)).filter(
      (t) => ["gs", "optional"].includes(t.key) && !complete(t.id),
    );
    return (
      grid(
        section(
          "First-pass forecast",
          row("Remaining topic estimates", h(remaining)) +
            row("Planned GS and optional slots", h(sum(slots, (t) => t.allocated))) +
            row("Capacity deficit", h(Math.max(0, remaining - sum(slots, (t) => t.allocated)))) +
            note(
              "Trailing 4 weeks · " +
                h(rate) +
                "/week. " +
                (rate
                  ? "At the 595/792 subject share, projected finish " +
                    fmt(add(now, Math.ceil((7 * remaining) / ((rate * 595) / 792))), true) +
                    " · " +
                    h(Math.max(0, remaining - (weeks * rate * 595) / 792)) +
                    " short."
                  : "Insufficient evidence for an actual finish date.") +
                " Uncertain until sustained. Prefer selective resources before increasing hours.",
            ),
        ),
        section(
          "Time audit",
          row("UPSC logged", h(actual("2027", now))) +
            row("Interruptions", h(sum(all(), (r) => r.interruptions))) +
            row("2027 UPSC target", "792 h") +
            row("Outside capacity", h(debt(days.filter((d) => d.date < "2028")))) +
            note(
              "44 productive weeks and 8 buffer weeks. The weekly study ceiling is a planning estimate.",
            ),
        ),
      ) +
      section(
        "Syllabus evidence",
        M.subjects
          .map((s) => {
            const ls = M.leaves.filter((l) => l.subject === s.id);
            return row(e(s.name), done(ls) + " / " + ls.length + bar(done(ls), ls.length));
          })
          .join(""),
      ) +
      section(
        "Session history",
        all()
          .filter((r) => counted(r) || r.kind === "log")
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((r) =>
            row(
              btn(r.date + " · " + r.title, r.kind, r.id),
              e(r.minutes) + " min · " + e(r.status),
            ),
          )
          .join(""),
      )
    );
  }
  function refs(area) {
    const c = config();
    return section(
      area,
      (area === "Resources"
        ? note(
            "General IAS English access through " +
              c.general +
              ". Optional access through " +
              c.optional +
              " excludes Sociology. Verify lawful access. No automatic renewal or purchase. Use Notewise as the authoritative notebook.",
          ) +
          '<a class="mlink" href="' +
          M.notice +
          '">2026 notice · II–III ↗</a> · <a class="mlink" href="https://www.upsc.gov.in/">Official papers, keys and cutoffs ↗</a> · <a class="mlink" href="./docs/MISSION-COVERAGE.md">Mapping report ↗</a>'
        : note(
            "Confirm evaluation scope with your mentor. Share selected references manually with consent. Nothing is sent automatically.",
          )) +
        all()
          .filter((r) => r.area === area)
          .map((r) => row(btn(r.title, "ref", r.id), e(r.evidence)))
          .join(""),
      btn("Add reference", "ref", area),
    );
  }
  function render() {
    const tab = tabs.find((t) => slug(t) === location.hash.slice(1)) || tabs[0];
    const views = [
      overview,
      roadmap,
      () => curriculum(),
      coaching,
      planner,
      () => practice(tab),
      () =>
        section(
          "Recall queue",
          all()
            .filter((r) => r.next)
            .sort((a, b) => a.next.localeCompare(b.next))
            .map((r) =>
              row(
                btn(
                  r.title || M.topics[r.id]?.title,
                  r.kind === "topic"
                    ? "topic"
                    : r.kind === "activity"
                      ? "activity"
                      : r.kind === "log"
                        ? "log"
                        : r.kind === "practice"
                          ? "practice"
                          : "ref",
                  r.id,
                ),
                e(r.next) + (r.next <= today() ? " · due" : ""),
              ),
            )
            .join("") || note("Set a recall date on a topic or practice entry."),
        ),
      () => practice(tab),
      () => practice(tab),
      () =>
        section(
          "Sociology · English answers",
          note(
            "Hinglish recordings · verify access. Review after 4–6 weeks. Build a glossary, compare thinkers and connect Indian examples to Paper I.",
          ) +
            btn("Paper I", "paper", "o1") +
            btn("Paper II", "paper", "o2"),
        ) + curriculum(subject === "o2" ? "o2" : "o1"),
      () => practice(tab) + curriculum("csat"),
      () => refs(tab),
      () => refs(tab),
      analytics,
      cycle,
    ];
    const main = document.querySelector("main");
    main.classList.add("mission");
    main.innerHTML =
      '<div class="flex heading"><div><div class="kicker">CIVIL SERVICES</div><h1>UPSC Mission 2028</h1></div><div class="actions"><small id="sync">' +
      e(state.mode) +
      "</small> " +
      btn("Exam dates", "dates") +
      btn("Planner", "planner", "", "primary") +
      "</div></div>" +
      '<div class="msselect">' +
      tabIcon(tab) +
      pick(
        "view",
        "UPSC section",
        slug(tab),
        tabs.map((t) => [slug(t), t]),
      ) +
      "</div>" +
      '<div class="mstabs">' +
      tabs
        .map(
          (t) =>
            '<a href="#' +
            slug(t) +
            '" ' +
            (t === tab ? 'aria-current="page"' : "") +
            ">" +
            tabIcon(t) +
            e(t) +
            "</a>",
        )
        .join("") +
      "</div>" +
      (state.mission?.error
        ? note("UPSC data unavailable. Apply mission.sql and refresh. " + state.mission.error)
        : views[tabs.indexOf(tab)]());
  }
  function backup() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ schema: "mission-1", records: all() })], {
        type: "application/json",
      }),
    );
    a.download = "mission-" + today() + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  if (document.body.dataset.page === "upsc") {
    window.addEventListener("hashchange", () => {
      query = "";
      filter = "All";
      render();
    });
    document.addEventListener("change", (ev) => {
      const el = ev.target;
      if (!el.closest("main")) return;
      if (el.name === "view") {
        location.hash = el.value;
        return;
      }
      if (el.name === "day" && el.value) selected = el.value;
      else if (el.name === "subject") subject = el.value;
      else if (el.name === "filter") filter = el.value;
      else return;
      query = document.querySelector("main [name=query]")?.value || "";
      render();
    });
    document.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-ms]");
      if (!b) return;
      const { ms: a, val: v } = b.dataset;
      if (["event", "rule", "week", "settings"].includes(a)) return configure(a, v);
      if (a === "activity" || a === "log") return log(a, v);
      if (a === "topic") return topic(v);
      if (a === "lecture") return lecture(v);
      if (a === "csv") return csv();
      if (a === "new") return log(v, "");
      if (a === "practice") return log(saved(v).area, v);
      if (a === "backup") return backup();
      if (a === "ref") {
        const r = saved(v),
          area = r.area || v;
        return form(
          area,
          input("title", "Reference title", r.title, "text", "required") +
            input("evidence", "Notebook and page", r.evidence) +
            input("url", "Optional URL", r.url, "url") +
            input("next", "Follow up", r.next, "date"),
          (x, g) =>
            save(
              {
                ...r,
                ...x,
                kind: area === "Mentor" ? "mentor" : "resource",
                area,
                id: r.id || crypto.randomUUID(),
              },
              g,
            ),
        );
      }
      if (a === "queue") {
        backlogPage = Math.max(
          0,
          Math.min(
            Math.ceil(
              tasks(plan()).filter((t) => t.date < today() && !complete(t.id)).length / 20,
            ) - 1,
            backlogPage + Number(v),
          ),
        );
        render();
        document.querySelector("main details").open = true;
        return;
      }
      if (a === "paper") subject = v;
      if (a === "dates") location.hash = "exam-cycle";
      if (a === "planner") location.hash = "planner";
      if (a === "search") query = document.querySelector("[name=query]").value;
      if (a === "scale") scale = v;
      if (a === "step")
        selected =
          scale === "Month"
            ? add(selected.slice(0, 7) + "-01", v === "1" ? 32 : -1).slice(0, 7) + "-01"
            : add(selected, Number(v) * (scale === "Week" ? 7 : 1));
      if (a === "goto" || a === "month" || a === "day") {
        selected = v;
        scale = a === "month" ? "Month" : a === "day" ? "Day" : "Week";
        location.hash = "planner";
      }
      render();
    });
  }
  return { read, render, home, metrics, schedule };
})();
