(() => {
  "use strict";
  const KEY = "vsm.desktop.v1";
  const SERVICES = [
    { name: "Oil Change", dur: "45 minutes", icon: "drop" }, { name: "Tire Rotation", dur: "30 minutes", icon: "tire" },
    { name: "Brake Inspection", dur: "1 hour", icon: "brake" }, { name: "Full Service", dur: "3 hours", icon: "wrench" },
    { name: "AC Service", dur: "2 hours", icon: "snow" }
  ];
  const STAGES = [
    ["Pending", "Appointment Submitted", "Booking successfully submitted"], ["Confirmed", "Confirmed", "Workshop confirms your appointment"],
    ["In Progress", "In Progress", "Vehicle service is being carried out"], ["Ready", "Ready for Collection", "Vehicle is ready to be collected"],
    ["Completed", "Completed", "Service appointment completed"]
  ];
  const TIMES = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];
  const P = {
    home: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    car: '<path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11"/><rect x="3" y="11" width="18" height="6" rx="2"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/>',
    cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M12 13v5M9.5 15.5h5"/>',
    list: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3h6v3H9zM9 13l2 2 4-4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', back: '<path d="M15 6l-6 6 6 6"/>', check: '<path d="M5 12l5 5 9-10"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    tire: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',
    brake: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="6.5" r=".6"/><circle cx="17" cy="14" r=".6"/><circle cx="7" cy="14" r=".6"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
    snow: '<path d="M12 2v20M4 7l16 10M20 7L4 17"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.1"/>'
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  let S = { name: "", vehicles: [], appts: [], notifs: [] };
  try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  const veh = id => S.vehicles.find(v => v.id === id);
  const vname = id => { const v = veh(id); return v ? `${v.make} ${v.model}` : "Removed vehicle"; };
  const fDate = d => new Date(d + "T00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const fTime = t => { const h = +t.slice(0, 2); return `${String(h % 12 || 12).padStart(2, "0")}:${t.slice(3)} ${h < 12 ? "AM" : "PM"}`; };
  const fStamp = iso => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const pill = s => `<span class="pill s-${s.replace(" ", "-")}">${s}</span>`;
  const slug = s => s.replace(/\s/g, "-");
  const notify = (title, msg) => S.notifs.unshift({ id: uid(), title, msg, at: new Date().toISOString(), read: false });
  const active = a => !["Completed", "Cancelled"].includes(a.status);
  const empty = (icon, h, p, btn) => `<div class="empty"><div class="tile">${ic(icon)}</div><h3>${h}</h3><p>${p}</p>${btn || ""}</div>`;
  const unread = () => S.notifs.filter(n => !n.read).length;

  const NAV = [["home", "Dashboard", "home"], ["vehicles", "My Vehicles", "car"], ["book", "Book Service", "cal"], ["status", "Service Status", "list"], ["notifications", "Notifications", "bell"], ["profile", "Profile", "user"]];
  const shell = (key, title, sub, body) => `<div class="shell"><aside class="side"><div class="brand"><span>${ic("wrench")}</span>VSM</div>
    ${NAV.map(([k, l, i]) => `<a href="#${k}" class="${k === key ? "on" : ""}">${ic(i)}${l}${k === "notifications" && unread() ? `<b>${unread()}</b>` : ""}</a>`).join("")}</aside>
    <div class="main"><header class="top"><div><h1>${title}</h1><p>${sub}</p></div><button class="bellbtn" data-go="notifications" aria-label="Notifications">${ic("bell")}${unread() ? `<i>${unread()}</i>` : ""}</button></header><main class="page">${body}</main></div>`;

  const draft = { vehicle: "", service: "", date: "", time: "", notes: "" };

  const V = {
    home() {
      const up = S.appts.filter(active).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
      const n = up[0], c = x => S.appts.filter(a => x.includes(a.status)).length;
      const stats = [["car", S.vehicles.length, "Vehicles"], ["clock", c(["Pending"]), "Pending"], ["wrench", c(["Confirmed", "In Progress", "Ready"]), "In service"], ["check", c(["Completed"]), "Completed"]];
      return shell("home", S.name ? `Welcome, ${esc(S.name)}` : "Welcome", "Here is a summary of your vehicles and services", `
        <div class="grid g4">${stats.map(([i, v, l]) => `<div class="card stat"><div class="tile">${ic(i)}</div><div><b>${v}</b><span>${l}</span></div></div>`).join("")}</div>
        <div class="grid g2"><div class="grid" style="gap:24px">
          ${n ? `<section class="card next"><small>Next appointment</small><h2>${esc(vname(n.vehicleId))}</h2><p>${esc(n.service)}<br>${fDate(n.date)} at ${fTime(n.time)}<br>Status: ${n.status}</p><div style="margin-top:18px;display:flex;gap:10px"><button class="btn white" data-go="service/${n.id}">View details</button><button class="btn sec" data-go="book">Book another</button></div></section>`
          : `<section class="card">${empty("cal", "No upcoming appointment", S.vehicles.length ? "Book a service for one of your vehicles." : "Add a vehicle first, then book your first service.", `<button class="btn" data-go="${S.vehicles.length ? "book" : "register"}">${ic("plus")}${S.vehicles.length ? "Book service" : "Add vehicle"}</button>`)}</section>`}
          ${up.length > 1 ? `<section class="card"><h2>Other upcoming</h2><div class="tw"><table><tbody>${up.slice(1, 5).map(a => `<tr><td><b>${esc(vname(a.vehicleId))}</b><br><small>${esc(a.service)}</small></td><td>${fDate(a.date)}<br><small>${fTime(a.time)}</small></td><td>${pill(a.status)}</td><td><a class="back" href="#service/${a.id}">View</a></td></tr>`).join("")}</tbody></table></div></section>` : ""}
        </div>
        <section class="card"><h2>Recent notifications</h2>${S.notifs.length ? S.notifs.slice(0, 4).map(x => `<div class="n"><div class="tile">${ic("bell")}</div><div><h3>${esc(x.title)}</h3><p>${esc(x.msg)}</p><small>${fStamp(x.at)}</small></div></div>`).join("") : empty("bell", "Nothing yet", "Updates about your bookings will appear here.")}</section></div>`);
    },
    vehicles() {
      return shell("vehicles", "My Vehicles", "Manage your registered vehicles", `<div class="head"><span>${S.vehicles.length} registered</span><button class="btn" data-go="register">${ic("plus")}Add vehicle</button></div>
        ${S.vehicles.length ? `<div class="grid g3">${S.vehicles.map(v => `<article class="card veh"><div class="r"><div class="tile">${ic("car")}</div><div><h3>${esc(v.make)} ${esc(v.model)}</h3><span class="plate">${esc(v.plate)}</span></div></div>
          <small>${v.year} • ${esc(v.color || "No color")} • ${v.km ? v.km.toLocaleString("en-US") + " km" : "No mileage"}</small><div class="acts"><button class="btn sec" data-go="vehicle/${v.id}">Details</button><button class="btn" data-book="${v.id}">Book</button></div></article>`).join("")}</div>`
        : `<div class="card">${empty("car", "No vehicles yet", "Register your first vehicle to start booking services.", `<button class="btn" data-go="register">${ic("plus")}Add vehicle</button>`)}</div>`}`);
    },
    register(id) {
      const v = id ? veh(id) : null, f = (k, d = "") => esc(v ? v[k] ?? d : d);
      return shell("vehicles", v ? "Edit Vehicle" : "Register Vehicle", v ? "Update your vehicle details" : "Add a new vehicle to your account", `<a class="back" href="#vehicles">${ic("back")}Back to vehicles</a>
        <form class="card" id="regForm" novalidate data-id="${id || ""}"><h2>Vehicle details</h2><div class="form">
        <div><label for="make">Make</label><input class="f" id="make" value="${f("make")}" placeholder="e.g. Toyota" required><div class="err"></div></div>
        <div><label for="model">Model</label><input class="f" id="model" value="${f("model")}" placeholder="e.g. Camry" required><div class="err"></div></div>
        <div><label for="year">Year</label><input class="f" id="year" type="number" min="1950" max="${new Date().getFullYear() + 1}" value="${f("year")}" placeholder="e.g. 2020" required><div class="err"></div></div>
        <div><label for="color">Color</label><input class="f" id="color" value="${f("color")}" placeholder="e.g. Pearl White"></div>
        <div><label for="plate">License plate</label><input class="f" id="plate" value="${f("plate")}" placeholder="e.g. WXX 1234" required><div class="err"></div></div>
        <div><label for="km">Current mileage (km)</label><input class="f" id="km" type="number" min="0" value="${f("km")}" placeholder="e.g. 25000"></div>
        <div class="full"><label for="vin">VIN number (optional)</label><input class="f" id="vin" maxlength="17" value="${f("vin")}" placeholder="17-character VIN"></div></div>
        <div style="margin-top:22px;display:flex;gap:10px"><button class="btn" type="submit">${ic("check")}${v ? "Save changes" : "Register vehicle"}</button><button class="btn sec" type="button" data-go="vehicles">Cancel</button></div></form>`);
    },
    vehicle(id) {
      const v = veh(id); if (!v) return V.vehicles();
      const rows = [["Make", v.make], ["Model", v.model], ["Year", v.year], ["Color", v.color || "—"], ["License plate", v.plate], ["VIN number", v.vin || "—"], ["Current mileage", v.km ? v.km.toLocaleString("en-US") + " km" : "—"]];
      return shell("vehicles", "Vehicle Details", "View and manage your vehicle", `<a class="back" href="#vehicles">${ic("back")}Back to vehicles</a><div class="grid g2">
        <section class="card"><div class="head" style="margin-bottom:20px"><div class="r" style="display:flex;gap:14px;align-items:center"><div class="tile">${ic("car")}</div><div><h2 style="margin:0">${esc(v.make)} ${esc(v.model)}</h2><span class="plate">${esc(v.plate)}</span></div></div></div><div class="kv">${rows.map(([k, x]) => `<div><small>${k}</small>${esc(x)}</div>`).join("")}</div></section>
        <section class="card"><h2>Actions</h2><div style="display:grid;gap:12px"><button class="btn" data-book="${v.id}">${ic("cal")}Book appointment</button><button class="btn sec" data-go="register/${v.id}">${ic("edit")}Edit vehicle</button><button class="btn danger" data-del="${v.id}">${ic("trash")}Delete vehicle</button></div></section></div>`);
    },
    book() {
      if (!S.vehicles.length) return shell("book", "Book Service", "Schedule your next vehicle service", `<div class="card">${empty("car", "Add a vehicle first", "You need at least one registered vehicle to book a service.", `<button class="btn" data-go="register">${ic("plus")}Add vehicle</button>`)}</div>`);
      if (!veh(draft.vehicle)) draft.vehicle = S.vehicles[0].id;
      const today = new Date().toISOString().slice(0, 10);
      return shell("book", "Book Service", "Schedule your next vehicle service", `<div class="grid g2"><div class="grid" style="gap:24px">
        <section class="card"><h2>1. Choose vehicle</h2><label for="bv" class="sr" style="position:absolute;left:-9999px">Vehicle</label><select class="f" id="bv">${S.vehicles.map(v => `<option value="${v.id}" ${v.id === draft.vehicle ? "selected" : ""}>${esc(v.make)} ${esc(v.model)} (${v.year}) • ${esc(v.plate)}</option>`).join("")}</select></section>
        <section class="card"><h2>2. Select service type</h2><div class="svcs">${SERVICES.map(s => `<button type="button" class="svc" data-svc="${s.name}" aria-pressed="${draft.service === s.name}"><div class="tile">${ic(s.icon)}</div><div><b>${s.name}</b><span>Estimated duration: ${s.dur}</span></div></button>`).join("")}</div></section></div>
        <section class="card"><h2>3. Date &amp; time</h2><div class="sum" id="sum"></div>
        <label for="date">Appointment date</label><input class="f" id="date" type="date" min="${today}" value="${draft.date}"><div class="err" id="e-date"></div>
        <label for="time" style="margin-top:14px">Appointment time</label><select class="f" id="time"><option value="">Select time</option>${TIMES.map(t => `<option value="${t}" ${draft.time === t ? "selected" : ""}>${fTime(t)}</option>`).join("")}</select><div class="err" id="e-time"></div>
        <label for="notes" style="margin-top:14px">Additional notes (optional)</label><textarea class="f" id="notes" placeholder="Describe any issue or special request">${esc(draft.notes)}</textarea>
        <p class="hint">Your appointment will remain Pending until confirmed by the workshop.</p><button class="btn" id="confirmBtn" style="width:100%;margin-top:16px">Confirm booking</button></section></div>`);
    },
    status() {
      const f = V._f || "All", L = { All: () => true, Pending: a => a.status === "Pending", Active: a => ["Confirmed", "In Progress", "Ready"].includes(a.status), Completed: a => a.status === "Completed", Cancelled: a => a.status === "Cancelled" };
      const list = S.appts.filter(L[f]).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
      return shell("status", "Service Status", "Track your service appointments", `<div class="tabs">${Object.keys(L).map(k => `<button data-tab="${k}" class="${k === f ? "on" : ""}">${k}</button>`).join("")}</div>
        <section class="card">${list.length ? `<div class="tw"><table><thead><tr><th>Vehicle</th><th>Service</th><th>Date &amp; time</th><th>Status</th><th></th></tr></thead><tbody>${list.map(a => `<tr><td><b>${esc(vname(a.vehicleId))}</b><br><small>${esc(veh(a.vehicleId)?.plate || "")}</small></td><td>${esc(a.service)}</td><td>${fDate(a.date)}<br><small>${fTime(a.time)}</small></td><td>${pill(a.status)}</td><td><a class="back" href="#service/${a.id}">View details</a></td></tr>`).join("")}</tbody></table></div>`
        : empty("list", S.appts.length ? "No appointments in this filter" : "No appointments yet", S.appts.length ? "Try another filter." : "Your booked services will be tracked here.", S.appts.length ? "" : `<button class="btn" data-go="book">${ic("cal")}Book service</button>`)}</section>`);
    },
    service(id) {
      const a = S.appts.find(x => x.id === id); if (!a) return V.status();
      const step = STAGES.findIndex(s => s[0] === a.status), cancelled = a.status === "Cancelled";
      return shell("status", "Service Details", "Track your current service progress", `<a class="back" href="#status">${ic("back")}Back to status</a><div class="grid g2">
        <div class="grid" style="gap:24px"><section class="card"><div class="head" style="margin-bottom:16px"><h2 style="margin:0">${esc(vname(a.vehicleId))}</h2>${pill(a.status)}</div><div class="kv"><div><small>License plate</small>${esc(veh(a.vehicleId)?.plate || "—")}</div><div><small>Service</small>${esc(a.service)}</div><div><small>Date</small>${fDate(a.date)}</div><div><small>Time</small>${fTime(a.time)}</div></div></section>
        <section class="card"><h2>Additional notes</h2><p style="color:var(--muted)">${a.notes ? esc(a.notes) : "No additional notes."}</p></section>
        ${active(a) ? `<section class="card"><h2>Actions</h2><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" data-adv="${a.id}">${ic("check")}Move to next stage</button><button class="btn danger" data-cancel="${a.id}">${ic("x")}Cancel appointment</button></div><p class="hint">The workshop normally updates the stage. Use “Move to next stage” to simulate it.</p></section>` : ""}</div>
        <section class="card"><h2>Service progress</h2>${cancelled ? empty("alert", "Appointment cancelled", "This appointment is no longer active.") : `<ol class="steps">${STAGES.map(([, t, d], i) => `<li class="${i <= step ? "done" : ""}${i === step + 1 ? " now" : ""}"><i>${i <= step ? ic("check") : i + 1}</i><div><b>${t}</b><span>${d}</span></div></li>`).join("")}</ol>`}</section></div>`);
    },
    notifications() {
      const h = shell("notifications", "Notifications", "Updates about your appointments", `<div class="head"><span>${S.notifs.length} total</span><div style="display:flex;gap:10px"><button class="btn sec" data-readall>Mark all as read</button><button class="btn danger" data-clear>Clear all</button></div></div>
        <section class="card">${S.notifs.length ? S.notifs.map(x => `<div class="n ${x.read ? "" : "new"}"><div class="tile">${ic("bell")}</div><div><h3>${esc(x.title)}</h3><p>${esc(x.msg)}</p><small>${fStamp(x.at)}</small></div></div>`).join("") : empty("bell", "No notifications", "You will be notified when a booking is made or its status changes.")}</section>`);
      return h;
    },
    profile() {
      return shell("profile", "Profile", "Your account", `<section class="card" style="max-width:520px"><h2>Your name</h2><label for="pname">Name</label><input class="f" id="pname" value="${esc(S.name)}" placeholder="Enter your name"><button class="btn" id="saveName" style="margin-top:16px">Save</button></section>
        <section class="card" style="max-width:520px"><h2>Data</h2><p class="hint" style="margin:0 0 14px">Everything is stored only in this browser.</p><button class="btn danger" data-reset>${ic("trash")}Delete all my data</button></section>`);
    }
  };

  const $app = document.getElementById("app"), $m = document.getElementById("modal");
  function render() {
    const [n, arg] = (location.hash.slice(1) || "home").split("/");
    if (n === "notifications") { S.notifs.forEach(x => x.read = true); save(); }
    $app.innerHTML = (V[n] || V.home)(arg); if (n === "book") sum(); window.scrollTo(0, 0);
  }
  function sum() {
    const el = document.getElementById("sum"); if (!el) return;
    el.innerHTML = `<small>Booking summary</small><br><b>${esc(vname(draft.vehicle))}</b> • ${esc(veh(draft.vehicle)?.plate || "")}<br>${draft.service ? `${esc(draft.service)} • ${SERVICES.find(s => s.name === draft.service).dur}` : "<span style='color:var(--muted)'>No service selected</span>"}`;
  }
  function modal(title, body, ok, cb, okClass = "") {
    $m.innerHTML = `<div class="dlg" role="dialog" aria-modal="true"><h3>${title}</h3><div>${body}</div><div class="row"><button class="btn sec" data-x>Cancel</button><button class="btn ${okClass}" data-ok>${ok}</button></div></div>`; $m.hidden = false;
    $m.onclick = e => { if (e.target === $m || e.target.closest("[data-x]")) $m.hidden = true; else if (e.target.closest("[data-ok]")) { $m.hidden = true; cb(); } };
  }
  const go = h => { if (location.hash === "#" + h) render(); else location.hash = h; };

  document.addEventListener("input", e => {
    if (e.target.id === "bv") { draft.vehicle = e.target.value; sum(); }
    if (e.target.id === "date") draft.date = e.target.value;
    if (e.target.id === "time") draft.time = e.target.value;
    if (e.target.id === "notes") draft.notes = e.target.value;
  });
  document.addEventListener("submit", e => {
    if (e.target.id !== "regForm") return; e.preventDefault();
    const g = k => document.getElementById(k).value.trim(), ok = [];
    ["make", "model", "year", "plate"].forEach(k => { const el = document.getElementById(k), er = el.parentElement.querySelector(".err"); const bad = !g(k); er.textContent = bad ? "This field is required." : ""; if (bad) ok.push(el); });
    if (ok.length) return ok[0].focus();
    const id = e.target.dataset.id, data = { make: g("make"), model: g("model"), year: +g("year"), color: g("color"), plate: g("plate").toUpperCase(), vin: g("vin").toUpperCase(), km: +g("km") || 0 };
    if (id) Object.assign(veh(id), data); else S.vehicles.push({ id: uid(), ...data });
    save(); go(id ? "vehicle/" + id : "vehicles");
  });
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-go],[data-book],[data-del],[data-svc],[data-tab],[data-adv],[data-cancel],[data-readall],[data-clear],[data-reset],#confirmBtn,#saveName"); if (!t) return;
    const d = t.dataset;
    if (d.go) go(d.go);
    else if (d.book) { draft.vehicle = d.book; draft.service = ""; go("book"); }
    else if (d.svc) { draft.service = d.svc; document.querySelectorAll("[data-svc]").forEach(b => b.setAttribute("aria-pressed", b === t)); sum(); }
    else if (d.tab) { V._f = d.tab; render(); }
    else if (d.del) modal("Delete vehicle", `Remove ${esc(vname(d.del))} and its appointments?`, "Delete", () => { S.vehicles = S.vehicles.filter(v => v.id !== d.del); S.appts = S.appts.filter(a => a.vehicleId !== d.del); save(); go("vehicles"); }, "danger");
    else if (d.cancel) modal("Cancel appointment", "Are you sure you want to cancel this appointment?", "Cancel appointment", () => { const a = S.appts.find(x => x.id === d.cancel); a.status = "Cancelled"; notify("Appointment Cancelled", `${vname(a.vehicleId)} • ${a.service} has been cancelled.`); save(); render(); }, "danger");
    else if (d.adv) { const a = S.appts.find(x => x.id === d.adv), i = STAGES.findIndex(s => s[0] === a.status) + 1; if (i < STAGES.length) { a.status = STAGES[i][0]; notify(a.status === "Completed" ? "Service Completed" : `Status: ${STAGES[i][1]}`, `${vname(a.vehicleId)} • ${a.service}: ${STAGES[i][2]}.`); save(); render(); } }
    else if (d.readall !== undefined) { S.notifs.forEach(n => n.read = true); save(); render(); }
    else if (d.clear !== undefined) { S.notifs = []; save(); render(); }
    else if (d.reset !== undefined) modal("Delete all data", "This removes your vehicles, appointments and notifications from this browser.", "Delete everything", () => { S = { name: "", vehicles: [], appts: [], notifs: [] }; save(); go("home"); }, "danger");
    else if (t.id === "saveName") { S.name = document.getElementById("pname").value.trim(); save(); go("home"); }
    else if (t.id === "confirmBtn") {
      const r = (id, msg) => { document.getElementById(id).textContent = msg; return !!msg; };
      const bad1 = r("e-date", draft.date ? "" : "Please choose a date."), bad2 = r("e-time", draft.time ? "" : "Please choose a time.");
      if (!draft.service) return alert("Please select a service type."); if (bad1 || bad2) return;
      modal("Confirm appointment", `Vehicle: ${esc(vname(draft.vehicle))}<br>Service: ${esc(draft.service)}<br>Date: ${fDate(draft.date)}<br>Time: ${fTime(draft.time)}`, "Confirm", () => {
        const a = { id: uid(), vehicleId: draft.vehicle, service: draft.service, date: draft.date, time: draft.time, notes: draft.notes.trim(), status: "Pending" };
        S.appts.push(a); notify("Appointment Submitted", `${vname(a.vehicleId)} • ${a.service} on ${fDate(a.date)} at ${fTime(a.time)}. Waiting for workshop confirmation.`);
        Object.assign(draft, { service: "", date: "", time: "", notes: "" }); save(); go("service/" + a.id);
      });
    }
  });
  window.addEventListener("hashchange", render); render();
})();
