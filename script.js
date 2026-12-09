"use strict";

/* ---------- Pure helpers (also unit-tested by test_clock.js) ---------- */

function pad2(n) { return String(n).padStart(2, "0"); }

/** Format a Date as a clock reading. Returns { time: "08:05:09", ampm: "PM" }.
 *  In 24-hour mode ampm is "" and midnight is 00, noon is 12. */
function formatClock(date, hour12) {
  const h24 = date.getHours();
  const base = pad2(date.getMinutes()) + ":" + pad2(date.getSeconds());
  if (!hour12) return { time: pad2(h24) + ":" + base, ampm: "" };
  const ampm = h24 < 12 ? "AM" : "PM";
  let h = h24 % 12;
  if (h === 0) h = 12; // midnight and noon both read 12
  return { time: pad2(h) + ":" + base, ampm: ampm };
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];

/** "Tuesday, 8 December 2026" */
function formatDate(date) {
  return DAYS[date.getDay()] + ", " + date.getDate() + " " +
    MONTHS[date.getMonth()] + " " + date.getFullYear();
}

function greetingFor(hour) {
  if (hour < 5) return "🌙 Working late — take care!";
  if (hour < 12) return "☀️ Good morning!";
  if (hour < 17) return "🌤️ Good afternoon!";
  if (hour < 21) return "🌇 Good evening!";
  return "🌙 Good night!";
}

/** Milliseconds -> "MM:SS.cc", growing to "H:MM:SS.cc" after an hour. */
function formatStopwatch(ms) {
  if (ms < 0) ms = 0;
  const totalCs = Math.floor(ms / 10);
  const cs = totalCs % 100;
  const totalSec = Math.floor(totalCs / 100);
  const sec = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const min = totalMin % 60;
  const hours = Math.floor(totalMin / 60);
  const core = pad2(min) + ":" + pad2(sec) + "." + pad2(cs);
  return hours > 0 ? hours + ":" + core : core;
}

/** Lap durations from cumulative totals: [1000, 2500] -> [1000, 1500]. */
function lapDurations(totals) {
  return totals.map(function (t, i) { return i === 0 ? t : t - totals[i - 1]; });
}

/** Index of the fastest / slowest lap duration, or -1 when fewer than 2 laps. */
function fastestLap(durations) {
  if (durations.length < 2) return -1;
  return durations.indexOf(Math.min.apply(null, durations));
}
function slowestLap(durations) {
  if (durations.length < 2) return -1;
  return durations.indexOf(Math.max.apply(null, durations));
}

/* ---------- Browser app (skipped when loaded by Node tests) ---------- */

if (typeof document !== "undefined") {
  const $ = function (id) { return document.getElementById(id); };

  /* Clock */
  let hour12 = true;
  try { hour12 = localStorage.getItem("clock-hour12") !== "0"; } catch (e) { /* private mode */ }

  function paintToggle() {
    $("fmt12").classList.toggle("active", hour12);
    $("fmt24").classList.toggle("active", !hour12);
  }
  function setFormat(use12) {
    hour12 = use12;
    try { localStorage.setItem("clock-hour12", use12 ? "1" : "0"); } catch (e) { /* ignore */ }
    paintToggle();
    tickClock();
  }
  $("fmt12").addEventListener("click", function () { setFormat(true); });
  $("fmt24").addEventListener("click", function () { setFormat(false); });

  function tickClock() {
    const now = new Date();
    const reading = formatClock(now, hour12);
    $("clockTime").textContent = reading.time;
    $("clockAmpm").textContent = reading.ampm;
    $("clockDate").textContent = formatDate(now);
    $("greeting").textContent = greetingFor(now.getHours());
  }
  paintToggle();
  tickClock();
  setInterval(tickClock, 250);

  /* Stopwatch — elapsed time is always derived from timestamps, never by
     counting interval ticks, so it stays accurate even if the tab lags. */
  let running = false;
  let startStamp = 0;   // Date.now() when the current run segment began
  let banked = 0;       // ms accumulated before the current segment
  let laps = [];        // cumulative totals (ms) at each lap press
  let rafId = null;

  function elapsed() {
    return banked + (running ? Date.now() - startStamp : 0);
  }

  function paintStopwatch() {
    $("swTime").textContent = formatStopwatch(elapsed());
    if (running) rafId = requestAnimationFrame(paintStopwatch);
  }

  function paintControls() {
    const startBtn = $("startBtn");
    startBtn.textContent = running ? "⏸ Pause" : (banked > 0 || laps.length ? "▶ Resume" : "▶ Start");
    startBtn.classList.toggle("pause", running);
    $("lapBtn").disabled = !running;
    $("resetBtn").disabled = running || (banked === 0 && laps.length === 0);
    const status = $("swStatus");
    status.textContent = running ? "Running" : (banked > 0 ? "Paused" : "Ready");
    status.className = "status" + (running ? " running" : banked > 0 ? " paused" : "");
  }

  function paintLaps() {
    const durations = lapDurations(laps);
    const fast = fastestLap(durations);
    const slow = slowestLap(durations);
    $("lapsWrap").hidden = laps.length === 0;
    $("noLaps").hidden = laps.length > 0;
    $("lapCount").textContent = laps.length ? "(" + laps.length + ")" : "";
    $("lapSummary").textContent = laps.length >= 2
      ? "Fastest " + formatStopwatch(durations[fast]) + " · Slowest " + formatStopwatch(durations[slow])
      : "";
    // Newest lap on top, like most stopwatch apps.
    $("lapBody").innerHTML = laps.map(function (total, i) {
      const cls = i === fast ? "fastest" : i === slow ? "slowest" : "";
      const tag = i === fast ? "Fastest" : i === slow ? "Slowest" : "";
      return "<tr class=\"" + cls + "\"><td>" + (i + 1) + "</td><td>" +
        formatStopwatch(durations[i]) + "</td><td>" + formatStopwatch(total) +
        "</td><td class=\"tag\">" + tag + "</td></tr>";
    }).reverse().join("");
  }

  function toggleStart() {
    if (running) {
      banked = elapsed();
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
    } else {
      startStamp = Date.now();
      running = true;
      rafId = requestAnimationFrame(paintStopwatch);
    }
    paintStopwatch();
    paintControls();
  }

  function recordLap() {
    if (!running) return;
    laps.push(elapsed());
    paintLaps();
  }

  function reset() {
    if (running) return;
    banked = 0;
    laps = [];
    paintStopwatch();
    paintLaps();
    paintControls();
  }

  $("startBtn").addEventListener("click", toggleStart);
  $("lapBtn").addEventListener("click", recordLap);
  $("resetBtn").addEventListener("click", reset);

  document.addEventListener("keydown", function (e) {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.code === "Space") { e.preventDefault(); toggleStart(); }
    else if (e.key === "l" || e.key === "L") recordLap();
    else if (e.key === "r" || e.key === "R") reset();
  });

  paintStopwatch();
  paintLaps();
  paintControls();
}

/* Exported for the Node test file; harmless in the browser. */
if (typeof module !== "undefined" && module.exports) {
  module.exports = { formatClock, formatDate, greetingFor, formatStopwatch,
    lapDurations, fastestLap, slowestLap };
}
