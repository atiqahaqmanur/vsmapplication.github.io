const DB = {
  user: "Syasya",
  vehicles: [
    { id: 1, make: "Perodua", model: "Myvi", plate: "WBD 3626", year: 2021, color: "Red", km: 900000, vin: "" },
    { id: 2, make: "Proton", model: "Exora", plate: "VWB 2546", year: 2023, color: "Gold", km: 200000, vin: "" },
    { id: 3, make: "Proton", model: "Wira", plate: "WYR 5367", year: 2011, color: "Gold", km: 700000, vin: "GSJUSJSBDU7363727" }
  ],
  services: [
    { name: "Oil Change", dur: "45 minutes", hrs: .75 }, { name: "Tire Rotation", dur: "30 minutes", hrs: .5 },
    { name: "Brake Inspection", dur: "1 hour", hrs: 1 }, { name: "Full Service", dur: "3 hours", hrs: 3 },
    { name: "AC Service", dur: "2 hours", hrs: 2 }
  ],
  // step: 1 submitted … 5 completed ; listed:false = shown on Home only
  appointments: [
    { id: 10, v: 2, svc: "AC Service", when: "Thursday, 24 September 2026 • 04:00 PM", status: "Confirmed", step: 2, listed: false },
    { id: 11, v: 1, svc: "AC Service", when: "Friday, 16 October 2026 • 09:00 AM", status: "Confirmed", step: 2, listed: true },
    { id: 12, v: 1, svc: "Oil Change", when: "Wednesday, 30 September 2026 • 08:00 AM", status: "Pending", step: 1, listed: true },
    { id: 13, v: 2, svc: "Tire Rotation", when: "Thursday, 15 October 2026 • 10:00 AM", status: "Completed", step: 5, listed: true },
    { id: 14, v: 2, svc: "Brake Inspection", when: "Monday, 12 October 2026 • 11:00 AM", status: "Completed", step: 5, listed: true }
  ],
  notifications: [
    ["Appointment Reminder", "Your appointment for Proton Wira is in 3 days on 2026-09-20 at 10:00.", "20 Sep 2026"],
    ["Appointment Confirmed", "Perodua Myvi appointment has been confirmed.", "15 Sep 2026"],
    ["Appointment Confirmed", "Proton Wira appointment has been confirmed.", "15 Sep 2026"],
    ["Service Completed", "Proton Exora service has been completed.", "15 Sep 2026"],
    ["Service Completed", "Proton Exora service has been completed.", "13 Sep 2026"],
    ["Appointment Confirmed", "Proton Exora appointment has been confirmed.", "13 Sep 2026"]
  ],
  steps: [
    ["Appointment Submitted", "Booking successfully submitted"], ["Confirmed", "Workshop confirms your appointment"],
    ["In Progress", "Vehicle service is being carried out"], ["Ready for Collection", "Vehicle is ready to be collected"],
    ["Completed", "Service appointment completed"]
  ]
};
