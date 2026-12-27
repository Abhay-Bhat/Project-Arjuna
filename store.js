const monthNames = Array.from({ length: 12 }, (_, m) =>
  new Date(2027, m, 1).toLocaleString("en", { month: "long" }),
);
const escapeText = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const table = "forge_milestones";
const keyFields = [
  "id",
  "title",
  "technology",
  "description",
  "criteria",
  "evidence",
  "priority",
  "status",
  "date",
  "minutes",
  "dependencies",
  "version",
];
const clean = (row) => Object.fromEntries(keyFields.map((k) => [k, row[k]]));
// Existing local study data stays available until this browser opts into cloud sign-in.
// Finance loads a separate verified session only on explicit cloud unlock.
const studyCloud = document.body.dataset.page !== "financials" &&
  Boolean(cloudConfig.url && cloudConfig.publishableKey);
const authKey = "arjuna-skillforge-auth";
const requestLogin = studyCloud && sessionStorage.getItem("arjuna-open-login") === "yes";
const configured = studyCloud && (requestLogin || Boolean(localStorage.getItem(authKey)) ||
  new URLSearchParams(location.search).has("code"));
const state = { rows: [], account: null, mode: "Loading", generation: 0 };
const conflict = "A newer revision exists. Compare it below before saving.";
let db,
  client,
  channel,
  tabSignal,
  readNumber = 0,
  subscribed = false;
let refreshTimer;
function queueRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(reloadData, 120);
}

function mergeRows(records) {
  if (!usesTechnical()) return [];
  const map = new Map(initialRoadmap.map((item) => [item.id, item]));
  for (const row of records) map.set(row.id, row);
  return [...map.values()].sort(
    (a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title),
  );
}

