"use strict";
/* Logic tests for the Digital Clock + Stopwatch. Run: node test_clock.js */
const { formatClock, formatDate, greetingFor, formatStopwatch,
  lapDurations, fastestLap, slowestLap } = require("./script.js");

let pass = 0, fail = 0;
function eq(actual, expected, label) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a === e) { pass++; } else { fail++; console.log("FAIL " + label + ": got " + a + ", want " + e); }
}
const at = (h, m, s) => new Date(2026, 11, 8, h, m, s); // 8 Dec 2026

/* Clock — 12-hour edges */
eq(formatClock(at(0, 0, 0), true), { time: "12:00:00", ampm: "AM" }, "midnight 12h");
eq(formatClock(at(12, 0, 0), true), { time: "12:00:00", ampm: "PM" }, "noon 12h");
eq(formatClock(at(13, 5, 9), true), { time: "01:05:09", ampm: "PM" }, "13:05 12h");
eq(formatClock(at(11, 59, 59), true), { time: "11:59:59", ampm: "AM" }, "11:59 12h");
eq(formatClock(at(23, 59, 59), true), { time: "11:59:59", ampm: "PM" }, "23:59 12h");
/* Clock — 24-hour */
eq(formatClock(at(0, 0, 0), false), { time: "00:00:00", ampm: "" }, "midnight 24h");
eq(formatClock(at(13, 5, 9), false), { time: "13:05:09", ampm: "" }, "13:05 24h");
eq(formatClock(at(9, 8, 7), false), { time: "09:08:07", ampm: "" }, "zero padding 24h");

/* Date + greeting */
eq(formatDate(new Date(2026, 11, 8)), "Tuesday, 8 December 2026", "date format");
eq(greetingFor(3), "🌙 Working late — take care!", "greeting 3am");
eq(greetingFor(9), "☀️ Good morning!", "greeting 9am");
eq(greetingFor(14), "🌤️ Good afternoon!", "greeting 2pm");
eq(greetingFor(19), "🌇 Good evening!", "greeting 7pm");
eq(greetingFor(22), "🌙 Good night!", "greeting 10pm");

/* Stopwatch formatting */
eq(formatStopwatch(0), "00:00.00", "sw zero");
eq(formatStopwatch(999), "00:00.99", "sw centiseconds floor");
eq(formatStopwatch(61234), "01:01.23", "sw 61s");
eq(formatStopwatch(599999), "09:59.99", "sw just under 10min");
eq(formatStopwatch(3600000), "1:00:00.00", "sw one hour");
eq(formatStopwatch(3723456), "1:02:03.45", "sw 1h2m3s");
eq(formatStopwatch(-50), "00:00.00", "sw negative clamped");

/* Laps */
eq(lapDurations([]), [], "laps empty");
eq(lapDurations([1000]), [1000], "laps one");
eq(lapDurations([1000, 2500, 3900]), [1000, 1500, 1400], "laps splits");
eq(fastestLap([1000]), -1, "fastest needs 2 laps");
eq(slowestLap([]), -1, "slowest needs 2 laps");
eq(fastestLap([1000, 1500, 1400]), 0, "fastest index");
eq(slowestLap([1000, 1500, 1400]), 1, "slowest index");
eq(fastestLap([1200, 1200]), 0, "fastest tie takes first");

console.log(pass + "/" + (pass + fail) + " checks pass");
process.exit(fail ? 1 : 0);
