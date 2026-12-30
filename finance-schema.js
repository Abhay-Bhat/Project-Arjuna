const FinanceSchema = (() => {
  const groups = {
    "Cash flow": [
      "Employment",
      "Account",
      "Dependency",
      "Snapshot",
      "Entry",
      "Budget",
      "Recurring",
      "Reconciliation",
      "FX",
      "Remittance",
    ],
    Debt: ["Card", "Statement", "Loan"],
    Investments: [
      "FD",
      "PPF",
      "EPF",
      "Equity",
      "Fund",
      "International",
      "Gold",
      "Property",
      "Other asset",
      "Trade",
      "IPS",
      "Exposure",
    ],
    Planning: ["Goal", "Allocation", "Scenario", "Commitment", "Gate", "Decision"],
    Protection: ["Policy", "Rider", "Nominee", "Travel", "Tax", "Rule", "Compliance"],
    Records: ["Document", "Review", "Reminder", "Journal"],
  };
  const common = "start access eligible lien classification repatriation nominee";
  const security =
    common + " identifier domicile isin quantity costBasis schemeCode thesis benchmark";
  const fields = {
    Employment: "start amount basic allowance notice service contract ruleFactor approval evidence",
    Account: common + " institution accountType alias aggregate retain",
    Dependency: "account dependency relationship verified",
    Snapshot: "account amount unitPrice available interestCredit override",
    Entry:
      "account flow amount to received fee fx external category subcategory merchant method recurring investment counterpart quantity disposedCost link",
    Budget: "flow amount frequency category domain essential",
    Recurring: "flow account amount frequency due category subcategory merchant method",
    Reconciliation: "account start opening closing",
    FX: "rate override",
    Remittance: "account to amount received fee fx spread reference",
    Card: "institution alias limit cycle due fee dependency rewards secured eligibility",
    Statement: "account due amount minimum paid fee rewards",
    Loan: "principal rate months extra due",
    FD:
      common +
      " principal rate compounds periods elapsed maturity maturityValue settlement tax renewal dependency",
    PPF: common + " openingFY maturity contribution dependency costBasis",
    EPF: common + " employer exit trust service eps contribution kyc costBasis",
    Equity: security,
    Fund: security + " sip mandate",
    International: security + " broker withholding estate portability",
    Gold: common + " weight purity karat costBasis price charges invoice",
    Property: common + " title purpose",
    "Other asset": common + " assetType",
    Trade: "account action quantity price fee tax amount lot external",
    IPS: "horizon equity fixed gold stocks drift rationale approval supersedes",
    Exposure: "account issuer percentage sleeve",
    Goal: "goalType minimum target stretch due priority evidence",
    Allocation: "account goal amount evidence",
    Scenario:
      "scenario rate salary pause extra floor annual withdrawal inflation years cost months oneOff buffer principal interest term drawdown",
    Commitment: "domain link amount due included",
    Gate: "goal gate criteria approval evidence",
    Decision: "domain link rationale approval evidence due",
    Policy:
      "insurer premium frequency coverage due expiry geography exclusions dependants waiting mandate nominee",
    Rider: "policy coverage premium expiry",
    Nominee: "relationship contact verification",
    Travel: "start country evidence",
    Tax: "fy taxType amount tax tds refund evidence approval",
    Rule: "jurisdiction url effective checked applicability supersedes approval evidence",
    Compliance: "jurisdiction due relationship evidence approval",
    Document: "fy reference expiry",
    Review: "frequency due evidence",
    Reminder: "due frequency",
    Journal: "reference",
  };
  const choices = {
    flow: [
      "Income",
      "Expense",
      "Transfer",
      "Card repayment",
      "Refund",
      "Reimbursement",
      "Investment purchase",
      "Investment redemption",
      "Lending",
      "Borrowing",
      "Currency conversion",
    ],
    retain: ["No", "Yes"],
    essential: ["Yes", "No"],
    settlement: ["Active", "Awaiting confirmation", "Renewed", "Redeemed"],
    frequency: ["Monthly", "Quarterly", "Annual", "Once"],
    domain: ["Personal", "Technical", "UPSC"],
    access: ["Unknown", "Liquid", "Restricted"],
    eligible: ["Unknown", "Confirmed", "Ineligible"],
    lien: ["Unknown", "No", "Yes"],
    override: ["No", "Yes"],
    aggregate: ["No", "Yes"],
    included: ["Unknown", "Yes", "No"],
    secured: ["Unknown", "Yes", "No"],
    action: ["Buy", "Sell", "Distribution", "Split"],
    approval: ["Pending", "Confirmed", "Rejected"],
    goalType: [
      "Emergency",
      "Property",
      "Retirement",
      "Marriage",
      "Villa",
      "Land",
      "Transition",
      "FI",
      "Education",
      "Other",
    ],
    scenario: ["Base", "Conservative", "Stress", "Leave", "Salary loss", "Market drawdown"],
    gate: ["Marriage", "Villa", "Resignation", "Land"],
    country: ["India", "UAE", "Other"],
    taxType: ["Salary", "Interest", "Dividend", "Gains", "Other", "Tax estimate", "TDS", "Refund"],
    sleeve: ["Equity", "Fixed income", "Gold", "Cash", "Other"],
  };
  const numbers =
    "disposedCost unitPrice costBasis maturityValue karat available interestCredit amount basic allowance service ruleFactor received fee fx opening closing rate spread limit rewards minimum paid principal months extra compounds periods elapsed tax contribution sip weight purity price charges quantity horizon equity fixed gold stocks drift percentage target stretch salary pause floor annual withdrawal inflation years cost oneOff buffer interest term drawdown premium coverage tds refund".split(
      " ",
    );
  const dates = "date start due exit expiry maturity verified effective checked".split(" ");
  const refs = {
    investment: ["Equity", "Fund", "International", "Gold"],
    counterpart: ["Loan", "Other asset"],
    recurring: ["Recurring"],
    account: Money.assets,
    to: ["Account", "Card", "FD", "EPF", "PPF"],
    dependency: Money.assets,
    goal: ["Goal"],
    policy: ["Policy"],
    lot: ["Trade"],
  };
  const stat = (k) =>
    k === "Entry"
      ? ["Planned", "Posted"]
      : k === "Trade"
        ? ["Pending", "Verified"]
        : ["Allocation", "Goal", "Commitment"].includes(k)
          ? ["Proposed", "Approved"]
          : [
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
              ].includes(k)
            ? ["Reported", "Verified", "Closed"]
            : ["Reported", "Proposed", "Verified", "Pending", "Deferred", "Complete"];
  const labels = {
    amount: "Amount",
    retain: "Include closed balance",
    schemeCode: "Public MF scheme code only",
    available: "Available card credit",
    costBasis: "Invested cost",
    quantity: "Units",
    essential: "Essential for reserve",
    rate: "Rate",
    openingFY: "Opening FY",
    fx: "Locked INR per AED",
    to: "Receiving account",
    external: "Statement reference",
    alias: "Last four digits only",
    lien: "Lien",
    aggregate: "Summary only · exclude from worth",
    compounds: "Compounds per year",
    periods: "Total contractual periods",
    elapsed: "Elapsed whole periods",
    purity: "Fine fraction · 0 to 1",
    weight: "Net grams",
    price: "Unit price",
    floor: "Minimum liquidity",
    extra: "Extra monthly amount",
    pause: "Months without salary",
    annual: "Annual FI spending incl. health and taxes",
    cost: "Monthly runway cost",
    oneOff: "One-off costs",
    buffer: "Buffer %",
    term: "Loan term in months",
    interest: "Annual loan rate %",
    years: "Years to projection",
    withdrawal: "Withdrawal %",
    inflation: "Annual inflation %",
    salary: "Net monthly income override",
    included: "Already budgeted",
    link: "Milestone reference",
    eligible: "Funding eligibility",
    approval: "Professional confirmation",
    service: "Verified service years",
    ruleFactor: "Confirmed gratuity multiplier per year",
    cycle: "Statement cycle",
    account: "Instrument",
    counterpart: "Linked loan (borrowing) or receivable (lending)",
    due: "Deadline",
    checked: "Source checked",
    fy: "India FY starting year",
    fee: "Fees",
    externalId: "Import reference",
    url: "Official HTTPS URL",
  };
  const title = (k, key) =>
    key === "rate"
      ? ["FX", "Scenario"].includes(k)
        ? "INR per AED"
        : "Annual rate %"
      : key === "approval" && ["Decision", "IPS", "Gate"].includes(k)
        ? "Personal approval"
        : key === "price" && k === "Gold"
          ? "Pure gold price per gram"
          : key === "amount" && k === "Employment"
            ? "Net monthly salary"
            : labels[key] || key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
  function keys(k) {
    return ["label", "date", "currency", "status", "source", ...fields[k].split(" "), "notes"];
  }
  function normalize(input) {
    const k = input.kind;
    Money.requireValue(Object.hasOwn(fields, k), "Unknown record type.");
    const r = { kind: k };
    for (const key of keys(k)) {
      let v = input[key];
      v = Money.known(v) ? String(v).trim() || null : null;
      if (v !== null) {
        const options = key === "status" ? stat(k) : choices[key];
        if (options) Money.requireValue(options.includes(v), "Invalid " + key);
        if (numbers.includes(key)) {
          const n = Money.decimal(v);
          if (!["opening", "closing", "amount", "spread", "inflation", "extra"].includes(key))
            Money.requireValue(n >= 0n, "Negative " + key);
          if (["months", "term", "periods", "elapsed", "pause", "years", "compounds"].includes(key))
            Money.requireValue(/^\d{1,5}$/.test(v), "Use a whole number.");
        } else if (refs[key] && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v)) {
          /* referenced row is checked during preflight */
        } else if (dates.includes(key)) Money.requireValue(Money.validDate(v), "Use ISO dates.");
        else
          Money.requireValue(
            v.length <= 600 && !/(?:\d[ -]?){13,19}|\b(?:cvv|otp|password|pin)\s*[:=]/i.test(v),
            "Remove private identifiers or shorten the text.",
          );
        if (key === "alias") Money.requireValue(/^\d{4}$/.test(v), "Only four digits are allowed.");
        if (key === "url") Money.requireValue(/^https:\/\//.test(v), "HTTPS required.");
      }
      r[key] = v;
    }
    Money.requireValue(
      r.source && r.label && r.status && r.date,
      "Enter a label, date, source and status.",
    );
    if (k === "Budget" || k === "Recurring")
      Money.requireValue(
        ["Income", "Expense"].includes(r.flow) && r.frequency && r.frequency !== "Once",
        "Choose income or expense and a repeating period.",
      );
    if (k === "Entry") Money.requireValue(r.flow, "Select a transaction type.");
    if (k === "Travel") Money.requireValue(r.start && r.country, "Supply start and country.");
    if (k === "Trade")
      Money.requireValue(r.account && r.action, "Choose an instrument and action.");
    if (["Rule", "Gate", "Decision", "IPS"].includes(k) && r.approval === "Confirmed")
      Money.requireValue(r.evidence, "Add evidence for this approval.");
    if (k === "Commitment" && r.status === "Approved")
      Money.requireValue(
        r.included !== "Unknown" && r.included && r.due && r.amount,
        "Confirm budget treatment, deadline and cost.",
      );
    return r;
  }
  return { fields, groups, choices, numbers, dates, refs, stat, title, keys, normalize };
})();
if (typeof module !== "undefined") module.exports = FinanceSchema;
