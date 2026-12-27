// Fixed public endpoints only. Neither account data nor portfolio quantities leave this process.
const FinanceQuotes = (() => {
  const get = async (url) => {
    const res = await fetch(url, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) throw Error("Provider unavailable");
    return res.json();
  };
  const valid = (n) => Number.isFinite(+n) && +n > 0 && +n < 1e12;
  async function read(assets, day) {
    const quotes = [];
    const isRecent = (d) =>
      Money.validDate(d) && d <= day && Date.parse(day) - Date.parse(d) <= 8 * 86400000;
    const push = (asset, price, date, source) => {
      if (!isRecent(date) || !valid(price)) return;
      quotes.push({ id: asset.id, date, price: (+price).toFixed(8), source });
    };
    const rates = async () => {
      try {
        const fx = await get("https://api.fxratesapi.com/latest?base=AED&currencies=INR,USD");
        if (
          !fx.success ||
          fx.base !== "AED" ||
          !valid(fx.rates.INR) ||
          !isRecent(fx.date.slice(0, 10))
        )
          throw Error();
        return {
          rate: fx.rates.INR,
          usd: fx.rates.USD,
          date: fx.date.slice(0, 10),
          source: "FXRatesAPI " + fx.date,
        };
      } catch {
        const fx = await get("https://api.frankfurter.dev/v2/rate/AED/INR");
        if (fx.base === "AED" && fx.quote === "INR" && valid(fx.rate) && isRecent(fx.date))
          return { rate: fx.rate, date: fx.date, source: "Frankfurter" };
      }
    };
    const fx = await rates().catch(() => null);
    const stocks = assets.filter(
      (a) => a.kind === "Equity" && a.currency === "INR" && /^IN[A-Z0-9]{9}[0-9]$/.test(a.isin),
    );
    const funds = assets.filter(
      (a) => a.kind === "Fund" && a.currency === "INR" && /^\d{6}$/.test(a.schemeCode),
    );
    const gold = assets.filter((a) => a.kind === "Gold" && a.currency === "AED");
    async function prices() {
      while (stocks.length) {
        const a = stocks.shift();
        try {
          const start = new Date(Date.parse(day) - 8 * 86400000).toISOString().slice(0, 10);
          const result = await get(
            "https://api.upstox.com/v2/historical-candle/NSE_EQ%7C" +
              a.isin +
              "/day/" +
              day +
              "/" +
              start,
          );
          const candle = result.data.candles[0];
          push(a, candle[4], candle[0].slice(0, 10), "Upstox · NSE close");
        } catch {
          /* Keep the latest verified valuation. */
        }
      }
    }
    await Promise.allSettled([
      prices(),
      prices(),
      prices(),
      (async () => {
        if (!funds.length) return;
        const list = await get("https://api.mfapi.in/mf/latest");
        for (const a of funds) {
          const entry = list.find((f) => String(f.schemeCode) === a.schemeCode);
          if (entry) push(a, entry.nav, entry.date.split("-").reverse().join("-"), "MFAPI · NAV");
        }
      })(),
      (async () => {
        if (!gold.length || !valid(fx?.usd)) return;
        const x = await get("https://api.gold-api.com/price/XAU");
        if (x.symbol === "XAU" && x.currency === "USD" && valid(x.price))
          for (const a of gold)
            push(
              a,
              x.price / 31.1034768 / fx.usd,
              x.updatedAt.slice(0, 10),
              "Gold API · gross estimate",
            );
      })(),
    ]);
    return { fx, quotes };
  }
  return { read };
})();