function localDatabase(name = "arjuna-skillforge-2027") {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("items", { keyPath: "id" });
      request.result.createObjectStore("history", { keyPath: ["id", "version"] });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
function localRead(name, range, storage = db) {
  return new Promise((resolve, reject) => {
    const req = storage.transaction(name).objectStore(name).getAll(range);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
function localSave(row, storage = db) {
  return new Promise((resolve, reject) => {
    const tx = storage.transaction(["items", "history"], "readwrite");
    const items = tx.objectStore("items");
    const req = items.get(row.id);
    req.onsuccess = () => {
      const previous = req.result;
      if ((previous?.version ?? 0) !== row.version) {
        tx.abort();
        return;
      }
      if (previous) tx.objectStore("history").add(previous);
      items.put({ ...row, version: row.version + 1, changed: new Date().toISOString() });
    };
    tx.oncomplete = () => {
      tabSignal?.postMessage("refresh");
      resolve();
    };
    tx.onabort = () => reject(tx.error || Error(conflict));
  });
}

async function cloudRows(query) {
  const rows = [];
  for (let offset = 0; ; offset += 250) {
    const { data, error } = await query().range(offset, offset + 249);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 250) return rows;
  }
}
const usesTechnical = () => page === "technical" || page === "index";
async function refresh() {
  const generation = state.generation;
  const reading = ++readNumber;
  const account = state.account;
  let rows = [];
  if (usesTechnical() && account) {
    rows = await cloudRows(() =>
      client.from(table).select("*").eq("owner", account.id).order("id"),
    );
  } else if (usesTechnical() && db) {
    rows = await localRead("items");
  }
  const missionPage = page === "upsc" || page === "index";
  const mission = missionPage ? await MissionUI.read(account) : null;
  const [center, learning] = usesTechnical()
    ? await Promise.all([readCenter(account), readLearning(account)])
    : [null, null];
  if (generation !== state.generation || reading !== readNumber) return;
  if (account && subscribed) syncStatus("Live");
  state.mission = mission;
  state.center = center;
  state.learning = learning;
  state.rows = mergeRows(rows);
  render();
}

async function historyFor(id) {
  if (state.account) {
    const rows = await cloudRows(() =>
      client
        .from("forge_history")
        .select("snapshot")
        .eq("owner", state.account.id)
        .eq("id", id)
        .order("version", { ascending: false }),
    );
    return rows.map((r) => r.snapshot);
  }
  if (!db) return [];
  return (
    await localRead("history", IDBKeyRange.bound([id, 0], [id, Number.MAX_SAFE_INTEGER]))
  ).reverse();
}

async function saveRecord(record, generation) {
  if (state.generation !== generation) throw Error("Account changed. Reopen this page.");
  const row = clean(record);
  if (state.account) {
    const values = { ...row, owner: state.account.id, version: row.version + 1 };
    const query = row.version
      ? client
          .from(table)
          .update(values)
          .eq("owner", values.owner)
          .eq("id", row.id)
          .eq("version", row.version)
      : client.from(table).insert(values);
    const { data, error } = await query.select("id");
    if (error && error.code !== "23505") throw error;
    if (error || !data.length) {
      await refresh();
      throw Error(conflict);
    }
  } else if (db && !configured) {
    await localSave(row);
  } else throw Error("Sign in before saving.");
  await refresh();
}

function syncStatus(mode) {
  state.mode = mode;
  const el = document.querySelector("#sync");
  if (el) el.textContent = mode;
}
function reloadData() {
  refresh().catch((error) => {
    syncStatus("Sync failed");
    notify(error.message);
  });
}
function accountChanged(account) {
  if ((state.account?.id || null) === (account?.id || null) && state.mode !== "Loading") return;
  if(page==="financials")Finance.lock();
  const generation = ++state.generation;
  subscribed = false;
  document.querySelector("dialog")?.close();
  document.querySelector("dialog")?.replaceChildren();
  if (page === "technical") {
    centerView.selected = null;
    centerView.filters = {};
  }
  state.mission = null;
  state.center = null;
  state.learning = null;
  state.account = account;
  state.rows = mergeRows([]);
  if (channel) client.removeChannel(channel);
  syncStatus(account ? "Connecting" : "Preview");
  render();
  if (!account) return;
  channel = client.channel("plan-" + account.id);
  if (usesTechnical())
    for (const name of [table, "forge_cert_records", "forge_learning"]) {
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table: name, filter: "owner=eq." + account.id },
        () => {
          if (state.generation === generation) queueRefresh();
        },
      );
    }
  if (page === "upsc" || page === "index")
    channel.on(
      "postgres_changes",
      { event: "*", schema: "public", table: "mission_records", filter: "owner=eq." + account.id },
      () => {
        if (state.generation === generation) queueRefresh();
      },
    );
  channel.subscribe((status) => {
    if (state.generation !== generation) return;
    subscribed = status === "SUBSCRIBED";
    syncStatus(subscribed ? "Syncing" : "Reconnecting");
    if (status === "SUBSCRIBED") reloadData();
  });
  reloadData();
}
async function connectStore() {
  state.rows = mergeRows([]);
  render();
  if (!configured) {
    if (Boolean(cloudConfig.url) !== Boolean(cloudConfig.publishableKey))
      throw Error("Cloud configuration incomplete.");
    if(page==="financials"){syncStatus("Local vault");return}
    db = await localDatabase();
    syncStatus("This device only");
    if (window.BroadcastChannel) {
      tabSignal = new BroadcastChannel("skillforge-updates");
      tabSignal.onmessage = reloadData;
    }
    await refresh();
    return;
  }
  client = await createCloudClient();
  client.auth.onAuthStateChange((event, session) => {
    setTimeout(() => {
      accountChanged(session?.user || null);
      if (event === "PASSWORD_RECOVERY") showAccount("change");
      if (event === "INITIAL_SESSION" && requestLogin) {
        sessionStorage.removeItem("arjuna-open-login");
        if (!session) showAccount();
      }
    }, 0);
  });
}
window.addEventListener("online", reloadData);
window.addEventListener("offline", () => {
  if (state.account) syncStatus("Offline · saves unavailable");
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) location.reload();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && (state.account || db)) reloadData();
});
const capacityStore = (() => {
  let storage;
  async function read(account) {
    try {
      let rows = [];
      if (account)
        rows = await cloudRows(() =>
          client.from("mission_records").select("*").eq("owner", account.id).order("id"),
        );
      else if (db) {
        storage ??= await localDatabase("arjuna-mission");
        rows = await localRead("items", undefined, storage);
      }
      return {
        data: Object.fromEntries(
          rows.map((r) => [r.id, { ...r.payload, id: r.id, version: r.version }]),
        ),
      };
    } catch (err) {
      return { error: err.message };
    }
  }
  async function save(data, generation) {
    if (generation !== state.generation) throw Error("Account changed");
    const { id, version = 0, ...payload } = data;
    if (state.account) {
      const owner = state.account.id,
        table = client.from("mission_records"),
        r = { owner, id, version: version + 1, payload };
      const { data: rows, error } = await (
        version
          ? table.update(r).eq("owner", owner).eq("id", id).eq("version", version)
          : table.insert(r)
      ).select("id");
      if (error && error.code !== "23505") throw error;
      if (!rows?.length) {
        await refresh();
        throw Error(conflict);
      }
    } else if (storage && !configured) await localSave({ id, version, payload }, storage);
    else throw Error("Sign in or wait for storage.");
    await refresh();
  }
  return { read, save };
})();

async function createCloudClient() {
  if (!window.supabase) await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.99.1/dist/umd/supabase.js";
    script.integrity = "sha384-8XssUxtqPx0hPSfYMU/HY5Heb2jR2yhWxwJGP67o6UoJUfeQNiEVxgQ63sSq6w/k";
    script.crossOrigin = "anonymous";
    script.onload = resolve;
    script.onerror = () => reject(Error("Unable to load authentication. Check your connection."));
    document.head.append(script);
  });
  return window.supabase.createClient(cloudConfig.url, cloudConfig.publishableKey, {
    auth: { storageKey: authKey, flowType: "pkce" },
  });
}
