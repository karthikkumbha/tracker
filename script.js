const YEAR = 2026;
const today = new Date();
const todayStr = today.toISOString().split("T")[0];

let data = JSON.parse(localStorage.getItem("cleanDays")) || {};
let streak = Number(localStorage.getItem("streak")) || 0;
let bestStreak = Number(localStorage.getItem("bestStreak")) || 0;
let lastDate = localStorage.getItem("lastDate");
let viewMonth = today.getMonth();

/* MOTIVATION */
const quotes = [
  "Discipline beats motivation.",
  "Strong today. Proud tomorrow.",
  "Urges pass. Pride stays.",
  "Control builds confidence."
];
document.getElementById("quote").innerText =
  quotes[new Date().getDate() % quotes.length];

/* 🎉 CONFETTI */
function popConfetti(power = 1) {
  const c = document.getElementById("confetti");
  c.innerHTML = "";

  const colors = ["#22c55e", "#38bdf8", "#facc15", "#fb7185"];
  const pieces = power === 3 ? 140 : power === 2 ? 100 : 60;

  for (let i = 0; i < pieces; i++) {
    const p = document.createElement("div");
    p.className = "confetti-piece";
    p.style.left = Math.random() * 100 + "vw";
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.animationDuration = 1 + Math.random() * power + "s";
    c.appendChild(p);
  }

  setTimeout(() => c.innerHTML = "", 2200);
}

/* 📊 WEEKLY SUMMARY */
function showWeeklySummary() {
  let clean = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    if (data[d.toISOString().split("T")[0]]) clean++;
  }

  document.getElementById("weeklyText").innerText =
    `Clean days: ${clean} / 7\n${Math.round((clean / 7) * 100)}% consistency 💪`;

  document.getElementById("weeklyModal").style.display = "flex";
}

function closeWeekly() {
  document.getElementById("weeklyModal").style.display = "none";
}

/* ✅ MARK CLEAN */
function markClean() {
  if (data[todayStr]) return;

  /* Calculate streak */
  if (lastDate) {
    const diff = (new Date(todayStr) - new Date(lastDate)) / 86400000;
    streak = diff === 1 ? streak + 1 : 1;
  } else {
    streak = 1;
  }

  /* 🎯 Milestone Fireworks */
  if (streak === 7) popConfetti(1.5);
  else if (streak === 14) popConfetti(2);
  else if (streak === 21) popConfetti(3);
  else popConfetti(1);

  /* Weekly popup */
  showWeeklySummary();

  if (streak > bestStreak) bestStreak = streak;

  data[todayStr] = true;
  lastDate = todayStr;

  localStorage.setItem("cleanDays", JSON.stringify(data));
  localStorage.setItem("streak", streak);
  localStorage.setItem("bestStreak", bestStreak);
  localStorage.setItem("lastDate", lastDate);

  updateBadges();
  renderCalendar();
}

/* 📅 CALENDAR */
function renderCalendar() {
  const cal = document.getElementById("calendar");
  const label = document.getElementById("monthLabel");

  cal.innerHTML = "";
  label.innerText = new Date(YEAR, viewMonth)
    .toLocaleString("default", { month: "long", year: "numeric" });

  const first = new Date(YEAR, viewMonth, 1).getDay();
  const days = new Date(YEAR, viewMonth + 1, 0).getDate();

  for (let i = 0; i < first; i++) cal.appendChild(document.createElement("div"));

  for (let d = 1; d <= days; d++) {
    const ds = `${YEAR}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const cell = document.createElement("div");
    cell.className = "day";
    cell.innerText = d;
    if (data[ds]) cell.classList.add("clean");
    cal.appendChild(cell);
  }
}

function prevMonth() {
  if (viewMonth > 0) {
    viewMonth--;
    renderCalendar();
  }
}

function nextMonth() {
  if (viewMonth < 11) {
    viewMonth++;
    renderCalendar();
  }
}

/* 📅 YEAR REPORT */
function showYearReport() {
  const grid = document.getElementById("yearGrid");
  grid.innerHTML = "";

  for (let m = 0; m < 12; m++) {
    const block = document.createElement("div");
    block.className = "month-block";

    const header = document.createElement("div");
    header.className = "month-header";
    header.innerText = new Date(YEAR, m)
      .toLocaleString("default", { month: "long" });

    const bar = document.createElement("div");
    bar.className = "progress";
    const fill = document.createElement("div");
    fill.className = "progress-fill";

    const daysGrid = document.createElement("div");
    daysGrid.className = "month-days";

    const days = new Date(YEAR, m + 1, 0).getDate();
    let cleanCount = 0;

    for (let d = 1; d <= days; d++) {
      const ds = `${YEAR}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const box = document.createElement("div");
      box.className = "year-day";

      if (data[ds]) {
        cleanCount++;
        const ratio = cleanCount / days;
        box.classList.add(
          ratio > 0.75 ? "l4" : ratio > 0.5 ? "l3" : ratio > 0.25 ? "l2" : "l1"
        );
        const tick = document.createElement("span");
        tick.innerText = "✔";
        box.appendChild(tick);
      }
      daysGrid.appendChild(box);
    }

    fill.style.width = Math.round((cleanCount / days) * 100) + "%";
    bar.appendChild(fill);
    block.appendChild(header);
    block.appendChild(bar);
    block.appendChild(daysGrid);
    grid.appendChild(block);
  }

  document.getElementById("yearModal").style.display = "flex";
}

function closeYearReport() {
  document.getElementById("yearModal").style.display = "none";
}

/* 🔁 RESET */
function resetApp() {
  if (prompt("Type RESET") !== "RESET") return;
  localStorage.clear();
  location.reload();
}

/* UI */
function updateBadges() {
  document.getElementById("streakBadge").innerText = `🔥 ${streak}`;
  document.getElementById("bestBadge").innerText = `🏅 Best: ${bestStreak}`;
}

/* INIT */
renderCalendar();
updateBadges();
