const Planning = ((m) => {
  const {
    unit,
    decimal: D,
    mul,
    div,
    known,
    text,
    sum,
    active,
    convert,
    validDate,
    requireValue: check,
  } = m;
  const numeric = (x) => (known(x) ? Number(text(x)) : null);
  const fixed = (x) => (Number.isFinite(x) ? D(x.toFixed(8)) : null);
  const pct = (x) => div(x, 100n);
  const day = 86400000;
  function emi(p, rate, n) {
    if (![p, rate, n].every(known)) return null;
    check(
      p >= 0n && rate >= 0n && Number.isInteger(+n) && +n > 0 && +n <= 1200,
      "Invalid loan term or rate.",
    );
    const i = numeric(rate) / 1200;
    return i ? fixed((numeric(p) * i) / -Math.expm1(-n * Math.log1p(i))) : div(p, BigInt(n));
  }
  function amortize(p, rate, n, extra = 0n) {
    const payment = emi(p, rate, n);
    if (payment === null) return [];
    check(extra >= 0n, "Prepayment cannot be negative.");
    const schedule = [];
    for (let j = 1; j <= n && p > 0n; j++) {
      const interest = div(p * rate, 1200n * unit),
        due = p + interest;
      const paid = due < payment + extra || j == n ? due : payment + extra;
      p = due - paid;
      schedule.push({ month: j, paid, interest, outstanding: p });
    }
    return schedule;
  }
  function fd(p, rate, periods, compounds) {
    if (![p, rate, periods, compounds].every(known)) return null;
    check(
      +compounds >= 1 && +periods >= 0 && +periods <= 36000 && Number.isInteger(+periods),
      "Invalid compounding convention.",
    );
    return fixed(numeric(p) * (1 + numeric(rate) / (100 * compounds)) ** periods);
  }
  function gold(weight, purity, price, charges) {
    if (![weight, purity, price, charges].every(known)) return null;
    check(
      purity > 0n && purity <= unit && weight > 0n,
      "Use net grams and purity between 0 and 1.",
    );
    return mul(mul(weight, purity), price) - charges;
  }
  function travel(rows, year, inclusive = true) {
    const parse = (s) => {
      check(validDate(s), "Invalid travel date.");
      return Date.parse(s) / day;
    };
    const lo = parse(year + "-04-01"),
      hi = parse(+year + 1 + "-04-01");
    let last = -Infinity,
      total = 0;
    for (const r of [...rows].sort((a, b) => a.start.localeCompare(b.start))) {
      const a = parse(r.start),
        b = parse(r.date) + (inclusive ? 1 : 0);
      check(a >= last && b >= a, "Travel dates overlap or are reversed.");
      total += Math.max(0, Math.min(b, hi) - Math.max(a, lo));
      last = b;
    }
    return rows.length ? total : null;
  }
  function xirr(flows) {
    if (
      flows.some((r) => !validDate(r.date) || !known(r.amount)) ||
      !flows.some((r) => r.amount < 0n) ||
      !flows.some((r) => r.amount > 0n) ||
      new Set(flows.map((r) => r.date)).size < 2
    )
      return { state: "Insufficient cash flows" };
    const start = Math.min(...flows.map((r) => Date.parse(r.date)));
    const terms = flows.map((r) => [numeric(r.amount), (Date.parse(r.date) - start) / day / 365]);
    const f = (y) => terms.reduce((s, [v, t]) => s + v * Math.exp(-y * t), 0);
    const roots = [];
    let prev = -10,
      fa = f(prev);
    for (let i = -999; i <= 1200; i++) {
      let a = prev,
        b = i / 100,
        fb = f(b);
      if (fb === 0 || fa * fb < 0) {
        if (fb !== 0)
          for (let k = 0; k < 70; k++) {
            const mid = (a + b) / 2;
            if (f(mid) * f(a) <= 0) b = mid;
            else a = mid;
          }
        roots.push(Math.expm1(b));
      }
      prev = i / 100;
      fa = fb;
    }
    return roots.length === 1
      ? { state: "Estimate", rate: roots[0] }
      : { state: roots.length ? "Multiple roots" : "No root found" };
  }
  function holding(rows, id, asof) {
    const ops = active(rows)
      .filter((r) => r.kind === "Trade" && r.account === id && r.date <= asof)
      .sort((a, b) => a.date.localeCompare(b.date));
    const lots = new Map(),
      flows = [];
    let realized = 0n,
      distributions = 0n,
      fees = 0n,
      taxes = 0n,
      paid = 0n;
    for (const op of ops) {
      const qty = D(op.quantity),
        price = D(op.price),
        fee = D(op.fee),
        tax = D(op.tax);
      if (op.status !== "Verified" || ![fee, tax].every(known))
        return { state: "Pending verified costs" };
      fees += fee;
      taxes += tax;
      let cash;
      if (op.action === "Distribution") {
        if (!known(op.amount)) return { state: "Distribution unknown" };
        cash = D(op.amount) - fee - tax;
        distributions += cash;
      } else if (op.action === "Split") {
        if (!qty || qty < 0n) return { state: "Missing split ratio" };
        for (const lot of lots.values()) lot.quantity = mul(lot.quantity, qty);
        continue;
      } else {
        if (!qty || qty < 0n || !known(price)) return { state: "Incomplete trade" };
        const gross = mul(qty, price);
        if (op.action === "Buy") {
          cash = -(gross + fee + tax);
          paid -= cash;
          lots.set(op.id, { quantity: qty, cost: -cash });
        } else {
          const lot = lots.get(op.lot);
          check(lot && lot.quantity >= qty, "Verify disposal lot and available quantity.");
          const cost = div(lot.cost * qty, lot.quantity);
          lot.quantity -= qty;
          lot.cost -= cost;
          cash = gross - fee - tax;
          realized += cash - cost;
        }
      }
      flows.push({ date: op.date, amount: cash });
    }
    if (!ops.length) return { state: "No verified trades" };
    const remaining = sum([...lots.values()].map((l) => l.cost)),
      quantity = sum([...lots.values()].map((l) => l.quantity));
    const snap = m.latest(
      active(rows).filter((r) => r.kind === "Snapshot" && r.account === id),
      asof,
    );
    const terminal =
      quantity === 0n ? 0n : snap && snap.date >= ops.at(-1).date ? D(snap.amount) : null;
    const unrealized = terminal === null ? null : terminal - remaining;
    const gain = unrealized === null ? null : unrealized + realized + distributions;
    const duration = (Date.parse(asof) - Date.parse(ops[0].date)) / day;
    return {
      state: terminal === null ? "Missing terminal value" : "Verified lots",
      quantity,
      remaining,
      fees,
      taxes,
      distributions,
      realized,
      unrealized,
      gain,
      absolute: paid > 0n && known(gain) ? div(gain * 100n * unit, paid) : null,
      cagr:
        paid > 0n && known(terminal) && terminal >= 0n && flows.length === 1 && duration > 0
          ? fixed(((numeric(terminal) / numeric(paid)) ** (365 / duration) - 1) * 100)
          : null,
      xirr: xirr([...flows, { date: asof, amount: terminal }]),
    };
  }
  // Read-only planning estimates. Never book a forecast as an actual allocation.
  function coverage(rows, base, date, days = 31) {
    const data = active(rows),
      w = m.worth(data, base, date, days);
    const allocations = data.filter(
      (r) => r.kind === "Allocation" && r.status === "Approved" && r.date <= date,
    );
    const manual = new Set(allocations.map((a) => a.goal)),
      byGoal = new Map();
    let pool = 0n,
      pension = 0n,
      excluded = 0,
      stale = 0,
      missingDebt = false;
    for (const i of w.items) {
      const { a, amount } = i;
      if (!known(amount)) {
        if (["Loan", "Card"].includes(a.kind) || i.native < 0n) missingDebt = true;
        excluded++;
        continue;
      }
      if (amount < 0n) {
        pool += amount;
        continue;
      }
      if (!amount) continue;
      const retirement = ["PPF", "EPF"].includes(a.kind);
      if (
        ["Loan", "Card"].includes(a.kind) ||
        a.lien === "Yes" ||
        a.eligible === "Ineligible" ||
        (!retirement && a.access === "Restricted") ||
        a.status === "Closed"
      ) {
        excluded++;
        continue;
      }
      const reserved = convert(i.reserved, a.currency, base, w.rate);
      if (!known(reserved) || amount <= reserved) continue;
      if (i.stale) stale++;
      if (retirement) pension += amount - reserved;
      else pool += amount - reserved;
    }
    if (pool < 0n) {
      pension = pension + pool > 0n ? pension + pool : 0n;
      pool = 0n;
    }
    const candidates = [];
    for (const g of data.filter(
      (r) => r.kind === "Goal" && r.status === "Approved" && r.date <= date,
    )) {
      const target = convert(D(g.target), g.currency, base, w.rate);
      if (manual.has(g.id)) {
        byGoal.set(g.id, { manual: true, funded: goal(data, g, date, w.rate).funded });
      } else if (target > 0n && !missingDebt) {
        candidates.push({ g, target, share: 0n });
      } else byGoal.set(g.id, { manual: false, funded: null });
    }
    function split(list, available) {
      const total = sum(list.map((x) => x.target - x.share));
      if (!total) return;
      const budget = available < total ? available : total;
      let cumulative = 0n,
        used = 0n;
      for (const item of list) {
        cumulative += item.target - item.share;
        const next = (budget * cumulative) / total;
        item.share += next - used;
        used = next;
      }
    }
    split(
      candidates.filter(({ g }) => ["Retirement", "FI"].includes(g.goalType)),
      pension,
    );
    split(candidates, pool);
    for (const { g, share } of candidates)
      byGoal.set(g.id, { manual: false, funded: convert(share, base, g.currency, w.rate) });
    return { byGoal, pool, pension, excluded, stale, missingDebt, allocations };
  }
  function maturityReturn(cost, maturity) {
    return cost > 0n && known(maturity) ? div((maturity - cost) * 100n * unit, cost) : null;
  }
  function goal(rows, g, date, rate) {
    const data = active(rows),
      alloc = data.filter(
        (a) =>
          a.kind === "Allocation" && a.goal === g.id && a.status === "Approved" && a.date <= date,
      );
    const holdings = m.worth(rows, g.currency, date);
    const funded = alloc.map((a) => {
      const item = holdings.items.find((i) => i.a.id === a.account);
      return item?.liquid && item.free !== null && item.free >= 0n && !item.stale
        ? convert(D(a.amount), a.currency, g.currency, rate)
        : null;
    });
    const total = funded.length && funded.every(known) ? sum(funded) : null;
    const target = D(g.target);
    return { funded: total, gap: known(target) && known(total) ? target - total : null };
  }
  function forecast(rows, start, months, base, scenario) {
    const data = active(rows),
      hold = m.worth(data, base, start);
    const rate = D(scenario.rate) ?? hold.rate;
    const plan = m.budget(rows, base, rate);
    let cash = hold.free,
      low = cash;
    const reserve = D(scenario.floor);
    if (
      cash === null ||
      hold.items.some((i) => i.liquid && (!known(i.free) || i.stale)) ||
      reserve === null ||
      !known(plan.surplus)
    )
      return [];
    const adjustment = D(scenario.extra),
      income = D(scenario.salary);
    const goals = data.filter((g) => g.kind === "Goal" && g.status === "Approved");
    if (goals.some((g) => !g.due || !known(g.target))) return [];
    const result = [];
    for (let i = 0; i < months; i++) {
      const date = new Date(Date.UTC(+start.slice(0, 4), +start.slice(5, 7) + i, 0))
        .toISOString()
        .slice(0, 10);
      const due = goals.filter((g) => g.due <= date && (i === 0 || g.due > result.at(-1).date));
      let committed = 0n;
      for (const g of due) {
        const gap = goal(data, g, start, rate).gap;
        if (gap === null) return [];
        const need = convert(gap, g.currency, base, rate);
        if (need === null) return [];
        if (need > 0n) committed += need;
      }
      for (const r of data.filter(
        (x) =>
          x.kind === "Commitment" &&
          x.status === "Approved" &&
          x.due?.slice(0, 7) === date.slice(0, 7) &&
          x.included !== "Yes" &&
          !(
            x.link &&
            data.some((y) => y.kind === "Entry" && y.status === "Posted" && y.link === x.link)
          ),
      )) {
        const cost = convert(D(r.amount), r.currency, base, rate);
        if (cost === null) return [];
        committed += cost;
      }
      cash +=
        (i < Number(scenario.pause || 0) ? 0n : (income ?? plan.income)) -
        plan.expense -
        (adjustment ?? 0n) -
        committed;
      if (cash < low) low = cash;
      result.push({
        date,
        cash,
        low,
        committed,
        breach: cash < reserve,
        due: due.map((g) => g.label),
      });
    }
    return result;
  }
  function runway(cost, months, oneOff, buffer) {
    if (![cost, months, oneOff, buffer].every(known)) return null;
    return mul(cost * BigInt(months) + oneOff, unit + pct(buffer));
  }
  function fi(annual, rate, inflation, years) {
    if (![annual, rate, inflation, years].every(known) || rate <= 0n) return null;
    return fixed(
      (numeric(annual) * (1 + numeric(inflation) / 100) ** Number(years) * 100) / numeric(rate),
    );
  }
  function professional(r) {
    return r.approval === "Confirmed" &&
      r.evidence &&
      r.effective &&
      r.checked &&
      r.url &&
      r.applicability
      ? "Professionally confirmed"
      : "Pending";
  }
  return {
    coverage,
    maturityReturn,
    emi,
    amortize,
    fd,
    gold,
    travel,
    xirr,
    holding,
    goal,
    forecast,
    fi,
    runway,
    professional,
    numeric,
    fixed,
  };
})(typeof module === "undefined" ? Money : require("./finance-model"));
if (typeof module !== "undefined") module.exports = Planning;
