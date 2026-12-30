const HomeFinance = (() => {
  let version = 0,
    subscription,
    timer;
  function hide(message = "Private vault · hidden") {
    version++;
    clearTimeout(timer);
    subscription?.unsubscribe();
    subscription = null;
    const b = document.querySelector("#home-reveal");
    if (!b) return;
    b.disabled = false;
    b.textContent = "Reveal";
    b.setAttribute("aria-pressed", "false");
    const card = b.closest("article");
    card.querySelector("p").textContent = message;
    card.querySelectorAll("dd").forEach((d) => (d.textContent = "••••"));
    card.querySelector("dt").textContent = "Net worth";
  }
  async function reveal(b) {
    if (b.getAttribute("aria-pressed") === "true") return hide();
    if (!client) return hide("Sign in on Home, then choose Reveal.");
    const token = ++version;
    b.disabled = true;
    b.textContent = "Checking…";
    try {
      const session = await PrivateSync.connect(() => {
        if (token === version) hide();
      }, client);
      if (version !== token) {
        session.subscription.unsubscribe();
        return;
      }
      subscription = session.subscription;
      const wallet = await PrivateSync.remembered(session.who, session.record);
      if (version !== token) return;
      if (!wallet) return hide("Open Finance and trust this private browser first.");
      const { settings, rows } = wallet.doc;
      const today = new Intl.DateTimeFormat("sv-SE", {
        timeZone: settings.zone || "Asia/Dubai",
      }).format(new Date());
      const w = Money.worth(rows, settings.base, today, settings.stale);
      const s = Money.savings(rows, settings.base, today.slice(0, 7) + "-01", today);
      const goals = Money.active(rows).filter(
        (r) => r.kind === "Goal" && r.status === "Approved" && r.date <= today,
      );
      const money = (x) =>
        Money.known(x)
          ? settings.base + " " + Money.text(x, 2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")
          : "Unknown";
      const values = [money(w.net), money(s.saved), goals.length + " approved"];
      if (
        !b.isConnected ||
        document.hidden ||
        (state.account && state.account.id !== session.who.id)
      )
        return hide();
      const card = b.closest("article");
      card.querySelector("p").textContent = "This month · hides in 60 seconds";
      card.querySelector("dt").textContent = w.missing ? "Partial net worth" : "Net worth";
      card.querySelectorAll("dd").forEach((d, i) => (d.textContent = values[i]));
      b.disabled = false;
      b.textContent = "Hide";
      b.setAttribute("aria-pressed", "true");
      timer = setTimeout(() => hide(), 60000);
    } catch {
      if (version === token) hide("Check your sign-in and unlock Finance first.");
    }
  }
  document.addEventListener("click", (e) => {
    if (e.target.id === "home-reveal") reveal(e.target);
    else if (e.target.closest("#account")) hide();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) hide();
  });
  window.addEventListener("pagehide", () => hide());
  return { hide };
})();
