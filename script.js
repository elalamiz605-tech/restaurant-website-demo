/* ==========================================================
   Ember & Olive · fictional restaurant demo scripts
   - Mobile menu
   - Menu tabs rendered from data
   - Opening hours table + live "open now" status (Madrid time)
   - Booking dialog with validation (demo only, nothing is sent)
   ========================================================== */

/* ---------- Data ---------- */
const MENU = {
  starters: [
    { name: "Ember-roasted peppers", price: 9, desc: "Smoked red peppers, garlic confit, sherry vinegar.", tags: ["VG", "GF"] },
    { name: "Burrata & grilled peach", price: 13, desc: "Creamy burrata, charred peach, basil oil, toasted almonds.", tags: ["V"] },
    { name: "Octopus carpaccio", price: 15, desc: "Thinly sliced octopus, smoked paprika, lemon and olive oil.", tags: ["GF"] },
    { name: "Hummus of the day", price: 8, desc: "Chickpea hummus, crispy chickpeas, warm flatbread.", tags: ["VG"] },
  ],
  mains: [
    { name: "Oak-grilled sea bass", price: 24, desc: "Whole sea bass, fennel salad, salsa verde.", tags: ["GF"] },
    { name: "Lamb skewers", price: 22, desc: "Marinated lamb, yoghurt and mint, grilled flatbread." },
    { name: "Ember aubergine", price: 17, desc: "Slow-charred aubergine, tahini, pomegranate, herbs.", tags: ["VG", "GF"] },
    { name: "Dry-aged ribeye (for 2)", price: 58, desc: "500 g ribeye, roast potatoes, chimichurri.", tags: ["GF"] },
  ],
  desserts: [
    { name: "Burnt Basque cheesecake", price: 8, desc: "Caramelised top, creamy centre, berry compote.", tags: ["V"] },
    { name: "Olive oil cake", price: 7, desc: "Orange zest, olive oil, crème fraîche.", tags: ["V"] },
    { name: "Grilled pineapple", price: 7, desc: "Rum caramel, coconut sorbet.", tags: ["VG", "GF"] },
  ],
  drinks: [
    { name: "House natural red (glass)", price: 6, desc: "Garnacha from Sierra de Gredos." },
    { name: "Albariño (glass)", price: 7, desc: "Fresh, saline white from Rías Baixas." },
    { name: "Smoked rosemary lemonade", price: 5, desc: "Homemade, alcohol-free." },
    { name: "Vermouth on tap", price: 4, desc: "Madrid classic, orange and olive." },
  ],
};

// 0 = Sunday … 6 = Saturday. null = closed. Times in Madrid local time.
const HOURS = [
  { day: "Sunday", open: "13:00", close: "17:00" },
  { day: "Monday", open: null, close: null },
  { day: "Tuesday", open: "13:00", close: "23:00" },
  { day: "Wednesday", open: "13:00", close: "23:00" },
  { day: "Thursday", open: "13:00", close: "23:30" },
  { day: "Friday", open: "13:00", close: "00:30" },
  { day: "Saturday", open: "12:30", close: "00:30" },
];

const euro = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

/* ---------- Mobile navigation ---------- */
const burger = document.getElementById("burger");
const links = document.getElementById("links");
burger.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  burger.setAttribute("aria-expanded", String(open));
});
links.addEventListener("click", (e) => {
  if (e.target.matches("a, button")) {
    links.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }
});

/* ---------- Menu tabs ---------- */
const menuList = document.getElementById("menu-list");

function renderMenu(category) {
  menuList.innerHTML = MENU[category]
    .map((d) => `
      <article class="dish">
        <h3>${d.name}${(d.tags || []).map((t) => `<span class="tag">${t}</span>`).join("")}</h3>
        <span class="price">${euro.format(d.price)}</span>
        <p>${d.desc}</p>
      </article>`)
    .join("");
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => {
      t.classList.toggle("active", t === tab);
      t.setAttribute("aria-selected", String(t === tab));
    });
    renderMenu(tab.dataset.tab);
  });
});
renderMenu("starters");

/* ---------- Opening hours ---------- */
// Current day and minutes in Madrid, whatever the visitor's timezone
function madridNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type) => parts.find((p) => p.type === type).value;
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}
const toMinutes = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };

// Is the restaurant open? Handles closing times after midnight.
function isOpen({ day, minutes }) {
  const today = HOURS[day];
  if (today.open) {
    const open = toMinutes(today.open);
    let close = toMinutes(today.close);
    if (close <= open) close += 24 * 60;            // closes after midnight
    if (minutes >= open && minutes < close) return true;
  }
  const yesterday = HOURS[(day + 6) % 7];           // still open from last night?
  if (yesterday.open && toMinutes(yesterday.close) <= toMinutes(yesterday.open)) {
    return minutes < toMinutes(yesterday.close);
  }
  return false;
}

(function renderHours() {
  const now = madridNow();
  const order = [1, 2, 3, 4, 5, 6, 0]; // Monday first
  document.getElementById("hours-table").innerHTML = order
    .map((i) => {
      const h = HOURS[i];
      return `<tr class="${i === now.day ? "today" : ""}">
        <td>${h.day}</td><td>${h.open ? `${h.open} – ${h.close}` : "Closed"}</td></tr>`;
    })
    .join("");
  const status = document.getElementById("open-status");
  const open = isOpen(now);
  status.textContent = open ? "Open now" : "Closed now";
  status.classList.add(open ? "open" : "closed");
})();

/* ---------- Booking dialog ---------- */
const dialog = document.getElementById("booking");
const form = document.getElementById("booking-form");
const confirmBox = document.getElementById("booking-confirm");
const errorBox = document.getElementById("form-error");

// Time slots every 30 minutes for lunch and dinner
const timeSelect = document.getElementById("time-select");
["13:00", "13:30", "14:00", "14:30", "15:00", "20:00", "20:30", "21:00", "21:30", "22:00"].forEach((t) => {
  timeSelect.add(new Option(t, t));
});

// Earliest bookable date = today
const dateInput = form.elements.date;
const today = new Date();
dateInput.min = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");

function openBooking() {
  form.reset();
  form.hidden = false;
  confirmBox.hidden = true;
  errorBox.textContent = "";
  dateInput.value = dateInput.min;
  dialog.showModal();
}

document.querySelectorAll("[data-open-booking]").forEach((b) => b.addEventListener("click", openBooking));
document.querySelectorAll("[data-close-booking]").forEach((b) => b.addEventListener("click", () => dialog.close()));
dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); }); // click on backdrop

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = form.elements;
  const name = f.guestName.value.trim();

  if (!name || !f.email.value.trim() || !f.email.checkValidity() || !f.date.value) {
    errorBox.textContent = "Please fill in your name, a valid email and a date.";
    return;
  }
  const weekday = new Date(f.date.value + "T12:00:00").getDay();
  if (!HOURS[weekday].open) {
    errorBox.textContent = "Sorry, we are closed on Mondays. Please choose another day.";
    return;
  }

  const niceDate = new Date(f.date.value + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const guests = f.guests.value === "7" ? "7+" : f.guests.value;
  document.getElementById("confirm-text").textContent =
    `Thank you, ${name}. Your table for ${guests} on ${niceDate} at ${f.time.value} is noted.`;
  form.hidden = true;
  confirmBox.hidden = false;
});
