const $ = (s) => document.querySelector(s);
const el = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = String(text);
  if (cls) n.className = cls;
  return n;
};

let loadSequence = 0;
let state;
let view = "people";
let selectedPublication;
let selectedPerson = "100";

const utc = (n) => new Date(n * 1000).toISOString().replace(".000Z", " UTC");
const pretty = (x) => JSON.stringify(x, null, 2);

function setStatus(text, tone) {
  $("#status").textContent = text;
  const wrap = $("#status-wrap");
  if (wrap) wrap.dataset.state = tone;
}

function raw(x) {
  const p = el("pre", pretty(x));
  p.tabIndex = 0;
  p.setAttribute("role", "region");
  p.setAttribute("aria-label", "Structured engineering evidence");
  return p;
}

function inspect(parent, title, x) {
  const d = el("details");
  d.append(el("summary", title), raw(x));
  parent.append(d);
}

function card(title, description) {
  const s = el("section", undefined, "card");
  const head = el("div", undefined, "card-head");
  head.append(el("h2", title));
  if (description) head.append(el("p", description, "lead"));
  s.append(head);
  return s;
}

function facts(rows) {
  const box = el("div", undefined, "facts");
  for (const [k, v] of rows) {
    const d = el("div", undefined, "fact");
    d.append(el("strong", k), el("span", v));
    box.append(d);
  }
  return box;
}

function boolCell(value) {
  const str = String(value);
  return el("span", str, str === "true" ? "bool-true" : "bool-false");
}

function reasonCell(reason) {
  if (reason === "eligible") return el("span", reason, "state-inline");
  if (reason === "not_member") return el("span", reason, "bool-false");
  if (reason === "incomplete_coverage") {
    return el("span", reason, "pill warn");
  }
  if (reason && reason !== "No current decision") {
    return el("span", reason, "pill blocked");
  }
  return el("span", reason || "No current decision");
}

function table(headers, rows, caption, options = {}) {
  const w = el("div", undefined, "table");
  w.tabIndex = 0;
  w.setAttribute("role", "region");
  w.setAttribute("aria-label", caption);
  const t = el("table");
  const h = el("thead");
  const hr = el("tr");
  const numericCols = new Set(options.numericCols || []);
  t.append(el("caption", caption, "accessible-caption"));
  w.append(el("p", caption, "table-caption"));
  headers.forEach((x, idx) => {
    const th = el("th", x, numericCols.has(idx) ? "num-col" : undefined);
    th.scope = "col";
    hr.append(th);
  });
  h.append(hr);
  t.append(h);
  const b = el("tbody");
  rows.forEach((row, rIdx) => {
    const tr = el("tr");
    const cls = options.rowClass ? options.rowClass(row, rIdx) : "";
    if (cls) tr.className = cls;
    row.forEach((v, cIdx) => {
      const td = el("td", undefined, numericCols.has(cIdx) ? "num-col" : undefined);
      td.append(v instanceof Node ? v : el("span", v));
      tr.append(td);
    });
    b.append(tr);
  });
  t.append(b);
  w.append(t);
  return w;
}

function select(label, id, options, value, fn) {
  const d = el("div");
  const l = el("label", label);
  const s = el("select");
  l.htmlFor = id;
  s.id = id;
  for (const [k, v] of options) {
    const o = el("option", v);
    o.value = k;
    s.append(o);
  }
  s.value = value;
  s.addEventListener("change", () => {
    fn(s.value);
    document.getElementById(id)?.focus();
  });
  d.append(l, s);
  return d;
}

