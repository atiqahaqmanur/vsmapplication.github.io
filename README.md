# VSM – Vehicle Service Management (Web UI)

A dependency-free, mobile-first web recreation of the VSM app UI: Home, My Vehicles, Register / View Vehicle, Book Appointment (service → date & time → confirm dialog), Service Status, Service Details and Notifications.

## Run
Open `index.html` in a browser, or serve the folder: `npx serve .` / `python -m http.server`.

## Structure
- `index.html` – shell
- `css/styles.css` – design tokens and components
- `js/data.js` – sample data (editable)
- `js/app.js` – hash router and views (`#home`, `#vehicles`, `#register`, `#vehicle/1`, `#book`, `#slot`, `#status`, `#service/11`, `#notifications`)

State is in memory only; refresh resets it.
