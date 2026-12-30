const Money = (() => {
  const unit = 100000000n;
  const known = (x) => x !== null && x !== undefined && x !== "";
  function requireValue(v, message) {
    if (!v) throw Error(message);
  }
  function decimal(v) {
    if (!known(v)) return null;
    const m = /^(-?)(\d{1,18})(?:\.(\d{1,8}))?$/.exec(String(v));
    requireValue(m, "Use a decimal with at most eight fractional digits.");
    return (m[1] ? -1n : 1n) * (BigInt(m[2]) * unit + BigInt((m[3] || "").padEnd(8, "0")));
  }
  function div(a, b) {
    requireValue(b !== 0n, "Division by zero.");
    const sign = a < 0n !== b < 0n ? -1n : 1n;
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    return sign * ((a + b / 2n) / b);
  }
  function text(n, places = 8) {
    if (!known(n)) return null;
    const d = 10n ** BigInt(places),
      x = div(n * d, unit),
      a = x < 0n ? -x : x;
    return (
      (x < 0n ? "-" : "") +
      (a / d).toString() +
      (places ? "." + (a % d).toString().padStart(places, "0") : "")
    );
  }
  const mul = (a, b) => div(a * b, unit);
  const sum = (values) => values.reduce((a, b) => a + b, 0n);
  const validDate = (d) =>
    /^\d{4}-\d\d-\d\d$/.test(d) &&
    Number.isFinite(Date.parse(d)) &&
    new Date(d).toISOString().slice(0, 10) === d;
  const fiscal = (d) => Number(d.slice(0, 4)) - (Number(d.slice(5, 7)) < 4 ? 1 : 0);
  function convert(n, from, to, rate) {
    if (!known(n)) return null;
    if (from === to) return n;
    if (!rate || rate <= 0n) return null;
    return from === "AED" ? mul(n, rate) : div(n * unit, rate);
  }
  const latest = (rows, date) =>
    rows
      .filter((x) => x.date <= date)
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) ||
          Number(b.override === "Yes") - Number(a.override === "Yes"),
      )[0];
  const active = (rows) => rows.filter((r) => !r.deleted);
  const ids = (rows) => new Map(rows.map((r) => [r.id, r]));
  function budget(rows, base, rate) {
    const plan = active(rows).filter((r) => r.kind === "Budget" && r.status !== "Deferred");
    const entries = plan.map((r) => {
      const a = convert(decimal(r.amount), r.currency, base, rate);
      return {
        ...r,
        monthly:
          a === null
            ? null
            : r.frequency === "Annual"
              ? div(a, 12n)
              : r.frequency === "Quarterly"
                ? div(a, 3n)
                : a,
      };
    });
    const total = (type) => {
      const part = entries.filter((x) => x.flow === type);
      return !part.length || part.some((r) => r.monthly === null)
        ? null
        : sum(part.map((x) => x.monthly));
    };
    const income = total("Income"),
      expense = total("Expense");
    return {
      entries,
      income,
      expense,
      surplus: income === null || expense === null ? null : income - expense,
    };
  }
  const incoming = ["Income", "Refund", "Reimbursement", "Investment redemption", "Borrowing"];
  const internal = ["Transfer", "Card repayment", "Currency conversion"];
  function postings(r, accounts) {
    if (r.status !== "Posted") return [];
    const a = accounts.get(r.account),
      amount = decimal(r.amount),
      fee = decimal(r.fee) || 0n;
    requireValue(
      a && a.currency === r.currency && amount > 0n && fee >= 0n,
      "Check account, currency, amount and fee.",
    );
    const result = [
      { account: a.id, currency: a.currency, amount: incoming.includes(r.flow) ? amount : -amount },
    ];
    if (internal.includes(r.flow)) {
      const b = accounts.get(r.to);
      requireValue(b && b.id !== a.id, "Choose a different destination.");
      requireValue(
        ["Account", "Card"].includes(b.kind) ||
          (r.flow === "Transfer" && ["FD", "PPF", "EPF"].includes(b.kind)),
        "For a unit-based holding choose Investment purchase and enter units.",
      );
      const received = b.currency === a.currency ? amount : decimal(r.received);
      requireValue(received > 0n, "Enter the amount actually received.");
      requireValue(r.flow !== "Card repayment" || b.kind === "Card", "Choose a destination card.");
      result.push({ account: b.id, currency: b.currency, amount: received });
    }
    if (r.counterpart) {
      const counterpart = accounts.get(r.counterpart),
        loan = r.flow === "Borrowing";
      requireValue(
        (loan || r.flow === "Lending") &&
          counterpart?.kind === (loan ? "Loan" : "Other asset") &&
          counterpart.currency === a.currency,
        "Link borrowing to a loan or lending to a receivable in the account currency.",
      );
      result.push({
        account: counterpart.id,
        currency: a.currency,
        amount: loan ? -amount : amount,
      });
    }
    if (fee) result.push({ account: a.id, currency: a.currency, amount: -fee });
    return result;
  }
  // All summaries and category drill-downs consume the same signed cash-flow legs.
  function cashLegs(r, base) {
    if (r.kind !== "Entry" || r.status !== "Posted") return [];
    const fx = decimal(r.fx),
      legs = [];
    const leg = (category, type, value) =>
      legs.push({ id: r.id, category, type, value: convert(value, r.currency, base, fx) });
    if (["Income", "Expense", "Refund", "Reimbursement"].includes(r.flow)) {
      const refund = ["Refund", "Reimbursement"].includes(r.flow);
      leg(
        r.category?.trim() || "Uncategorised",
        r.flow === "Income" ? "Income" : "Expense",
        decimal(r.amount) * (refund ? -1n : 1n),
      );
    }
    if (decimal(r.fee)) leg("Fees", "Expense", decimal(r.fee));
    return legs;
  }
  function savings(rows, base, start, end) {
    let income = 0n,
      expense = 0n,
      missing = 0,
      count = 0;
    const categories = new Map();
    for (const r of active(rows)) {
      if (r.kind !== "Entry" || r.status !== "Posted" || r.date < start || r.date > end) continue;
      count++;
      const legs = cashLegs(r, base);
      if (legs.some((x) => x.value === null)) {
        missing++;
        continue;
      }
      for (const { category, type, value } of legs) {
        if (type === "Income") income += value;
        else {
          expense += value;
          categories.set(category, (categories.get(category) ?? 0n) + value);
        }
      }
    }
    return {
      income: count ? income : null,
      expense: count ? expense : null,
      saved: !count || missing ? null : income - expense,
      missing,
      categories,
    };
  }
  function duplicateGroups(rows) {
    const groups = new Map();
    for (const r of active(rows)) {
      if (r.kind !== "Entry" || r.status !== "Posted") continue;
      const key = fingerprint({ ...r, external: null });
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(r);
    }
    return [...groups.values()].filter((g) => g.length > 1);
  }
  function afterStatement(post, snap) {
    if (!snap) return false;
    if (post.date !== snap.date) return post.date > snap.date;
    const cutoff = snap.balanceAt || snap.created;
    return Boolean(
      post.created && cutoff && Date.parse(post.postedAt || post.created) > Date.parse(cutoff),
    );
  }
  function reconcile(rows, r) {
    if (!known(r.opening) || !known(r.closing)) return null;
    const map = ids(active(rows));
    const delta = sum(
      active(rows)
        .filter(
          (x) =>
            x.kind === "Entry" && x.status === "Posted" && x.date >= r.start && x.date <= r.date,
        )
        .flatMap((x) => postings(x, map))
        .filter((x) => x.account === r.account)
        .map((x) => x.amount),
    );
    return (
      decimal(r.opening) +
      (["Loan", "Card"].includes(map.get(r.account)?.kind) ? -delta : delta) -
      decimal(r.closing)
    );
  }
  const assets = [
    "Account",
    "Card",
    "Loan",
    "FD",
    "PPF",
    "EPF",
    "Equity",
    "Fund",
    "International",
    "Gold",
    "Property",
    "Other asset",
  ];
  function holdingAt(data, asset, date, cutoff) {
    let units = decimal(asset.kind === "Gold" ? asset.weight : asset.quantity),
      cost = decimal(asset.costBasis);
    const events = active(data)
      .filter(
        (r) =>
          r.kind === "Entry" &&
          r.status === "Posted" &&
          r.investment === asset.id &&
          r.date <= date &&
          (!cutoff ||
            r.date !== date ||
            !r.created ||
            Date.parse(r.postedAt || r.created) <= Date.parse(cutoff)),
      )
      .sort(
        (a, b) => a.date.localeCompare(b.date) || (a.created || "").localeCompare(b.created || ""),
      );
    for (const r of events) {
      const qty = decimal(r.quantity),
        buy = r.flow === "Investment purchase";
      requireValue(
        (buy || r.flow === "Investment redemption") &&
          r.currency === asset.currency &&
          qty > 0n &&
          known(units) &&
          r.date >= asset.date,
        "Choose a holding with known starting units in the payment currency and enter a valid quantity and date.",
      );
      if (buy && units === 0n && cost === null) cost = 0n;
      units += buy ? qty : -qty;
      requireValue(units >= 0n, "You cannot redeem more units than you hold.");
      if (!units) cost = 0n;
      else if (cost !== null) {
        if (buy) cost += decimal(r.amount) + (decimal(r.fee) || 0n);
        else if (known(r.disposedCost)) cost -= decimal(r.disposedCost);
        else cost = div(cost * units, units + qty);
        requireValue(cost === null || cost >= 0n, "Disposal cost exceeds remaining cost.");
      }
    }
    return { units, cost };
  }
  function worth(rows, base, date, days = 31) {
    const data = active(rows),
      quote = latest(
        data.filter((x) => x.kind === "FX"),
        date,
      );
    const rate = decimal(quote?.rate);
    const ledger = ids(data),
      post = data
        .filter((x) => x.kind === "Entry" && x.status === "Posted" && x.date <= date)
        .flatMap((r) =>
          postings(r, ledger).map((p) => ({
            ...p,
            date: r.date,
            created: r.postedAt || r.created,
          })),
        );
    const byAccount = new Map(),
      snapshots = new Map(),
      trades = new Map();
    const index = (map, key, r) => {
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(r);
    };
    for (const p of post) index(byAccount, p.account, p);
    for (const r of data) {
      if (r.kind === "Snapshot") index(snapshots, r.account, r);
      if (r.kind === "Entry" && r.investment) index(trades, r.investment, r);
    }
    const items = data
      .filter(
        (a) =>
          assets.includes(a.kind) &&
          (a.status !== "Closed" || a.retain === "Yes") &&
          a.aggregate !== "Yes" &&
          (!a.start || a.start <= date),
      )
      .map((a) => {
        const snap = latest(snapshots.get(a.id) || [], date);
        const liability = ["Loan", "Card"].includes(a.kind);
        let native =
          a.kind === "Card" && known(snap?.available) && known(a.limit)
            ? decimal(a.limit) - decimal(snap.available)
            : decimal(snap?.amount);
        if (
          native !== null &&
          ["Card", "Account", "Loan", "Other asset", "PPF", "EPF", "FD"].includes(a.kind)
        ) {
          const delta = sum(
            (byAccount.get(a.id) || []).filter((p) => afterStatement(p, snap)).map((p) => p.amount),
          );
          native += liability ? -delta : delta;
        }
        const events = trades.get(a.id) || [];
        const { units, cost: bookCost } = holdingAt(events, a, date);
        let cost = bookCost;
        if (["FD", "PPF", "EPF"].includes(a.kind)) {
          // Opening principal is independent of later statement valuations.
          const principal = decimal(a.kind === "FD" ? a.principal : a.costBasis);
          const deposits = (byAccount.get(a.id) || []).filter((p) => p.date >= a.date);
          cost =
            known(principal) && a.date <= date
              ? principal + sum(deposits.map((p) => p.amount))
              : null;
        }
        if (known(units) && known(native) && snap) {
          const oldUnits = holdingAt(events, a, snap.date, snap.balanceAt || snap.created).units;
          if (known(snap.unitPrice) && a.kind !== "Gold")
            native = mul(units, decimal(snap.unitPrice));
          else if (units !== oldUnits) native = oldUnits ? div(native * units, oldUnits) : null;
        }
        const converted = convert(native, a.currency, base, rate);
        const amount = converted === null ? null : liability ? -converted : converted;
        const stale =
          snap &&
          ((Date.parse(date) - Date.parse(snap.date)) / 86400000 > days ||
            (a.currency !== base &&
              quote &&
              (Date.parse(date) - Date.parse(quote.date)) / 86400000 > days));
        const liquid =
          a.status !== "Closed" &&
          a.access === "Liquid" &&
          !liability &&
          a.lien === "No" &&
          a.eligible === "Confirmed";
        const reserved = sum(
          data
            .filter(
              (x) =>
                x.kind === "Allocation" &&
                x.account === a.id &&
                x.date <= date &&
                x.status === "Approved",
            )
            .map((r) => decimal(r.amount)),
        );
        const free =
          liquid && native !== null ? convert(native - reserved, a.currency, base, rate) : null;
        return { a, native, amount, stale, liquid, free, reserved, snap, units, cost };
      });
    const subtotal = (key) => {
      const v = items.map((i) => i[key]).filter(known);
      return v.length ? sum(v) : null;
    };
    const liquid = items.filter((x) => x.liquid && known(x.amount));
    return {
      items,
      net: subtotal("amount"),
      gross: liquid.length ? sum(liquid.map((x) => x.amount)) : null,
      free: subtotal("free"),
      missing: items.filter((x) => x.amount === null).length,
      stale: items.filter((x) => x.stale).length,
      rate,
    };
  }
  function fingerprint(r) {
    return (
      r.account +
      "|" +
      (r.external ||
        JSON.stringify([
          r.date,
          r.flow,
          r.label.trim().toLowerCase(),
          r.currency,
          text(decimal(r.amount)),
          r.to || "",
        ]))
    );
  }
  function stage(rows, entries) {
    const seen = new Set(
        active(rows)
          .filter((r) => r.kind === "Entry")
          .map(fingerprint),
      ),
      fresh = [];
    for (const r of entries) {
      const key = fingerprint(r);
      if (!seen.has(key)) {
        seen.add(key);
        fresh.push(r);
      }
    }
    return { fresh, duplicates: entries.length - fresh.length };
  }
  function validate(rows) {
    const live = active(rows),
      map = ids(live),
      unique = new Set();
    requireValue(map.size === live.length, "Duplicate record key.");
    for (const r of live) {
      requireValue(r.id && r.label?.trim() && validDate(r.date), "Supply a label and valid date.");
      requireValue(["AED", "INR"].includes(r.currency), "Unsupported currency.");
      for (const key of ["account", "to", "goal", "lot", "policy", "dependency", "counterpart"])
        if (r[key]) requireValue(map.has(r[key]), "A record depends on a missing or deleted item.");
      const a = map.get(r.account);
      if (r.kind === "Entry") {
        if (r.investment) {
          const holding = map.get(r.investment);
          requireValue(holding, "Select an existing investment.");
          holdingAt(live, holding, "9999-12-31");
        }
        postings(r, map);
        if (r.external) {
          const k = fingerprint(r);
          requireValue(!unique.has(k), "Duplicate statement identifier.");
          unique.add(k);
        }
        if (r.link && r.status === "Posted") {
          requireValue(!unique.has("link:" + r.link), "This milestone already has a posted cost.");
          unique.add("link:" + r.link);
        }
      }
      if (["Snapshot", "Allocation", "Reconciliation"].includes(r.kind))
        requireValue(
          a && r.currency === a.currency && assets.includes(a.kind),
          "Select an instrument and match its currency.",
        );
      if (r.kind === "Snapshot") {
        const k = "snapshot:" + a.id + ":" + r.date;
        requireValue(!unique.has(k), "Only one valuation per instrument and date.");
        unique.add(k);
      }
      if (r.kind === "Commitment" && r.link && r.status === "Approved") {
        const k = "planned:" + r.link;
        requireValue(!unique.has(k), "Duplicate commitment.");
        unique.add(k);
      }
      if (r.kind === "FX") requireValue(decimal(r.rate) > 0n, "A positive FX quote is required.");
      if (r.kind === "Allocation" && r.status === "Approved") {
        requireValue(
          map.get(r.goal)?.kind === "Goal" && decimal(r.amount) > 0n,
          "Select a goal and positive amount.",
        );
        const item = worth(live, r.currency, r.date).items.find((i) => i.a.id === a.id);
        requireValue(
          item?.liquid && item.free !== null && item.free >= 0n && !item.stale,
          "Need a current verified liquid balance with sufficient unreserved funds.",
        );
      }
      if (r.start && ["Travel", "Reconciliation"].includes(r.kind))
        requireValue(r.start <= r.date, "End precedes start.");
    }
    return true;
  }
  function csv(s) {
    requireValue(s.length < 2000000, "File too large.");
    let a = [],
      line = [],
      v = "",
      quoted = false;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '"') {
        if (quoted && s[i + 1] === '"') {
          v += '"';
          i++;
        } else quoted = !quoted;
      } else if (!quoted && (c === "," || c === "\n")) {
        line.push(v.trim());
        v = "";
        if (c === "\n") {
          a.push(line);
          line = [];
        }
      } else v += c;
    }
    requireValue(!quoted, "Unclosed CSV field.");
    if (v || line.length) a.push([...line, v.trim()]);
    return a.filter((row) => row.some(Boolean));
  }
  const safeCell = (s) => {
    s = String(s ?? "");
    return /^[\s]*[=+@-]/.test(s) && !/^-[0-9]+(\.\d+)?$/.test(s) ? "'" + s : s;
  };
  const csvOut = (rows) =>
    rows
      .map((row) => row.map((v) => '"' + safeCell(v).replaceAll('"', '""') + '"').join(","))
      .join("\r\n");
  return {
    unit,
    known,
    requireValue,
    decimal,
    div,
    mul,
    text,
    sum,
    validDate,
    fiscal,
    convert,
    latest,
    active,
    ids,
    budget,
    postings,
    incoming,
    internal,
    holdingAt,
    savings,
    cashLegs,
    duplicateGroups,
    afterStatement,
    reconcile,
    assets,
    worth,
    stage,
    validate,
    csv,
    csvOut,
    safeCell,
  };
})();
if (typeof module !== "undefined") module.exports = Money;