async function load() {
  const sequence = ++loadSequence;
  const brand = $("#brand").value;
  $("#metrics").replaceChildren();
  $("#panel").replaceChildren(el("p", "Reading scoped source evidence…"));
  try {
    setStatus("Reading scoped PostgreSQL views and independent destination state…", "loading");
    const r = await fetch("/api/state?brand=" + encodeURIComponent(brand));
    if (sequence !== loadSequence) return;
    if (!r.ok) throw Error("Source or independent readback unavailable; no absence is inferred.");
    const loaded = await r.json();
    if (sequence !== loadSequence) return;
    if (loaded.brand !== brand) throw Error("Source scope mismatch; evidence refused.");
    state = loaded;
    if (!state.publications.some((p) => p.id === selectedPublication)) {
      selectedPublication = state.active;
    }
    render();
    setStatus(
      "Actual local evidence loaded. Read-only scope: " +
        state.brand +
        ". Independent oracle: zero differences.",
      "ok"
    );
  } catch (e) {
    if (sequence !== loadSequence) return;
    state = null;
    $("#metrics").replaceChildren();
    $("#clock").textContent = "Current scoped evidence unavailable";
    setStatus(e.message, "error");
    $("#panel").replaceChildren(
      el("p", "Evidence unavailable. Do not infer success, zero activity or absent effects.", "notice")
    );
  }
}

