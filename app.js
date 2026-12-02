(() => {
  const $app = document.getElementById("app"), $dlg = document.getElementById("dialog");
  const fmt = n => n.toLocaleString("en-US");
  const veh = id => DB.vehicles.find(v => v.id === +id);
  const draft = { vehicle: null, service: null, date: "", time: "", notes: "" };
  let pendingNew = 0;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const hdr = (t, sub, back) => `<header class="hdr"><button class="back" data-back aria-label="Back">‹</button><div><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ""}</div></header>`;
  const icons = {
    home: '<path d="M3 11l9-7 9 7v9H3z" fill="currentColor"/>', vehicles: '<circle cx="12" cy="12" r="7" fill="currentColor"/>',
    book: '<rect x="5" y="4" width="14" height="16" rx="2" fill="currentColor"/>', status: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="3"/>',
    profile: '<circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7z" fill="currentColor"/>'
  };
  const nav = on => `<nav class="nav">${[["home", "Home"], ["vehicles", "Vehicles"], ["book", "Book"], ["status", "Status"], ["profile", "Profile"]]
    .map(([k, l]) => `<button data-go="${k}" class="${on === k ? "on" : ""}"><svg viewBox="0 0 24 24">${icons[k]}</svg>${l}</button>`).join("")}</nav>`;
  const vRow = v => `<button class="row" data-go="vehicle/${v.id}"><div class="tile">CAR</div><div><h3>${v.make} ${v.model}</h3><p><b style="font-weight:600">${v.plate}</b></p><p>${v.year} • ${v.color} • ${fmt(v.km)} km</p><span class="act">Active</span></div><span class="chev">›</span></button>`;
  const pill = s => `<span class="pill">${s}</span>`;

  const views = {
    home() {
      const a = DB.appointments[0], v = veh(a.v), [d, t] = a.when.split(" • ");
      return `<header class="hdr home"><small>Good evening,</small><h1>${DB.user}</h1><button class="bell" data-go="notifications" aria-label="Notifications">🔔</button>
        <div class="stats"><div class="stat"><b>${DB.vehicles.length}</b><span>Vehicles</span></div><div class="stat"><b>${pendingNew}</b><span>Pending</span></div><div class="stat"><b>3</b><span>Done</span></div></div></header>
        <main class="body"><section class="next"><small>NEXT APPOINTMENT</small><h2>${v.make} ${v.model}</h2><p>${a.svc}<br>${d} • ${t.replace(/^0/, "0")}<br>Status: ${a.status}</p><button class="btn" data-go="book">Book Appointment</button></section>
        <button class="alert" data-go="service/${a.id}"><i>!</i><div><b>Appointment Coming Soon</b><span>${v.make} ${v.model} appointment is on ${d} at ${t}</span></div><u>›</u></button></main>${nav("home")}`;
    },
    vehicles() {
      return `${hdr("My Vehicles", "Manage your registered vehicles")}<main class="body">${DB.vehicles.map(vRow).join("")}</main><button class="fab" data-go="register">Add Vehicle</button>${nav("vehicles")}`;
    },
    register() {
      return `${hdr("Register Vehicle", "Add a new vehicle to your account")}<main class="body"><form class="card" id="regForm" novalidate><h2 class="t">Vehicle Details</h2>
        <div class="g2"><div><label class="lbl" for="make">Make</label><input class="f" id="make" placeholder="Toyota" required></div><div><label class="lbl" for="model">Model</label><input class="f" id="model" placeholder="Camry" required></div>
        <div><label class="lbl" for="year">Year</label><select class="f" id="year" required><option value="" hidden>Select Year</option>${Array.from({ length: 30 }, (_, i) => 2026 - i).map(y => `<option>${y}</option>`).join("")}</select></div><div><label class="lbl" for="color">Color</label><input class="f" id="color" placeholder="Pearl White"></div></div>
        <label class="lbl" for="plate">License Plate</label><input class="f" id="plate" placeholder="WXX 1234" required>
        <label class="lbl" for="vin">VIN Number (Optional)</label><input class="f" id="vin" maxlength="17" placeholder="17-character VIN (optional)">
        <label class="lbl" for="km">Current Mileage (KM)</label><input class="f" id="km" inputmode="numeric" placeholder="e.g. 25,000"></form>
        <button class="btn" id="regBtn">Register Vehicle</button></main>`;
    },
    vehicle(id) {
      const v = veh(id); if (!v) return views.vehicles();
      return `${hdr("Vehicle Details", "View and manage your vehicle")}<main class="body"><div class="card" style="display:flex;gap:14px;align-items:center"><div class="tile">CAR</div><div><h3 style="font-size:18px">${v.make} ${v.model}</h3><p style="font-size:13px;color:var(--muted);margin:3px 0 6px">${v.plate}</p>${pill("Active")}</div></div>
        <div class="card info"><h2 class="t" style="font-size:15px;padding-bottom:10px;border-bottom:1px solid var(--line)">Vehicle Information</h2>
        <div><small>Make</small>${v.make}</div><div><small>Model</small>${v.model}</div><div class="g2"><span><small>Year</small>${v.year}</span><span><small>Color</small>${v.color}</span></div>
        <div><small>License Plate</small>${v.plate}</div><div><small>VIN Number</small>${v.vin || "—"}</div><div><small>Current Mileage</small>${fmt(v.km)} km</div></div>
        <button class="btn" data-book="${v.id}">Book Appointment</button><button class="btn light" data-go="register">Edit Vehicle</button><button class="btn del" data-del="${v.id}">Delete Vehicle</button></main>`;
    },
    book() {
      const v = draft.vehicle ? veh(draft.vehicle) : DB.vehicles[0]; draft.vehicle = v.id;
      return `${hdr("Book Appointment", "Schedule your next vehicle service")}<main class="body"><h2 class="t">Select Service Type</h2>
        <div class="card"><small style="font-size:11px;font-weight:600;color:var(--muted)">SELECTED VEHICLE</small><b style="display:block;font-size:17px;margin-top:6px">${v.make} ${v.model} ${v.year} • ${v.plate}</b></div>
        ${DB.services.map(s => `<button class="opt" data-svc="${s.name}" aria-pressed="${draft.service === s.name}"><b>${s.name}</b><span>Estimated duration: ${s.dur}</span></button>`).join("")}
        <button class="btn" id="contBtn">Continue</button></main>${nav("book")}`;
    },
    slot() {
      const v = veh(draft.vehicle), s = DB.services.find(x => x.name === draft.service);
      return `${hdr("Select Date &amp; Time", "Choose a suitable appointment slot")}<main class="body"><div class="sum"><small>Booking Summary</small><b>${v.make} ${v.model} • ${v.plate}</b><span>${s.name} • ${s.dur.replace("hours", "hrs").replace("hour", "hr")}</span></div>
        <div><label class="lbl" for="date" style="margin-top:0">Appointment Date</label><input class="f" id="date" placeholder="Select appointment date" onfocus="this.type='date'" value="${draft.date}"></div>
        <div><label class="lbl" style="margin-top:0" for="time">Appointment Time</label><select class="f" id="time" required><option value="" hidden>Select Time</option>${["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"].map(t => `<option value="${t}">${tm(t)}</option>`).join("")}</select></div>
        <div><label class="lbl" style="margin-top:0" for="notes">Additional Notes (Optional)</label><textarea class="f" id="notes" placeholder="Describe any issue or special request"></textarea></div>
        <div class="note" style="margin:0">Your appointment will remain Pending until confirmed by the workshop.</div><button class="btn" id="confirmBtn">Confirm Booking</button></main>`;
    },
    status() {
      return `${hdr("Service Status", "Track your service appointments")}<main class="body">${DB.appointments.filter(a => a.listed).map(a => { const v = veh(a.v);
        return `<div class="card appt"><div class="top"><div><h3>${v.make} ${v.model}</h3><small>${v.plate}</small></div>${pill(a.status)}</div><h4>${a.svc}</h4><p>${a.when.replace(" • ", " • ")}</p><a data-go="service/${a.id}">View Details ›</a></div>`; }).join("")}</main>${nav("status")}`;
    },
    service(id) {
      const a = DB.appointments.find(x => x.id === +id); if (!a) return views.status(); const v = veh(a.v);
      return `${hdr("Service Details", "Track your current service progress")}<main class="body"><div class="card appt"><h3 style="font-size:20px">${v.make} ${v.model}</h3><small>${v.plate}</small><div style="border-top:1px solid var(--line);margin:12px 0 0"></div><h4 style="font-size:17px">${a.svc}</h4><p>${a.when}</p>${pill(a.status)}</div>
        <div class="card"><h2 class="t" style="font-size:16px">Service Progress</h2><ul class="steps">${DB.steps.map(([t, d], i) => `<li class="${i + 1 < a.step || a.step === 5 ? "done" : i + 1 === a.step ? (a.step === 1 ? "done" : "done") : ""}${i + 1 === a.step + 1 && a.step < 5 ? " now" : ""}"><i>${i + 1}</i><div><b>${t}</b><span>${d}</span></div></li>`).join("")}</ul></div>
        <div class="card"><h2 class="t" style="font-size:16px">Additional Notes</h2><p style="font-size:13px;color:var(--muted);margin-top:6px">${a.notes ? esc(a.notes) : "No additional notes."}</p></div>
        ${a.status === "Completed" ? "" : `<button class="btn cancel" data-cancel="${a.id}">Cancel Appointment</button>`}</main>`;
    },
    notifications() {
      return `<header class="hdr"><button class="back" data-back aria-label="Back" style="background:none">‹</button><h1>Notifications</h1></header><main class="body">${DB.notifications.map(([t, m, d]) => `<article class="notif"><b>${t}</b><p>${m}</p><small>${d}</small></article>`).join("")}</main>`;
    },
    profile() { return `${hdr("Profile", "Your account")}<main class="body"><div class="card"><h3>${DB.user}</h3><p style="font-size:13px;color:var(--muted);margin-top:4px">${DB.vehicles.length} registered vehicles</p></div></main>${nav("profile")}`; }
  };
  function tm(t) { const h = +t.slice(0, 2); return `${String(h % 12 || 12).padStart(2, "0")}:00 ${h < 12 ? "AM" : "PM"}`; }
  const longDate = d => new Date(d + "T00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  function render() {
    const [name, arg] = (location.hash.slice(1) || "home").split("/");
    $app.innerHTML = (views[name] || views.home)(arg); window.scrollTo(0, 0);
  }
  const go = h => { location.hash = h; };
  const dialog = (html, ok) => { $dlg.innerHTML = `<div class="dlg" role="dialog" aria-modal="true">${html}<div><button data-x>Cancel</button><button data-ok>Confirm</button></div></div>`; $dlg.hidden = false;
    $dlg.onclick = e => { if (e.target.matches("[data-x]") || e.target === $dlg) $dlg.hidden = true; if (e.target.matches("[data-ok]")) { $dlg.hidden = true; ok(); } }; };

  document.addEventListener("click", e => {
    const t = e.target.closest("[data-go],[data-back],[data-svc],[data-book],[data-del],[data-cancel],#regBtn,#contBtn,#confirmBtn"); if (!t) return;
    if (t.dataset.go) { if (t.dataset.go === "book") draft.service = null; go(t.dataset.go); }
    else if (t.hasAttribute("data-back")) history.length > 1 ? history.back() : go("home");
    else if (t.dataset.svc) { draft.service = t.dataset.svc; document.querySelectorAll("[data-svc]").forEach(b => b.setAttribute("aria-pressed", b === t)); }
    else if (t.dataset.book) { draft.vehicle = +t.dataset.book; draft.service = null; go("book"); }
    else if (t.dataset.del) dialog(`<h3>Delete Vehicle</h3><p>Remove this vehicle from your account?</p>`, () => { DB.vehicles = DB.vehicles.filter(v => v.id !== +t.dataset.del); go("vehicles"); });
    else if (t.dataset.cancel) dialog(`<h3>Cancel Appointment</h3><p>Are you sure you want to cancel this appointment?</p>`, () => { DB.appointments = DB.appointments.filter(a => a.id !== +t.dataset.cancel); go("status"); });
    else if (t.id === "contBtn") { if (!draft.service) return alert("Please select a service type."); go("slot"); }
    else if (t.id === "regBtn") {
      const g = id => document.getElementById(id).value.trim(), req = ["make", "model", "year", "plate"];
      const bad = req.find(k => !g(k)); if (bad) return document.getElementById(bad).focus();
      DB.vehicles.push({ id: Date.now(), make: g("make"), model: g("model"), year: +g("year"), color: g("color") || "—", plate: g("plate").toUpperCase(), vin: g("vin"), km: +g("km").replace(/,/g, "") || 0 }); go("vehicles");
    } else if (t.id === "confirmBtn") {
      const date = document.getElementById("date").value, time = document.getElementById("time").value, notes = document.getElementById("notes").value;
      if (!/^\d{4}-/.test(date) || !time) return (document.getElementById(date ? "time" : "date")).focus();
      const v = veh(draft.vehicle);
      dialog(`<h3>Confirm Appointment</h3><p>Vehicle: ${v.make} ${v.model}<br>Service: ${draft.service}<br>Date: ${longDate(date)}<br>Time: ${tm(time)}</p>`, () => {
        DB.appointments.splice(1, 0, { id: Date.now(), v: v.id, svc: draft.service, when: `${longDate(date)} • ${tm(time)}`, status: "Pending", step: 1, listed: true, notes }); pendingNew++; go("status"); });
    }
  });
  window.addEventListener("hashchange", render); render();
})();