function render() {
  for (const b of document.querySelectorAll("[data-view]")) {
    b.setAttribute("aria-pressed", String(b.dataset.view === view));
  }
  $("#clock").textContent =
    utc(state.brand_clock) + " · business time, not wall-clock marketing authority";
  const m = $("#metrics");
  m.replaceChildren();
  for (const [label, value, note] of [
    ["Scoped synthetic people", state.subjects.length, "No cross-brand identity merge"],
    [
      "Current computed memberships",
      state.activation_eligibility.filter((r) => r.member).length,
      "A person can belong to both audiences",
    ],
    [
      "Permitted activation",
      state.activation_eligibility.filter((r) => r.reason === "eligible").length,
      "Current channel + purpose policy",
    ],
    [
      "Confirmed historical effects",
      state.intents.filter((r) => r.state === "confirmed").length,
      "Not current destination membership",
    ],
  ]) {
    const d = el("div", undefined, "metric");
    d.append(el("small", label), el("strong", value), el("small", note));
    m.append(d);
  }

  const root = $("#panel");
  root.replaceChildren();

  if (view === "people") {
    const split = el("div", undefined, "people-split");
    const c = card(
      "Membership and contact permission are different facts.",
      "Choose a publication to inspect membership then; compare it with the present controlled-clock activation policy. Historical membership never authorizes a new action."
    );
    const controls = el("div", undefined, "controls");
    controls.append(
      select(
        "Publication membership snapshot",
        "publication",
        state.publications.map((p) => [p.id, p.request + " · " + p.mode + " · K" + p.known]),
        selectedPublication,
        (v) => {
          selectedPublication = v;
          render();
        }
      )
    );
    c.append(controls);

    const p = state.publications.find((x) => x.id === selectedPublication);
    c.append(
      facts([
        ["Business time of selected decision", utc(p.clock)],
        ["Knowledge sequence", "K" + p.known],
        ["Publication mode", p.mode],
        ["Published rule hash", p.rule_hash],
      ])
    );

    const rows = [];
    for (const [person, d] of Object.entries(p.body.people)) {
      for (const [segment, member] of Object.entries(d.membership)) {
        const now = state.activation_eligibility.find(
          (x) => x.person === person && x.segment === segment
        );
        const b = el("button", "Inspect " + person);
        b.type = "button";
        b.addEventListener("click", () => {
          selectedPerson = person;
          render();
          const detail = document.querySelector("#person-detail");
          detail.tabIndex = -1;
          detail.focus();
          detail.scrollIntoView({ block: "start" });
        });
        rows.push([
          el("span", person, "mono"),
          el("span", segment, "mono"),
          boolCell(member),
          segment === "quiet_trial"
            ? boolCell(p.body.activity_coverage.eligible)
            : "Positive evidence",
          reasonCell(now?.reason),
          b,
        ]);
      }
    }
    c.append(
      table(
        [
          "Local person",
          "Audience",
          "Member then",
          "Coverage gate then",
          "Activation now",
          "Evidence",
        ],
        rows,
        "Scoped membership and activation · " + state.brand
      )
    );

    const d = state.publications.find((x) => x.id === selectedPublication).body.people[
      selectedPerson
    ];
    const detail = card(
      "Person " + selectedPerson + " · " + state.brand,
      "Local ID 100 in another brand is a different scoped subject. No email/phone matching is performed."
    );
    detail.id = "person-detail";
    if (d) {
      inspect(detail, "Original evaluator features, revisions and reasons", d);
      inspect(
        detail,
        "Current permission journal",
        state.permissions.filter((x) => x.person === selectedPerson)
      );
      inspect(
        detail,
        "Independent receiver state",
        state.receiver.filter((x) => x.person === selectedPerson)
      );
    }
    split.append(c, detail);
    root.append(split);
  } else if (view === "history") {
    const c = card(
      "Late knowledge can correct yesterday without rewriting it.",
      "All rows below are immutable publications. A historical evaluation cannot change the active pointer or create an activation intent. Clock-only publications process expiry without source ingestion."
    );
    const ordered = [...state.publications].sort((a, b) => a.clock - b.clock || a.known - b.known);
    c.append(
      table(
        ["Publication", "Mode", "Business time", "Knowledge", "Engaged 100", "Quiet 100"],
        ordered.map((p) => [
          el("span", p.request, "mono"),
          p.mode === "historical"
            ? el("span", p.mode, "pill warn")
            : el("span", p.mode, "mono"),
          el("span", utc(p.clock), "mono"),
          p.known,
          boolCell(p.body.people["100"]?.membership.engaged_trial),
          boolCell(p.body.people["100"]?.membership.quiet_trial),
        ]),
        "Business time and knowledge time remain separate",
        {
          numericCols: [3],
          rowClass: (_, idx) =>
            ordered[idx].mode === "clock_only" || ordered[idx].mode === "historical"
              ? "row-clock"
              : "",
        }
      )
    );
    for (const p of ordered) {
      inspect(c, p.request + " · immutable body and source lineage", p);
    }
    root.append(c);
  } else if (view === "delivery") {
    const c = card(
      "A timeout does not prove the destination missed the update.",
      "Attempt reservations are durable budgets, not assumed HTTP call counts. Independent receipts and business records are read before uncertain replay. Exceptions and blocked approvals remain visible."
    );
    const sorted = [...state.intents].sort(
      (a, b) => a.person.localeCompare(b.person) || a.seq - b.seq
    );
    const rows = sorted.map((i) => {
      const b = el("button", "Read receipt · " + i.person + " / " + i.segment + " / " + i.seq);
      b.type = "button";
      b.addEventListener("click", async () => {
        b.disabled = true;
        const out = document.querySelector("#receipt-result");
        const brand = state.brand;
        try {
          const r = await fetch("/api/receipt?brand=" + brand + "&effect=" + i.id);
          const body = await r.json();
          if (out?.isConnected) out.replaceChildren(raw(body));
        } catch {
          if (out?.isConnected) {
            out.replaceChildren(
              el(
                "p",
                "Independent readback unavailable; no absence or success is inferred.",
                "notice"
              )
            );
          }
        } finally {
          b.disabled = false;
        }
      });
      return [
        el("span", i.person, "mono"),
        el("span", i.segment, "mono"),
        i.desired ? "Add" : el("span", "Protective removal", "pill removal"),
        i.state === "confirmed"
          ? el("span", i.state, "state-inline")
          : el("span", i.state, "pill " + i.state),
        i.attempts,
        i.checks,
        el("span", i.reason || "Exact approval pending", "mono"),
        b,
      ];
    });
    c.append(
      table(
        [
          "Person",
          "Audience",
          "Operation",
          "Sender state",
          "Reserved attempts",
          "Read checks",
          "Reason",
          "Independent read",
        ],
        rows,
        "Durable delivery state; maximum three POST reservations",
        {
          numericCols: [4, 5],
          rowClass: (_, idx) =>
            sorted[idx].state === "blocked" || sorted[idx].state === "excepted"
              ? "row-alert"
              : "",
        }
      )
    );
    const pane = el("div", undefined, "inspect-pane");
    pane.append(el("p", "Independent HTTP receipt readback", "inspect-label"));
    const result = el("div");
    result.id = "receipt-result";
    result.setAttribute("aria-live", "polite");
    result.append(
      el(
        "p",
        "Select any delivery row above to read its independent receipt directly from the destination receiver.",
        "placeholder"
      )
    );
    pane.append(result);
    c.append(pane);

    for (const i of sorted) {
      inspect(c, "Frozen effect " + i.id.slice(0, 16) + " · " + i.person, i);
    }
    root.append(c);
  } else if (view === "reconcile") {
    const c = card(
      "Compare authorized membership with the actual destination.",
      "Read-only inspection cannot repair or approve an operation. Controlled removals use a separate audited suppression policy; missing additions still require exact approval. A historical receipt is not new contact authority."
    );
    const expected = new Set(state.oracle.eligible.map((x) => x.join("|")));
    const rows = state.activation_eligibility.map((r) => {
      const remote = state.receiver.find((x) => x.person === r.person && x.segment === r.segment);
      const exp = expected.has(r.person + "|" + r.segment);
      const act = Boolean(remote?.active);
      return [
        el("span", r.person, "mono"),
        el("span", r.segment, "mono"),
        boolCell(exp),
        boolCell(act),
        reasonCell(r.reason),
        remote?.seq ? el("span", String(remote.seq), "mono") : "No receiver row",
      ];
    });
    c.append(
      table(
        [
          "Person",
          "Audience",
          "Python oracle target",
          "Receiver active",
          "Current policy reason",
          "Receiver fence",
        ],
        rows,
        "Independent raw-source oracle versus real HTTP receiver state"
      )
    );
    for (const r of [...state.reconciliations].sort((a, b) => b.id - a.id)) {
      inspect(c, "Recorded reconciliation " + r.id + " · " + r.observed_at, r.body);
    }
    root.append(c);
  } else {
    const c = card(
      "Source evidence, policy boundaries and independent checks.",
      "PostgreSQL owns the operating journal. A disposable brand-local SQLite evaluation applies the original temporal semantics. The independent Python oracle uses raw source revisions, not the SQL view's own count."
    );
    c.append(
      facts([
        ["Temporal decision rows compared", state.oracle.decision_rows_compared],
        ["Current eligibility grain", state.oracle.eligibility_rows + " rows; person × audience"],
        ["Oracle differences", state.oracle.row_differences],
        ["Destination contract", "Finite ordered effects + immutable receipt records"],
      ])
    );
    inspect(c, "Independent raw-source oracle observations", state.oracle);
    inspect(c, "Immutable source batches · brand scoped", state.inbox);
    inspect(c, "Contact permission journal · channel and purpose", state.permissions);
    inspect(c, "Audit and authorization rechecks", state.audit);
    c.append(
      el(
        "p",
        "Limitations: synthetic identity and source-coverage assertions; controlled business clock; local HTTP trust; no production SSO/TLS/RLS, native vendor calls, compliance certification, distributed atomic revocation or universal exactly-once guarantee.",
        "notice"
      )
    );
    root.append(c);
  }
}

document.querySelectorAll("[data-view]").forEach((b) =>
  b.addEventListener("click", () => {
    view = b.dataset.view;
    if (state) render();
  })
);
$("#refresh").addEventListener("click", load);
$("#brand").addEventListener("change", () => {
  selectedPublication = null;
  load();
});

try {
  const r = await fetch("/api/config");
  const c = await r.json();
  for (const brand of c.brands) {
    const o = el("option", brand === "atlas" ? "Atlas · synthetic SaaS" : "Nova · synthetic SaaS");
    o.value = brand;
    $("#brand").append(o);
  }
  await load();
} catch {
  setStatus("Local configuration unavailable. No execution or absence is assumed.", "error");
}
