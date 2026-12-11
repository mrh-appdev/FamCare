const { useState, useEffect, useMemo, Component, useRef } = React;
const APP_VERSION = "v6.5.0"; // Case med Taken/Time/Skip group + M3 icon buttons
const BUG_REPORT_FORM_URL = "https://forms.gle/F6GQaBneSXsLqEKs8";
const APP_RELEASE_DATE = "2026-12-10";
const APP_BUILD_ID = "bld-20261210-v643";
function hasValidTemp(val) {
  return val !== null && val !== void 0 && val !== "" && !isNaN(Number(val));
}
/** 4-level temperature styling (Celsius). Levels: 1=normal, 2=elevated, 3=fever, 4=high fever */
function getTempLevel(tempC) {
  if (!hasValidTemp(tempC)) return { level: 0, text: "text-slate-500", bg: "bg-[#FAF5EB]", border: "border-slate-200", ring: "ring-slate-200", bar: "bg-slate-300", box: "bg-[#FAF5EB] border-slate-200 text-slate-600", labelEn: "", labelZh: "" };
  const t = Number(tempC);
  // 4-level: Normal / Elevated / Fever / High — box uses same logic as text color
  if (t < 37.5) return { level: 1, text: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-300", ring: "ring-emerald-200", bar: "bg-emerald-400", box: "bg-emerald-50 border-emerald-300 text-emerald-700", labelEn: "Normal", labelZh: "正常" };
  if (t < 38.0) return { level: 2, text: "text-amber-700", bg: "bg-amber-50", border: "border-amber-300", ring: "ring-amber-200", bar: "bg-amber-400", box: "bg-amber-50 border-amber-300 text-amber-700", labelEn: "Elevated", labelZh: "偏高" };
  if (t < 39.0) return { level: 3, text: "text-orange-700", bg: "bg-orange-50", border: "border-orange-300", ring: "ring-orange-200", bar: "bg-orange-500", box: "bg-orange-50 border-orange-300 text-orange-700", labelEn: "Fever", labelZh: "發燒" };
  return { level: 4, text: "text-red-700", bg: "bg-red-50", border: "border-red-300", ring: "ring-red-200", bar: "bg-red-500", box: "bg-red-50 border-red-300 text-red-700", labelEn: "High fever", labelZh: "高燒" };
}
function getTempTextClass(tempC) {
  return getTempLevel(tempC).text;
}

function TimeQuickChips({ value, onChange, lang }) {
  const apply = (deltaMin) => {
    const base = deltaMin === 0 ? new Date() : new Date(Date.now() + deltaMin * 60000);
    const off = base.getTimezoneOffset() * 60000;
    const local = new Date(base.getTime() - off).toISOString().slice(0, 16);
    onChange(local);
  };
  return /* @__PURE__ */ React.createElement("div", { className: "time-chips" },
    /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => apply(0) }, lang === "zh" ? "現在" : "Now"),
    /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => apply(-15) }, lang === "zh" ? "−15 分" : "−15 min"),
    /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => apply(-30) }, lang === "zh" ? "−30 分" : "−30 min"),
    /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => apply(-60) }, lang === "zh" ? "−1 小時" : "−1 h")
  );
}
function TempLegend({ lang }) {
  const items = [
    { c: "#10b981", en: "<37.5 Normal", zh: "<37.5 正常" },
    { c: "#f59e0b", en: "37.5–38 Elevated", zh: "37.5–38 偏高" },
    { c: "#f97316", en: "38–39 Fever", zh: "38–39 發燒" },
    { c: "#ef4444", en: "≥39 High", zh: "≥39 高燒" }
  ];
  return /* @__PURE__ */ React.createElement("div", { className: "temp-legend", "aria-label": lang === "zh" ? "體溫色階" : "Temperature colour scale" },
    items.map((it) => /* @__PURE__ */ React.createElement("span", { key: it.en },
      /* @__PURE__ */ React.createElement("i", { style: { background: it.c } }),
      lang === "zh" ? it.zh : it.en
    ))
  );
}

/** Compact CSS/HTML5 temperature trend bars for a list of logs (newest last preferred). */
function TempTrendGraphic({ logs, formatTemp, lang, maxPoints = 8 }) {
  const points = (logs || []).filter((l) => hasValidTemp(l.tempC)).slice(-maxPoints);
  if (points.length < 2) return null;
  const vals = points.map((l) => Number(l.tempC));
  const minV = Math.min(...vals, 36.5);
  const maxV = Math.max(...vals, 39.5);
  const span = Math.max(maxV - minV, 0.5);
  return /* @__PURE__ */ React.createElement("div", { className: "mt-2 pt-2 border-t border-slate-100/80" },
    /* @__PURE__ */ React.createElement("div", { className: "flex items-end gap-0.5 h-10 w-full" },
      points.map((l, i) => {
        const v = Number(l.tempC);
        const h = Math.max(12, Math.round(((v - minV) / span) * 100));
        const st = getTempLevel(v);
        return /* @__PURE__ */ React.createElement("div", {
          key: l.id || i,
          className: "flex-1 flex flex-col items-center justify-end h-full gap-0.5 min-w-0",
          title: `${formatTemp(v)} · ${new Date(l.timestamp).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}`
        },
          /* @__PURE__ */ React.createElement("span", { className: `text-[8px] font-bold leading-none ${st.text}` }, v.toFixed(1)),
          /* @__PURE__ */ React.createElement("div", { className: `w-full max-w-[14px] mx-auto rounded-t-sm ${st.bar}`, style: { height: `${h}%` } })
        );
      })
    ),
    /* @__PURE__ */ React.createElement("div", { className: "flex justify-between mt-0.5 text-[9px] text-slate-400" },
      /* @__PURE__ */ React.createElement("span", null, new Date(points[0].timestamp).toLocaleDateString([], { month: "short", day: "numeric" })),
      /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "體溫趨勢" : "Temp trend"),
      /* @__PURE__ */ React.createElement("span", null, new Date(points[points.length - 1].timestamp).toLocaleDateString([], { month: "short", day: "numeric" }))
    )
  );
}
function getLocalDateString(ts) {
  if (typeof ts === "string" && /^\d{4}-\d{2}-\d{2}$/.test(ts.trim())) {
    return ts.trim();
  }
  const d = ts ? ts instanceof Date ? ts : new Date(ts) : /* @__PURE__ */ new Date();
  if (isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function sortCasesPinnedFirst(list) {
  return [...(list || [])].sort((a, b) => {
    const ap = a && a.pinned ? 1 : 0;
    const bp = b && b.pinned ? 1 : 0;
    if (ap !== bp) return bp - ap;
    const an = String((a && (a.title || a.name || a.illness || a.diagnosis)) || "").toLowerCase();
    const bn = String((b && (b.title || b.name || b.illness || b.diagnosis)) || "").toLowerCase();
    if (an && bn && an !== bn) return an.localeCompare(bn);
    return String(b.createdAt || b.startDate || "").localeCompare(String(a.createdAt || a.startDate || ""));
  });
}
function canPinMoreCases(casesList, excludeId) {
  const n = (casesList || []).filter((c) => c && c.pinned && c.id !== excludeId).length;
  return n < 3;
}
function isMedInactive(med, todayStr) {
  if (!med) return true;
  if (med.archived) return true;
  const today = todayStr || getLocalDateString();
  if (med.startDate) {
    const start = String(med.startDate).trim().slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(start) && today < start) return true;
  }
  if (med.startDate && med.durationDays) {
    const days = parseInt(med.durationDays, 10);
    if (!isNaN(days) && days > 0) {
      const parts = String(med.startDate).split("-").map(Number);
      if (parts.length === 3 && !parts.some(isNaN)) {
        const lastActive = new Date(parts[0], parts[1] - 1, parts[2] + days - 1);
        const lastActiveStr = getLocalDateString(lastActive);
        if (today > lastActiveStr) return true;
      }
    }
  }
  return false;
}
function parseDoseMins(t) {
  const p = String(t || "").split(":").map((n) => parseInt(n, 10));
  if (p.length < 2 || isNaN(p[0]) || isNaN(p[1])) return null;
  return p[0] * 60 + p[1];
}
function nowLocalMins() {
  const n = /* @__PURE__ */ new Date();
  return n.getHours() * 60 + n.getMinutes();
}
function makeDoseKey(dateStr, time) {
  const d = String(dateStr || "").slice(0, 10);
  const tm = time && String(time).trim() ? String(time).trim().slice(0, 5) : "daily";
  return d + "|" + tm;
}
function parseDoseKey(doseKey) {
  const parts = String(doseKey || "").split("|");
  return { date: parts[0] || "", time: parts[1] && parts[1] !== "daily" ? parts[1] : "" };
}
function nearestScheduledTime(med, localMins) {
  const times = (med.doseTimes || []).map((t) => String(t).trim()).filter(Boolean);
  if (!times.length) return "";
  let best = times[0];
  let bestDiff = Infinity;
  times.forEach((tm) => {
    const m = parseDoseMins(tm);
    if (m == null) return;
    const diff = Math.abs(m - localMins);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = tm;
    }
  });
  return best;
}
function ensureMedOutcomes(med) {
  if (!med) return med;
  if (Array.isArray(med.outcomes) && med.outcomes.length > 0) {
    const map2 = {};
    med.outcomes.forEach((o) => {
      if (!o || !o.doseKey) return;
      const prev = map2[o.doseKey];
      if (!prev || String(o.actedAt || "") > String(prev.actedAt || "")) map2[o.doseKey] = o;
    });
    return { ...med, outcomes: Object.values(map2) };
  }
  const map = {};
  (med.intakes || []).forEach((i) => {
    if (!i || !i.timestamp) return;
    if (i.status === "skipped") return;
    const date = getLocalDateString(i.timestamp);
    if (!date) return;
    const d = new Date(i.timestamp);
    const mins = isNaN(d.getTime()) ? 12 * 60 : d.getHours() * 60 + d.getMinutes();
    const time = nearestScheduledTime(med, mins);
    const doseKey = makeDoseKey(date, time);
    map[doseKey] = {
      doseKey,
      date,
      time,
      status: "taken",
      actedAt: i.timestamp
    };
  });
  (med.skips || []).forEach((sk) => {
    if (!sk || !sk.timestamp) return;
    const date = getLocalDateString(sk.timestamp);
    if (!date) return;
    const d = new Date(sk.timestamp);
    const mins = isNaN(d.getTime()) ? 12 * 60 : d.getHours() * 60 + d.getMinutes();
    const time = nearestScheduledTime(med, mins);
    const doseKey = makeDoseKey(date, time);
    if (map[doseKey] && map[doseKey].status === "taken") return;
    map[doseKey] = {
      doseKey,
      date,
      time,
      status: "skipped",
      actedAt: sk.timestamp
    };
  });
  (med.intakes || []).forEach((i) => {
    if (!i || i.status !== "skipped" || !i.timestamp) return;
    const date = getLocalDateString(i.timestamp);
    if (!date) return;
    const d = new Date(i.timestamp);
    const mins = isNaN(d.getTime()) ? 12 * 60 : d.getHours() * 60 + d.getMinutes();
    const time = nearestScheduledTime(med, mins);
    const doseKey = makeDoseKey(date, time);
    if (map[doseKey] && map[doseKey].status === "taken") return;
    map[doseKey] = { doseKey, date, time, status: "skipped", actedAt: i.timestamp };
  });
  return { ...med, outcomes: Object.values(map) };
}
function getOutcomeMap(med) {
  const m = ensureMedOutcomes(med);
  const map = {};
  (m.outcomes || []).forEach((o) => {
    if (o && o.doseKey) map[o.doseKey] = o;
  });
  return map;
}
function getDoseSlotsForDate(med, dateStr) {
  if (!med || isMedInactive(med, dateStr)) return [];
  const times = (med.doseTimes || []).map((t) => String(t).trim()).filter(Boolean);
  const slotsSpec = times.length ? times : [""];
  const omap = getOutcomeMap(med);
  const today = getLocalDateString();
  const nowMins = nowLocalMins();
  return slotsSpec.map((time) => {
    const doseKey = makeDoseKey(dateStr, time);
    const outcome = omap[doseKey];
    const status = outcome ? outcome.status : "pending";
    const mins = time ? parseDoseMins(time) : null;
    let isLate = false;
    if (status === "pending" && dateStr < today) isLate = true;
    else if (status === "pending" && dateStr === today) {
      if (mins != null) isLate = nowMins > mins;
      else isLate = nowMins >= 20 * 60;
    }
    return {
      doseKey,
      date: dateStr,
      time,
      status,
      // pending | taken | skipped
      actedAt: outcome ? outcome.actedAt : null,
      isLate,
      isPRN: !time
    };
  }).sort((a, b) => (parseDoseMins(a.time) || 0) - (parseDoseMins(b.time) || 0));
}
function getTodayDoseSlots(med, todayStr) {
  return getDoseSlotsForDate(med, todayStr || getLocalDateString());
}
function isMedTakenToday(med, todayStr) {
  const slots = getTodayDoseSlots(med, todayStr);
  if (!slots.length) return false;
  return slots.every((s) => s.status === "taken");
}
function isMedSkippedToday(med, todayStr) {
  const slots = getTodayDoseSlots(med, todayStr);
  return slots.some((s) => s.status === "skipped") && slots.every((s) => s.status === "skipped" || s.status === "taken");
}
function isMedHandledToday(med, todayStr) {
  const slots = getTodayDoseSlots(med, todayStr);
  if (!slots.length) return true;
  return slots.every((s) => s.status !== "pending");
}
function isMedDueToday(med, todayStr) {
  return getTodayDoseSlots(med, todayStr).some((s) => s.status === "pending");
}
function isMedLateToday(med, todayStr) {
  return getTodayDoseSlots(med, todayStr).some((s) => s.status === "pending" && s.isLate);
}
function nextPendingDoseSlot(med, todayStr) {
  const day = todayStr || getLocalDateString();
  const slots = getTodayDoseSlots(med, day).filter((s) => s.status === "pending");
  if (!slots.length) return null;
  const now = nowLocalMins();
  const upcoming = slots.filter((s) => !s.time || parseDoseMins(s.time) != null && parseDoseMins(s.time) >= now);
  return upcoming[0] || slots[0];
}
function nextDoseTimeToday(med) {
  const slot = nextPendingDoseSlot(med);
  return slot ? slot.time || "" : "";
}
function applyDoseAction(med, doseKey, action, opts) {
  const base = ensureMedOutcomes(med);
  const { date, time } = parseDoseKey(doseKey);
  let outcomes = (base.outcomes || []).filter((o) => o.doseKey !== doseKey);
  const actedAt = opts && opts.actedAt ? String(opts.actedAt) : (/* @__PURE__ */ new Date()).toISOString();
  if (action === "taken" || action === "skipped") {
    outcomes = [{
      doseKey,
      date,
      time,
      status: action === "taken" ? "taken" : "skipped",
      actedAt
    }, ...outcomes];
  } else if (action === "setTime") {
    const prev = (base.outcomes || []).find((o) => o && o.doseKey === doseKey);
    if (prev && (prev.status === "taken" || prev.status === "skipped")) {
      outcomes = [{
        doseKey,
        date: prev.date || date,
        time: prev.time != null ? prev.time : time,
        status: prev.status,
        actedAt
      }, ...outcomes];
    } else {
      outcomes = (base.outcomes || []).slice();
    }
  }
  const intakes = [];
  const skips = [];
  outcomes.forEach((o) => {
    if (o.status === "taken") intakes.push({ timestamp: o.actedAt, status: "taken", doseKey: o.doseKey });
    if (o.status === "skipped") skips.push({ timestamp: o.actedAt, doseKey: o.doseKey });
  });
  return { ...base, outcomes, intakes, skips };
}
function formatActedAtLabel(iso, opts) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const time = hh + ":" + mm;
  if (opts && opts.withDate) {
    const y = d.getFullYear();
    const mo = String(d.getMonth() + 1).padStart(2, "0");
    const da = String(d.getDate()).padStart(2, "0");
    return y + "-" + mo + "-" + da + " " + time;
  }
  return time;
}
function formatLastModified(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const da = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return y + "-" + mo + "-" + da + " " + hh + ":" + mm + ":" + ss;
}
function collectMedOutcomes(meds) {
  const items = [];
  (meds || []).forEach((m) => {
    const med = ensureMedOutcomes(m);
    (med.outcomes || []).forEach((o) => {
      if (!o || !o.doseKey) return;
      items.push({
        id: med.id + "|" + o.doseKey,
        medId: med.id,
        medName: med.name,
        dosage: med.dosage,
        doseKey: o.doseKey,
        date: o.date || parseDoseKey(o.doseKey).date,
        time: o.time != null ? o.time : parseDoseKey(o.doseKey).time,
        status: o.status,
        actedAt: o.actedAt
      });
    });
  });
  items.sort((a, b) => {
    const ta = a.actedAt ? new Date(a.actedAt).getTime() : 0;
    const tb = b.actedAt ? new Date(b.actedAt).getTime() : 0;
    if (tb !== ta) return tb - ta;
    return String(b.doseKey).localeCompare(String(a.doseKey));
  });
  return items;
}
function parseLocalYearMonth(dateStr) {
  if (!dateStr) return { year: 0, month: 0 };
  const m = String(dateStr).match(/^(\d{4})-(\d{2})/);
  if (m) return { year: parseInt(m[1], 10), month: Math.max(0, Math.min(11, parseInt(m[2], 10) - 1)) };
  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) return { year: d.getFullYear(), month: d.getMonth() };
  return { year: 0, month: 0 };
}
function calcAgeFromDob(dobStr, onDate) {
  if (!dobStr) return null;
  const raw = String(dobStr).trim();
  const parts = raw.split("-").map(Number);
  if (parts.length < 2 || isNaN(parts[0]) || isNaN(parts[1])) return null;
  const y = parts[0];
  const m = parts[1];
  const d = parts.length >= 3 && !isNaN(parts[2]) ? parts[2] : null;
  const ref = onDate ? new Date(onDate) : /* @__PURE__ */ new Date();
  if (isNaN(ref.getTime()) || !y || y < 1900) return null;
  let age = ref.getFullYear() - y;
  const rm = ref.getMonth() + 1;
  const rd = ref.getDate();
  if (d != null) {
    if (rm < m || rm === m && rd < d) age -= 1;
  } else {
    if (rm < m) age -= 1;
  }
  if (age < 0 || age > 130) return null;
  return age;
}
function getMemberAge(mem) {
  if (!mem) return null;
  const fromDob = calcAgeFromDob(mem.dob);
  if (fromDob != null) return fromDob;
  const n = parseInt(mem.age, 10);
  return !isNaN(n) && n >= 0 ? n : null;
}
function isChildcareMember(mem, allEvents) {
  if (!mem) return false;
  const age = getMemberAge(mem);
  if (age != null) return age >= 0 && age <= 19;
  if (Array.isArray(allEvents) && allEvents.some((e) => e && e.memberId === mem.id)) {
    return true;
  }
  return false;
}
const isBabyMember = isChildcareMember;
function getChildcareTodaySummary(member, allEvents, lang) {
  const today = getLocalDateString();
  const age = getMemberAge(member);
  const isOlder = age != null && age >= 4;
  const evs = (allEvents || []).filter((e) => e && e.memberId === member.id && babyEventDay(e) === today);
  if (!evs.length) {
    return { text: lang === "zh" ? "\u4ECA\u65E5\u5C1A\u7121\u7D00\u9304" : "No events today", isOlder, empty: true };
  }
  const mealOrFeed = evs.filter((e) => e.type === "feed" && e.feedKind !== "water");
  const waters = evs.filter((e) => e.type === "feed" && e.feedKind === "water");
  const nappies = evs.filter((e) => e.type === "nappy");
  const sleeps = evs.filter((e) => e.type === "sleep");
  const milkMl = mealOrFeed.reduce((s, e) => s + (Number(e.amountMl) || 0), 0);
  const waterMl = waters.reduce((s, e) => s + (Number(e.amountMl) || 0), 0);
  let sleepMin = 0;
  sleeps.forEach((e) => {
    if (e.sleepStart && e.sleepEnd) {
      const a = new Date(e.sleepStart).getTime();
      const b = new Date(e.sleepEnd).getTime();
      if (!isNaN(a) && !isNaN(b) && b > a) sleepMin += Math.round((b - a) / 6e4);
    }
  });
  const sleepLabel = sleepMin > 0 ? Math.floor(sleepMin / 60) + "h" + (sleepMin % 60 ? String(sleepMin % 60).padStart(2, "0") + "m" : "") : sleeps.length ? String(sleeps.length) : null;
  const bits = [];
  if (isOlder) {
    if (mealOrFeed.length) bits.push(lang === "zh" ? `${mealOrFeed.length} \u98F2\u98DF` : `${mealOrFeed.length} meals`);
    if (waterMl > 0 || waters.length) bits.push(lang === "zh" ? `\u6C34 ${waterMl || 0} ml` : `water ${waterMl || 0} ml`);
    if (nappies.length) bits.push(lang === "zh" ? `${nappies.length} \u6392\u6CC4` : `${nappies.length} excretion`);
    if (sleepLabel) bits.push(lang === "zh" ? `\u7761\u7720 ${sleepLabel}` : `sleep ${sleepLabel}`);
  } else {
    if (mealOrFeed.length) bits.push(lang === "zh" ? `${mealOrFeed.length} \u9935\u98DF` : `${mealOrFeed.length} feeds`);
    if (milkMl > 0) bits.push(lang === "zh" ? `\u5976 ${milkMl} ml` : `milk ${milkMl} ml`);
    if (waterMl > 0 || waters.length) bits.push(lang === "zh" ? `\u6C34 ${waterMl} ml` : `water ${waterMl} ml`);
    if (nappies.length) bits.push(lang === "zh" ? `${nappies.length} \u63DB\u7247` : `${nappies.length} nappies`);
    if (sleepLabel) bits.push(lang === "zh" ? `\u7761\u7720 ${sleepLabel}` : `sleep ${sleepLabel}`);
  }
  return { text: bits.join(" \xB7 ") || (lang === "zh" ? "\u4ECA\u65E5\u6709\u7D00\u9304" : "Logged today"), isOlder, empty: false };
}
function formatMemberAgeLabel(mem, lang) {
  const age = getMemberAge(mem);
  if (age == null) return "";
  return age + (lang === "zh" ? " \u6B72" : " yrs");
}
function babyEventDay(ev) {
  return getLocalDateString(ev && ev.at);
}
function formatBabyEventTitle(ev, lang, age) {
  if (!ev) return "";
  const isOlder = age != null && age >= 4;
  if (ev.type === "feed") {
    const kindMap = {
      breast: lang === "zh" ? "\u6BCD\u4E73" : "Breast milk",
      formula: lang === "zh" ? "\u914D\u65B9\u5976" : "Formula",
      solid: lang === "zh" ? "\u56FA\u9AD4\u98DF\u7269" : "Solid food",
      breakfast: lang === "zh" ? "\u65E9\u9910" : "Breakfast",
      lunch: lang === "zh" ? "\u5348\u9910" : "Lunch",
      dinner: lang === "zh" ? "\u665A\u9910" : "Dinner",
      snack: lang === "zh" ? "\u9EDE\u5FC3/\u5C0F\u98DF" : "Snack",
      water: lang === "zh" ? "\u98F2\u6C34/\u6C34\u5206" : "Water/Hydration",
      mixed: lang === "zh" ? "\u6DF7\u5408" : "Mixed",
      other: lang === "zh" ? "\u5176\u4ED6" : "Other"
    };
    const kind = kindMap[ev.feedKind] || kindMap.other;
    const bits = [kind];
    if (ev.calories) bits.push(ev.calories + (lang === "zh" ? " \u5361\u8DEF\u91CC" : " kcal"));
    if (ev.amountMl) bits.push(ev.amountMl + " ml");
    if (ev.durationMin) bits.push(ev.durationMin + (lang === "zh" ? " \u5206\u9418" : " min"));
    if (ev.foodNote) bits.push(ev.foodNote);
    const prefix = isOlder ? lang === "zh" ? "\u98F2\u98DF \xB7 " : "Meal \xB7 " : lang === "zh" ? "\u9935\u98DF \xB7 " : "Feed \xB7 ";
    return prefix + bits.join(" \xB7 ");
  }
  if (ev.type === "nappy") {
    const parts = [];
    if (ev.wet) parts.push(isOlder ? lang === "zh" ? "\u5C0F\u4FBF" : "Urine" : lang === "zh" ? "\u5C0F\u4FBF" : "Wet");
    if (ev.dirty) parts.push(isOlder ? lang === "zh" ? "\u5927\u4FBF" : "Stool" : lang === "zh" ? "\u5927\u4FBF" : "Dirty");
    if (!parts.length) parts.push(isOlder ? lang === "zh" ? "\u6392\u6CC4\u8A18\u9304" : "Log" : lang === "zh" ? "\u63DB\u7247" : "Change");
    const tags = (ev.statusTags || []).slice(0, 2);
    const prefix = isOlder ? lang === "zh" ? "\u6392\u6CC4 \xB7 " : "Excretion \xB7 " : lang === "zh" ? "\u5C3F\u7247 \xB7 " : "Nappy \xB7 ";
    return prefix + parts.join(" + ") + (tags.length ? " \xB7 " + tags.join(", ") : "");
  }
  if (ev.type === "sleep") {
    let dur = "";
    if (ev.sleepStart && ev.sleepEnd) {
      const a = new Date(ev.sleepStart).getTime();
      const b = new Date(ev.sleepEnd).getTime();
      if (!isNaN(a) && !isNaN(b) && b > a) {
        const mins = Math.round((b - a) / 6e4);
        dur = mins >= 60 ? Math.floor(mins / 60) + "h " + mins % 60 + "m" : mins + " min";
      }
    }
    return (lang === "zh" ? "\u7761\u7720" : "Sleep") + (dur ? " \xB7 " + dur : "");
  }
  if (ev.type === "growth") {
    const bits = [];
    if (ev.weightKg != null && ev.weightKg !== "") bits.push(ev.weightKg + " kg");
    if (ev.heightCm != null && ev.heightCm !== "") bits.push(ev.heightCm + " cm");
    if (ev.headCm != null && ev.headCm !== "") bits.push((lang === "zh" ? "\u982D\u570D " : "HC ") + ev.headCm + " cm");
    return (lang === "zh" ? "\u751F\u9577 \xB7 " : "Growth \xB7 ") + (bits.join(" \xB7 ") || "\u2014");
  }
  if (ev.type === "bath") {
    const bits = [];
    if (ev.durationMin) bits.push(ev.durationMin + (lang === "zh" ? " \u5206\u9418" : " min"));
    if (ev.notes) bits.push(ev.notes);
    return (lang === "zh" ? "\u6D17\u6FA1" : "Bath") + (bits.length ? " \xB7 " + bits.join(" \xB7 ") : "");
  }
  return lang === "zh" ? "\u5152\u7AE5\u7167\u9867" : "Childcare";
}
function toSafeEventTime(raw, defaultTime = "08:00:00") {
  if (!raw) return "";
  const s = String(raw).trim();
  if (!s) return "";
  if (s.includes("T")) return s;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return `${s}T${defaultTime}`;
  return s;
}
function toDatetimeLocalValue(ts) {
  if (!ts) {
    const n = /* @__PURE__ */ new Date();
    const off2 = n.getTimezoneOffset() * 6e4;
    return new Date(n.getTime() - off2).toISOString().slice(0, 16);
  }
  const d = new Date(ts);
  if (isNaN(d.getTime())) {
    const s = String(ts).replace(" ", "T").slice(0, 16);
    return s.length >= 16 ? s : s;
  }
  const off = d.getTimezoneOffset() * 6e4;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
}
function fromDatetimeLocalValue(val) {
  if (!val) return (/* @__PURE__ */ new Date()).toISOString();
  const d = new Date(val);
  if (isNaN(d.getTime())) return (/* @__PURE__ */ new Date()).toISOString();
  return d.toISOString();
}
const IDB_NAME = "FamCareDB";
const IDB_VER = 1;
const STORE_DATA = "appData";
function openFamCareDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, IDB_VER);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_DATA)) {
        db.createObjectStore(STORE_DATA, { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function idbGet(key) {
  try {
    const db = await openFamCareDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_DATA, "readonly");
      const req = tx.objectStore(STORE_DATA).get(key);
      req.onsuccess = () => resolve(req.result ? req.result.value : void 0);
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn("idbGet", key, e);
    return void 0;
  }
}
async function idbSet(key, value) {
  try {
    const db = await openFamCareDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_DATA, "readwrite");
      tx.objectStore(STORE_DATA).put({ key, value });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn("idbSet", key, e);
    return false;
  }
}
async function idbDelete(key) {
  try {
    const db = await openFamCareDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_DATA, "readwrite");
      tx.objectStore(STORE_DATA).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    return false;
  }
}
async function idbClearAll() {
  try {
    const db = await openFamCareDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_DATA, "readwrite");
      tx.objectStore(STORE_DATA).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    return false;
  }
}
async function migrateLocalStorageToIDB() {
  const migrated = await idbGet("_migrated_from_ls");
  if (migrated) return;
  const keys = [
    "fam_health_family",
    "fam_health_cases",
    "fam_health_logs",
    "fam_health_meds",
    "fam_health_baby_events",
    "fam_health_pin",
    "fam_health_selected_mem",
    "fam_health_temp_unit",
    "fam_health_lang",
    "fam_health_autobackup",
    "fam_health_autocheck",
    "fam_health_onboarded",
    "fam_health_last_onboard_ver",
    "fam_health_version"
  ];
  let any = false;
  for (const k of keys) {
    try {
      const raw = localStorage.getItem(k);
      if (raw !== null) {
        let val = raw;
        try {
          val = JSON.parse(raw);
        } catch (_) {
        }
        await idbSet(k, val);
        any = true;
      }
    } catch (_) {
    }
  }
  await idbSet("_migrated_from_ls", true);
  if (any) console.log("FamCare: migrated localStorage \u2192 IndexedDB");
}
const SW_VERSION = "famcare-v6.3.2";
function registerFamCareServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("./sw.js?v=6.3.2", { scope: "./" }).then((reg) => {
    console.log("FamCare SW registered", reg.scope);
    try { reg.update(); } catch (_) {}
  }).catch((err) => {
    console.warn("sw.js register failed, trying blob SW:", err.message);
    try {
      const swCode = `const CACHE='${SW_VERSION}';self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./']).catch(()=>{})).then(()=>self.skipWaiting()))});self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request).catch(()=>c)))});`;
      const url = URL.createObjectURL(new Blob([swCode], { type: "application/javascript" }));
      navigator.serviceWorker.register(url, { scope: "./" }).catch((e2) => console.warn("Blob SW failed", e2.message));
    } catch (e) {
    }
  });
}
if (typeof window !== "undefined") {
  window.addEventListener("load", () => registerFamCareServiceWorker());

}
const OWL_LOGO_URI = 'data:image/png;base64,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';
const MATERIAL_LOGO_URI = "./icon/icon-192.png";
const AppLogo = ({ className = "w-8 h-8 rounded-2xl" }) => /* @__PURE__ */ React.createElement(
  "img",
  {
    src: MATERIAL_LOGO_URI,
    alt: "FamCare",
    className: `${className} object-cover select-none ring-1 ring-[#3B3146]/15 shadow-sm`,
    draggable: false
  }
);
const Icon = ({ name, className = "w-5 h-5", onClick }) => {
  const icons = {
    HeartPulse: /* @__PURE__ */ React.createElement("path", { d: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z M12 5v14 M5 12h14", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }),
    ListPlus: /* @__PURE__ */ React.createElement("path", { d: "M11 12H3 M16 6H3 M16 18H3 M18 9v6 M21 12h-6", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }),
    Globe: /* @__PURE__ */ React.createElement("path", { d: "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 0a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10zM2 12h20", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Thermometer: /* @__PURE__ */ React.createElement("path", { d: "M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Plus: /* @__PURE__ */ React.createElement("path", { d: "M5 12h14M12 5v14", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Activity: /* @__PURE__ */ React.createElement("path", { d: "M22 12h-4l-3 9L9 3l-3 9H2", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    FileText: /* @__PURE__ */ React.createElement("path", { d: "M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Pill: /* @__PURE__ */ React.createElement("path", { d: "m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z M8.5 8.5l7 7", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Settings: /* @__PURE__ */ React.createElement("path", { d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    CheckCircle2: /* @__PURE__ */ React.createElement("path", { d: "M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M9 12l2 2 4-4", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    X: /* @__PURE__ */ React.createElement("path", { d: "M18 6 6 18 M6 6l12 12", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Eye: /* @__PURE__ */ React.createElement("path", { d: "M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    ImageIcon: /* @__PURE__ */ React.createElement("path", { d: "M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z M21 15l-5-5L5 21", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Clock: /* @__PURE__ */ React.createElement("path", { d: "M12 6v6l4 2 M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Check: /* @__PURE__ */ React.createElement("path", { d: "M20 6 9 17l-5-5", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    AlertCircle: /* @__PURE__ */ React.createElement("path", { d: "M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M12 8v4 M12 16h.01", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    ChevronRight: /* @__PURE__ */ React.createElement("path", { d: "m9 18 6-6-6-6", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    ArrowLeft: /* @__PURE__ */ React.createElement("path", { d: "m12 19-7-7 7-7 M19 12H5", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Trash2: /* @__PURE__ */ React.createElement("path", { d: "M3 6h18 M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6 M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2 M10 11v6 M14 11v6", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    ShieldCheck: /* @__PURE__ */ React.createElement("path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    KeyRound: /* @__PURE__ */ React.createElement("path", { d: "M2 18v3c0 .6.4 1 1 1h4v-3h3v-3h2l1.4-1.4a6.5 6.5 0 1 0-4-4L2 18z M16.5 7.5h.01", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Download: /* @__PURE__ */ React.createElement("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Upload: /* @__PURE__ */ React.createElement("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M17 8l-5-5-5 5 M12 3v12", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    RefreshCw: /* @__PURE__ */ React.createElement("path", { d: "M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8 M3 3v5h5 M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16 M16 16h5v5", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Bell: /* @__PURE__ */ React.createElement("path", { d: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10.3 21a1.94 1.94 0 0 0 3.4 0", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Lock: /* @__PURE__ */ React.createElement("path", { d: "M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z M7 11V7a5 5 0 0 1 10 0v4", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    ShieldAlert: /* @__PURE__ */ React.createElement("path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M12 8v4 M12 16h.01", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Info: /* @__PURE__ */ React.createElement("path", { d: "M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M12 16v-4 M12 8h.01", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    AlertTriangle: /* @__PURE__ */ React.createElement("path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3z M12 9v4 M12 17h.01", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Copy: /* @__PURE__ */ React.createElement("path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2 M15 2H9a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1z", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    User: /* @__PURE__ */ React.createElement("path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Edit3: /* @__PURE__ */ React.createElement("path", { d: "M12 20h9 M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Sparkles: /* @__PURE__ */ React.createElement("path", { d: "m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Archive: /* @__PURE__ */ React.createElement("path", { d: "M21 8v13H3V8 M1 3h22v5H1z M10 12h4", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    RotateCcw: /* @__PURE__ */ React.createElement("path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8 M3 3v5h5", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    ChevronLeft: /* @__PURE__ */ React.createElement("path", { d: "m15 18-6-6 6-6", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Droplets: /* @__PURE__ */ React.createElement("path", { d: "M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Baby: /* @__PURE__ */ React.createElement("path", { d: "M9 12h.01 M15 12h.01 M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5 M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Stethoscope: /* @__PURE__ */ React.createElement("path", { d: "M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3 M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4 M20 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),    Moon: /* @__PURE__ */ React.createElement("path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    Utensils: /* @__PURE__ */ React.createElement("path", { d: "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2 M7 2v20 M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),

  };
  return /* @__PURE__ */ React.createElement(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      className,
      onClick
    },
    icons[name] || null
  );
};
const TRANSLATIONS = {
  en: {
    appTitle: "FamCare",
    appSub: "Sickness & Vitals Record PWA",
    dashboard: "Dashboard",
    cases: "Cases",
    medicines: "Medicines",
    settings: "Settings",
    tempUnit: "\xB0C / \xB0F",
    langToggle: "\u4E2D",
    addMember: "Add Member",
    editMember: "Edit",
    deleteMember: "Delete Member",
    memberProfile: "Member Health Profile",
    viewProfile: "Health Profile",
    healthyState: "No active sickness recorded. Currently healthy.",
    activeIllnessCount: "Currently monitoring {count} active sickness case(s)",
    logNewIllness: "Log New Illness",
    todaysCare: "Today's Care",
    healthStory: "Health Story",
    personStatusHealthy: "Feeling well",
    personStatusMonitoring: "Under care",
    latestTempLabel: "Latest temperature",
    noMedsToday: "No medicine scheduled for today",
    quickLogTemp: "Log Temp",
    viewTimeline: "View Timeline",
    careFor: "Care for",
    nextDue: "Next due",
    allTakenToday: "All medicines taken today",
    startCare: "Start a care record",
    warmHealthyMsg: "Everyone is healthy today. Take a moment to rest.",
    // Onboarding
    onboardWelcome: "Welcome to FamCare",
    onboardSubtitle: "A warm place to care for your family's health",
    onboardNewUser: "I'm new here",
    onboardReturning: "I have data / Returning",
    onboardTrial: "Try with sample data",
    onboardContinue: "Continue with my data",
    onboardUpdates: "What's new in this version",
    onboardLimits: "Important notes & limitations",
    onboardSetupTitle: "Quick Setup",
    onboardAddFirstMember: "Add your first family member",
    onboardPinOptional: "Set a security PIN (optional)",
    onboardSkipPin: "Skip for now",
    onboardDone: "Start using FamCare",
    onboardRecover: "Restore from backup",
    onboardForgotPin: "Forgot PIN / Reset protection",
    onboardStartFresh: "Start completely fresh",
    onboardClose: "Close & continue",
    // Childcare (matcha theme, supports ages 0 to 18)
    babyCare: "Childcare",
    babyCareSub: "Diet, excretion & growth log",
    babyCareOpen: "Open Childcare",
    babyTodaySummary: "Today",
    babyFeeds: "Diet / Feeds",
    babyNappies: "Excretion / Nappies",
    babyAddFeed: "Log meal",
    babyAddFeedBaby: "Log feed",
    babyAddNappy: "Log excretion",
    babyAddNappyBaby: "Log nappy",
    babyFeed: "Diet / Feed",
    babyNappy: "Excretion / Nappy",
    babyNoEvents: "No childcare events for this day.",
    babyPickDate: "Choose date",
    babyPrevDay: "Previous day",
    babyNextDay: "Next day",
    babyFeedKind: "Intake type",
    babyBreast: "Breast milk",
    babyFormula: "Formula",
    babySolid: "Solid food",
    babyMixed: "Mixed",
    babyOther: "Other",
    babyAmountMl: "Amount (ml)",
    babyDurationMin: "Duration (min)",
    babyFoodNote: "Food / notes",
    babySide: "Side",
    babySideL: "Left",
    babySideR: "Right",
    babySideBoth: "Both",
    babyWet: "Urine (wet)",
    babyDirty: "Stool (dirty)",
    babyStoolNote: "Excretion notes",
    babyEventTime: "Time",
    babySaveEvent: "Save",
    babyDeleteEvent: "Delete event",
    babyEditEvent: "Edit event",
    babyDetail: "Event detail",
    babyLegendFeed: "Diet / Feed",
    babyLegendWet: "Urine / Wet",
    babyLegendDirty: "Stool / Dirty",
    babyLegendBoth: "Urine + Stool",
    babyBack: "Back",
    babyPreviewLabel: "Preview",
    babyMonthView: "Month",
    babyDayView: "Day",
    babySummaryStrip: "Today at a glance",
    babyTotalMl: "Total milk / fluid",
    babyLastFeed: "Last meal / feed",
    babyWetCount: "Urine / Wet",
    babyDirtyCount: "Stool / Dirty",
    babyQuickTemplates: "Quick add",
    babyTplFormula120: "Formula 120 ml",
    babyTplFormula150: "Formula 150 ml",
    babyTplBreast15: "Breast 15 min",
    babyTplBreastBoth: "Breast both sides",
    babyTplSolid: "Regular meal",
    babyTplNappyWet: "Urine log",
    babyTplNappyDirty: "Stool log",
    babyTplNappyBoth: "Urine + stool",
    babyNappyStatus: "Excretion / stool status",
    babyNappyStatusHint: "Tap tags (multi-select). Add your own below.",
    babyCustomTag: "Custom tag",
    babyAddTag: "Add",
    babyNoTagYet: "No status tags selected",
    babyDaysWithData: "Days logged",
    babyJumpToday: "Today",
    babySleep: "Sleep",
    babyAddSleep: "Log sleep",
    babyGrowth: "Growth",
    babyAddGrowth: "Log growth",
    babyBath: "Bath",
    babyAddBath: "Log bath",
    babyLegendBath: "Bath",
    babyBathDuration: "Duration (min)",
    babyBathNotes: "Notes (optional)",
    babyQuickImport: "Quick Import (JSON)",
    babyImportSuccess: "Imported {n} events",
    babyImportFail: "Could not import file",
    babyImportPreview: "Preview",
    babyImportConfirm: "Import these events",
    babyImportEmpty: "No valid events found in the file",
    babyImportHint: "JSON array of feed / nappy / sleep events",
    babySleepStart: "Fell asleep",
    babySleepEnd: "Woke up",
    babyWeightKg: "Weight (kg)",
    babyHeightCm: "Height (cm)",
    babyHeadCm: "Head (cm)",
    babyLegendSleep: "Sleep",
    babyLegendGrowth: "Growth",
    babyTplSleepNap: "Nap ~1 hr",
    babySleepDuration: "Duration",
    babyCalendarToday: "Jump to today",
    babyOpenCalendar: "Pick date",
    caloriesLabel: "Calories (kcal)",
    childcareHistory: "All History",
    childcareDayView: "Day View",
    onboardLang: "Language",
    medReminders: "Medication Reminders Due Today",
    nextMedicine: "Next Scheduled Medicine",
    noUpcomingMed: "No upcoming medicine scheduled for today.",
    take: "Take",
    took: "Took",
    activeCasesTitle: "Active Sickness Cases",
    noActiveCases: "No Active Sickness Logged",
    symptomsLogged: "Symptoms Logged",
    remarks: "Remarks",
    onset: "Onset",
    recovered: "Recovered",
    doctor: "Doctor",
    diagnosis: "Diagnosis",
    doctorComments: "Doctor Advice / Notes",
    medicalJourney: "Care journey",
    addVisit: "Add visit / advice",
    visitConsultation: "Consultation",
    visitFollowup: "Follow-up",
    visitAdvice: "Advice / outcome",
    visitOutcome: "Outcome",
    noVisitsYet: "No clinic visits recorded yet",
    editVisit: "Edit visit",
    deleteVisit: "Delete visit",
    todayMedsStrip: "Today's medicines",
    exportIcs: "Export dose times (.ics)",
    printReport: "Print",
    attachVisitPhoto: "Attach photo (optional)",
    prescribedMeds: "Prescribed Medicines",
    takeNow: "Take Now",
    timelineTitle: "Symptoms & Temperature Timeline",
    logVitals: "Log Symptoms / Temp",
    generateReport: "Report",
    pinRequiredTitle: "Security PIN Required",
    enterPinDesc: "Please enter your 6-digit security PIN to authorize this action.",
    invalidPin: "Incorrect 6-digit PIN!",
    pinSetSuccess: "Security PIN updated successfully!",
    pinClearSuccess: "Security PIN removed.",
    setPin: "Set 6-Digit PIN",
    changePin: "Change 6-Digit PIN",
    removePin: "Remove PIN",
    pinStatusProtected: "PIN Protection Active",
    pinStatusUnprotected: "No PIN Set (Unprotected)",
    backupRestore: "Backup & Restore Records",
    exportData: "Export Backup (JSON)",
    importData: "Import Backup (JSON)",
    resetDemo: "Clear All Data (Reset App)",
    setupWizard: "Setup Wizard / Onboarding",
    setupWizardDesc: "Re-open the welcome & setup guide",
    systemNotice: "System Notification",
    reminderQuestionTitle: "Are automated alarm alerts provided?",
    reminderQuestionAnswer: "Note: This offline app does not send automated background push alarm notifications. Please refer to the 'Next Scheduled Medicine' banner on the cover page and medicine tab to check intake schedules.",
    doseTimesLabel: "Scheduled Times",
    medStartDate: "Start Date",
    medDuration: "Duration (Days)",
    medDurationHint: "Leave blank if ongoing",
    lastTaken: "Last Taken",
    clinicalReport: "Doctor",
    caregiverReport: "School",
    fullReport: "Other / Full",
    copyReport: "Copy Report Text",
    reportCopied: "Report copied to clipboard!",
    close: "Close",
    cancel: "Cancel",
    confirm: "Confirm",
    save: "Save",
    back: "Back",
    editCase: "Edit",
    editLog: "Edit",
    editMed: "Edit",
    deleteLog: "Delete Log",
    deleteMed: "Delete Medicine",
    attachImages: "Attach Medical Photos / Prescriptions",
    attachedPhotos: "Attached Photos",
    selectImagePrompt: "Click or drop photos here (Rx, receipts, lab results)",
    phCaseTitle: "e.g. Seasonal Flu, High Fever, Food Poisoning",
    phDoctor: "e.g. Dr. Sarah Smith",
    phDiagnosis: "e.g. Acute Pharyngitis",
    phDoctorComments: "Advice, follow-up notes, special precautions...",
    phRemarks: "Additional case remarks...",
    phCustomSymptom: "Add custom symptom tag...",
    phLogNotes: "e.g. Took fever syrup 30m ago",
    phMedName: "e.g. Paracetamol Syrup",
    phDosage: "e.g. 5ml or 1 pill",
    phFrequency: "e.g. 3 times daily",
    phDoseTimes: "08:00, 14:00, 20:00",
    phMedNotes: "e.g. Take after meal when temp > 38\xB0C",
    phMemberName: "e.g. Lucas",
    autoDownloadBackup: "Auto-Download Backup JSON File on New Records",
    sex: "Sex",
    male: "Male",
    female: "Female",
    age: "Age",
    dateOfBirth: "Birth Year & Month",
    ageFromDob: "Approximate Age",
    ageManualHint: "Birth year and month provides privacy-safe approximate age. You can also edit age manually if needed.",
    bloodType: "Blood Type",
    allergies: "Allergies",
    medicalHistory: "Known Medical History",
    noAllergies: "No known allergies recorded.",
    noMedicalHistory: "No known medical history recorded.",
    phAllergies: "e.g. Penicillin, Peanuts, Aspirin",
    phMedicalHistory: "e.g. Asthma, G6PD Deficiency, Hypertension",
    relSon: "Son",
    relDaughter: "Daughter",
    relFather: "Father",
    relMother: "Mother",
    relSpouse: "Spouse",
    relGrandparent: "Grandparent",
    relOther: "Other",
    disclaimer: "FamCare is a personal utility built for the author’s own workflow. It is not designed for professional, medical, clinical, or commercial use. It is not a medical product or device and does not provide diagnosis, treatment, or medical advice — only private family care notes on this device. For any medical advice or health issues, please consult your doctor. Provided as-is with no support or warranty. The author is not liable for any loss or damages from use of this application. Data stays on this device (IndexedDB) unless you export a backup or use Local Network Sync with devices you pair. © 2026 Mr H. Licensed under MIT (see LICENSE). Bundled React & Tailwind: MIT (see third-party notices).",
    credits: "© 2026 Mr H · FamCare · MIT · Personal utility · Not a medical product · Consult your doctor · As-is, no warranty",
    noMembersYet: "No Family Members Found",
    noMembersDesc: "Click 'Add Member' above to create your first family health profile.",
    versionControls: "Version & Updates",
    reportBug: "Report a bug",
    reportBugDesc: "Tell us if something is not working. A feedback form will open in your browser.",
    reportBugSoon: "Feedback form link coming soon. Please check back after the next update.",
    reportBugOpen: "Open feedback form",
    tutorialTitle: "Quick start guide",
    tutorialSkip: "Skip guide",
    tutorialNext: "Next",
    tutorialBack: "Back",
    tutorialDone: "Got it",
    tutorialProgress: "Step {n} of {total}",
    tutorialReplay: "Replay app guide",
    tutorialReplayBaby: "Replay baby care guide",
    tutorialReplayHint: "You can open these guides again any time.",
    tut1Title: "Welcome",
    tut1Body: "This short guide covers the home dashboard, members, illness cases, medicines, childcare, Settings, and Local Network Sync. Reopen anytime from Settings → User manual.",
    tut2Title: "Family dashboard",
    tut2Body: "Home shows every family member. Cards highlight active illness, age-aware childcare summaries, and the next medicine still due. Tap a card to open care page.",
    tut3Title: "Member care page",
    tut3Body: "Member page: Today\u2019s Care (due medicines and age-based childcare summary), active cases, and Health Story timeline. Log illness or open profile here.",
    tut4Title: "Members",
    tut4Body: "Add people in Settings or from the family overview. Include date of birth so age stays accurate. Open a profile to edit details or remove a member (PIN may be required).",
    tut5Title: "Illness cases",
    tut5Body: "Cases lists illness records. Open a case for Care Journey: visits, vitals, symptoms, and dose outcomes with actual taken times.",
    tut6Title: "Add & edit records",
    tut6Body: "From a case you can add temperature or symptom logs, clinic visits, and medicines. Swipe or use edit/delete where available. Sensitive deletes may ask for your PIN.",
    tut7Title: "Medicines",
    tut7Body: "Medicines: Today for Take Now, set actual time, or Skip. History to review past doses by date and edit times. Undo if needed.",
    tut8Title: "Settings & backup",
    tut8Body: "Settings: install to home screen, members, text size, PIN, updates, and JSON backup/restore. Data stays on this device — export regularly. Local Network Sync is also here (next step).",
    tut9Title: "Local network sync",
    tut9Body: "Settings → Local Network Sync: enter the same room code on both devices (same Wi‑Fi), tap Join. When data arrives, choose Merge (keep both) or Overwrite (use the other device, including deletes). Pairing is encrypted peer-to-peer (Trystero); no FamCare server stores your health data. Wait until status shows paired before expecting a transfer.",
    tut10Title: "You're ready",
    tut10Body: "You are ready. Personal non-commercial record-keeping only — not a medical device. Reopen guides from Settings → User manual. Use Local Network Sync when two devices should share logs.",
    
    babyTutTitle: "Baby care guide",
    babyTut1Title: "Baby care",
    babyTut1Body: "Childcare ages about 0\u201319: modes 0\u20133 (feeds, nappies) and 4\u201319 (meals, excretion). Log water, sleep, growth offline.",
    babyTut2Title: "Pick a day",
    babyTut2Body: "Use date row or calendar. Summary adapts by age (milk vs water for 0\u20133; meals and excretion for older).",
    babyTut3Title: "Add records",
    babyTut3Body: "Use actions or quick templates for feed/meal, water, nappy/excretion, sleep, or growth. Tags and notes optional.",
    babyTut4Title: "Timeline",
    babyTut4Body: "Events on day timeline and All History. Tap to edit or delete. Growth table and weight trend when enough points exist.",
    babyTut5Title: "All set",
    babyTut5Body: "You can reopen this short guide from Settings \u2192 User manual whenever you need it.",
    installedVersion: "Installed Version",
    releaseDate: "Release Date",
    buildId: "Build ID",
    checkUpdates: "Check for Updates",
    checking: "Checking...",
    latestVersionNotice: "You are running the latest version! No update needed.",
    updateAvailableNotice: "An update is available ({ver}). Update now to get the newest fixes.",
    applyUpdate: "Refresh & Update Now",
    autoCheckLabel: "Auto-check for updates on launch"
  },
  zh: {
    appTitle: "FamCare",
    appSub: "\u75C5\u6B77\u8207\u9AD4\u6EAB\u75C7\u72C0\u8FFD\u8E64 PWA",
    dashboard: "\u4E3B\u9801\u5100\u8868\u677F",
    cases: "\u60A3\u75C5\u8A18\u9304",
    medicines: "\u7528\u85E5\u63D0\u9192",
    settings: "\u7CFB\u7D71\u8A2D\u5B9A",
    tempUnit: "\xB0C / \xB0F",
    langToggle: "EN",
    addMember: "\u65B0\u589E\u6210\u54E1",
    editMember: "\u7DE8\u8F2F",
    deleteMember: "\u522A\u9664\u6210\u54E1",
    memberProfile: "\u6210\u54E1\u5065\u5EB7\u6A94\u6848",
    viewProfile: "\u5065\u5EB7\u6A94\u6848",
    healthyState: "\u76EE\u524D\u6C92\u6709\u8A18\u9304\u4E2D\u7684\u60A3\u75C5\u60C5\u6CC1\uFF0C\u8EAB\u9AD4\u5065\u5EB7\u3002",
    activeIllnessCount: "\u6B63\u5728\u76E3\u6E2C {count} \u500B\u60A3\u75C5\u500B\u6848",
    logNewIllness: "\u7D00\u9304\u65B0\u75C5\u60C5",
    todaysCare: "\u4ECA\u65E5\u7167\u9867",
    healthStory: "\u5065\u5EB7\u6545\u4E8B",
    personStatusHealthy: "\u76EE\u524D\u5065\u5EB7",
    personStatusMonitoring: "\u7167\u9867\u4E2D",
    latestTempLabel: "\u6700\u65B0\u9AD4\u6EAB",
    noMedsToday: "\u4ECA\u65E5\u66AB\u7121\u670D\u85E5\u5B89\u6392",
    quickLogTemp: "\u8A18\u9304\u9AD4\u6EAB",
    viewTimeline: "\u67E5\u770B\u6642\u9593\u8EF8",
    careFor: "\u7167\u9867",
    nextDue: "\u4E0B\u6B21\u6642\u9593",
    allTakenToday: "\u4ECA\u65E5\u85E5\u7269\u5DF2\u5168\u90E8\u670D\u7528",
    startCare: "\u958B\u59CB\u5EFA\u7ACB\u7167\u9867\u7D00\u9304",
    warmHealthyMsg: "\u4ECA\u5929\u5927\u5BB6\u90FD\u5065\u5EB7\u3002\u597D\u597D\u4F11\u606F\u4E00\u4E0B\u3002",
    // Onboarding
    onboardWelcome: "\u6B61\u8FCE\u4F7F\u7528 FamCare",
    onboardSubtitle: "\u6EAB\u6696\u5B88\u8B77\u5BB6\u4EBA\u5065\u5EB7\u7684\u5730\u65B9",
    onboardNewUser: "\u6211\u662F\u65B0\u7528\u6236",
    onboardReturning: "\u6211\u6709\u8CC7\u6599 / \u56DE\u8A2A\u7528\u6236",
    onboardTrial: "\u4F7F\u7528\u7BC4\u4F8B\u8CC7\u6599\u8A66\u7528",
    onboardContinue: "\u7E7C\u7E8C\u4F7F\u7528\u73FE\u6709\u8CC7\u6599",
    onboardUpdates: "\u672C\u7248\u672C\u65B0\u529F\u80FD",
    onboardLimits: "\u91CD\u8981\u8AAA\u660E\u8207\u9650\u5236",
    onboardSetupTitle: "\u5FEB\u901F\u8A2D\u5B9A",
    onboardAddFirstMember: "\u65B0\u589E\u7B2C\u4E00\u4F4D\u5BB6\u5EAD\u6210\u54E1",
    onboardPinOptional: "\u8A2D\u5B9A\u5B89\u5168 PIN \u78BC\uFF08\u53EF\u9078\uFF09",
    onboardSkipPin: "\u7A0D\u5F8C\u518D\u8A2D",
    onboardDone: "\u958B\u59CB\u4F7F\u7528 FamCare",
    onboardRecover: "\u5F9E\u5099\u4EFD\u9084\u539F\u8CC7\u6599",
    onboardForgotPin: "\u5FD8\u8A18 PIN / \u89E3\u9664\u4FDD\u8B77",
    onboardStartFresh: "\u5B8C\u5168\u91CD\u65B0\u958B\u59CB",
    onboardClose: "\u95DC\u9589\u4E26\u7E7C\u7E8C",
    babyCare: "\u5152\u7AE5\u7167\u9867",
    babyCareSub: "\u98F2\u98DF\u3001\u6392\u6CC4\u8207\u6210\u9577\u7D00\u9304",
    babyCareOpen: "\u958B\u555F\u5152\u7AE5\u7167\u9867",
    babyTodaySummary: "\u4ECA\u65E5",
    babyFeeds: "\u98F2\u98DF / \u9935\u54FA",
    babyNappies: "\u6392\u6CC4 / \u63DB\u7247",
    babyAddFeed: "\u8A18\u9304\u98F2\u98DF",
    babyAddFeedBaby: "\u8A18\u9304\u9935\u54FA",
    babyAddNappy: "\u8A18\u9304\u6392\u6CC4",
    babyAddNappyBaby: "\u8A18\u9304\u63DB\u7247",
    babyFeed: "\u98F2\u98DF / \u9935\u54FA",
    babyNappy: "\u6392\u6CC4 / \u63DB\u7247",
    babyNoEvents: "\u9019\u4E00\u5929\u5C1A\u672A\u6709\u7167\u9867\u7D00\u9304\u3002",
    babyPickDate: "\u9078\u64C7\u65E5\u671F",
    babyPrevDay: "\u524D\u4E00\u5929",
    babyNextDay: "\u5F8C\u4E00\u5929",
    babyFeedKind: "\u651D\u53D6\u985E\u578B",
    babyBreast: "\u6BCD\u4E73",
    babyFormula: "\u914D\u65B9\u5976",
    babySolid: "\u56FA\u9AD4\u98DF\u7269",
    babyMixed: "\u6DF7\u5408\u9935\u54FA",
    babyOther: "\u5176\u4ED6",
    babyAmountMl: "\u5976\u91CF/\u6C34\u5206 (\u6BEB\u5347)",
    babyDurationMin: "\u6642\u9593 (\u5206\u9418)",
    babyFoodNote: "\u98DF\u7269 / \u5099\u8A3B",
    babySide: "\u908A",
    babySideL: "\u5DE6",
    babySideR: "\u53F3",
    babySideBoth: "\u96D9\u908A",
    babyWet: "\u5C0F\u4FBF",
    babyDirty: "\u5927\u4FBF",
    babyStoolNote: "\u6392\u6CC4\u60C5\u6CC1\u5099\u8A3B",
    babyEventTime: "\u6642\u9593",
    babySaveEvent: "\u5132\u5B58",
    babyDeleteEvent: "\u522A\u9664\u7D00\u9304",
    babyEditEvent: "\u7DE8\u8F2F\u7D00\u9304",
    babyDetail: "\u7D00\u9304\u8A73\u60C5",
    babyLegendFeed: "\u98F2\u98DF/\u9935\u54FA",
    babyLegendWet: "\u5C0F\u4FBF",
    babyLegendDirty: "\u5927\u4FBF",
    babyLegendBoth: "\u5927\u5C0F\u4FBF",
    babyBack: "\u8FD4\u56DE",
    babyPreviewLabel: "\u9810\u89BD",
    babyMonthView: "\u6708\u66C6",
    babyDayView: "\u65E5",
    babySummaryStrip: "\u4ECA\u65E5\u6982\u89BD",
    babyTotalMl: "\u7E3D\u5976\u91CF/\u98F2\u6C34\u91CF",
    babyLastFeed: "\u4E0A\u6B21\u7528\u9910/\u9935\u54FA",
    babyWetCount: "\u5C0F\u4FBF",
    babyDirtyCount: "\u5927\u4FBF",
    babyQuickTemplates: "\u5FEB\u901F\u65B0\u589E",
    babyTplFormula120: "\u914D\u65B9\u5976 120 ml",
    babyTplFormula150: "\u914D\u65B9\u5976 150 ml",
    babyTplBreast15: "\u6BCD\u4E73 15 \u5206\u9418",
    babyTplBreastBoth: "\u6BCD\u4E73\u96D9\u908A",
    babyTplSolid: "\u6B63\u9910",
    babyTplNappyWet: "\u5C0F\u4FBF\u7D00\u9304",
    babyTplNappyDirty: "\u5927\u4FBF\u7D00\u9304",
    babyTplNappyBoth: "\u5927\u5C0F\u4FBF\u7D00\u9304",
    babyNappyStatus: "\u6392\u6CC4 / \u6D88\u5316\u72C0\u614B",
    babyNappyStatusHint: "\u53EF\u591A\u9078\u6A19\u7C64\uFF0C\u4EA6\u53EF\u65B0\u589E\u81EA\u8A02\u3002",
    babyCustomTag: "\u81EA\u8A02\u6A19\u7C64",
    babyAddTag: "\u65B0\u589E",
    babyNoTagYet: "\u5C1A\u672A\u9078\u64C7\u60C5\u6CC1\u6A19\u7C64",
    babyDaysWithData: "\u6709\u7D00\u9304\u65E5\u6578",
    babyJumpToday: "\u4ECA\u5929",
    babySleep: "\u7761\u7720",
    babyAddSleep: "\u8A18\u9304\u7761\u7720",
    babyGrowth: "\u751F\u9577",
    babyAddGrowth: "\u8A18\u9304\u751F\u9577",
    babyBath: "\u6D17\u6FA1",
    babyAddBath: "\u8A18\u9304\u6D17\u6FA1",
    babyLegendBath: "\u6D17\u6FA1",
    babyBathDuration: "\u6642\u9577\uFF08\u5206\u9418\uFF09",
    babyBathNotes: "\u5099\u8A3B\uFF08\u9078\u586B\uFF09",
    babyQuickImport: "\u5FEB\u901F\u532F\u5165 (JSON)",
    babyImportSuccess: "\u5DF2\u532F\u5165 {n} \u7B46\u7D00\u9304",
    babyImportFail: "\u7121\u6CD5\u532F\u5165\u6A94\u6848",
    babyImportPreview: "\u9810\u89BD",
    babyImportConfirm: "\u78BA\u8A8D\u532F\u5165",
    babyImportEmpty: "\u6A94\u6848\u4E2D\u6C92\u6709\u6709\u6548\u7D00\u9304",
    babyImportHint: "JSON \u9663\u5217\uFF1A\u9935\u98DF / \u63DB\u7247 / \u7761\u7720",
    babySleepStart: "\u5165\u7761\u6642\u9593",
    babySleepEnd: "\u9192\u4F86\u6642\u9593",
    babyWeightKg: "\u9AD4\u91CD (kg)",
    babyHeightCm: "\u8EAB\u9AD8 (cm)",
    babyHeadCm: "\u982D\u570D (cm)",
    babyLegendSleep: "\u7761\u7720",
    babyLegendGrowth: "\u751F\u9577",
    babyTplSleepNap: "\u5C0F\u7761\u7D04 1 \u5C0F\u6642",
    babySleepDuration: "\u6642\u9577",
    babyCalendarToday: "\u8DF3\u5230\u4ECA\u5929",
    babyOpenCalendar: "\u9078\u64C7\u65E5\u671F",
    caloriesLabel: "\u5361\u8DEF\u91CC (kcal)",
    childcareHistory: "\u5168\u90E8\u6B77\u7A0B",
    childcareDayView: "\u7576\u65E5\u6AA2\u8996",
    onboardLang: "\u8A9E\u8A00",
    medReminders: "\u4ECA\u65E5\u9700\u670D\u7528\u85E5\u7269\u63D0\u9192",
    nextMedicine: "\u4E0B\u4E00\u6B21\u670D\u85E5\u63D0\u9192",
    noUpcomingMed: "\u4ECA\u65E5\u66AB\u7121\u6392\u5B9A\u7684\u4E0B\u4E00\u6B21\u670D\u85E5\u6642\u9593\u3002",
    take: "\u670D\u85E5",
    took: "\u5DF2\u670D\u85E5",
    activeCasesTitle: "\u60A3\u75C5\u4E2D\u7684\u500B\u6848",
    noActiveCases: "\u76EE\u524D\u6C92\u6709\u6D3B\u8E8D\u7684\u60A3\u75C5\u8A18\u9304",
    symptomsLogged: "\u5DF2\u8A18\u9304\u75C7\u72C0",
    remarks: "\u5099\u8A3B\u8AAA\u660E",
    onset: "\u767C\u75C5\u65E5\u671F",
    recovered: "\u5EB7\u5FA9\u65E5\u671F",
    doctor: "\u4E3B\u6CBB\u91AB\u751F",
    diagnosis: "\u91AB\u751F\u8A3A\u65B7",
    doctorComments: "\u91AB\u56D1\u8207\u6CE8\u610F\u4E8B\u9805",
    medicalJourney: "\u75C5\u7A0B\u6B77\u7A0B",
    addVisit: "\u65B0\u589E\u8A3A\u75C7 / \u91AB\u56D1",
    visitConsultation: "\u8A3A\u75C7",
    visitFollowup: "\u8986\u8A3A",
    visitAdvice: "\u91AB\u56D1 / \u7D50\u679C",
    visitOutcome: "\u7D50\u679C",
    noVisitsYet: "\u5C1A\u672A\u8A18\u9304\u8A3A\u75C7",
    editVisit: "\u7DE8\u8F2F\u8A3A\u75C7",
    deleteVisit: "\u522A\u9664\u8A3A\u75C7",
    todayMedsStrip: "\u4ECA\u65E5\u85E5\u7269",
    exportIcs: "\u532F\u51FA\u670D\u85E5\u6642\u9593 (.ics)",
    printReport: "\u5217\u5370",
    attachVisitPhoto: "\u9644\u52A0\u76F8\u7247\uFF08\u53EF\u9078\uFF09",
    prescribedMeds: "\u8655\u65B9\u85E5\u7269\u6E05\u55AE",
    takeNow: "\u670D\u85E5\u6A19\u8A18",
    timelineTitle: "\u9AD4\u6EAB\u8207\u75C7\u72C0\u6642\u9593\u8EF8",
    logVitals: "\u8A18\u9304\u75C7\u72C0 / \u9AD4\u6EAB",
    generateReport: "\u5831\u544A",
    pinRequiredTitle: "\u9700\u8981\u8F38\u5165\u5B89\u5168 PIN \u78BC",
    enterPinDesc: "\u8ACB\u8F38\u5165\u60A8\u7684 6 \u4F4D\u6578 PIN \u78BC\u4EE5\u9032\u884C\u8CC7\u6599\u5C0E\u51FA/\u5C0E\u5165\u6216\u522A\u9664/\u4FEE\u6539\u64CD\u4F5C\u3002",
    invalidPin: "PIN \u78BC\u4E0D\u6B63\u78BA\uFF01",
    pinSetSuccess: "\u5B89\u5168 PIN \u78BC\u5DF2\u6210\u529F\u66F4\u65B0\uFF01",
    pinClearSuccess: "\u5DF2\u89E3\u9664 PIN \u78BC\u4FDD\u8B77\u3002",
    setPin: "\u8A2D\u5B9A 6 \u4F4D\u6578 PIN \u78BC",
    changePin: "\u4FEE\u6539 6 \u4F4D\u6578 PIN \u78BC",
    removePin: "\u6E05\u9664 PIN \u78BC",
    pinStatusProtected: "\u5DF2\u555F\u7528 PIN \u78BC\u9632\u8B77",
    pinStatusUnprotected: "\u672A\u8A2D\u5B9A PIN \u78BC (\u672A\u4FDD\u8B77)",
    backupRestore: "\u8CC7\u6599\u5099\u4EFD\u8207\u9084\u539F",
    exportData: "\u5C0E\u51FA\u5099\u4EFD (JSON)",
    importData: "\u5C0E\u5165\u5099\u4EFD (JSON)",
    resetDemo: "\u6E05\u7A7A\u6240\u6709\u8CC7\u6599 (\u91CD\u7F6E App)",
    setupWizard: "\u8A2D\u5B9A\u7CBE\u9748 / \u6B61\u8FCE\u5C0E\u89BD",
    setupWizardDesc: "\u91CD\u65B0\u958B\u555F\u6B61\u8FCE\u8207\u8A2D\u5B9A\u5C0E\u89BD",
    systemNotice: "\u7CFB\u7D71\u8A0A\u606F\u901A\u77E5",
    reminderQuestionTitle: "\u9019\u6B3E App \u662F\u5426\u63D0\u4F9B\u81EA\u52D5\u8B66\u5831\u63D0\u9192\uFF1F",
    reminderQuestionAnswer: "\u6CE8\u610F\uFF1A\u672C\u96E2\u7DDA App \u4E0D\u63D0\u4F9B\u80CC\u666F\u81EA\u52D5\u63A8\u64AD\u8B66\u5831\u63D0\u9192\u3002\u8ACB\u67E5\u95B1\u4E3B\u9801\u4E0A\u7684\u300C\u4E0B\u4E00\u6B21\u670D\u85E5\u63D0\u9192\u300D\u6A6B\u5E45\u8207\u7528\u85E5\u5206\u9801\u4EE5\u78BA\u8A8D\u670D\u85E5\u6642\u9593\u3002",
    doseTimesLabel: "\u670D\u85E5\u6642\u9593\u9EDE",
    medStartDate: "\u958B\u59CB\u65E5\u671F",
    medDuration: "\u6301\u7E8C\u5929\u6578",
    medDurationHint: "\u6301\u7E8C\u7528\u85E5\u8ACB\u7559\u7A7A",
    lastTaken: "\u4E0A\u6B21\u670D\u85E5\u6642\u9593",
    clinicalReport: "\u91AB\u751F",
    caregiverReport: "\u5B78\u6821",
    fullReport: "\u5176\u4ED6 / \u5B8C\u6574",
    copyReport: "\u8907\u88FD\u5831\u544A\u6587\u5B57",
    reportCopied: "\u5831\u544A\u6587\u5B57\u5DF2\u6210\u529F\u8907\u88FD\u5230\u526A\u8CBC\u7C3F\uFF01",
    close: "\u95DC\u9589",
    cancel: "\u53D6\u6D88",
    confirm: "\u78BA\u8A8D",
    save: "\u5132\u5B58",
    back: "\u8FD4\u56DE",
    editCase: "\u7DE8\u8F2F",
    editLog: "\u7DE8\u8F2F",
    editMed: "\u7DE8\u8F2F",
    deleteLog: "\u522A\u9664\u7D00\u9304",
    deleteMed: "\u522A\u9664\u8655\u65B9\u85E5",
    attachImages: "\u9644\u52A0\u91AB\u7642\u7167\u7247 / \u91AB\u751F\u55AE\u64DA",
    attachedPhotos: "\u5DF2\u9644\u52A0\u7167\u7247",
    selectImagePrompt: "\u9EDE\u64CA\u6216\u9078\u64C7\u4E0A\u50B3\u7167\u7247 (\u91AB\u751F\u7D19/\u85E5\u5305/\u6AA2\u67E5\u5831\u544A)",
    phCaseTitle: "\u4F8B\uFF1A\u5B63\u7BC0\u6027\u6D41\u611F\u3001\u9AD8\u71D2\u3001\u8178\u80C3\u708E",
    phDoctor: "\u4F8B\uFF1A\u9EC3\u91AB\u751F",
    phDiagnosis: "\u4F8B\uFF1A\u6025\u6027\u54BD\u5589\u708E",
    phDoctorComments: "\u91AB\u56D1\u53EE\u5680\u3001\u8907\u8A3A\u6642\u9593\u3001\u6CE8\u610F\u4E8B\u9805...",
    phRemarks: "\u5176\u4ED6\u6848\u4EF6\u5099\u8A3B\u8AAA\u660E...",
    phCustomSymptom: "\u65B0\u589E\u81EA\u8A02\u75C7\u72C0\u6A19\u7C64...",
    phLogNotes: "\u4F8B\uFF1A30\u5206\u9418\u524D\u5DF2\u670D\u9000\u71D2\u6C34",
    phMedName: "\u4F8B\uFF1A\u9000\u71D2\u6B62\u75DB\u6C34",
    phDosage: "\u4F8B\uFF1A5\u6BEB\u5347 \u6216 1\u7C92",
    phFrequency: "\u4F8B\uFF1A\u6BCF\u65E53\u6B21",
    phDoseTimes: "08:00, 14:00, 20:00",
    phMedNotes: "\u4F8B\uFF1A\u9AD4\u6EAB\u9AD8\u65BC38\xB0C\u6642\u98EF\u5F8C\u670D\u7528",
    phMemberName: "\u4F8B\uFF1A\u5C0F\u660E",
    autoDownloadBackup: "\u65B0\u589E\u7D00\u9304\u6642\u81EA\u52D5\u4E0B\u8F09 JSON \u5099\u4EFD\u6A94\u6848",
    sex: "\u6027\u5225",
    male: "\u7537",
    female: "\u5973",
    age: "\u5E74\u9F61",
    dateOfBirth: "\u51FA\u751F\u5E74\u6708",
    ageFromDob: "\u6982\u7B97\u5E74\u9F61",
    ageManualHint: "\u586B\u5BEB\u51FA\u751F\u5E74\u6708\u5373\u53EF\u4FDD\u8B77\u96B1\u79C1\u4E26\u6982\u7B97\u5E74\u9F61\uFF0C\u4EA6\u53EF\u96A8\u6642\u624B\u52D5\u6307\u5B9A\u5E74\u9F61\u3002",
    bloodType: "\u8840\u578B",
    allergies: "\u904E\u654F\u53F2",
    medicalHistory: "\u65E2\u5F80\u75C5\u53F2 / \u6162\u6027\u75C5\u7D00\u9304",
    noAllergies: "\u7121\u5DF2\u77E5\u904E\u654F\u53F2",
    noMedicalHistory: "\u7121\u5DF2\u77E5\u7279\u6B8A\u75C5\u53F2",
    phAllergies: "\u4F8B\uFF1A\u9752\u9EF4\u7D20(\u76E4\u5C3C\u897F\u6797)\u3001\u82B1\u751F\u3001\u963F\u65AF\u5339\u9748",
    phMedicalHistory: "\u4F8B\uFF1A\u54EE\u5598\u3001G6PD (\u8836\u8C46\u75C7)\u3001\u9AD8\u8840\u58D3",
    relSon: "\u5152\u5B50",
    relDaughter: "\u5973\u5152",
    relFather: "\u7236\u89AA",
    relMother: "\u6BCD\u89AA",
    relSpouse: "\u914D\u5076",
    relGrandparent: "\u7956\u7236\u6BCD",
    relOther: "\u5176\u4ED6",
    disclaimer: "FamCare 是作者為個人工作流程設計的私人工具，並非為專業、醫療、臨床或商業用途而設。它不是醫療產品或器材，不提供診斷、治療或醫療建議，只在本機保存家庭照護筆記。如有任何健康問題或需要醫療建議，請諮詢醫生。本應用程式按「現況」提供，不附支援或保證。作者對因使用本應用而引致的任何損失或損害不承擔責任。資料存於本機（IndexedDB）；除非您匯出備份或使用自行配對的裝置進行本機網絡同步。© 2026 Mr H。以 MIT 授權（見 LICENSE）；內附 React、Tailwind 為 MIT（見第三方聲明）。",
    credits: "© 2026 Mr H · FamCare · MIT · 個人工具 · 非醫療產品 · 請諮詢醫生 · 現況提供、無保證",
    noMembersYet: "\u5C1A\u7121\u6210\u54E1\u8CC7\u6599",
    noMembersDesc: "\u8ACB\u9EDE\u64CA\u4E0A\u65B9\u300C\u65B0\u589E\u6210\u54E1\u300D\u6309\u9215\u958B\u59CB\u5EFA\u7ACB\u5BB6\u5EAD\u6210\u54E1\u5065\u5EB7\u6A94\u6848\u3002",
    versionControls: "\u7248\u672C\u8CC7\u8A0A\u8207\u66F4\u65B0",
    reportBug: "\u56DE\u5831\u554F\u984C",
    reportBugDesc: "\u5982\u767C\u73FE\u932F\u8AA4\u6216\u7570\u5E38\uFF0C\u6B61\u8FCE\u900F\u904E\u8868\u55AE\u544A\u8A34\u6211\u5011\uFF08\u5C07\u5728\u700F\u89BD\u5668\u958B\u555F\uFF09\u3002",
    reportBugSoon: "\u610F\u898B\u56DE\u5831\u8868\u55AE\u9023\u7D50\u5373\u5C07\u63D0\u4F9B\uFF0C\u8ACB\u7559\u610F\u5F8C\u7E8C\u66F4\u65B0\u3002",
    reportBugOpen: "\u958B\u555F\u56DE\u5831\u8868\u55AE",
    tutorialTitle: "\u5FEB\u901F\u5165\u9580\u5C0E\u89BD",
    tutorialSkip: "\u7565\u904E\u5C0E\u89BD",
    tutorialNext: "\u4E0B\u4E00\u6B65",
    tutorialBack: "\u4E0A\u4E00\u6B65",
    tutorialDone: "\u5B8C\u6210",
    tutorialProgress: "\u7B2C {n} / {total} \u6B65",
    tutorialReplay: "\u91CD\u64AD\u61C9\u7528\u7A0B\u5F0F\u5C0E\u89BD",
    tutorialReplayBaby: "\u91CD\u64AD\u5B30\u5152\u7167\u9867\u5C0E\u89BD",
    tutorialReplayHint: "\u4E4B\u5F8C\u53EF\u5728\u8A2D\u5B9A \u2192 \u4F7F\u7528\u8AAA\u660E\u518D\u6B21\u958B\u555F\u3002",
    tut1Title: "\u6B61\u8FCE",
    tut1Body: "本導覽涵蓋主頁、成員、病情個案、藥物、兒童照護、設定，以及本機網絡同步。可隨時在「設定 → 使用說明」重看。",
    tut2Title: "\u5BB6\u5EAD\u7E3D\u89BD",
    tut2Body: "\u4E3B\u9801\u986F\u793A\u6BCF\u4F4D\u6210\u54E1\u3002\u9EDE\u5361\u7247\u9032\u5165\u500B\u4EBA\u7167\u9867\u9801\u3002\u5361\u7247\u6703\u63D0\u793A\u6D3B\u8E8D\u75C5\u60C5\uFF0C\u4EE5\u53CA\u4ECA\u65E5\u5C1A\u672A\u670D\u7528\u7684\u4E0B\u4E00\u5291\u85E5\u7269\u3002",
    tut3Title: "\u500B\u4EBA\u7167\u9867\u9801",
    tut3Body: "\u5167\u6709\u300C\u4ECA\u65E5\u7167\u9867\u300D\uFF08\u5C1A\u9918\u85E5\u7269\uFF09\u3001\u6D3B\u8E8D\u500B\u6848\u8207\u8FD1\u671F\u52D5\u614B\u3002\u53EF\u65B0\u589E\u75C5\u60C5\u6216\u67E5\u770B\u500B\u4EBA\u6A94\u6848\u3002",
    tut4Title: "\u6210\u54E1\u7BA1\u7406",
    tut4Body: "\u5728\u8A2D\u5B9A\u6216\u5BB6\u5EAD\u7E3D\u89BD\u65B0\u589E\u6210\u54E1\u3002\u5EFA\u8B70\u586B\u5BEB\u51FA\u751F\u65E5\u671F\u4EE5\u81EA\u52D5\u8A08\u7B97\u5E74\u9F61\u3002\u53EF\u5728\u6A94\u6848\u4E2D\u7DE8\u8F2F\u6216\u522A\u9664\uFF08\u654F\u611F\u64CD\u4F5C\u53EF\u80FD\u9700 PIN\uFF09\u3002",
    tut5Title: "\u75C5\u60C5\u500B\u6848",
    tut5Body: "\u300C\u60A3\u75C5\u8A18\u9304\u300D\u5206\u9801\u5217\u51FA\u500B\u6848\uFF0C\u53EF\u4F9D\u6210\u54E1\u6216\u72C0\u614B\u7BE9\u9078\u3002\u958B\u555F\u500B\u6848\u53EF\u67E5\u770B\u8A3A\u75C7\u3001\u9AD4\u6EAB\uFF0F\u75C7\u72C0\u8207\u8655\u65B9\u85E5\u6642\u9593\u8EF8\u3002",
    tut6Title: "\u65B0\u589E\u8207\u7DE8\u8F2F\u7D00\u9304",
    tut6Body: "\u5728\u500B\u6848\u4E2D\u53EF\u52A0\u5165\u9AD4\u6EAB\u6216\u75C7\u72C0\u3001\u8A3A\u75C7\u8207\u85E5\u7269\u3002\u652F\u63F4\u7DE8\u8F2F\uFF0F\u522A\u9664\uFF1B\u522A\u9664\u7B49\u64CD\u4F5C\u53EF\u80FD\u9700\u8F38\u5165 PIN\u3002",
    tut7Title: "\u85E5\u7269",
    tut7Body: "\u300C\u7528\u85E5\u63D0\u9192\u300D\u986F\u793A\u8655\u65B9\u3002\u6BCF\u4E00\u5291\u6709\u7368\u7ACB\u6642\u9593\uFF1B\u53EF\u6A19\u8A18\u5DF2\u670D\u3001\u7565\u904E\u6216\u64A4\u92B7\u3002\u672A\u8655\u7406\u7684\u5291\u6B21\u6703\u986F\u793A\u5F85\u670D\u6216\u9072\u5230\u3002",
    tut8Title: "\u8A2D\u5B9A\u8207\u5099\u4EFD",
    tut8Body: "設定頁可管理成員、文字大小、6 位 PIN、檢查更新，以及匯出／匯入 JSON 備份。資料只存在本機——請定期匯出。本機網絡同步也在此（見下一步）。",
    tut9Title: "本機網絡同步",
    tut9Body: "設定 → 本機網絡同步：兩部裝置輸入相同房間代碼（建議同一 Wi‑Fi），按「加入」。收到資料時可選「合併」（兩邊保留）或「覆寫」（以對方為準，含刪除效果）。配對為加密點對點（Trystero），FamCare 伺服器不會存放健康資料。請等到狀態顯示已配對再等待傳輸。",
    tut10Title: "可以開始了",
    tut10Body: "以上是核心流程。之後可隨時在「設定 → 使用說明」重看本導覽。需要兩部裝置分享紀錄時，請使用本機網絡同步。",
    
    babyTutTitle: "\u5B30\u5152\u7167\u9867\u5C0E\u89BD",
    babyTut1Title: "\u5B30\u5152\u7167\u9867",
    babyTut1Body: "\u672C\u9801\u4F9B\u7D04 6 \u6B72\u4EE5\u4E0B\u4F7F\u7528\uFF0C\u53EF\u8A18\u9304\u9935\u98DF\u3001\u63DB\u7247\u3001\u7761\u7720\u8207\u751F\u9577\u3002\u8CC7\u6599\u96E2\u7DDA\u4FDD\u5B58\u5728\u672C\u6A5F\u3002",
    babyTut2Title: "\u9078\u64C7\u65E5\u671F",
    babyTut2Body: "\u7528\u65E5\u671F\u5217\u6216\u6708\u66C6\u5207\u63DB\u65E5\u5B50\u3002\u4ECA\u65E5\u6982\u89BD\u986F\u793A\u9935\u98DF\u6B21\u6578\u3001\u7E3D\u5976\u91CF\u3001\u63DB\u7247\u8207\u4E0A\u6B21\u9935\u98DF\u6642\u9593\u3002",
    babyTut3Title: "\u65B0\u589E\u7D00\u9304",
    babyTut3Body: "\u7528\u56DB\u500B\u6309\u9215\u6216\u5FEB\u901F\u6A21\u677F\u8A18\u9304\u9935\u98DF\u3001\u63DB\u7247\u3001\u7761\u7720\u6216\u751F\u9577\u3002\u63DB\u7247\u53EF\u9078\u60C5\u6CC1\u6A19\u7C64\u8207\u5099\u8A3B\u3002",
    babyTut4Title: "\u6642\u9593\u8EF8",
    babyTut4Body: "\u7576\u65E5\u4E8B\u4EF6\u986F\u793A\u5728\u6642\u9593\u8EF8\u3002\u9EDE\u9078\u53EF\u67E5\u770B\u8A73\u60C5\u3001\u7DE8\u8F2F\u6216\u522A\u9664\u3002\u751F\u9577\u8CC7\u6599\u6703\u4EE5\u8868\u683C\u986F\u793A\uFF0C\u9AD4\u91CD\u9EDE\u8DB3\u5920\u6642\u6709\u7C21\u55AE\u8DA8\u52E2\u3002",
    babyTut5Title: "\u5B8C\u6210",
    babyTut5Body: "\u4E4B\u5F8C\u53EF\u5728\u300C\u8A2D\u5B9A \u2192 \u4F7F\u7528\u8AAA\u660E\u300D\u518D\u6B21\u958B\u555F\u6B64\u77ED\u5C0E\u89BD\u3002",
    installedVersion: "\u76EE\u524D\u5B89\u88DD\u7248\u672C",
    releaseDate: "\u767C\u4F48\u65E5\u671F",
    buildId: "\u7248\u672C\u7DE8\u865F",
    checkUpdates: "\u6AA2\u67E5\u66F4\u65B0",
    checking: "\u6AA2\u67E5\u4E2D...",
    latestVersionNotice: "\u76EE\u524D\u4F7F\u7528\u7684\u662F\u6700\u65B0\u7248\u672C\uFF01\u7121\u9700\u66F4\u65B0\u3002",
    updateAvailableNotice: "\u767C\u73FE\u65B0\u7248\u672C ({ver})\uFF01\u9EDE\u64CA\u7ACB\u5373\u66F4\u65B0\u3002",
    applyUpdate: "\u5E73\u6ED1\u91CD\u65B0\u8F09\u5165\u4E26\u66F4\u65B0",
    autoCheckLabel: "\u555F\u52D5\u6642\u81EA\u52D5\u6AA2\u67E5\u65B0\u7248\u672C"
  }
};
const PREDEFINED_SYMPTOMS_EN = ["Fever", "High Fever", "Cough", "Dry Cough", "Sore Throat", "Runny Nose", "Nasal Congestion", "Headache", "Chills", "Body Aches", "Fatigue / Lethargy", "Nausea", "Vomiting", "Diarrhea", "Stomach Pain", "Loss of Appetite", "Dizziness", "Rash"];
const PREDEFINED_SYMPTOMS_ZH = ["\u767C\u71D2", "\u9AD8\u71D2", "\u54B3\u55FD", "\u4E7E\u54B3", "\u5589\u56A8\u75DB", "\u6D41\u9F3B\u6C34", "\u9F3B\u585E", "\u982D\u75DB", "\u767C\u51B7/\u5BD2\u986B", "\u808C\u8089\u75E0\u75DB", "\u75B2\u5026/\u75B2\u4E4F", "\u5641\u5FC3", "\u5614\u5410", "\u8179\u7009/\u62C9\u809A\u5B50", "\u80C3\u75DB/\u8179\u75DB", "\u98DF\u617E\u4E0D\u632F", "\u982D\u6688", "\u76AE\u75B9/\u51FA\u75B9"];
const INITIAL_FAMILY = [
  { id: "f1", name: "Alex (Son)", relation: "Son", sex: "Male", age: 8, bloodType: "A+", allergies: "Penicillin", medicalHistory: "G6PD Deficiency", avatarBg: "bg-sakura-500", avatarEmoji: "\u{1F466}" },
  { id: "f2", name: "Emma (Daughter)", relation: "Daughter", sex: "Female", age: 5, bloodType: "O+", allergies: "Peanuts", medicalHistory: "Mild Asthma", avatarBg: "bg-pink-200", avatarEmoji: "\u{1F467}" },
  { id: "f3", name: "David (Father)", relation: "Self", sex: "Male", age: 38, bloodType: "B+", allergies: "None", medicalHistory: "Hypertension", avatarBg: "bg-emerald-400" }
];
const INITIAL_CASES = [
  {
    id: "c1",
    memberId: "f1",
    title: "Seasonal Flu & Fever",
    startDate: "2026-11-24",
    status: "Active",
    doctorName: "Dr. Sarah Smith",
    diagnosis: "Acute Upper Respiratory Infection",
    doctorComments: "Rest well, drink warm water. Return if fever > 39\xB0C persists.",
    visits: [{ id: "v1", date: "2026-11-24", type: "consultation", doctorName: "Dr Chan", diagnosis: "Upper respiratory infection", advice: "Rest well, drink warm water. Return if fever > 39\xB0C persists.", outcome: "Prescribed antipyretic" }],
    symptoms: ["Fever", "Cough", "Runny Nose"],
    remarks: "Fever started suddenly after school.",
    images: []
  }
];
const INITIAL_LOGS = [
  { id: "l1", caseId: "c1", timestamp: "2026-11-24T08:30", tempC: 38.5, symptoms: ["Fever", "Chills"], notes: "Feeling cold and lethargic" },
  { id: "l2", caseId: "c1", timestamp: "2026-11-24T14:00", tempC: 38.8, symptoms: ["High Fever", "Cough"], notes: "Gave Paracetamol" }
];
const INITIAL_MEDICINES = [
  {
    id: "m1",
    caseId: "c1",
    name: "Paracetamol Syrup",
    dosage: "5 ml",
    frequency: "Every 6 hours",
    doseTimes: ["08:00", "14:00", "20:00"],
    notes: "Take after meal when temp > 38\xB0C",
    intakes: [{ timestamp: "2026-11-24T14:15" }]
  }
];
const compressImage = (file, maxWidth = 640, maxHeight = 640, quality = 0.65) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round(height * maxWidth / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round(width * maxHeight / height);
            height = maxHeight;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
};
const safeSetLocalStorage = (key, value) => {
  try {
    localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
    return true;
  } catch (e) {
    console.warn(`LocalStorage write error on key: ${key}`, e);
    return false;
  }
};
function App() {
  const [dbReady, setDbReady] = useState(false);
  const [dataHydrated, setDataHydrated] = useState(false);
  const [family, setFamily] = useState([]);
  const [cases, setCases] = useState([]);
  const [logs, setLogs] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [babyEvents, setBabyEvents] = useState([]);
  const [vaccines, setVaccines] = useState([]);
  const [moods, setMoods] = useState([]);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [lastDataModified, setLastDataModified] = useState(null);
  const [showBabyCare, setShowBabyCare] = useState(false);
  const [babyCareMemberId, setBabyCareMemberId] = useState(null);
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [selectedCaseId, setSelectedCaseId] = useState(null);
  const [dashboardFocus, setDashboardFocus] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [homeFocus, setHomeFocus] = useState(() => {
    try { return localStorage.getItem("fam_home_focus") || "all"; } catch (_) { return "all"; }
  });
  const updateHomeFocus = (mode) => {
    setHomeFocus(mode);
    try { localStorage.setItem("fam_home_focus", mode); } catch (_) {}
  };
  const [tempUnit, setTempUnit] = useState("C");
  const [lang, setLang] = useState("en");
  const [fontScale, setFontScale] = useState("standard");
  const [toastMessage, setToastMessage] = useState(null);
  const [toastUndo, setToastUndo] = useState(null);
  const toastTimerRef = useRef(null);
  const [deferredInstall, setDeferredInstall] = useState(null);
  const [installStatus, setInstallStatus] = useState("idle");
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  useEffect(() => {
    try {
      const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
      if (isStandalone) { setInstallStatus("installed"); return; }
    } catch (e) {}
    const onBip = (e) => { e.preventDefault(); setDeferredInstall(e); setInstallStatus("available"); };
    window.addEventListener("beforeinstallprompt", onBip);
    const onInstalled = () => { setDeferredInstall(null); setInstallStatus("installed"); };
    window.addEventListener("appinstalled", onInstalled);
    try {
      const ua = navigator.userAgent || "";
      if (/iPhone|iPad|iPod/i.test(ua) && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua)) {
        setInstallStatus((s) => s === "idle" ? "ios" : s);
      }
    } catch (e) {}
    return () => {
      window.removeEventListener("beforeinstallprompt", onBip);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const [previewImage, setPreviewImage] = useState(null);
  const [securityPin, setSecurityPin] = useState("");
  const [autoBackupEnabled, setAutoBackupEnabled] = useState(false);
  const [updateStatus, setUpdateStatus] = useState("idle");
  const [availableVersion, setAvailableVersion] = useState(null);
  const [autoCheckUpdates, setAutoCheckUpdates] = useState(true);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await migrateLocalStorageToIDB();
        const [
          fam,
          cas,
          lg,
          med,
          babyEv,
          vax,
          moodList,
          notifPref,
          pin,
          memId,
          unit,
          language,
          autobackup,
          autocheck,
          fontScaleStored,
          ver,
          lastMod
        ] = await Promise.all([
          idbGet("fam_health_family"),
          idbGet("fam_health_cases"),
          idbGet("fam_health_logs"),
          idbGet("fam_health_meds"),
          idbGet("fam_health_baby_events"),
          idbGet("fam_health_vaccines"),
          idbGet("fam_health_moods"),
          idbGet("fam_health_notif_enabled"),
          idbGet("fam_health_pin"),
          idbGet("fam_health_selected_mem"),
          idbGet("fam_health_temp_unit"),
          idbGet("fam_health_lang"),
          idbGet("fam_health_autobackup"),
          idbGet("fam_health_autocheck"),
          idbGet("fam_health_font_scale"),
          idbGet("fam_health_version"),
          idbGet("fam_health_last_modified")
        ]);
        if (cancelled) return;
        if (Array.isArray(fam)) setFamily(fam);
        if (Array.isArray(cas)) setCases(cas);
        if (Array.isArray(lg)) setLogs(lg);
        if (Array.isArray(med)) setMedicines(med.map((m) => ensureMedOutcomes(m)));
        if (Array.isArray(babyEv)) setBabyEvents(babyEv);
        if (Array.isArray(vax)) setVaccines(vax);
        if (Array.isArray(moodList)) setMoods(moodList);
        if (notifPref === true || notifPref === "true") setNotifEnabled(true);
        if (typeof lastMod === "string" && lastMod) setLastDataModified(lastMod);
        if (typeof pin === "string") setSecurityPin(pin);
        if (unit === "C" || unit === "F") setTempUnit(unit);
        if (language === "en" || language === "zh") setLang(language);
        if (fontScaleStored === "big" || fontScaleStored === "large" || fontScaleStored === "standard") {
          setFontScale(fontScaleStored);
          try {
            document.documentElement.setAttribute("data-font", fontScaleStored);
          } catch (_) {
          }
        }
        if (autobackup === true || autobackup === "true") setAutoBackupEnabled(true);
        if (autocheck === false || autocheck === "false") setAutoCheckUpdates(false);
        const list = Array.isArray(fam) ? fam : [];
        if (memId && list.some((f) => f.id === memId)) setSelectedMemberId(memId);
        else if (list.length) setSelectedMemberId(list[0].id);
        await idbSet("fam_health_version", APP_VERSION);
        await idbSet("fam_health_last_migrated", (/* @__PURE__ */ new Date()).toISOString());
      } catch (e) {
        console.warn("IDB boot error", e);
      } finally {
        if (!cancelled) {
          setDbReady(true);
          setDataHydrated(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  const [isAddCaseOpen, setIsAddCaseOpen] = useState(false);
  const [editingCase, setEditingCase] = useState(null);
  const [isAddLogOpen, setIsAddLogOpen] = useState(false);
  const [editingLog, setEditingLog] = useState(null);
  const [isAddMedOpen, setIsAddMedOpen] = useState(false);
  const [addMedCaseId, setAddMedCaseId] = useState(null);
  const [editingMed, setEditingMed] = useState(null);
  const didAutoCheckRef = useRef(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [viewingProfileMember, setViewingProfileMember] = useState(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isAddVisitOpen, setIsAddVisitOpen] = useState(false);
  const [editingVisit, setEditingVisit] = useState(null);
  const [isPinSetupOpen, setIsPinSetupOpen] = useState(false);
  const [sessionUnlocked, setSessionUnlocked] = useState(false);
  const [showForgotConfirm, setShowForgotConfirm] = useState(false);
  const [pinPromptConfig, setPinPromptConfig] = useState(null);
  const [dialogConfig, setDialogConfig] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardStep, setOnboardStep] = useState("welcome");
  const [showAppTutorial, setShowAppTutorial] = useState(false);
  const [showBabyTutorial, setShowBabyTutorial] = useState(false);
  const [showDashboardTip, setShowDashboardTip] = useState(() => {
    try {
      return localStorage.getItem("famcare_dashboard_tip") !== "dismissed";
    } catch (e) {
      return true;
    }
  });
  const dismissDashboardTip = () => {
    setShowDashboardTip(false);
    try {
      localStorage.setItem("famcare_dashboard_tip", "dismissed");
    } catch (e) {
    }
  };
  const [showChildcareTip, setShowChildcareTip] = useState(() => {
    try {
      return localStorage.getItem("famcare_childcare_tip") !== "dismissed";
    } catch (e) {
      return true;
    }
  });
  const dismissChildcareTip = () => {
    setShowChildcareTip(false);
    try {
      localStorage.setItem("famcare_childcare_tip", "dismissed");
    } catch (e) {
    }
  };
  useEffect(() => {
    if (!dbReady) return;
    (async () => {
      const onboarded = await idbGet("fam_health_onboarded");
      const lastVer = await idbGet("fam_health_last_onboard_ver");
      if (!onboarded || lastVer !== APP_VERSION) {
        setShowOnboarding(true);
      }
    })();
  }, [dbReady]);
  const completeAppTutorial = async () => {
    setShowAppTutorial(false);
    try {
      await idbSet("fam_health_tutorial_done", true);
    } catch (_) {
    }
  };
  const completeBabyTutorial = async () => {
    setShowBabyTutorial(false);
    try {
      await idbSet("fam_health_baby_tutorial_done", true);
    } catch (_) {
    }
  };
  const openAppTutorial = () => setShowAppTutorial(true);
  const openBabyTutorial = () => setShowBabyTutorial(true);
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  useEffect(() => {
    if (!family || family.length === 0) {
      if (selectedMemberId !== "") setSelectedMemberId("");
    } else {
      const exists = family.some((f) => f.id === selectedMemberId);
      if (!exists) {
        setSelectedMemberId(family[0].id);
      }
    }
  }, [family, selectedMemberId]);
  useEffect(() => {
    if (!dbReady || !dataHydrated) return;
    idbSet("fam_health_family", family);
    idbSet("fam_health_cases", cases);
    idbSet("fam_health_logs", logs);
    idbSet("fam_health_meds", medicines);
    idbSet("fam_health_baby_events", babyEvents);
    idbSet("fam_health_vaccines", vaccines);
    idbSet("fam_health_moods", moods);
    idbSet("fam_health_notif_enabled", notifEnabled);
    idbSet("fam_health_pin", securityPin);
    idbSet("fam_health_selected_mem", selectedMemberId);
    idbSet("fam_health_temp_unit", tempUnit);
    idbSet("fam_health_lang", lang);
    idbSet("fam_health_font_scale", fontScale);
  }, [dbReady, dataHydrated, family, cases, logs, medicines, babyEvents, vaccines, moods, notifEnabled, securityPin, selectedMemberId, tempUnit, lang, fontScale]);
  
function famcareRecordTime(rec) {
  if (!rec || typeof rec !== "object") return 0;
  const keys = ["updatedAt", "editedAt", "actedAt", "at", "timestamp", "sleepEnd", "sleepStart", "exportDate", "createdAt", "date", "startDate"];
  for (let i = 0; i < keys.length; i++) {
    const v = rec[keys[i]];
    if (!v) continue;
    const t = new Date(v).getTime();
    if (!isNaN(t)) return t;
  }
  if (rec.id != null) {
    const m = String(rec.id).match(/(\d{10,})/);
    if (m) return parseInt(m[1], 10) || 0;
  }
  return 0;
}
function famcareMergeById(localArr, remoteArr, itemMerge) {
  const map = /* @__PURE__ */ new Map();
  (Array.isArray(localArr) ? localArr : []).forEach((item) => {
    if (item && item.id != null) map.set(String(item.id), item);
  });
  (Array.isArray(remoteArr) ? remoteArr : []).forEach((item) => {
    if (!item || item.id == null) return;
    const id = String(item.id);
    const existing = map.get(id);
    if (!existing) {
      map.set(id, item);
      return;
    }
    const tL = famcareRecordTime(existing);
    const tR = famcareRecordTime(item);
    let winner = tR >= tL ? { ...existing, ...item } : { ...item, ...existing };
    // Prefer non-empty fields from both
    const merged = { ...winner };
    const keys = /* @__PURE__ */ new Set([...Object.keys(existing), ...Object.keys(item)]);
    keys.forEach((k) => {
      const a = existing[k];
      const b = item[k];
      if (b == null || b === "") merged[k] = a;
      else if (a == null || a === "") merged[k] = b;
      else if (tR >= tL) merged[k] = b;
      else merged[k] = a;
    });
    if (typeof itemMerge === "function") {
      map.set(id, itemMerge(existing, item, merged));
    } else {
      map.set(id, merged);
    }
  });
  return Array.from(map.values());
}
function famcareMergeMeds(localArr, remoteArr) {
  return famcareMergeById(localArr, remoteArr, (local, remote, base) => {
    const mergeKeyed = (a, b, keyFn) => {
      const m = /* @__PURE__ */ new Map();
      (Array.isArray(a) ? a : []).forEach((x) => {
        if (!x) return;
        m.set(keyFn(x), x);
      });
      (Array.isArray(b) ? b : []).forEach((x) => {
        if (!x) return;
        const k = keyFn(x);
        const prev = m.get(k);
        if (!prev || famcareRecordTime(x) >= famcareRecordTime(prev)) m.set(k, x);
      });
      return Array.from(m.values());
    };
    const doseKey = (x) => x.doseKey || `${x.date || ""}|${x.time || ""}|${x.timestamp || x.actedAt || ""}`;
    return {
      ...base,
      intakes: mergeKeyed(local.intakes, remote.intakes, doseKey),
      skips: mergeKeyed(local.skips, remote.skips, doseKey),
      outcomes: mergeKeyed(local.outcomes, remote.outcomes, doseKey)
    };
  });
}
function famcareMergeCases(localArr, remoteArr) {
  return famcareMergeById(localArr, remoteArr, (local, remote, base) => {
    const visits = famcareMergeById(local.visits || [], remote.visits || []);
    const symptoms = Array.from(new Set([...(local.symptoms || []), ...(remote.symptoms || [])]));
    return { ...base, visits, symptoms };
  });
}
function famcareMergeSyncData(local, remote) {
  return {
    family: famcareMergeById(local.family, remote.family).map((m) => ({
      ...m,
      avatarEmoji: m.avatarEmoji || "👤",
      avatarBg: m.avatarBg || "bg-sakura-500"
    })),
    cases: famcareMergeCases(local.cases, remote.cases),
    logs: famcareMergeById(local.logs, remote.logs),
    medicines: famcareMergeMeds(local.medicines, remote.medicines),
    babyEvents: famcareMergeById(local.babyEvents, remote.babyEvents)
  };
}

useEffect(() => {
    const handler = async (ev) => {
      const remote = ev.detail;
      if (!remote || !Array.isArray(remote.family)) return;
      // Skip our own echoed payload regardless of relay latency
      if (remote.source === "famcare-sync" && remote.syncOrigin && remote.syncOrigin === (window.__famcareSyncOrigin || "")) {
        return;
      }
      const localSnapPre = {
        family: (window.__famcareSyncLocal && window.__famcareSyncLocal.family) || [],
        cases: (window.__famcareSyncLocal && window.__famcareSyncLocal.cases) || [],
        logs: (window.__famcareSyncLocal && window.__famcareSyncLocal.logs) || [],
        medicines: (window.__famcareSyncLocal && window.__famcareSyncLocal.medicines) || [],
        babyEvents: (window.__famcareSyncLocal && window.__famcareSyncLocal.babyEvents) || []
      };
      const countDiff = (loc, rem) => {
        const lIds = new Set((loc || []).filter((x) => x && x.id != null).map((x) => String(x.id)));
        const rArr = Array.isArray(rem) ? rem : [];
        let added = 0;
        rArr.forEach((x) => { if (x && x.id != null && !lIds.has(String(x.id))) added++; });
        return { local: (loc || []).length, remote: rArr.length, added };
      };
      const dfFam = countDiff(localSnapPre.family, remote.family);
      const dfCase = countDiff(localSnapPre.cases, remote.cases);
      const dfLog = countDiff(localSnapPre.logs, remote.logs);
      const dfMed = countDiff(localSnapPre.medicines, remote.medicines);
      const dfBaby = countDiff(localSnapPre.babyEvents, remote.babyEvents);
      const diffLine = lang === "zh"
        ? `對方資料：成員 ${dfFam.remote}（+${dfFam.added}）、個案 ${dfCase.remote}（+${dfCase.added}）、紀錄 ${dfLog.remote}（+${dfLog.added}）、藥物 ${dfMed.remote}（+${dfMed.added}）、照護 ${dfBaby.remote}（+${dfBaby.added}）`
        : `Incoming: ${dfFam.remote} member(s) (+${dfFam.added}), ${dfCase.remote} case(s) (+${dfCase.added}), ${dfLog.remote} log(s) (+${dfLog.added}), ${dfMed.remote} med(s) (+${dfMed.added}), ${dfBaby.remote} childcare (+${dfBaby.added})`;
      // Ask every time via in-app dialog: Merge / Overwrite / Cancel
      const preferred = (window.__famcareSyncMode === "overwrite") ? "overwrite" : "merge";
      const mode = await new Promise((resolve) => {
        let settled = false;
        const finish = (val) => {
          if (settled) return;
          settled = true;
          setDialogConfig(null);
          resolve(val);
        };
        setDialogConfig({
          title: lang === "zh" ? "收到對方同步資料" : "Data received from peer",
          message: (lang === "zh"
            ? "請選擇這一次要如何套用本機資料。\n（設定頁的選項只是預設提示）\n\n"
            : "Choose how to apply this data on this device.\n(Settings only sets the default preference.)\n\n") + diffLine,
          type: "sync",
          onClose: () => finish(null),
          actions: [
            {
              id: "merge",
              label: lang === "zh" ? "合併（保留兩邊）" : "Merge (keep both)",
              primary: preferred === "merge",
              className: preferred === "merge"
                ? "w-full py-2.5 rounded-xl font-semibold text-xs transition bg-emerald-600 hover:bg-emerald-700 text-white"
                : "neo-btn w-full py-2.5 text-emerald-800 rounded-xl font-semibold text-xs border border-emerald-200 bg-emerald-50",
              onClick: () => finish("merge")
            },
            {
              id: "overwrite",
              label: lang === "zh" ? "覆寫（以對方為準）" : "Overwrite (use theirs)",
              primary: preferred === "overwrite",
              danger: preferred === "overwrite",
              className: preferred === "overwrite"
                ? "w-full py-2.5 rounded-xl font-semibold text-xs transition bg-amber-600 hover:bg-amber-700 text-white"
                : "neo-btn w-full py-2.5 text-amber-900 rounded-xl font-semibold text-xs border border-amber-200 bg-amber-50",
              onClick: () => finish("overwrite")
            },
            {
              id: "cancel",
              label: lang === "zh" ? "取消" : "Cancel",
              className: "neo-btn w-full py-2.5 text-slate-600 rounded-xl font-semibold text-xs",
              onClick: () => finish(null)
            }
          ]
        });
      });
      if (!mode) return;
      const remoteSnap = {
        family: remote.family,
        cases: Array.isArray(remote.cases) ? remote.cases : [],
        logs: Array.isArray(remote.logs) ? remote.logs : [],
        medicines: Array.isArray(remote.medicines) ? remote.medicines : [],
        babyEvents: Array.isArray(remote.babyEvents) ? remote.babyEvents : []
      };
      let result;
      if (mode === "overwrite") {
        result = {
          family: (remoteSnap.family || []).map((m) => ({
            ...m,
            avatarEmoji: m.avatarEmoji || "👤",
            avatarBg: m.avatarBg || "bg-sakura-500"
          })),
          cases: remoteSnap.cases || [],
          logs: remoteSnap.logs || [],
          medicines: remoteSnap.medicines || [],
          babyEvents: remoteSnap.babyEvents || []
        };
      } else {
        const localSnap = {
          family: window.__famcareSyncLocal && window.__famcareSyncLocal.family || [],
          cases: window.__famcareSyncLocal && window.__famcareSyncLocal.cases || [],
          logs: window.__famcareSyncLocal && window.__famcareSyncLocal.logs || [],
          medicines: window.__famcareSyncLocal && window.__famcareSyncLocal.medicines || [],
          babyEvents: window.__famcareSyncLocal && window.__famcareSyncLocal.babyEvents || []
        };
        result = famcareMergeSyncData(localSnap, remoteSnap);
      }
      setFamily(result.family);
      setCases(result.cases);
      setLogs(result.logs);
      setMedicines(result.medicines);
      setBabyEvents(result.babyEvents);
      showToast(lang === "zh"
        ? (mode === "overwrite" ? "覆寫同步完成" : "合併同步完成（兩邊資料已合併）")
        : (mode === "overwrite" ? "Overwrite sync complete" : "Merge sync complete (both sides kept)"));
      try {
        window.dispatchEvent(new CustomEvent("famcare-sync-status", {
          detail: {
            connected: !!(window.FamCareSync && window.FamCareSync.isConnected && window.FamCareSync.isConnected()),
            peers: (window.FamCareSync && window.FamCareSync.getStatus) ? (window.FamCareSync.getStatus().peers || 0) : 0,
            error: null,
            phase: "completed"
          }
        }));
      } catch (_) {}
      // Push merged snapshot back so the other device can converge (tagged to avoid echo loop)
      try {
        if (!window.__famcareSyncOrigin) {
          window.__famcareSyncOrigin = "dev_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
        }
        const payload = {
          ...result,
          exportDate: new Date().toISOString(),
          source: "famcare-sync",
          syncOrigin: window.__famcareSyncOrigin
        };
        window.__famcareSyncLocal = {
          family: result.family,
          cases: result.cases,
          logs: result.logs,
          medicines: result.medicines,
          babyEvents: result.babyEvents
        };
        setTimeout(() => {
          try {
            if (window.FamCareSync && typeof window.FamCareSync.push === "function") {
              window.FamCareSync.push(payload);
            }
          } catch (_) {}
        }, 400);
      } catch (_) {}
    };
    window.addEventListener("famcare-sync-data", handler);
    return () => window.removeEventListener("famcare-sync-data", handler);
  }, [lang]);
  // Keep a live snapshot for merge (avoids stale closure when peer data arrives)
  useEffect(() => {
    window.__famcareSyncLocal = {
      family: family || [],
      cases: cases || [],
      logs: logs || [],
      medicines: medicines || [],
      babyEvents: babyEvents || []
    };
  }, [family, cases, logs, medicines, babyEvents]);
  useEffect(() => {
    if (!window.__famcareSyncOrigin) {
      window.__famcareSyncOrigin = "dev_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
    }
  }, []);

  // Track last modification time of core user health data (skip the initial hydrate pass)
  const lastModSkipRef = useRef(true);
  useEffect(() => {
    if (!dbReady || !dataHydrated) return;
    if (lastModSkipRef.current) {
      lastModSkipRef.current = false;
      return;
    }
    const nowIso = (/* @__PURE__ */ new Date()).toISOString();
    setLastDataModified(nowIso);
    idbSet("fam_health_last_modified", nowIso);
  }, [dbReady, dataHydrated, family, cases, logs, medicines, babyEvents]);
  useEffect(() => {
    if (!dbReady || !dataHydrated) return;
    idbSet("fam_health_autobackup", autoBackupEnabled);
  }, [dbReady, dataHydrated, autoBackupEnabled]);
  useEffect(() => {
    if (!dbReady || !dataHydrated) return;
    idbSet("fam_health_autocheck", autoCheckUpdates);
  }, [dbReady, dataHydrated, autoCheckUpdates]);
  useEffect(() => {
    const v = fontScale === "big" || fontScale === "large" ? fontScale : "standard";
    try {
      document.documentElement.setAttribute("data-font", v);
    } catch (_) {
    }
  }, [fontScale]);
  const showToast = (msg, opts) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToastMessage(msg);
    setToastUndo(opts && typeof opts.onUndo === "function" ? opts : null);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      setToastUndo(null);
      toastTimerRef.current = null;
    }, opts && opts.onUndo ? 5000 : 3200);
  };
  useEffect(() => {
    const isVisibleOverlay = (n) => {
      if (!n || !n.getBoundingClientRect) return false;
      const st = window.getComputedStyle(n);
      if (st.display === "none" || st.visibility === "hidden" || st.pointerEvents === "none") return false;
      if (parseFloat(st.opacity || "1") < 0.05) return false;
      const z = parseInt(st.zIndex || "0", 10);
      if (z < 70) return false;
      const r = n.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const check = () => {
      // Prefer explicit modal backdrops; fall back to full-screen fixed layers
      let any = false;
      document.querySelectorAll(".modal-backdrop, .fixed.inset-0").forEach((n) => {
        if (isVisibleOverlay(n)) any = true;
      });
      document.body.classList.toggle("modal-open", any);
    };
    check();
    const obs = new MutationObserver(() => {
      // Defer to next frame so layout is settled
      requestAnimationFrame(check);
    });
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
    window.addEventListener("resize", check);
    return () => {
      obs.disconnect();
      window.removeEventListener("resize", check);
      document.body.classList.remove("modal-open");
    };
  }, []);

  const checkForUpdates = async (isSilent = false) => {
    setUpdateStatus("checking");
    setAvailableVersion(null);
    const finishLatest = () => {
      setUpdateStatus("latest");
      if (!isSilent) {
        showToast(lang === "zh" ? "\u76EE\u524D\u5DF2\u662F\u6700\u65B0\u7248\u672C (" + APP_VERSION + ")" : "You are on the latest version (" + APP_VERSION + ")");
      }
    };
    const finishOffline = () => {
      setUpdateStatus("offline");
      if (!isSilent) {
        showToast(lang === "zh" ? "目前離線或為本機檔案模式，無法檢查更新" : "Offline or local file mode — unable to check for updates");
      }
    };
    if (window.location.protocol === "file:" || (typeof navigator !== "undefined" && navigator.onLine === false)) {
      finishOffline();
      return;
    }
    const pokeServiceWorker = async () => {
      try {
        if (!("serviceWorker" in navigator)) return false;
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          await reg.update();
          if (reg.waiting || reg.installing) return true;
        }
      } catch (_) {
      }
      return false;
    };
    try {
      const swHasUpdate = await pokeServiceWorker();
      let networkOk = false;
      try {
        const base = new URL("./app.js", window.location.href);
        base.searchParams.set("update_check", "1");
        base.searchParams.set("_", String(Date.now()));
        base.searchParams.set("v", APP_VERSION);
        const res = await fetch(base.toString(), {
          method: "GET",
          cache: "no-store",
          headers: { "Cache-Control": "no-cache", "Pragma": "no-cache" }
        });
        const isOfflineHdr = res.headers && res.headers.get("X-FamCare-Offline") === "1";
        networkOk = res.ok && !isOfflineHdr;
        if (networkOk) {
          const text = await res.text();
          const verMatch = text.match(/const APP_VERSION\s*=\s*['"]([^'"]+)['"]/);
          const bldMatch = text.match(/const APP_BUILD_ID\s*=\s*['"]([^'"]+)['"]/);
          const remoteVer = verMatch ? verMatch[1] : null;
          const remoteBld = bldMatch ? bldMatch[1] : null;
          if (swHasUpdate || (remoteVer && remoteVer !== APP_VERSION) || (remoteBld && remoteBld !== APP_BUILD_ID)) {
            const label = (remoteVer && remoteVer !== APP_VERSION ? remoteVer : null) || (remoteBld && remoteBld !== APP_BUILD_ID ? remoteBld : null) || (lang === "zh" ? "新版本" : "New");
            setAvailableVersion(label);
            setUpdateStatus("available");
            if (!isSilent) {
              showToast(lang === "zh" ? "\u767C\u73FE\u65B0\u7248\u672C " + label : "Update available: " + label);
            }
            return;
          }
        }
      } catch (netErr) {
        networkOk = false;
      }
      if (!networkOk) {
        if (swHasUpdate) {
          setAvailableVersion(lang === "zh" ? "新版本" : "New");
          setUpdateStatus("available");
          return;
        }
        finishOffline();
        return;
      }
      setTimeout(finishLatest, 350);
    } catch (e) {
      console.warn("Update check error", e);
      finishOffline();
    }
  };
  useEffect(() => {
    if (!dbReady || didAutoCheckRef.current) return;
    didAutoCheckRef.current = true;
    if (autoCheckUpdates) {
      const timer = setTimeout(() => checkForUpdates(true), 1e3);
      return () => clearTimeout(timer);
    }
  }, [dbReady, autoCheckUpdates]);
  const handleApplyUpdate = () => {
    showToast(lang === "zh" ? "正在清除快取並重新載入…" : "Clearing cache and reloading…");
    (async () => {
      try {
        if ("serviceWorker" in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          for (const reg of regs) {
            try {
              if (reg.waiting) reg.waiting.postMessage({ type: "SKIP_WAITING" });
              if (reg.active) reg.active.postMessage({ type: "CLEAR_ALL_CACHES" });
            } catch (_) {}
            try { await reg.unregister(); } catch (_) {}
          }
        }
      } catch (_) {}
      try {
        if ("caches" in window) {
          const names = await caches.keys();
          await Promise.all(names.map((name) => caches.delete(name)));
        }
      } catch (_) {}
      setTimeout(() => {
        try {
          const url = new URL(window.location.href);
          url.searchParams.set("_v", String(Date.now()));
          url.hash = "";
          window.location.replace(url.toString());
        } catch (e) {
          window.location.reload();
        }
      }, 400);
    })();
  };
  const triggerAutoFileBackup = (updatedCases, updatedLogs, updatedMeds) => {
    if (autoBackupEnabled) {
      try {
        const backupData = {
          app: "FamCare Tracker",
          version: APP_VERSION,
          family,
          cases: updatedCases || cases,
          logs: updatedLogs || logs,
          medicines: updatedMeds || medicines,
          babyEvents,
          exportDate: (/* @__PURE__ */ new Date()).toISOString()
        };
        const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `famcare_autobackup_${getLocalDateString()}.json`;
        a.click();
        URL.revokeObjectURL(url);
      } catch (e) {
        console.error("Auto backup failed:", e);
      }
    }
  };
  const isMobileOrTablet = () => {
    try {
      const ua = navigator.userAgent || "";
      const touch = navigator.maxTouchPoints > 0 || "ontouchstart" in window;
      const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      const narrow = window.matchMedia && window.matchMedia("(max-width: 1024px)").matches;
      if (/Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(ua)) return true;
      if (touch && (coarse || narrow)) return true;
      return false;
    } catch (e) {
      return true;
    }
  };

  const handleInstallApp = async () => {
    if (installStatus === "installed") {
      showToast(lang === "zh" ? "已安裝在主畫面" : "Already on your home screen");
      return;
    }
    // Mobile / tablet: always show step-by-step guide
    if (isMobileOrTablet()) {
      setShowInstallGuide(true);
      return;
    }
    // Desktop: try native install prompt when available
    if (deferredInstall) {
      try {
        deferredInstall.prompt();
        const choice = await deferredInstall.userChoice;
        if (choice && choice.outcome === "accepted") {
          setInstallStatus("installed");
          showToast(lang === "zh" ? "已開始安裝" : "Install started");
        }
      } catch (e) {}
      setDeferredInstall(null);
      return;
    }
    setShowInstallGuide(true);
  };

  const handleDoseAction = (medId, doseKey, action, opts) => {
    if (!medId || !doseKey) return;
    const updatedMeds = medicines.map((m) => {
      if (m.id !== medId) return m;
      return applyDoseAction(m, doseKey, action, opts);
    });
    const msgs = {
      taken: lang === "zh" ? "\u5DF2\u8A18\u9304\u6B64\u5291\u670D\u85E5 (\u5DF2\u81EA\u52D5\u5132\u5B58)" : "Dose marked as taken (Auto-saved)",
      skipped: lang === "zh" ? "\u5DF2\u7565\u904E\u6B64\u5291 (\u5DF2\u8A18\u9304\u65BC\u6642\u9593\u8EF8)" : "Dose skipped (logged to timeline)",
      undo: lang === "zh" ? "\u5DF2\u53D6\u6D88\u6B64\u5291\u6A19\u8A18 (\u6642\u9593\u8EF8\u5DF2\u66F4\u65B0)" : "Dose mark undone (timeline updated)",
      setTime: lang === "zh" ? "\u5DF2\u66F4\u65B0\u5BE6\u969B\u670D\u7528\u6642\u9593" : "Actual taken time updated"
    };
    showToast(msgs[action] || msgs.taken);
    setMedicines(updatedMeds);
    triggerAutoFileBackup(null, null, updatedMeds);
  };
  const handleToggleIntake = (medId) => {
    const todayStr = getLocalDateString();
    const med = medicines.find((m) => m.id === medId);
    if (!med) return;
    const slots = getTodayDoseSlots(med, todayStr);
    const pending = slots.find((s) => s.status === "pending");
    if (pending) {
      handleDoseAction(medId, pending.doseKey, "taken");
      return;
    }
    const taken = [...slots].reverse().find((s) => s.status === "taken");
    if (taken) handleDoseAction(medId, taken.doseKey, "undo");
  };
  const handleSkipMed = (medId) => {
    const todayStr = getLocalDateString();
    const med = medicines.find((m) => m.id === medId);
    if (!med) return;
    const slots = getTodayDoseSlots(med, todayStr);
    const pending = slots.find((s) => s.status === "pending");
    if (pending) {
      handleDoseAction(medId, pending.doseKey, "skipped");
      return;
    }
    const skipped = [...slots].reverse().find((s) => s.status === "skipped");
    if (skipped) handleDoseAction(medId, skipped.doseKey, "undo");
  };
  const openBabyCare = (memberId) => {
    setBabyCareMemberId(memberId);
    setShowBabyCare(true);
    setSelectedCaseId(null);
  };
  const handleSaveBabyEvent = (ev) => {
    if (!ev || !ev.memberId) return;
    const withId = {
      ...ev,
      id: ev.id || "baby_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
      at: ev.at || (/* @__PURE__ */ new Date()).toISOString()
    };
    setBabyEvents((prev) => {
      const exists = prev.some((x) => x.id === withId.id);
      const next = exists ? prev.map((x) => x.id === withId.id ? withId : x) : [withId, ...prev];
      return next;
    });
    showToast(lang === "zh" ? "\u5B30\u5152\u7167\u9867\u7D00\u9304\u5DF2\u5132\u5B58" : "Baby care event saved");
  };
  const handleDeleteBabyEvent = (id) => {
    let removed = null;
    setBabyEvents((prev) => {
      removed = prev.find((x) => x.id === id) || null;
      return prev.filter((x) => x.id !== id);
    });
    showToast(lang === "zh" ? "\u5DF2\u522A\u9664\u7D00\u9304" : "Event deleted", {
      onUndo: () => {
        if (removed) setBabyEvents((prev) => prev.some((x) => x.id === removed.id) ? prev : [...prev, removed]);
      }
    });
  };
  const handleSaveVaccine = (rec) => {
    if (!rec || !rec.memberId) return;
    setVaccines((prev) => {
      const exists = prev.some((x) => x.id === rec.id);
      return exists ? prev.map((x) => x.id === rec.id ? rec : x) : [rec, ...prev];
    });
    showToast(lang === "zh" ? "疫苗紀錄已儲存" : "Vaccination record saved");
  };
  const handleDeleteVaccine = (id) => {
    setVaccines((prev) => prev.filter((x) => x.id !== id));
    showToast(lang === "zh" ? "已刪除疫苗紀錄" : "Vaccination record deleted");
  };
  const handleSaveMood = (rec) => {
    if (!rec || !rec.memberId) return;
    setMoods((prev) => [rec, ...prev]);
    showToast(lang === "zh" ? "心情紀錄已儲存" : "Mood log saved");
  };
  const handleDeleteMood = (id) => {
    setMoods((prev) => prev.filter((x) => x.id !== id));
  };
  useEffect(() => {
    if (!notifEnabled || !dataHydrated) return;
    try {
      if (window.FamCareExtra && window.FamCareExtra.refreshMedicineReminders) {
        window.FamCareExtra.refreshMedicineReminders(medicines, lang);
      }
    } catch (_) {}
    return () => {
      try {
        if (window.FamCareExtra && window.FamCareExtra.clearAllLocalReminders) {
          window.FamCareExtra.clearAllLocalReminders();
        }
      } catch (_) {}
    };
  }, [notifEnabled, medicines, lang, dataHydrated]);
  const executeWithPinProtection = (onSuccessAction) => {
    if (!securityPin) onSuccessAction();
    else setPinPromptConfig({ onSuccess: onSuccessAction });
  };
  const formatTemp = (tempC) => {
    if (!hasValidTemp(tempC)) return "--";
    const n = Number(tempC);
    if (tempUnit === "F") return `${(n * 9 / 5 + 32).toFixed(1)}\xB0F`;
    return `${n.toFixed(1)}\xB0C`;
  };
  const currentMember = useMemo(() => {
    if (!family || family.length === 0) return null;
    return family.find((f) => f.id === selectedMemberId) || family[0] || null;
  }, [family, selectedMemberId]);
  const memberCases = useMemo(() => {
    if (!currentMember) return [];
    return cases.filter((c) => c.memberId === currentMember.id);
  }, [cases, currentMember]);
  const activeCases = useMemo(() => memberCases.filter((c) => c.status === "Active"), [memberCases]);
  const currentCase = useMemo(() => cases.find((c) => c.id === selectedCaseId) || null, [cases, selectedCaseId]);
  const memberMeds = useMemo(() => {
    if (!currentMember) return [];
    const memberCaseIds = memberCases.map((c) => c.id);
    return medicines.filter((m) => memberCaseIds.includes(m.caseId));
  }, [medicines, memberCases]);
  const generateReportText = (cId, templateType = "clinical", options = { includeTemp: true, includeMeds: true, includeNotes: true }) => {
    const c = cases.find((item) => item.id === cId);
    if (!c) return "";
    const mem = family.find((f) => f.id === c.memberId);
    const cLogs = logs.filter((l) => l.caseId === cId).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    const cMeds = medicines.filter((m) => m.caseId === cId);
    const isZh = lang === "zh";
    const patient = mem ? mem.name : isZh ? "\uFF08\u672A\u547D\u540D\uFF09" : "(Unknown)";
    const relation = mem ? mem.relation : "";
    const ageStr = mem && getMemberAge(mem) != null ? isZh ? `${getMemberAge(mem)}\u6B72` : `${getMemberAge(mem)} yrs` : "";
    const symptoms = c.symptoms && c.symptoms.length ? c.symptoms.join(isZh ? "\u3001" : ", ") : isZh ? "\u7121" : "None";
    const latestTempLog = [...cLogs].reverse().find((l) => hasValidTemp(l.tempC)) || null;
    const today = (/* @__PURE__ */ new Date()).toLocaleDateString();
    if (templateType === "caregiver") {
      if (isZh) {
        return `\u3010\u8ACB\u5047 / \u5065\u5EB7\u901A\u77E5 \u2014 \u81F4\u5B78\u6821\u3011
\u65E5\u671F\uFF1A${today}

\u656C\u555F\u8005\uFF1A

\u672C\u4EBA\u4E4B${relation || "\u5B50\u5973"} ${patient}${ageStr ? "\uFF08" + ageStr + "\uFF09" : ""} \u81EA ${c.startDate} \u8D77\u51FA\u73FE\u4E0D\u9069\uFF08${c.title}\uFF09\u3002
\u4E3B\u8981\u75C7\u72C0\uFF1A${symptoms}
\u76EE\u524D\u72C0\u6CC1\uFF1A${c.status === "Active" ? "\u4ECD\u5728\u4F11\u990A / \u89C0\u5BDF\u4E2D" : "\u5DF2\u9010\u6F38\u5EB7\u5FA9"}
${latestTempLog ? `\u6700\u8FD1\u9AD4\u6EAB\uFF1A${formatTemp(latestTempLog.tempC)}\uFF08${new Date(latestTempLog.timestamp).toLocaleString()}\uFF09` : ""}

\u70BA\u514D\u4EA4\u53C9\u611F\u67D3\u53CA\u8B93\u5B69\u5B50\u5145\u5206\u4F11\u606F\uFF0C\u61C7\u8ACB\u6279\u51C6\u8ACB\u5047 / \u76F8\u95DC\u5B89\u6392\u3002
\u5982\u6709\u9700\u8981\u53EF\u8207\u5BB6\u9577\u806F\u7D61\u3002

\u6B64\u81F4
\u5B78\u6821\u8001\u5E2B / \u6821\u8B77
\u5BB6\u9577\u8B39\u555F
\uFF08\u7531 FamCare \u7522\u751F\uFF0C\u50C5\u4F9B\u53C3\u8003\uFF09
`;
      }
      return `[School Health / Absence Note]
Date: ${today}

Dear Teacher / School Nurse,

My ${relation || "child"}, ${patient}${ageStr ? ` (${ageStr})` : ""}, has been unwell since ${c.startDate} (${c.title}).
Main symptoms: ${symptoms}
Current status: ${c.status === "Active" ? "Still resting / under observation" : "Recovering"}
${latestTempLog ? `Latest temperature: ${formatTemp(latestTempLog.tempC)} (${new Date(latestTempLog.timestamp).toLocaleString()})` : ""}

Please excuse absence / allow rest as needed to support recovery and reduce spread of illness.

Thank you.
Parent / Guardian
(Generated by FamCare \u2014 for personal use only)
`;
    }
    if (templateType === "clinical") {
      let t2 = isZh ? `\u3010\u81F4\u91AB\u751F \u2014 \u75C5\u6CC1\u6458\u8981\u3011
\u65E5\u671F\uFF1A${today}

\u60A3\u8005\uFF1A${patient}\uFF08${relation}${ageStr ? "\uFF0C" + ageStr : ""}\uFF09
` : `[For Doctor \u2014 Clinical Summary]
Date: ${today}

Patient: ${patient} (${relation}${ageStr ? ", " + ageStr : ""})
`;
      if (mem && mem.allergies) t2 += isZh ? `\u904E\u654F\u53F2\uFF1A${mem.allergies}
` : `Allergies: ${mem.allergies}
`;
      if (mem && mem.medicalHistory) t2 += isZh ? `\u65E2\u5F80\u75C5\u53F2\uFF1A${mem.medicalHistory}
` : `Medical history: ${mem.medicalHistory}
`;
      if (mem && mem.bloodType && mem.bloodType !== "N/A") t2 += isZh ? `\u8840\u578B\uFF1A${mem.bloodType}
` : `Blood type: ${mem.bloodType}
`;
      t2 += isZh ? `
\u4E3B\u8A34 / \u500B\u6848\uFF1A${c.title}
\u767C\u75C5\u65E5\u671F\uFF1A${c.startDate}
\u72C0\u614B\uFF1A${c.status}
\u75C7\u72C0\uFF1A${symptoms}
` : `
Chief complaint / case: ${c.title}
Onset: ${c.startDate}
Status: ${c.status}
Symptoms: ${symptoms}
`;
      if (c.diagnosis) t2 += isZh ? `\u65E2\u6709\u8A3A\u65B7\uFF1A${c.diagnosis}
` : `Existing diagnosis: ${c.diagnosis}
`;
      if (c.doctorName) t2 += isZh ? `\u66FE\u8A3A\u91AB\u751F\uFF1A${c.doctorName}
` : `Previous clinician: ${c.doctorName}
`;
      if (options.includeNotes && c.doctorComments) t2 += isZh ? `
\u91AB\u56D1 / \u5099\u8A3B\uFF1A
${c.doctorComments}
` : `
Advice / notes:
${c.doctorComments}
`;
      if (options.includeMeds) {
        t2 += isZh ? `
\u76EE\u524D\u7528\u85E5\uFF1A
` : `
Current medicines:
`;
        if (!cMeds.length) t2 += isZh ? "\uFF08\u7121\uFF09\n" : "(None)\n";
        cMeds.forEach((m) => {
          t2 += `\u2022 ${m.name} \u2014 ${m.dosage} (${m.frequency})`;
          if (m.doseTimes && m.doseTimes.length) t2 += ` @ ${m.doseTimes.join(", ")}`;
          t2 += "\n";
        });
      }
      if (options.includeTemp) {
        t2 += isZh ? `
\u9AD4\u6EAB / \u75C7\u72C0\u6642\u9593\u8EF8\uFF1A
` : `
Temperature / symptoms timeline:
`;
        if (!cLogs.length) t2 += isZh ? "\uFF08\u7121\uFF09\n" : "(None)\n";
        cLogs.forEach((l) => {
          const sy = l.symptoms && l.symptoms.length ? l.symptoms.join(isZh ? "\u3001" : ", ") : "";
          const parts = [];
          if (hasValidTemp(l.tempC)) parts.push(formatTemp(l.tempC));
          if (sy) parts.push(sy);
          if (l.notes) parts.push(l.notes);
          t2 += `\u2022 ${new Date(l.timestamp).toLocaleString()} \u2014 ${parts.length ? parts.join(" | ") : isZh ? "\u89C0\u5BDF\u7D00\u9304" : "Check-in"}
`;
        });
      }
      t2 += isZh ? `
\uFF08FamCare \u7522\u751F\uFF0C\u50C5\u4F9B\u81E8\u5E8A\u53C3\u8003\uFF0C\u975E\u6B63\u5F0F\u75C5\u6B77\uFF09
` : `
(Generated by FamCare \u2014 for clinical reference only, not an official medical record)
`;
      return t2;
    }
    let text = isZh ? `\u3010FamCare \u5B8C\u6574\u7D00\u9304\u3011
\u7522\u751F\u65E5\u671F\uFF1A${today}
\u7BC4\u672C\uFF1A\u5176\u4ED6 / \u5B8C\u6574

` : `[FamCare Full Record]
Generated: ${today}
Template: Other / Full

`;
    text += isZh ? `\u60A3\u8005\uFF1A${patient}
\u95DC\u4FC2\uFF1A${relation}
${ageStr ? "\u5E74\u9F61\uFF1A" + ageStr + "\n" : ""}` : `Patient: ${patient}
Relation: ${relation}
${ageStr ? "Age: " + ageStr + "\n" : ""}`;
    if (mem && mem.sex) text += isZh ? `\u6027\u5225\uFF1A${mem.sex === "Female" ? "\u5973" : "\u7537"}
` : `Sex: ${mem.sex}
`;
    if (mem && mem.bloodType) text += isZh ? `\u8840\u578B\uFF1A${mem.bloodType}
` : `Blood type: ${mem.bloodType}
`;
    if (mem && mem.allergies) text += isZh ? `\u904E\u654F\uFF1A${mem.allergies}
` : `Allergies: ${mem.allergies}
`;
    if (mem && mem.medicalHistory) text += isZh ? `\u75C5\u53F2\uFF1A${mem.medicalHistory}
` : `History: ${mem.medicalHistory}
`;
    text += isZh ? `
\u2014\u2014 \u500B\u6848 \u2014\u2014
\u540D\u7A31\uFF1A${c.title}
\u767C\u75C5\uFF1A${c.startDate}
\u72C0\u614B\uFF1A${c.status}
\u75C7\u72C0\uFF1A${symptoms}
` : `
\u2014\u2014 Case \u2014\u2014
Title: ${c.title}
Onset: ${c.startDate}
Status: ${c.status}
Symptoms: ${symptoms}
`;
    if (c.diagnosis) text += isZh ? `\u8A3A\u65B7\uFF1A${c.diagnosis}
` : `Diagnosis: ${c.diagnosis}
`;
    if (c.doctorName) text += isZh ? `\u91AB\u751F\uFF1A${c.doctorName}
` : `Doctor: ${c.doctorName}
`;
    if (c.remarks) text += isZh ? `\u5099\u8A3B\uFF1A${c.remarks}
` : `Remarks: ${c.remarks}
`;
    if (options.includeNotes && c.doctorComments) text += isZh ? `
\u91AB\u56D1\uFF1A
${c.doctorComments}
` : `
Doctor advice:
${c.doctorComments}
`;
    if (options.includeMeds) {
      text += isZh ? `
\u2014\u2014 \u85E5\u7269 \u2014\u2014
` : `
\u2014\u2014 Medicines \u2014\u2014
`;
      if (!cMeds.length) text += isZh ? "\uFF08\u7121\uFF09\n" : "(None)\n";
      cMeds.forEach((m) => {
        text += `\u2022 ${m.name} | ${m.dosage} | ${m.frequency}`;
        if (m.doseTimes && m.doseTimes.length) text += ` | ${m.doseTimes.join(", ")}`;
        if (m.notes) text += ` | ${m.notes}`;
        text += "\n";
      });
    }
    if (options.includeTemp) {
      text += isZh ? `
\u2014\u2014 \u9AD4\u6EAB\u6642\u9593\u8EF8 \u2014\u2014
` : `
\u2014\u2014 Vitals timeline \u2014\u2014
`;
      if (!cLogs.length) text += isZh ? "\uFF08\u7121\uFF09\n" : "(None)\n";
      cLogs.forEach((l) => {
        const sy = l.symptoms && l.symptoms.length ? l.symptoms.join(isZh ? "\u3001" : ", ") : "";
        const parts = [];
        if (hasValidTemp(l.tempC)) parts.push(formatTemp(l.tempC));
        if (sy) parts.push(sy);
        if (l.notes) parts.push(l.notes);
        text += `\u2022 ${new Date(l.timestamp).toLocaleString()} | ${parts.length ? parts.join(" | ") : isZh ? "\u89C0\u5BDF\u7D00\u9304" : "Check-in"}
`;
      });
    }
    text += isZh ? `
\uFF08FamCare \u500B\u4EBA\u7D00\u9304\uFF0C\u975E\u6B63\u5F0F\u91AB\u7642\u6587\u4EF6\uFF09
` : `
(FamCare personal record \u2014 not an official medical document)
`;
    return text;
  };
  const handleProtectedExport = () => {
    executeWithPinProtection(() => {
      const fullData = {
        app: "FamCare Tracker",
        version: APP_VERSION,
        family,
        cases,
        logs,
        medicines,
        babyEvents,
        exportDate: (/* @__PURE__ */ new Date()).toISOString()
      };
      const blob = new Blob([JSON.stringify(fullData, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `famcare_backup_${getLocalDateString()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setDialogConfig({
        title: lang === "zh" ? "\u5C0E\u51FA\u6210\u529F" : "Export Successful",
        message: lang === "zh" ? "\u5DF2\u6210\u529F\u4E0B\u8F09 JSON \u5099\u4EFD\u6A94\u6848\u3002" : "JSON backup file successfully generated.",
        type: "success"
      });
    });
  };
  const handleProtectedImport = (event) => {
    const inputEl = event.target;
    const file = inputEl.files && inputEl.files[0];
    if (!file) return;
    inputEl.value = "";
    executeWithPinProtection(() => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const imported = JSON.parse(e.target.result);
          await applyImportedBackup(imported, { fromOnboarding: false });
        } catch (e2) {
          setDialogConfig({
            title: lang === "zh" ? "\u5C0E\u5165\u5931\u6557" : "Import Failed",
            message: lang === "zh" ? "\u5099\u4EFD\u6A94\u6848\u683C\u5F0F\u7121\u6548\u3002" : "Invalid JSON file.",
            type: "error"
          });
        }
      };
      reader.readAsText(file);
    });
  };
  const applyImportedBackup = async (imported, { fromOnboarding = false } = {}) => {
    if (!(imported && Array.isArray(imported.family) && Array.isArray(imported.cases) && Array.isArray(imported.logs))) {
      setDialogConfig({
        title: lang === "zh" ? "導入失敗" : "Import Failed",
        message: lang === "zh" ? "備份檔案格式無效。" : "Invalid backup JSON file format.",
        type: "error"
      });
      return false;
    }
    const normFamily = imported.family.map((m) => {
      const dob = m.dob || "";
      const ageFromDob = calcAgeFromDob(dob);
      return {
        ...m,
        dob,
        age: ageFromDob != null ? ageFromDob : m.age,
        avatarEmoji: m.avatarEmoji || "\u{1F9D1}",
        avatarBg: m.avatarBg || "bg-sakura-500"
      };
    });
    const normCases = imported.cases.map((c) => ({
      ...c,
      visits: Array.isArray(c.visits) ? c.visits : [],
      symptoms: Array.isArray(c.symptoms) ? c.symptoms : []
    }));
    const normLogs = imported.logs.map((l) => ({
      ...l,
      symptoms: Array.isArray(l.symptoms) ? l.symptoms : []
    }));
    const normMeds = Array.isArray(imported.medicines) ? imported.medicines.map((m) => ensureMedOutcomes({
      ...m,
      doseTimes: Array.isArray(m.doseTimes) ? m.doseTimes : m.doseTimesStr ? String(m.doseTimesStr).split(",").map((s) => s.trim()).filter(Boolean) : []
    })) : [];
    const normBaby = Array.isArray(imported.babyEvents) ? imported.babyEvents : [];
    const firstMemId = normFamily[0] && normFamily[0].id || "";
    setFamily(normFamily);
    setCases(normCases);
    setLogs(normLogs);
    setMedicines(normMeds);
    setBabyEvents(normBaby);
    setSelectedMemberId(firstMemId);
    setSelectedCaseId(null);
    setSessionUnlocked(true);
    try {
      await Promise.all([
        idbSet("fam_health_family", normFamily),
        idbSet("fam_health_cases", normCases),
        idbSet("fam_health_logs", normLogs),
        idbSet("fam_health_meds", normMeds),
        idbSet("fam_health_baby_events", normBaby),
        idbSet("fam_health_selected_mem", firstMemId),
        idbSet("fam_health_onboarded", true),
        idbSet("fam_health_last_onboard_ver", APP_VERSION)
      ]);
    } catch (_) {}
    setShowOnboarding(false);
    setDialogConfig({
      title: lang === "zh" ? "資料還原成功" : "Restore Successful",
      message: lang === "zh" ? "資料已成功還原！按下「確認」後頁面將會自動重新載入以完成更新。" : "Data restored successfully! The page will now refresh to apply changes.",
      type: "success",
      onConfirm: () => {
        window.location.reload();
      }
    });
    return true;
  };

  const handleOnboardingImport = (event) => {
    const inputEl = event && event.target;
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    if (inputEl) inputEl.value = "";
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        await applyImportedBackup(imported, { fromOnboarding: true });
      } catch (err) {
        setDialogConfig({ title: "Error", message: "Invalid JSON file.", type: "error" });
      }
    };
    reader.readAsText(file);
  };

  const openOnboardingFilePicker = () => {
    try {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".json,application/json";
      input.style.display = "none";
      input.onchange = (ev) => {
        handleOnboardingImport(ev);
        try { document.body.removeChild(input); } catch (_) {}
      };
      document.body.appendChild(input);
      input.click();
    } catch (err) {
      showToast(lang === "zh" ? "無法開啟檔案選擇器" : "Could not open file picker");
    }
  };

  const fullResetApp = (showMessage = true) => {
    const clearStorage = async () => {
      try {
        await idbClearAll();
      } catch (e) {
        console.warn("IDB clear error", e);
      }
      try {
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith("fam_health_")) keysToRemove.push(k);
        }
        keysToRemove.forEach((k) => localStorage.removeItem(k));
        [
          "fam_health_family",
          "fam_health_cases",
          "fam_health_logs",
          "fam_health_meds",
          "fam_health_baby_events",
          "fam_health_pin",
          "fam_health_autobackup",
          "fam_health_selected_mem",
          "fam_health_temp_unit",
          "fam_health_lang",
          "fam_health_version",
          "fam_health_onboarded",
          "fam_health_last_onboard_ver",
          "fam_health_autocheck",
          "fam_health_last_migrated"
        ].forEach((k) => {
          try {
            localStorage.removeItem(k);
          } catch (e) {
          }
        });
      } catch (e) {
        console.warn("localStorage clear error", e);
      }
    };
    setFamily([]);
    setCases([]);
    setLogs([]);
    setMedicines([]);
    setBabyEvents([]);
    setSecurityPin("");
    setAutoBackupEnabled(false);
    setSelectedMemberId("");
    setSelectedCaseId(null);
    const runClearAndReload = async () => {
      await clearStorage();
      window.location.reload();
    };
    if (showMessage) {
      setDialogConfig({
        title: lang === "zh" ? "\u8CC7\u6599\u5DF2\u5168\u6578\u6E05\u9664" : "All Data Erased",
        message: lang === "zh" ? "\u6240\u6709\u5BB6\u5EAD\u6210\u54E1\u3001\u75C5\u60C5\u7D00\u9304\u3001PIN \u53CA\u8A2D\u5B9A\u5DF2\u5B8C\u5168\u6E05\u9664\u3002\u9801\u9762\u5373\u5C07\u91CD\u65B0\u8F09\u5165\u3002" : "All family members, records, PIN and settings have been cleared. The app will now reload.",
        type: "info",
        onConfirm: () => {
          runClearAndReload();
        }
      });
      clearStorage();
    } else {
      runClearAndReload();
    }
  };
  const handleProtectedReset = () => {
    executeWithPinProtection(() => {
      fullResetApp(true);
    });
  };
  const dueMedCount = useMemo(() => {
    const today = getLocalDateString();
    const activeCaseIds = new Set(cases.filter((c) => c && c.status === "Active").map((c) => c.id));
    let n = 0;
    medicines.forEach((m) => {
      if (!m || m.archived) return;
      if (!activeCaseIds.has(m.caseId)) return;
      n += getTodayDoseSlots(m, today).filter((s) => s.status === "pending").length;
    });
    return n;
  }, [medicines, cases]);
  const activeCaseCount = useMemo(() => cases.filter((c) => c.status === "Active").length, [cases]);
  if (!dbReady) {
    return /* @__PURE__ */ React.createElement("div", { className: "min-h-screen bg-[#FAF5EB] flex items-center justify-center" }, /* @__PURE__ */ React.createElement("div", { className: "text-center space-y-3" }, /* @__PURE__ */ React.createElement(AppLogo, { className: "w-16 h-16 rounded-2xl shadow-md mx-auto animate-pulse" }), /* @__PURE__ */ React.createElement("p", { className: "text-sm font-semibold text-slate-600" }, "FamCare"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-400" }, "Loading\u2026")));
  }
  if (securityPin && !sessionUnlocked) {
    return /* @__PURE__ */ React.createElement(
      LoginScreen,
      {
        correctPin: securityPin,
        lang,
        t,
        onSuccess: () => setSessionUnlocked(true),
        onForgot: () => setShowForgotConfirm(true),
        showForgotConfirm,
        onCancelForgot: () => setShowForgotConfirm(false),
        onConfirmReset: () => {
          setShowForgotConfirm(false);
          fullResetApp(false);
          setSessionUnlocked(true);
        }
      }
    );
  }
  const showMemberSelector = false; // member filter relocated into Cases / Medicines / Case detail pages
  const hasChildcareNav = (family || []).some((m) => {
    const age = typeof getMemberAge === "function" ? getMemberAge(m) : m && m.age;
    return age != null && Number(age) < 19;
  });
  const openChildcareFromNav = () => {
    const target = (family || []).find((m) => {
      const age = typeof getMemberAge === "function" ? getMemberAge(m) : m && m.age;
      return age != null && Number(age) < 19;
    });
    if (!target) return;
    setSelectedMemberId(target.id);
    setDashboardFocus(target.id);
    setSelectedCaseId(null);
    setShowBabyCare(true);
    setBabyCareMemberId(target.id);
    setActiveTab("dashboard");
  };
  return /* @__PURE__ */ React.createElement("div", { className: "min-h-screen bg-[#FAF5EB] text-slate-800 font-sans safe-pb neo-page app-shell" }, /* Floating vertical nav — tablet / PC */
  /* @__PURE__ */ React.createElement("aside", {
    className: "fam-float-nav-v hidden lg:flex fixed z-[70] flex-col items-center",
    style: {
      left: "0",
      top: "0",
      bottom: "0",
      width: "var(--app-rail, 5.5rem)",
      paddingTop: "env(safe-area-inset-top, 0px)",
      paddingBottom: "env(safe-area-inset-bottom, 0px)"
    },
    "aria-label": "Main navigation"
  }, /* @__PURE__ */ React.createElement("div", {
    className: "flex flex-col items-center gap-1 rounded-[1.75rem] bg-white/85 backdrop-blur-2xl border border-white/70 ring-1 ring-sakura-200/60 shadow-[0_10px_40px_rgba(79,56,46,0.16),0_2px_8px_rgba(176,122,98,0.12)] px-1.5 py-2.5 w-[5rem]"
  }, /* @__PURE__ */ React.createElement("div", { className: "mb-1.5 flex flex-col items-center gap-1 px-1" },
    /* @__PURE__ */ React.createElement("span", { className: "text-[9px] font-bold text-slate-500 tracking-tight leading-none" }, "FamCare")
  ), /* @__PURE__ */ React.createElement("nav", { className: "flex flex-col items-stretch gap-1 w-full" }, [
    { id: "dashboard", icon: "Activity", label: t.dashboard },
    ...(hasChildcareNav ? [{ id: "childcare", icon: "HeartPulse", label: lang === "zh" ? "照護" : "Care" }] : []),
    { id: "cases", icon: "FileText", label: t.cases, badge: activeCaseCount },
    { id: "reminders", icon: "Pill", label: t.medicines, badge: dueMedCount },
    { id: "config", icon: "Settings", label: t.settings }
  ].map((item) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: item.id,
      type: "button",
      title: item.label,
      "aria-label": item.label,
      "aria-current": activeTab === item.id && !selectedCaseId ? "page" : void 0,
      onClick: () => {
        if (item.id === "childcare") { openChildcareFromNav(); return; }
        setActiveTab(item.id);
        setSelectedCaseId(null);
        setShowBabyCare(false);
        setBabyCareMemberId(null);
        if (item.id === "dashboard") setDashboardFocus(null);
      },
      className: `relative w-full flex flex-col items-center justify-center gap-0.5 min-h-[3.35rem] rounded-2xl px-1 py-1.5 transition ${(item.id === "childcare" ? showBabyCare : activeTab === item.id && !selectedCaseId && !showBabyCare) ? "bg-[#E7F2EC] text-[#3B3146] shadow-sm" : "text-slate-500 hover:bg-sakura-50/90 hover:text-sakura-700"}`
    },
    /* @__PURE__ */ React.createElement("span", { className: "relative" },
      /* @__PURE__ */ React.createElement(Icon, { name: item.icon, className: "w-5 h-5 shrink-0" }),
      item.badge > 0 && /* @__PURE__ */ React.createElement("span", { className: "absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-sakura-600 text-white text-[9px] font-bold flex items-center justify-center" }, item.badge)
    ),
    /* @__PURE__ */ React.createElement("span", { className: "text-[9px] font-semibold tracking-tight leading-tight text-center max-w-full px-0.5" }, item.label)
  ))), /* @__PURE__ */ React.createElement("div", { className: "mt-1.5 pt-1.5 border-t border-sakura-100/80 w-full flex flex-col items-center gap-1" },
    /* @__PURE__ */ React.createElement("button", {
      type: "button",
      title: lang === "en" ? "中文" : "English",
      "aria-label": "Language",
      onClick: () => setLang(lang === "en" ? "zh" : "en"),
      className: "w-full h-7 rounded-full bg-[#E7F2EC] border border-[#D5C6E0]/40 relative flex items-center px-0.5 transition"
    }, /* @__PURE__ */ React.createElement("span", { className: `absolute left-0.5 w-[calc(50%-2px)] h-6 rounded-full bg-white shadow-sm transition-transform ${lang === "zh" ? "translate-x-full" : ""}` }), /* @__PURE__ */ React.createElement("span", { className: "relative z-10 flex-1 text-center text-[9px] font-bold text-[#3B3146]" }, "EN"), /* @__PURE__ */ React.createElement("span", { className: "relative z-10 flex-1 text-center text-[9px] font-bold text-[#3B3146]" }, "中")),
    /* @__PURE__ */ React.createElement("button", {
      type: "button",
      title: "Temperature unit",
      "aria-label": "Temperature unit",
      onClick: () => setTempUnit(tempUnit === "C" ? "F" : "C"),
      className: "w-full h-7 rounded-full bg-[#E7F2EC] border border-[#D5C6E0]/40 relative flex items-center px-0.5 transition"
    }, /* @__PURE__ */ React.createElement("span", { className: `absolute left-0.5 w-[calc(50%-2px)] h-6 rounded-full bg-white shadow-sm transition-transform ${tempUnit === "F" ? "translate-x-full" : ""}` }), /* @__PURE__ */ React.createElement("span", { className: "relative z-10 flex-1 text-center text-[9px] font-bold text-[#3B3146]" }, "°C"), /* @__PURE__ */ React.createElement("span", { className: "relative z-10 flex-1 text-center text-[9px] font-bold text-[#3B3146]" }, "°F")),
    /* @__PURE__ */ React.createElement("p", { className: "text-[8px] text-slate-400 font-mono pt-0.5" }, APP_VERSION)
  ))), /* @__PURE__ */ React.createElement("div", { className: "app-main-shift min-h-screen flex flex-col" }, /* @__PURE__ */ React.createElement("header", { className: `app-header border-b border-sakura-100 shadow-sm ${showMemberSelector ? "" : "lg:hidden"}` }, /* @__PURE__ */ React.createElement("div", { className: "max-w-6xl lg:max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-2 lg:hidden" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3 min-w-0" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h1", { className: "font-bold text-lg leading-tight text-slate-900" }, t.appTitle), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 truncate" }, t.appSub))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2 shrink-0" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => setLang(lang === "en" ? "zh" : "en"),
      "aria-label": "Language",
      className: "h-8 w-16 rounded-full bg-[#E7F2EC] border border-[#D5C6E0]/50 relative flex items-center px-0.5"
    },
    /* @__PURE__ */ React.createElement("span", { className: `absolute left-0.5 w-[calc(50%-2px)] h-7 rounded-full bg-white shadow-sm transition-transform ${lang === "zh" ? "translate-x-full" : ""}` }),
    /* @__PURE__ */ React.createElement("span", { className: "relative z-10 flex-1 text-center text-[10px] font-bold text-[#3B3146]" }, "EN"),
    /* @__PURE__ */ React.createElement("span", { className: "relative z-10 flex-1 text-center text-[10px] font-bold text-[#3B3146]" }, "中")
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => setTempUnit(tempUnit === "C" ? "F" : "C"),
      "aria-label": "Temperature unit",
      className: "h-8 w-16 rounded-full bg-[#E7F2EC] border border-[#D5C6E0]/50 relative flex items-center px-0.5"
    },
    /* @__PURE__ */ React.createElement("span", { className: `absolute left-0.5 w-[calc(50%-2px)] h-7 rounded-full bg-white shadow-sm transition-transform ${tempUnit === "F" ? "translate-x-full" : ""}` }),
    /* @__PURE__ */ React.createElement("span", { className: "relative z-10 flex-1 text-center text-[10px] font-bold text-[#3B3146]" }, "°C"),
    /* @__PURE__ */ React.createElement("span", { className: "relative z-10 flex-1 text-center text-[10px] font-bold text-[#3B3146]" }, "°F")
  ))), showMemberSelector && /* @__PURE__ */ React.createElement("div", { className: "bg-white/95 backdrop-blur-sm border-b border-sakura-100 px-4 py-2.5" }, /* @__PURE__ */ React.createElement("div", { className: "max-w-6xl lg:max-w-7xl mx-auto flex items-center justify-between" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2 overflow-x-auto py-0.5 no-scrollbar w-full" }, family && family.map((mem) => {
    const isSelected = mem.id === selectedMemberId;
    const activeCount = cases.filter((c) => c.memberId === mem.id && c.status === "Active").length;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: mem.id,
        onClick: () => {
          setSelectedMemberId(mem.id);
          setSelectedCaseId(null);
        },
        className: `relative flex items-center space-x-2 px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition ${isSelected ? "bg-[#D5C6E0] text-white shadow-md ring-2 ring-sakura-200 ring-offset-1" : "bg-white text-slate-600 hover:bg-sakura-50 border border-sakura-100 shadow-sm"}`
      },
      /* @__PURE__ */ React.createElement("div", { className: `w-6 h-6 rounded-full ${mem.avatarBg || "bg-sakura-500"} flex items-center justify-center text-sm leading-none shadow-sm` }, mem.avatarEmoji || "\u{1F9D1}"),
      /* @__PURE__ */ React.createElement("span", null, mem.name || "Member"),
      activeCount > 0 && /* @__PURE__ */ React.createElement("span", { className: `min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center ${isSelected ? "bg-sakura-500 text-white" : "bg-sakura-500 text-white"}`, title: lang === "zh" ? `${activeCount} \u500B\u6D3B\u8E8D\u500B\u6848` : `${activeCount} active case(s)` }, activeCount)
    );
  }), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => {
        setEditingMember(null);
        setIsAddMemberOpen(true);
      },
      className: "flex items-center space-x-1 px-3 py-1.5 rounded-full text-xs font-medium bg-white text-sakura-600 border border-dashed border-blue-300 hover:bg-blue-50 whitespace-nowrap"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-3.5 h-3.5" }),
    /* @__PURE__ */ React.createElement("span", null, t.addMember)
  ))))), showInstallGuide && /* @__PURE__ */ React.createElement("div", {
    className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[9000] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop",
    onClick: () => setShowInstallGuide(false)
  }, /* @__PURE__ */ React.createElement("div", {
    className: "rounded-t-3xl sm:rounded-2xl max-w-md w-full modal-sheet p-5 space-y-4",
    onClick: (e) => e.stopPropagation()
  }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start gap-3" }, /* @__PURE__ */ React.createElement("img", {
    src: "./icon-192.png",
    alt: "FamCare",
    className: "w-12 h-12 rounded-xl shadow-sm shrink-0 object-cover"
  }), /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex-1" }, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-bold text-slate-900" }, lang === "zh" ? "安裝 FamCare 至主畫面" : "Install FamCare on your home screen"), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 mt-0.5 leading-snug" }, lang === "zh" ? "安裝後可像一般應用一樣離線開啟，並在書籤／主畫面顯示愛心圖示。" : "After install you can open it offline like a normal app, with the care icon on your home screen and bookmarks."))), /* @__PURE__ */ React.createElement("div", { className: "space-y-2.5 text-[12px] text-slate-700 leading-relaxed" }, /* @__PURE__ */ React.createElement("p", { className: "font-semibold text-slate-800" }, lang === "zh" ? "iPhone / iPad（Safari）" : "iPhone / iPad (Safari)"), /* @__PURE__ */ React.createElement("ol", { className: "list-decimal pl-4 space-y-1 text-slate-600" }, /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "點底部（或頂部）的「分享」按鈕 □↑" : "Tap the Share button □↑ at the bottom (or top)"), /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "向下滑動選單，選擇「加入主畫面」" : "Scroll the menu and choose Add to Home Screen"), /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "確認名稱後按「加入」" : "Confirm the name, then tap Add")), /* @__PURE__ */ React.createElement("p", { className: "font-semibold text-slate-800 pt-1" }, lang === "zh" ? "Android（Chrome 等）" : "Android (Chrome and similar)"), /* @__PURE__ */ React.createElement("ol", { className: "list-decimal pl-4 space-y-1 text-slate-600" }, /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "點瀏覽器右上角「⋮」選單" : "Tap the browser menu ⋮"), /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "選擇「安裝應用程式」或「加到主畫面」" : "Choose Install app or Add to Home screen"), /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "依畫面提示完成安裝" : "Follow the on-screen prompts to finish")), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 bg-[#FAF5EB] border border-[#D5C6E0] rounded-xl px-3 py-2" }, lang === "zh" ? "提示：必須以 https 或本機伺服器開啟；純 file:// 檔案模式通常無法安裝。" : "Note: Open via https (or a local server). Opening as a raw file:// page usually cannot install.")), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 pt-1" }, deferredInstall ? /* @__PURE__ */ React.createElement("button", {
    type: "button",
    className: "flex-1 min-h-[44px] rounded-xl bg-[#D5C6E0] text-white text-xs font-semibold",
    onClick: async () => {
      try {
        deferredInstall.prompt();
        const choice = await deferredInstall.userChoice;
        if (choice && choice.outcome === "accepted") {
          setInstallStatus("installed");
          setShowInstallGuide(false);
          showToast(lang === "zh" ? "已開始安裝" : "Install started");
        }
      } catch (e) {}
      setDeferredInstall(null);
    }
  }, lang === "zh" ? "使用系統安裝提示" : "Use system install prompt") : null, /* @__PURE__ */ React.createElement("button", {
    type: "button",
    className: "flex-1 min-h-[44px] rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white",
    onClick: () => setShowInstallGuide(false)
  }, lang === "zh" ? "知道了" : "Got it")))),
toastMessage && /* @__PURE__ */ React.createElement(
    "div",
    {
      className: "toast-undo",
      role: "status",
      "aria-live": "polite"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "CheckCircle2", className: "w-4 h-4 text-sakura-500 shrink-0" }),
    /* @__PURE__ */ React.createElement("span", { className: "leading-snug flex-1" }, toastMessage),
    toastUndo && toastUndo.onUndo ? /* @__PURE__ */ React.createElement("button", {
      type: "button",
      onClick: () => {
        try { toastUndo.onUndo(); } catch (_) {}
        setToastMessage(null);
        setToastUndo(null);
        if (toastTimerRef.current) { clearTimeout(toastTimerRef.current); toastTimerRef.current = null; }
      }
    }, lang === "zh" ? "復原" : "Undo") : null
  ), previewImage && /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-950/90 z-[70] flex items-center justify-center p-4", onClick: () => setPreviewImage(null) }, /* @__PURE__ */ React.createElement("div", { className: "relative max-w-3xl max-h-[90vh] overflow-hidden rounded-2xl" }, /* @__PURE__ */ React.createElement("img", { src: previewImage, alt: "Enlarged medical document", className: "max-w-full max-h-[85vh] object-contain rounded-xl" }), /* @__PURE__ */ React.createElement("button", { onClick: () => setPreviewImage(null), className: "absolute top-3 right-3 bg-slate-900/80 text-white p-2 rounded-full hover:bg-slate-800" }, /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-5 h-5" })))), /* @__PURE__ */ React.createElement("main", { className: "app-content w-full flex-1" }, !showBabyCare && activeTab === "dashboard" && showDashboardTip && /* @__PURE__ */ React.createElement("div", { className: "rounded-2xl border border-sakura-200 bg-gradient-to-r from-sakura-50 via-white to-sakura-50/70 p-3.5 flex items-start gap-3 shadow-sm mb-4" }, /* @__PURE__ */ React.createElement("div", { className: "w-10 h-10 rounded-xl bg-sakura-100 text-sakura-600 flex items-center justify-center shrink-0 text-lg" }, "\u{1F4A1}"), /* @__PURE__ */ React.createElement("div", { className: "flex-1 min-w-0" }, /* @__PURE__ */ React.createElement("p", { className: "text-xs font-semibold text-slate-800" }, lang === "zh" ? "\u4F7F\u7528\u63D0\u793A\u8207\u5C0E\u89BD" : "User Guide & Tips"), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 mt-0.5 leading-relaxed" }, lang === "zh" ? "\u60F3\u4E86\u89E3\u65B0\u529F\u80FD\u6216\u64CD\u4F5C\u6280\u5DE7\uFF1F\u53EF\u96A8\u6642\u524D\u5F80\u300C\u7CFB\u7D71\u8A2D\u5B9A\u300D\u4E2D\u7684\u4F7F\u7528\u8AAA\u660E\u67E5\u770B\u5B8C\u6574\u5C0E\u89BD\u6559\u5B78\u3002" : "Looking for a walkthrough of features and updates? Check out the user manual and guides in Settings."), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => {
        setSelectedCaseId(null);
        setDashboardFocus(null);
        setActiveTab("config");
      },
      className: "mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-sakura-700 hover:text-sakura-800 underline underline-offset-2"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "Settings", className: "w-3.5 h-3.5" }),
    /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "\u524D\u5F80\u8A2D\u5B9A\u67E5\u770B\u5C0E\u89BD" : "Go to Settings for guides")
  )), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: dismissDashboardTip,
      className: "text-slate-400 hover:text-slate-600 min-h-[44px] min-w-[44px] flex items-center justify-center -mr-1 -mt-1",
      "aria-label": "Dismiss"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-4 h-4" })
  )), selectedCaseId && currentCase ? /* @__PURE__ */ React.createElement(
    CaseDetailView,
    {
      caseItem: currentCase,
      logs: logs.filter((l) => l.caseId === selectedCaseId),
      medicines: medicines.filter((m) => m.caseId === selectedCaseId),
      member: currentMember,
      family,
      cases,
      onSelectMember: (id) => {
        setSelectedMemberId(id);
        setSelectedCaseId(null);
        setDashboardFocus(id);
      },
      onBack: () => setSelectedCaseId(null),
      onOpenAddLog: () => {
        setEditingLog(null);
        setIsAddLogOpen(true);
      },
      onEditLog: (logObj) => {
        setEditingLog(logObj);
        setIsAddLogOpen(true);
      },
      onDeleteLog: (logId) => {
        executeWithPinProtection(() => {
          const removed = logs.find((l) => l.id === logId) || null;
          const updatedLogs = logs.filter((l) => l.id !== logId);
          setLogs(updatedLogs);
          showToast(lang === "zh" ? "\u7D00\u9304\u5DF2\u522A\u9664" : "Log entry deleted", {
            onUndo: () => {
              if (removed) setLogs((prev) => prev.some((l) => l.id === removed.id) ? prev : [...prev, removed]);
            }
          });
        });
      },
      onOpenAddMed: () => {
        setEditingMed(null);
        setIsAddMedOpen(true);
      },
      onEditMed: (medObj) => {
        setEditingMed(medObj);
        setIsAddMedOpen(true);
      },
      onDeleteMed: (medId) => {
        executeWithPinProtection(() => {
          const updatedMeds = medicines.filter((m) => m.id !== medId);
          setMedicines(updatedMeds);
          showToast(lang === "zh" ? "\u8655\u65B9\u85E5\u7269\u5DF2\u522A\u9664" : "Medicine deleted");
        });
      },
      onEditCase: (cObj) => {
        setEditingCase(cObj);
        setIsAddCaseOpen(true);
      },
      onOpenReport: () => setIsReportModalOpen(true),
      onOpenAddVisit: () => {
        setEditingVisit(null);
        setIsAddVisitOpen(true);
      },
      onEditVisit: (v) => {
        setEditingVisit(v);
        setIsAddVisitOpen(true);
      },
      onDeleteVisit: (visitId) => {
        executeWithPinProtection(() => {
          setCases((prev) => prev.map((c) => c.id !== selectedCaseId ? c : { ...c, visits: (c.visits || []).filter((v) => v.id !== visitId) }));
          showToast(lang === "zh" ? "\u8A3A\u75C7\u7D00\u9304\u5DF2\u522A\u9664" : "Visit deleted");
        });
      },
      onRecordIntake: handleToggleIntake,
      onSkipMed: handleSkipMed,
      onDoseAction: handleDoseAction,
      onPreviewImage: setPreviewImage,
      
      onTogglePinCase: (caseId) => {
        setCases((prev) => {
          const target = prev.find((c) => c.id === caseId);
          if (!target) return prev;
          if (!target.pinned && !canPinMoreCases(prev, caseId)) {
            showToast(lang === "zh" ? "最多只能釘選 3 個個案" : "You can pin up to 3 cases only");
            return prev;
          }
          return prev.map((c) => c.id === caseId ? { ...c, pinned: !c.pinned, pinnedAt: !c.pinned ? Date.now() : null } : c);
        });
      },
      onUpdateCaseStatus: (st) => {
        const targetId = selectedCaseId;
        setCases((prev) => prev.map((c) => c.id === targetId ? {
          ...c,
          status: st,
          recoveredAt: st === "Recovered" ? (/* @__PURE__ */ new Date()).toISOString() : st === "Active" ? null : c.recoveredAt || null
        } : c));
        // When recovered: archive linked medicines so they stop all reminders/due counts.
        // When reopened to Active: restore those medicines to active (un-archive).
        if (st === "Recovered") {
          setMedicines((prev) => prev.map((m) => m.caseId === targetId ? { ...m, archived: true, archivedReason: "case_recovered" } : m));
          showToast(lang === "zh" ? "已標示康復，相關藥物已封存並停止提醒" : "Marked recovered — linked medicines archived, reminders stopped");
        } else if (st === "Active") {
          setMedicines((prev) => prev.map((m) => m.caseId === targetId && m.archivedReason === "case_recovered" ? { ...m, archived: false, archivedReason: null } : m));
          showToast(lang === "zh" ? `狀態已更新為 ${st}` : `Status updated to ${st}`);
        } else {
          showToast(lang === "zh" ? `狀態已更新為 ${st}` : `Status updated to ${st}`);
        }
      },
      onDeleteCase: () => {
        executeWithPinProtection(() => {
          const targetCaseId = selectedCaseId;
          setCases((prev) => prev.filter((c) => c.id !== targetCaseId));
          setLogs((prev) => prev.filter((l) => l.caseId !== targetCaseId));
          setMedicines((prev) => prev.filter((m) => m.caseId !== targetCaseId));
          setSelectedCaseId(null);
          setDialogConfig({
            title: lang === "zh" ? "\u5DF2\u522A\u9664" : "Deleted",
            message: lang === "zh" ? "\u500B\u6848\u8A18\u9304\u5DF2\u6210\u529F\u522A\u9664\u3002" : "Case record deleted.",
            type: "info"
          });
        });
      },
      formatTemp,
      t,
      lang
    }
  ) : /* @__PURE__ */ React.createElement(React.Fragment, null, showBabyCare && babyCareMemberId && /* @__PURE__ */ React.createElement(
    BabyCareView,
    {
      member: family.find((f) => f.id === babyCareMemberId) || currentMember,
      events: babyEvents,
      family,
      showChildcareTip,
      onDismissChildcareTip: dismissChildcareTip,
      onGoToSettings: () => {
        setShowBabyCare(false);
        setBabyCareMemberId(null);
        setSelectedCaseId(null);
        setActiveTab("config");
      },
      onSelectMember: (id) => {
        setBabyCareMemberId(id);
        setSelectedMemberId(id);
        setDashboardFocus(id);
      },
      onBack: () => {
        setShowBabyCare(false);
        setBabyCareMemberId(null);
      },
      onSave: handleSaveBabyEvent,
      onDelete: handleDeleteBabyEvent,
      logs,
      cases,
      formatTemp,
      t,
      lang,
      vaccines,
      moods,
      onSaveVaccine: handleSaveVaccine,
      onDeleteVaccine: handleDeleteVaccine,
      onSaveMood: handleSaveMood,
      onDeleteMood: handleDeleteMood
    }
  ), !showBabyCare && activeTab === "dashboard" && !dashboardFocus && /* @__PURE__ */ React.createElement(
    FamilyOverview,
    {
      family,
      cases,
      medicines,
      logs,
      babyEvents,
      lastDataModified,
      homeFocus,
      onHomeFocusChange: updateHomeFocus,
      onOpenMember: (id) => {
        setSelectedMemberId(id);
        setDashboardFocus(id);
      },
      onOpenAddMember: () => {
        setEditingMember(null);
        setIsAddMemberOpen(true);
      },
      onOpenBabyCare: (id) => openBabyCare(id),
      onRecordIntake: handleToggleIntake,
      onSkipMed: handleSkipMed,
      onDoseAction: handleDoseAction,
      formatTemp,
      t,
      lang
    }
  ), !showBabyCare && activeTab === "dashboard" && dashboardFocus && /* @__PURE__ */ React.createElement(
    DashboardView,
    {
      member: family.find((f) => f.id === dashboardFocus) || currentMember,
      memberCases: cases.filter((c) => c.memberId === dashboardFocus),
      activeCases: cases.filter((c) => c.memberId === dashboardFocus && c.status === "Active"),
      memberMeds: medicines.filter((m) => { const cs = cases.filter((c) => c.memberId === dashboardFocus); const ids = cs.filter((c) => c.status === "Active").map((c) => c.id); return ids.includes(m.caseId) && !m.archived && !isMedInactive(m); }),
      cases,
      logs,
      babyEvents,
      family,
      onSelectMember: (id) => {
        setSelectedMemberId(id);
        setDashboardFocus(id);
        setSelectedCaseId(null);
      },
      onBackToFamily: () => setDashboardFocus(null),
      onSelectCase: setSelectedCaseId,
      onOpenCreateCase: () => {
        const mid = dashboardFocus || selectedMemberId;
        if (mid) setSelectedMemberId(mid);
        setEditingCase(null);
        setIsAddCaseOpen(true);
      },
      onOpenAddMember: () => {
        setEditingMember(null);
        setIsAddMemberOpen(true);
      },
      onOpenMemberProfile: (mem) => setViewingProfileMember(mem),
      onOpenBabyCare: () => openBabyCare(dashboardFocus),
      onSaveBabyEvent: handleSaveBabyEvent,
      onDeleteBabyEvent: handleDeleteBabyEvent,
      onRecordIntake: handleToggleIntake,
      onSkipMed: handleSkipMed,
      onDoseAction: handleDoseAction,
      formatTemp,
      t,
      lang
    }
  ), !showBabyCare && activeTab === "cases" && /* @__PURE__ */ React.createElement(
    CasesListView,
    {
      member: currentMember,
      cases: memberCases,
      logs,
      family,
      onSelectMember: (id) => {
        setSelectedMemberId(id);
        setSelectedCaseId(null);
        setDashboardFocus(id);
      },
      onSelectCase: setSelectedCaseId,
      onTogglePinCase: (caseId) => {
        setCases((prev) => {
          const target = prev.find((c) => c.id === caseId);
          if (!target) return prev;
          if (!target.pinned && !canPinMoreCases(prev, caseId)) {
            showToast(lang === "zh" ? "最多只能釘選 3 個個案" : "You can pin up to 3 cases only");
            return prev;
          }
          return prev.map((c) => c.id === caseId ? { ...c, pinned: !c.pinned, pinnedAt: !c.pinned ? Date.now() : null } : c);
        });
      },
      onOpenCreateCase: () => {
        if (!currentMember) {
          setEditingMember(null);
          setIsAddMemberOpen(true);
        } else {
          setEditingCase(null);
          setIsAddCaseOpen(true);
        }
      },
      onOpenAddMember: () => {
        setEditingMember(null);
        setIsAddMemberOpen(true);
      },
      formatTemp,
      t,
      lang
    }
  ), !showBabyCare && activeTab === "reminders" && /* @__PURE__ */ React.createElement(
    RemindersView,
    {
      member: currentMember,
      memberMeds,
      cases: memberCases,
      family,
      onSelectMember: (id) => {
        setSelectedMemberId(id);
        setSelectedCaseId(null);
        setDashboardFocus(id);
      },
      onRecordIntake: handleToggleIntake,
      onSkipMed: handleSkipMed,
      onDoseAction: handleDoseAction,
      onToggleArchive: (med) => {
        setMedicines((prev) => prev.map((m) => m.id === med.id ? { ...m, archived: !m.archived } : m));
        showToast(med.archived ? lang === "zh" ? "\u5DF2\u9084\u539F\u70BA\u9032\u884C\u4E2D" : "Restored to active" : lang === "zh" ? "\u5DF2\u6A19\u8A18\u70BA\u5DF2\u7D50\u675F" : "Marked as archived");
      },
      onOpenAddMed: () => {
        if (!currentMember) {
          setEditingMember(null);
          setIsAddMemberOpen(true);
          return;
        }
        if (activeCases.length === 0) {
          showToast(lang === "zh" ? "\u8ACB\u5148\u65B0\u589E\u4E00\u500B\u60A3\u75C5\u500B\u6848\uFF01" : "Please create an active sickness case first!");
          setEditingCase(null);
          setIsAddCaseOpen(true);
        } else {
          setAddMedCaseId(activeCases[0].id);
          setEditingMed(null);
          setIsAddMedOpen(true);
        }
      },
      onOpenAddMember: () => {
        setEditingMember(null);
        setIsAddMemberOpen(true);
      },
      onEditMed: (medObj) => {
        setEditingMed(medObj);
        setIsAddMedOpen(true);
      },
      onDeleteMed: (medId) => {
        executeWithPinProtection(() => {
          setMedicines(medicines.filter((m) => m.id !== medId));
          showToast(lang === "zh" ? "\u8655\u65B9\u85E5\u7269\u5DF2\u522A\u9664" : "Medicine deleted");
        });
      },
      t,
      lang
    }
  ), !showBabyCare && activeTab === "config" && /* @__PURE__ */ React.createElement(
    ConfigView,
    {
      family,
      cases,
      logs,
      medicines,
      babyEvents,
      securityPin,
      autoBackupEnabled,
      onToggleAutoBackup: (val) => {
        setAutoBackupEnabled(val);
        idbSet("fam_health_autobackup", !!val);
        showToast(
          val ? lang === "zh" ? "\u5DF2\u958B\u555F\u65B0\u589E\u7D00\u9304\u6642\u81EA\u52D5\u4E0B\u8F09\u5099\u4EFD" : "Auto-file download backup enabled!" : lang === "zh" ? "\u5DF2\u95DC\u9589\u81EA\u52D5\u4E0B\u8F09\u5099\u4EFD" : "Auto-file download backup disabled."
        );
      },
      onExport: handleProtectedExport,
      onImport: handleProtectedImport,
      onReset: handleProtectedReset,
      onOpenPinSetup: () => setIsPinSetupOpen(true),
      onOpenSetupWizard: () => {
        setOnboardStep("welcome");
        setShowOnboarding(true);
      },
      onOpenAddMember: () => {
        setEditingMember(null);
        setIsAddMemberOpen(true);
      },
      onOpenMemberProfile: (mem) => setViewingProfileMember(mem),
      onEditMember: (mem) => {
        setEditingMember(mem);
        setIsAddMemberOpen(true);
      },
      appVersion: APP_VERSION,
      releaseDate: APP_RELEASE_DATE,
      buildId: APP_BUILD_ID,
      updateStatus,
      availableVersion,
      onCheckUpdates: () => checkForUpdates(false),
      onApplyUpdate: handleApplyUpdate,
      autoCheckUpdates,
      onToggleAutoCheck: (val) => {
        setAutoCheckUpdates(val);
        idbSet("fam_health_autocheck", !!val);
      },
      onNotify: showToast,
      onOpenAppTutorial: openAppTutorial,
      onInstallApp: handleInstallApp,
      installStatus,
      canInstall: !!deferredInstall || installStatus === "ios" || installStatus === "available",
      onOpenBabyTutorial: openBabyTutorial,
      fontScale,
      onFontScaleChange: (v) => {
        const next = v === "big" || v === "large" ? v : "standard";
        setFontScale(next);
        try {
          document.documentElement.setAttribute("data-font", next);
        } catch (_) {
        }
        idbSet("fam_health_font_scale", next);
      },
      t,
      lang,
      medicines,
      notifEnabled,
      onToggleNotif: (val) => {
        setNotifEnabled(!!val);
        idbSet("fam_health_notif_enabled", !!val);
        showToast(
          val
            ? (lang === "zh" ? "本機用藥提醒已開啟（應用程式開啟時）" : "Local medicine reminders on (while app is open)")
            : (lang === "zh" ? "本機提醒已關閉" : "Local reminders off")
        );
      }
    }
  )))), /* Floating bottom navigation (mobile / tablet) */
  /* @__PURE__ */ React.createElement("nav", {
    className: "fam-float-nav fixed z-[70] lg:hidden left-1/2 -translate-x-1/2",
    style: {
      width: "min(calc(100% - 1.75rem), 22.5rem)",
      bottom: "max(0.85rem, env(safe-area-inset-bottom, 0px))"
    },
    "aria-label": lang === "zh" ? "\u4E3B\u5C0E\u822A" : "Main navigation"
  }, /* @__PURE__ */ React.createElement("div", {
    className: "flex items-center justify-between gap-0.5 rounded-[1.75rem] bg-white/85 backdrop-blur-2xl border border-white/70 ring-1 ring-sakura-200/60 shadow-[0_10px_40px_rgba(79,56,46,0.16),0_2px_8px_rgba(176,122,98,0.12)] px-1.5 py-1.5"
  }, /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => {
        setActiveTab("dashboard");
        setSelectedCaseId(null);
        setDashboardFocus(null);
        setShowBabyCare(false);
        setBabyCareMemberId(null);
      },
      className: `flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-2xl transition ${activeTab === "dashboard" && !selectedCaseId && !showBabyCare ? "bg-[#E7F2EC] text-[#3B3146] shadow-sm" : "text-slate-500 hover:bg-sakura-50/80"}`
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "Activity", className: "w-5 h-5" }),
    /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-semibold tracking-tight" }, t.dashboard)
  ), hasChildcareNav && /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: openChildcareFromNav,
      className: `flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-2xl transition ${showBabyCare ? "bg-[#E7F2EC] text-[#3B3146] shadow-sm" : "text-slate-500 hover:bg-sakura-50/80"}`
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "HeartPulse", className: "w-5 h-5" }),
    /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-semibold tracking-tight" }, lang === "zh" ? "照護" : "Care")
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => {
        setActiveTab("cases");
        setSelectedCaseId(null);
        setShowBabyCare(false);
        setBabyCareMemberId(null);
      },
      className: `flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-2xl transition relative ${activeTab === "cases" && !selectedCaseId ? "bg-[#E7F2EC] text-[#3B3146] shadow-sm" : "text-slate-500 hover:bg-sakura-50/80"}`
    },
    /* @__PURE__ */ React.createElement("span", { className: "relative" }, /* @__PURE__ */ React.createElement(Icon, { name: "FileText", className: "w-5 h-5" }), activeCaseCount > 0 && /* @__PURE__ */ React.createElement("span", { className: "absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-sakura-500 text-white text-[9px] font-bold flex items-center justify-center" }, activeCaseCount)),
    /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-semibold tracking-tight" }, t.cases)
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => {
        setActiveTab("reminders");
        setSelectedCaseId(null);
        setShowBabyCare(false);
        setBabyCareMemberId(null);
      },
      className: `flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-2xl transition relative ${activeTab === "reminders" && !selectedCaseId ? "bg-[#E7F2EC] text-[#3B3146] shadow-sm" : "text-slate-500 hover:bg-sakura-50/80"}`
    },
    /* @__PURE__ */ React.createElement("span", { className: "relative" }, /* @__PURE__ */ React.createElement(Icon, { name: "Pill", className: "w-5 h-5" }), dueMedCount > 0 && /* @__PURE__ */ React.createElement("span", { className: "absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-sakura-500 text-white text-[9px] font-bold flex items-center justify-center" }, dueMedCount)),
    /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-semibold tracking-tight" }, t.medicines || t.medicine || "Meds")
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => {
        setActiveTab("config");
        setSelectedCaseId(null);
        setShowBabyCare(false);
        setBabyCareMemberId(null);
      },
      className: `flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-2xl transition ${activeTab === "config" && !selectedCaseId ? "bg-[#E7F2EC] text-[#3B3146] shadow-sm" : "text-slate-500 hover:bg-sakura-50/80"}`
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "Settings", className: "w-5 h-5" }),
    /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-semibold tracking-tight" }, t.settings)
  ))), (isAddCaseOpen || editingCase) && /* @__PURE__ */ React.createElement(
    AddCaseModal,
    {
      member: (family.find((f) => f.id === selectedMemberId) || currentMember),
      caseToEdit: editingCase,
      onClose: () => {
        setIsAddCaseOpen(false);
        setEditingCase(null);
      },
      onSave: (savedCase) => {
        if (editingCase) {
          const updatedCases = cases.map((c) => c.id === savedCase.id ? savedCase : c);
          setCases(updatedCases);
          showToast(lang === "zh" ? "\u500B\u6848\u8CC7\u6599\u5DF2\u66F4\u65B0\uFF01" : "Case updated!");
          triggerAutoFileBackup(updatedCases, null, null);
        } else {
          const updatedCases = [savedCase, ...cases];
          setCases(updatedCases);
          setSelectedCaseId(savedCase.id);
          showToast(lang === "zh" ? "\u65B0\u75C5\u60C5\u7D00\u9304\u5DF2\u5EFA\u7ACB\uFF01" : "New case logged!");
          triggerAutoFileBackup(updatedCases, null, null);
        }
        setIsAddCaseOpen(false);
        setEditingCase(null);
      },
      t,
      lang
    }
  ), (isAddLogOpen || editingLog) && (selectedCaseId || (editingLog == null ? void 0 : editingLog.caseId)) && /* @__PURE__ */ React.createElement(
    AddLogModal,
    {
      key: editingLog ? editingLog.id : "log-new",
      caseId: editingLog ? editingLog.caseId : selectedCaseId,
      logToEdit: editingLog,
      onClose: () => {
        setIsAddLogOpen(false);
        setEditingLog(null);
      },
      onSave: (savedLog) => {
        let updatedLogs;
        if (editingLog) {
          updatedLogs = logs.map((l) => l.id === savedLog.id ? savedLog : l);
          showToast(lang === "zh" ? "\u7D00\u9304\u5DF2\u66F4\u65B0\uFF01" : "Log updated!");
        } else {
          updatedLogs = [savedLog, ...logs];
          showToast(lang === "zh" ? "\u75C7\u72C0\uFF0F\u9AD4\u6EAB\u5DF2\u8A18\u9304\uFF01" : "Entry logged!");
        }
        setLogs(updatedLogs);
        setIsAddLogOpen(false);
        setEditingLog(null);
        triggerAutoFileBackup(null, updatedLogs, null);
      },
      tempUnit,
      t,
      lang
    }
  ), (isAddMedOpen || editingMed) && ((editingMed == null ? void 0 : editingMed.caseId) || addMedCaseId || selectedCaseId) && /* @__PURE__ */ React.createElement(
    AddMultiMedModal,
    {
      key: editingMed ? editingMed.id : "med-new",
      caseId: editingMed ? editingMed.caseId : addMedCaseId || selectedCaseId,
      medToEdit: editingMed,
      onClose: () => {
        setIsAddMedOpen(false);
        setAddMedCaseId(null);
        setEditingMed(null);
      },
      onSaveBatch: (newMeds) => {
        if (editingMed) {
          const updatedMeds = medicines.map((m) => m.id === newMeds[0].id ? newMeds[0] : m);
          setMedicines(updatedMeds);
          showToast(lang === "zh" ? "\u8655\u65B9\u85E5\u7269\u5DF2\u66F4\u65B0\uFF01" : "Medicine updated!");
          triggerAutoFileBackup(null, null, updatedMeds);
        } else {
          const updatedMeds = [...newMeds, ...medicines];
          setMedicines(updatedMeds);
          showToast(lang === "zh" ? "\u8655\u65B9\u85E5\u7269\u5DF2\u65B0\u589E\uFF01" : "Medicines added!");
          triggerAutoFileBackup(null, null, updatedMeds);
        }
        setIsAddMedOpen(false);
        setAddMedCaseId(null);
        setEditingMed(null);
      },
      t,
      lang
    }
  ), (isAddMemberOpen || editingMember) && /* @__PURE__ */ React.createElement(
    AddEditMemberModal,
    {
      memberToEdit: editingMember,
      onClose: () => {
        setIsAddMemberOpen(false);
        setEditingMember(null);
      },
      onSave: (savedMem) => {
        let updatedFamily;
        if (editingMember) {
          updatedFamily = family.map((f) => f.id === savedMem.id ? savedMem : f);
          showToast(lang === "zh" ? "\u6210\u54E1\u5065\u5EB7\u6A94\u6848\u5DF2\u66F4\u65B0\uFF01" : "Member profile updated!");
        } else {
          updatedFamily = [...family, savedMem];
          setSelectedMemberId(savedMem.id);
          showToast(lang === "zh" ? `\u5DF2\u65B0\u589E\u5BB6\u5EAD\u6210\u54E1 ${savedMem.name}` : `Member ${savedMem.name} added!`);
        }
        setFamily(updatedFamily);
        setIsAddMemberOpen(false);
        setEditingMember(null);
      },
      t,
      lang
    }
  ), viewingProfileMember && /* @__PURE__ */ React.createElement(
    MemberProfileModal,
    {
      member: viewingProfileMember,
      onClose: () => setViewingProfileMember(null),
      onEditMember: (mem) => {
        executeWithPinProtection(() => {
          setViewingProfileMember(null);
          setEditingMember(mem);
          setIsAddMemberOpen(true);
        });
      },
      onDeleteMember: (memOrId) => {
        const memId = memOrId && typeof memOrId === "object" ? memOrId.id : memOrId;
        if (!memId) return;
        const memName = memOrId && typeof memOrId === "object" ? (memOrId.name || "") : "";
        const label = memName || String(memId);
        setDialogConfig({
          title: lang === "zh" ? "刪除成員" : "Delete member",
          message: lang === "zh"
            ? "確定刪除成員「" + label + "」？\n相關個案、紀錄、藥物與兒童照護資料也會一併移除。"
            : "Delete member \"" + label + "\"?\nRelated cases, logs, medicines and childcare data will also be removed.",
          type: "confirm",
          onConfirm: () => {
            setDialogConfig(null);
            executeWithPinProtection(() => {
              const memberCaseIds = cases.filter((c) => c.memberId === memId).map((c) => c.id);
              const updated = family.filter((f) => f.id !== memId);
              setFamily(updated);
              setCases((prev) => prev.filter((c) => c.memberId !== memId));
              setLogs((prev) => prev.filter((l) => l.memberId !== memId && !memberCaseIds.includes(l.caseId)));
              setMedicines((prev) => prev.filter((m) => m.memberId !== memId && !memberCaseIds.includes(m.caseId)));
              setBabyEvents((prev) => prev.filter((e) => e.memberId !== memId));
              if (dashboardFocus === memId) setDashboardFocus(null);
              if (selectedCaseId && memberCaseIds.includes(selectedCaseId)) setSelectedCaseId(null);
              if (updated.length > 0) setSelectedMemberId(updated[0].id);
              else setSelectedMemberId("");
              setViewingProfileMember(null);
              showToast(lang === "zh" ? "\u5DF2\u522A\u9664\u6210\u54E1\u6A94\u6848" : "Member deleted");
            });
          }
        });
      },
      t,
      lang
    }
  ), isReportModalOpen && selectedCaseId && /* @__PURE__ */ React.createElement(
    ReportModal,
    {
      caseId: selectedCaseId,
      generateReportText,
      onClose: () => setIsReportModalOpen(false),
      showToast,
      t,
      lang
    }
  ), isAddVisitOpen && selectedCaseId && /* @__PURE__ */ React.createElement(
    AddVisitModal,
    {
      key: editingVisit ? editingVisit.id : "visit-new",
      caseId: selectedCaseId,
      visitToEdit: editingVisit,
      onClose: () => {
        setIsAddVisitOpen(false);
        setEditingVisit(null);
      },
      onSave: (visit) => {
        const isEdit = !!(editingVisit && editingVisit.id);
        setCases((prev) => prev.map((c) => {
          if (c.id !== selectedCaseId) return c;
          let visits = [...c.visits || []];
          if (isEdit) visits = visits.map((v) => v.id === visit.id ? visit : v);
          else visits = [...visits, visit];
          return { ...c, visits, doctorComments: c.doctorComments || visit.advice };
        }));
        setIsAddVisitOpen(false);
        setEditingVisit(null);
        showToast(isEdit ? lang === "zh" ? "\u8A3A\u75C7\u5DF2\u66F4\u65B0" : "Visit updated" : lang === "zh" ? "\u8A3A\u75C7\u7D00\u9304\u5DF2\u65B0\u589E" : "Visit recorded");
        if (!isEdit) {
          setDialogConfig({
            title: lang === "zh" ? "\u66F4\u65B0\u85E5\u7269\uFF1F" : "Update medicines?",
            message: lang === "zh" ? "\u8A3A\u75C7\u5F8C\u5E38\u6703\u6539\u85E5\u6216\u52A0\u85E5\u3002\u8981\u73FE\u5728\u65B0\u589E / \u7DE8\u8F2F\u6B64\u500B\u6848\u7684\u8655\u65B9\u85E5\u7269\u55CE\uFF1F" : "After a visit you may need new or changed medicines. Add or edit prescriptions for this case now?",
            type: "confirm",
            onConfirm: () => {
              setDialogConfig(null);
              setIsAddMedOpen(true);
            }
          });
        }
      },
      t,
      lang
    }
  ), isPinSetupOpen && /* @__PURE__ */ React.createElement(
    PinSetupModal,
    {
      securityPin,
      onClose: () => setIsPinSetupOpen(false),
      onSavePin: (newPin) => {
        setSecurityPin(newPin);
        setIsPinSetupOpen(false);
        setDialogConfig({
          title: lang === "zh" ? "PIN \u78BC\u5DF2\u8A2D\u5B9A" : "PIN Saved",
          message: newPin ? t.pinSetSuccess : t.pinClearSuccess,
          type: "success"
        });
      },
      t,
      lang
    }
  ), pinPromptConfig && /* @__PURE__ */ React.createElement(
    PinVerifyModal,
    {
      correctPin: securityPin,
      onClose: () => setPinPromptConfig(null),
      onSuccess: () => {
        const action = pinPromptConfig.onSuccess;
        setPinPromptConfig(null);
        action();
      },
      t,
      lang
    }
  ), dialogConfig && /* @__PURE__ */ React.createElement(
    SystemMessageDialog,
    {
      title: dialogConfig.title,
      message: dialogConfig.message,
      type: dialogConfig.type,
      onConfirm: dialogConfig.onConfirm,
      actions: dialogConfig.actions,
      onClose: () => {
        if (typeof dialogConfig.onClose === "function") dialogConfig.onClose();
        setDialogConfig(null);
      },
      t
    }
  ), showAppTutorial && !showOnboarding && /* @__PURE__ */ React.createElement(TutorialOverlay, { kind: "app", t, lang, onClose: completeAppTutorial }), showBabyTutorial && /* @__PURE__ */ React.createElement(TutorialOverlay, { kind: "baby", t, lang, onClose: completeBabyTutorial }), showOnboarding && /* @__PURE__ */ React.createElement(
    OnboardingModal,
    {
      step: onboardStep,
      setStep: setOnboardStep,
      lang,
      setLang,
      t,
      hasExistingData: family.length > 0 || cases.length > 0 || Boolean(securityPin),
      securityPin,
      onClose: () => setShowOnboarding(false),
      onStartAppTutorial: async () => {
        try {
          const done = await idbGet("fam_health_tutorial_done");
          if (done) return;
        } catch (_) {
        }
        setTimeout(() => setShowAppTutorial(true), 300);
      },
      onWipeAndStartNew: async () => {
        setFamily([]);
        setCases([]);
        setLogs([]);
        setMedicines([]);
        setBabyEvents([]);
        setSecurityPin("");
        setAutoBackupEnabled(false);
        setAutoCheckUpdates(true);
        setTempUnit("C");
        setSelectedMemberId("");
        setSelectedCaseId(null);
        setDashboardFocus(null);
        setActiveTab("dashboard");
        setSessionUnlocked(true);
        try {
          await idbClearAll();
        } catch (e) {
        }
        try {
          const toDel = [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && (k.startsWith("fam_health_") || k.startsWith("famcare_"))) toDel.push(k);
          }
          toDel.forEach((k) => localStorage.removeItem(k));
        } catch (e) {
        }
        await idbSet("fam_health_lang", lang);
        await idbSet("fam_health_version", APP_VERSION);
      },
      onSaveWizardMember: (savedMem) => {
        setFamily((prev) => {
          const exists = prev.some((f) => f.id === savedMem.id);
          return exists ? prev.map((f) => f.id === savedMem.id ? savedMem : f) : [...prev, savedMem];
        });
        setSelectedMemberId(savedMem.id);
      },
      onSaveWizardPin: (newPin) => {
        setSecurityPin(newPin || "");
        setSessionUnlocked(true);
      },
      onStartTrial: () => {
        var _a;
        setFamily(INITIAL_FAMILY.map((f) => ({ ...f, avatarEmoji: f.avatarEmoji || "\u{1F9D1}" })));
        setCases(INITIAL_CASES);
        setLogs(INITIAL_LOGS);
        setMedicines(INITIAL_MEDICINES);
        setSelectedMemberId(((_a = INITIAL_FAMILY[0]) == null ? void 0 : _a.id) || "");
        setDashboardFocus(null);
        setSelectedCaseId(null);
        setActiveTab("dashboard");
        showToast(lang === "zh" ? "\u5DF2\u8F09\u5165\u7BC4\u4F8B\u8CC7\u6599" : "Sample data loaded");
      },
      onStartFresh: () => {
        fullResetApp(false);
      },
      onOpenImport: () => {
        openOnboardingFilePicker();
      },
      onClearPin: () => {
        setShowOnboarding(false);
        setDialogConfig({
          title: lang === "zh" ? "\u91CD\u8A2D PIN \u78BC\u8207\u8CC7\u6599\uFF1F" : "Reset PIN & All Data?",
          message: lang === "zh" ? "\u5FD8\u8A18 PIN \u9700\u8981\u6E05\u9664\u6240\u6709\u7D00\u9304\u4E26\u91CD\u8A2D\u61C9\u7528\u7A0B\u5F0F\u3002\u5982\u4ECD\u8A18\u5F97\u76EE\u524D PIN\uFF0C\u8ACB\u524D\u5F80\u8A2D\u5B9A\u9801\u4FEE\u6539\u3002" : "Resetting a forgotten PIN clears all data and resets the app. If you know your current PIN, change or remove it in Settings.",
          type: "confirm",
          onConfirm: () => {
            setDialogConfig(null);
            fullResetApp(false);
          }
        });
      }
    }
  ));
}
function timelineTimeMs(value) {
  if (value == null || value === "") return 0;
  const t = new Date(value).getTime();
  return isNaN(t) ? 0 : t;
}

/**
 * SleepClock – pure SVG + CSS visualisation of sleep sessions.
 * sessions: [{ sleepStart, sleepEnd, type? }]  (ISO strings or Date)
 * type: "night" | "nap" | "fragmented" (optional, defaults by duration / time of day)
 */
function SleepClock({ sessions = [], className = "", lang = "en" }) {
  const COLOURS = { night: "#4338ca", nap: "#818cf8", fragmented: "#f59e0b", awake: "#e2e8f0" };
  const size = 200, cx = 100, cy = 100, radius = 76, strokeW = 18;

  function toMin(iso) {
    try {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return null;
      return d.getHours() * 60 + d.getMinutes();
    } catch (_) { return null; }
  }
  function minToAngle(m) { return (m / 1440) * 360; }
  function polar(cx, cy, r, ang) {
    const rad = ang * Math.PI / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }
  function arcPath(startA, endA) {
    startA = ((startA % 360) + 360) % 360;
    endA = ((endA % 360) + 360) % 360;
    const s = polar(cx, cy, radius, startA);
    const e = polar(cx, cy, radius, endA);
    let delta = endA - startA;
    if (delta < 0) delta += 360;
    const large = delta > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${radius} ${radius} 0 ${large} 1 ${e.x} ${e.y}`;
  }
  function fmtDur(mins) {
    if (mins <= 0) return "0m";
    const h = Math.floor(mins / 60), m = mins % 60;
    if (h === 0) return m + "m";
    if (m === 0) return h + "h";
    return h + "h " + m + "m";
  }

  let totalMin = 0;
  const arcs = [];
  const usedTypes = new Set();

  (sessions || []).forEach((s) => {
    let a = toMin(s.sleepStart);
    let b = toMin(s.sleepEnd);
    if (a == null || b == null) return;
    if (b <= a) b += 1440;
    const dur = b - a;
    totalMin += dur;
    let type = s.type;
    if (!type) {
      // heuristic
      if (dur < 90) type = "nap";
      else if (a >= 22 * 60 || a <= 5 * 60) type = "night";
      else type = "nap";
    }
    usedTypes.add(type);
    const colour = COLOURS[type] || COLOURS.night;
    const segs = b <= 1440 ? [{ start: a, end: b }] : [{ start: a, end: 1440 }, { start: 0, end: b - 1440 }];
    segs.forEach((seg) => {
      const sa = minToAngle(seg.start);
      const ea = minToAngle(seg.end);
      if (Math.abs(ea - sa) < 0.4) return;
      arcs.push({ d: arcPath(sa, ea), colour });
    });
  });

  const typeLabels = lang === "zh"
    ? { night: "夜睡", nap: "小睡", fragmented: "中斷" }
    : { night: "Night", nap: "Nap", fragmented: "Interrupted" };

  return /* @__PURE__ */ React.createElement("div", { className: "sleep-clock-wrap " + className, role: "img", "aria-label": lang === "zh" ? "睡眠時鐘" : "Sleep clock" },
    /* @__PURE__ */ React.createElement("svg", { viewBox: `0 0 ${size} ${size}`, "aria-hidden": "true" },
      /* @__PURE__ */ React.createElement("circle", { cx, cy, r: radius, fill: "none", stroke: COLOURS.awake, strokeWidth: strokeW }),
      arcs.map((arc, i) => /* @__PURE__ */ React.createElement("path", { key: i, d: arc.d, fill: "none", stroke: arc.colour, strokeWidth: strokeW, strokeLinecap: "round" }))
    ),
    /* @__PURE__ */ React.createElement("div", { className: "sleep-clock-centre" },
      /* @__PURE__ */ React.createElement("span", { className: "hours" }, totalMin > 0 ? fmtDur(totalMin) : "—"),
      /* @__PURE__ */ React.createElement("span", { className: "sub" }, totalMin > 0 ? (lang === "zh" ? "總睡眠" : "total sleep") : (lang === "zh" ? "無記錄" : "no sleep"))
    ),
    usedTypes.size > 0 ? /* @__PURE__ */ React.createElement("div", { className: "sleep-clock-legend" },
      [...usedTypes].map((t) => /* @__PURE__ */ React.createElement("span", { key: t },
        /* @__PURE__ */ React.createElement("i", { style: { background: COLOURS[t] } }),
        typeLabels[t] || t
      ))
    ) : null
  );
}

function sortTimelineItems(items, order = "asc") {
  const dir = order === "desc" ? -1 : 1;
  return [...items || []].sort((a, b) => {
    const ta = timelineTimeMs(a && (a.at != null ? a.at : a.time));
    const tb = timelineTimeMs(b && (b.at != null ? b.at : b.time));
    if (ta !== tb) return (ta - tb) * dir;
    const ida = String(a && a.id || "");
    const idb = String(b && b.id || "");
    return ida < idb ? -dir : ida > idb ? dir : 0;
  });
}
function TimelineList({ items, theme = "sakura", empty, className = "", order = "asc", variant = "default" }) {
  const list = sortTimelineItems(Array.isArray(items) ? items : [], order);
  if (!list.length) {
    return empty || /* @__PURE__ */ React.createElement("div", { className: "text-center py-8 text-xs text-slate-400 italic" }, "\u2014");
  }
  // Editorial variant: date on the left, soft pastel cards, dotted vertical line (matches reference image)
  if (variant === "editorial") {
    return /* @__PURE__ */ React.createElement("ol", { className: "tl-editorial " + className, "aria-label": "Timeline" }, list.map((item, idx) => {
      const delayClass = idx < 8 ? "anim-fade-up anim-fade-up-delay-" + Math.min(idx + 1, 8) : "anim-fade-up";
      let dateLabel = "";
      if (item.at) {
        try {
          const d = new Date(item.at);
          if (!isNaN(d.getTime())) {
            dateLabel = d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
          }
        } catch (_) {}
      }
      if (!dateLabel && item.subtitle) dateLabel = String(item.subtitle).split(/[·|]/)[0].trim() || "";
      const Wrapper = item.onClick ? "button" : "div";
      const wrapProps = item.onClick ? { type: "button", onClick: item.onClick, className: "w-full text-left tl-editorial-card" } : { className: "tl-editorial-card" };
      return /* @__PURE__ */ React.createElement("li", { key: item.id || idx, className: "tl-editorial-item " + delayClass }, /* @__PURE__ */ React.createElement("time", { className: "tl-editorial-date", dateTime: item.at || undefined }, dateLabel || "—"), /* @__PURE__ */ React.createElement(Wrapper, { ...wrapProps }, /* @__PURE__ */ React.createElement("h3", { className: "tl-editorial-title" }, item.emoji ? item.emoji + " " : "", item.title), /* @__PURE__ */ React.createElement("div", { className: "tl-editorial-meta" }, /* @__PURE__ */ React.createElement("div", null, item.detail || item.subtitle || null), item.price ? /* @__PURE__ */ React.createElement("span", { className: "tl-editorial-price" }, item.price) : null), item.tags && item.tags.length ? /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1 pt-1.5" }, item.tags.map((tg, ti) => /* @__PURE__ */ React.createElement("span", { key: ti, className: "text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200" }, tg))) : null));
    }));
  }
  // Default (original) variant
  const rail = theme === "matcha" ? "before:bg-[#E7F2EC]" : "before:bg-sakura-100";
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-2.5 relative before:absolute before:left-5 before:top-3 before:bottom-3 before:w-0.5 " + rail + " " + className }, list.map((item, idx) => {
    const delayClass = idx < 8 ? "anim-fade-up anim-fade-up-delay-" + Math.min(idx + 1, 8) : "anim-fade-up";
    const nodeClass = item.nodeClass || (theme === "matcha" ? "bg-[#E7F2EC] border-[#D5C6E0]" : "bg-sakura-50 border-sakura-200");
    const cardClass = item.cardClass || (theme === "matcha" ? "bg-[#FDFEFA] border-[#E7F2EC] hover:bg-[#FAF5EB]" : "bg-sakura-50/40 border-sakura-100 hover:bg-sakura-50");
    const Wrapper = item.onClick ? "button" : "div";
    const wrapProps = item.onClick ? { type: "button", onClick: item.onClick, className: "w-full text-left border rounded-2xl p-3 transition tap-scale " + cardClass } : { className: "border rounded-2xl p-3 space-y-1 " + cardClass };
    return /* @__PURE__ */ React.createElement("div", { key: item.id || idx, className: "relative pl-12 " + delayClass }, /* @__PURE__ */ React.createElement("span", { className: "absolute left-0 top-1.5 w-10 h-10 rounded-2xl border shadow-sm flex items-center justify-center text-base " + nodeClass }, item.emoji || "\u{1F4CC}"), /* @__PURE__ */ React.createElement(Wrapper, { ...wrapProps }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-start gap-2" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex-1" }, /* @__PURE__ */ React.createElement("p", { className: "font-semibold text-slate-800 leading-snug break-words text-sm" }, item.title), item.subtitle ? /* @__PURE__ */ React.createElement("p", { className: "text-[10px] text-slate-400 mt-0.5" }, item.subtitle) : null), item.actions && item.actions.length ? /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-0.5 shrink-0" }, item.actions.map((act, ai) => /* @__PURE__ */ React.createElement(
      "button",
      {
        key: ai,
        type: "button",
        onClick: (e) => {
          e.stopPropagation();
          act.onClick && act.onClick();
        },
        className: "p-1 " + (act.danger ? "text-sakura-400 hover:text-sakura-600" : "text-slate-400 hover:text-slate-700"),
        "aria-label": act.label || "action"
      },
      /* @__PURE__ */ React.createElement(Icon, { name: act.icon || "Edit3", className: "w-3.5 h-3.5" })
    ))) : null), item.detail ? /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 leading-relaxed mt-1 break-words" }, item.detail) : null, item.tags && item.tags.length ? /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1 pt-1.5" }, item.tags.map((tg, ti) => /* @__PURE__ */ React.createElement("span", { key: ti, className: "text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200" }, tg))) : null));
  }));
}
function mapCareJourneyToTimelineItems(journeyEvents, { onEditLog, onDeleteLog, lang }) {
  return (journeyEvents || []).map((ev) => {
    const emoji = ev.kind === "onset" ? "\u{1F4CB}" : ev.kind === "visit" ? "\u{1FA7A}" : ev.kind === "log" ? "\u{1F321}\uFE0F" : ev.kind === "med" ? "\u{1F48A}" : ev.kind === "skip" ? "\u23ED\uFE0F" : ev.kind === "intake" ? "\u2705" : ev.kind === "recovered" ? "\u{1F49A}" : "\u{1F4CC}";
    const nodeClass = ev.kind === "onset" ? "bg-slate-100 border-slate-200" : ev.kind === "visit" ? "bg-sakura-50 border-sakura-200" : ev.kind === "log" ? "bg-amber-50 border-amber-200" : ev.kind === "med" ? "bg-blue-50 border-blue-200" : ev.kind === "skip" ? "bg-[#FAF5EB] border-slate-200" : ev.kind === "intake" ? "bg-emerald-50 border-emerald-200" : "bg-emerald-50 border-emerald-200";
    const cardClass = ev.kind === "visit" ? "bg-sakura-50/70 border-sakura-200" : ev.kind === "recovered" ? "bg-emerald-50 border-emerald-200" : "bg-sakura-50/40 border-sakura-100";
    const isLog = ev.kind === "log" && ev.log;
    const subtitle = ev.at && !isNaN(new Date(ev.at).getTime()) ? new Date(ev.at).toLocaleString([], { dateStyle: "short", timeStyle: ev.kind === "log" ? "short" : void 0 }) : "";
    const tags = isLog && ev.log.symptoms ? ev.log.symptoms : void 0;
    const actions = isLog ? [
      { icon: "Edit3", label: "Edit", onClick: () => onEditLog && onEditLog(ev.log) },
      { icon: "Trash2", label: "Delete", danger: true, onClick: () => onDeleteLog && onDeleteLog(ev.log.id) }
    ] : void 0;
    return {
      id: ev.id,
      at: ev.at,
      emoji,
      nodeClass,
      cardClass,
      title: ev.title,
      subtitle,
      detail: ev.detail,
      tags,
      actions
    };
  });
}
function mapHealthStoryToTimelineItems(timelineItems, { onSelectCase }) {
  return (timelineItems || []).map((item) => {
    const emoji = item.type === "case" ? "\u{1F4CB}" : item.high ? "\u{1F321}\uFE0F" : "\u{1F4DD}";
    const nodeClass = item.type === "case" ? "bg-amber-50 border-amber-200" : item.high ? "bg-sakura-50 border-sakura-200" : "bg-emerald-50 border-emerald-200";
    const subtitle = item.type === "case" ? String(item.time || "").slice(0, 10) : item.time ? new Date(item.time).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
    const detailParts = [item.subtitle, item.caseTitle && item.type === "log" ? item.caseTitle : null].filter(Boolean);
    return {
      id: item.id,
      at: item.time,
      emoji,
      nodeClass,
      title: item.title,
      subtitle,
      detail: detailParts.join(" \xB7 ") || void 0,
      onClick: item.caseId ? () => onSelectCase && onSelectCase(item.caseId) : void 0
    };
  });
}
function mapChildcareEventsToTimelineItems(events, { lang, age, onOpen, timeMode = "time" }) {
  return (events || []).map((ev) => {
    const txn = getChildcareEventTransaction(ev, lang, age);
    const nodeClass = ev.type === "feed" ? ev.feedKind === "water" ? "bg-sakura-50 border-sakura-200" : "bg-[#E7F2EC] border-[#D5C6E0]" : ev.type === "nappy" ? "bg-sky-50 border-sky-200" : ev.type === "sleep" ? "bg-indigo-50 border-indigo-200" : ev.type === "growth" ? "bg-emerald-50 border-emerald-200" : ev.type === "bath" ? "bg-sakura-50 border-sakura-200" : "bg-white border-[#D5C6E0]";
    let tm = "--:--";
    try {
      const d = new Date(ev.at);
      if (!isNaN(d.getTime())) {
        if (timeMode === "datetime") {
          tm = d.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
        } else {
          tm = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
        }
      }
    } catch (_) {
    }
    const titleBits = [txn.category, txn.metric].filter(Boolean).join(" \xB7 ");
    const detail = [txn.desc, ev.notes].filter(Boolean).join(" \xB7 ") || void 0;
    const tags = (ev.statusTags || []).slice(0, 4);
    return {
      id: ev.id,
      at: ev.at,
      emoji: txn.iconEmoji || "\u{1F4CC}",
      nodeClass,
      title: titleBits || (lang === "zh" ? "\u7D00\u9304" : "Log"),
      subtitle: tm,
      detail,
      tags: tags.length ? tags : void 0,
      onClick: onOpen ? () => onOpen(ev) : void 0
    };
  });
}
function getChildcareEventTransaction(ev, lang, age) {
  if (!ev) return { iconEmoji: "\u{1F4DD}", badgeBg: "bg-slate-100 text-slate-700 border-slate-200", category: "", metric: "", desc: "" };
  const isOlder = age != null && age >= 4;
  const isZh = lang === "zh";
  if (ev.type === "feed") {
    if (ev.feedKind === "water") {
      return {
        iconEmoji: "\u{1F95B}",
        badgeBg: "bg-sakura-50 text-sakura-800 border-sakura-200",
        category: isZh ? "\u98F2\u6C34" : "Hydration",
        metric: ev.amountMl ? `${ev.amountMl} ml` : isZh ? "\u6C34\u5206\u651D\u53D6" : "Water",
        desc: ev.foodNote || ""
      };
    }
    if (ev.feedKind === "formula") {
      return {
        iconEmoji: "\u{1F37C}",
        badgeBg: "bg-[#E7F2EC] text-[#485B28] border-[#D5C6E0]",
        category: isZh ? "\u914D\u65B9\u5976" : "Formula",
        metric: ev.amountMl ? `${ev.amountMl} ml` : "",
        desc: ev.foodNote || ""
      };
    }
    if (ev.feedKind === "breast") {
      const sideMap = { L: isZh ? "\u5DE6\u908A" : "Left", R: isZh ? "\u53F3\u908A" : "Right", both: isZh ? "\u96D9\u908A" : "Both" };
      const sideText = sideMap[ev.side] ? ` (${sideMap[ev.side]})` : "";
      return {
        iconEmoji: "\u{1F931}",
        badgeBg: "bg-rose-50 text-rose-800 border-rose-200",
        category: isZh ? "\u6BCD\u4E73" : "Breast milk",
        metric: ev.durationMin ? `${ev.durationMin} ${isZh ? "\u5206\u9418" : "min"}${sideText}` : sideText.trim() || "",
        desc: ev.foodNote || ""
      };
    }
    if (ev.feedKind === "breakfast") {
      return {
        iconEmoji: "\u{1F373}",
        badgeBg: "bg-amber-50 text-amber-800 border-amber-200",
        category: isZh ? "\u65E9\u9910" : "Breakfast",
        metric: ev.calories ? `${ev.calories} kcal` : ev.amountMl ? `${ev.amountMl} ml` : "",
        desc: ev.foodNote || ""
      };
    }
    if (ev.feedKind === "lunch") {
      return {
        iconEmoji: "\u{1F371}",
        badgeBg: "bg-orange-50 text-orange-800 border-orange-200",
        category: isZh ? "\u5348\u9910" : "Lunch",
        metric: ev.calories ? `${ev.calories} kcal` : ev.amountMl ? `${ev.amountMl} ml` : "",
        desc: ev.foodNote || ""
      };
    }
    if (ev.feedKind === "dinner") {
      return {
        iconEmoji: "\u{1F372}",
        badgeBg: "bg-emerald-50 text-emerald-800 border-emerald-200",
        category: isZh ? "\u665A\u9910" : "Dinner",
        metric: ev.calories ? `${ev.calories} kcal` : ev.amountMl ? `${ev.amountMl} ml` : "",
        desc: ev.foodNote || ""
      };
    }
    if (ev.feedKind === "snack") {
      return {
        iconEmoji: "\u{1F34E}",
        badgeBg: "bg-purple-50 text-purple-800 border-purple-200",
        category: isZh ? "\u5C0F\u98DF" : "Snack",
        metric: ev.calories ? `${ev.calories} kcal` : ev.amountMl ? `${ev.amountMl} ml` : "",
        desc: ev.foodNote || ""
      };
    }
    return {
      iconEmoji: "\u{1F37D}\uFE0F",
      badgeBg: "bg-lime-50 text-lime-800 border-lime-200",
      category: isOlder ? isZh ? "\u6B63\u9910" : "Meal" : isZh ? "\u56FA\u9AD4\u98DF\u7269" : "Solid food",
      metric: ev.calories ? `${ev.calories} kcal` : ev.amountMl ? `${ev.amountMl} ml` : "",
      desc: ev.foodNote || ""
    };
  }
  if (ev.type === "nappy") {
    let iconEmoji = "\u{1F9F7}";
    let category = isOlder ? isZh ? "\u6392\u6CC4\u8A18\u9304" : "Excretion" : isZh ? "\u63DB\u7247" : "Nappy Change";
    let badgeBg = "bg-sky-50 text-sky-800 border-sky-200";
    let metric = "";
    if (ev.wet && ev.dirty) {
      iconEmoji = "\u{1F6BD}";
      category = isOlder ? isZh ? "\u6392\u6CC4 (\u5927\u5C0F\u4FBF)" : "Urine + Stool" : isZh ? "\u5927\u5C0F\u4FBF\u63DB\u7247" : "Wet + Dirty";
      badgeBg = "bg-violet-50 text-violet-800 border-violet-200";
      metric = isZh ? "\u5C0F\u4FBF + \u5927\u4FBF" : "Urine & Stool";
    } else if (ev.dirty) {
      iconEmoji = "\u{1F4A9}";
      category = isOlder ? isZh ? "\u6392\u4FBF (\u5927\u4FBF)" : "Bowel / Stool" : isZh ? "\u5927\u4FBF\u63DB\u7247" : "Dirty Nappy";
      badgeBg = "bg-amber-50 text-amber-900 border-amber-200";
      metric = isZh ? "\u5927\u4FBF" : "Stool";
    } else if (ev.wet) {
      iconEmoji = "\u{1F4A7}";
      category = isOlder ? isZh ? "\u6392\u5C3F (\u5C0F\u4FBF)" : "Urination" : isZh ? "\u5C0F\u4FBF\u63DB\u7247" : "Wet Nappy";
      badgeBg = "bg-sky-50 text-sky-800 border-sky-200";
      metric = isZh ? "\u5C0F\u4FBF" : "Urine";
    }
    return {
      iconEmoji,
      badgeBg,
      category,
      metric,
      desc: ev.notes || ""
    };
  }
  if (ev.type === "sleep") {
    let dur = "";
    if (ev.sleepStart && ev.sleepEnd) {
      const a = new Date(ev.sleepStart).getTime();
      const b = new Date(ev.sleepEnd).getTime();
      if (!isNaN(a) && !isNaN(b) && b > a) {
        const mins = Math.round((b - a) / 6e4);
        dur = mins >= 60 ? Math.floor(mins / 60) + "h " + mins % 60 + "m" : mins + (isZh ? "\u5206\u9418" : "m");
      }
    }
    const timeSpan = (() => {
      try {
        if (ev.sleepStart && ev.sleepEnd) {
          const s = new Date(ev.sleepStart), e = new Date(ev.sleepEnd);
          const fmt = (d) => String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
          return `${fmt(s)} ~ ${fmt(e)}`;
        }
      } catch (_) {
      }
      return "";
    })();
    return {
      iconEmoji: "\u{1F319}",
      badgeBg: "bg-indigo-50 text-indigo-800 border-indigo-200",
      category: isZh ? "\u7761\u7720" : "Sleep",
      metric: dur || (isZh ? "\u7761\u7720\u6642\u6BB5" : "Sleep session"),
      desc: timeSpan || ev.notes || ""
    };
  }
  if (ev.type === "growth") {
    const bits = [];
    if (ev.weightKg != null && ev.weightKg !== "") bits.push(`${ev.weightKg} kg`);
    if (ev.heightCm != null && ev.heightCm !== "") bits.push(`${ev.heightCm} cm`);
    if (ev.headCm != null && ev.headCm !== "") bits.push(`${isZh ? "\u982D\u570D " : "HC "}${ev.headCm} cm`);
    return {
      iconEmoji: "\u{1F4C8}",
      badgeBg: "bg-emerald-50 text-emerald-800 border-emerald-200",
      category: isZh ? "\u6210\u9577\u6E2C\u91CF" : "Growth Check",
      metric: bits.join(" \xB7 ") || (isZh ? "\u9AD4\u683C\u6578\u503C" : "Measurement"),
      desc: ev.notes || ""
    };
  }
  if (ev.type === "bath") {
    return {
      iconEmoji: "\u{1F6C1}",
      badgeBg: "bg-sakura-50 text-sakura-800 border-sakura-200",
      category: isZh ? "\u6D17\u6FA1" : "Bath",
      metric: ev.durationMin ? `${ev.durationMin} ${isZh ? "\u5206\u9418" : "min"}` : (isZh ? "\u6D17\u6FA1\u6642\u9593" : "Bath time"),
      desc: ev.notes || ""
    };
  }
  return { iconEmoji: "\u{1F4DD}", badgeBg: "bg-slate-100 text-slate-700 border-slate-200", category: isZh ? "\u7D00\u9304" : "Log", metric: "", desc: ev.notes || "" };
}
function BabyCareView({
  member,
  events,
  family,
  showChildcareTip,
  onDismissChildcareTip,
  onGoToSettings,
  onSelectMember,
  onBack,
  onSave,
  onDelete,
  logs,
  cases,
  formatTemp,
  t,
  lang,
  vaccines = [],
  moods = [],
  onSaveVaccine,
  onDeleteVaccine,
  onSaveMood,
  onDeleteMood
}) {
  const [dayStr, setDayStr] = useState(getLocalDateString());
  const [viewMode, setViewMode] = useState("day");
  const [historyFilter, setHistoryFilter] = useState("all");
  const [historySearch, setHistorySearch] = useState("");
  const [histDate, setHistDate] = useState(""); // YYYY-MM-DD day filter for All History

  const babyMembers = useMemo(() => (family || []).filter((m) => isChildcareMember(m, events)), [family, events]);
  const [showCal, setShowCal] = useState(false);
  const [formOpen, setFormOpen] = useState(null);
  const [editing, setEditing] = useState(null);
  const [detail, setDetail] = useState(null);
  const [monthCursor, setMonthCursor] = useState(() => dayStr.slice(0, 7));
  const [importPreview, setImportPreview] = useState(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const importFileRef = React.useRef(null);
  const memberAge = getMemberAge(member);
  const isOlder = memberAge != null && memberAge >= 4;
  const memberEvents = useMemo(() => (events || []).filter((e) => e.memberId === member.id), [events, member.id]);
  const dayEvents = useMemo(() => {
    const focusDay = dayStr || getLocalDateString();
    return memberEvents.filter((e) => babyEventDay(e) === focusDay).sort((a, b) => new Date(b.at) - new Date(a.at));
  }, [memberEvents, dayStr]);
  const [calOpen, setCalOpen] = useState(false);
  const [insightsScope, setInsightsScope] = useState("month"); // month | year
  const [insightMetric, setInsightMetric] = useState("sleep"); // sleep | milk | water | feeds | nappy
  const [pickerOpen, setPickerOpen] = useState(null); // "year" | "month" | null
  const [insightsCursor, setInsightsCursor] = useState(() => (dayStr || getLocalDateString()).slice(0, 7)); // YYYY-MM or YYYY

  const pad2i = (n) => String(n).padStart(2, "0");
  const shiftMonthKey = (ym, delta) => {
    const parts = String(ym || getLocalDateString()).slice(0, 7).split("-").map(Number);
    const y = parts[0] || new Date().getFullYear();
    const m = parts[1] || 1;
    const d = new Date(y, m - 1 + delta, 1);
    return d.getFullYear() + "-" + pad2i(d.getMonth() + 1);
  };
  const shiftDayStr = (day, delta) => {
    const base = day || getLocalDateString();
    const d = new Date(base + "T12:00:00");
    if (isNaN(d.getTime())) return getLocalDateString();
    d.setDate(d.getDate() + delta);
    return getLocalDateString(d);
  };
  const daysInYm = (ym) => {
    const parts = String(ym || "").slice(0, 7).split("-").map(Number);
    const y = parts[0];
    const m = parts[1];
    if (!y || !m) return 30;
    return new Date(y, m, 0).getDate();
  };
  const isAbnormalNappy = (ev) => {
    if (!ev || ev.type !== "nappy") return false;
    const tags = (ev.statusTags || []).join(" ").toLowerCase();
    const notes = (ev.notes || "").toLowerCase();
    const blob = tags + " " + notes;
    const keys = ["diarrhea", "diarr", "constipat", "dark urine", "frequent", "腹瀉", "水樣", "便秘", "乾硬", "頻尿", "尿色偏深", "消化不良", "腹脹", "watery", "mucus", "blood"];
    if (/normal|正常/.test(blob) && !keys.some((k) => blob.includes(k))) return false;
    return keys.some((k) => blob.includes(k));
  };
  const memberFeverLogs = useMemo(() => {
    const caseIds = new Set((cases || []).filter((cs) => cs && cs.memberId === member.id).map((cs) => cs.id));
    return (logs || []).filter((l) => l && caseIds.has(l.caseId) && typeof hasValidTemp === "function" && hasValidTemp(l.tempC) && Number(l.tempC) >= 37.5);
  }, [logs, cases, member.id]);

  const insightsData = useMemo(() => {
    const getSleepMin = (e) => {
      if (!e || e.type !== "sleep") return 0;
      if (e.sleepStart && e.sleepEnd) {
        const a = new Date(e.sleepStart).getTime();
        const b = new Date(e.sleepEnd).getTime();
        if (!isNaN(a) && !isNaN(b) && b > a) return Math.round((b - a) / 60000);
      }
      return Number(e.durationMin) || Number(e.minutes) || 0;
    };
    const sleepSplit = (e) => {
      const mins = getSleepMin(e);
      if (!mins) return { night: 0, nap: 0 };
      let startH = 12;
      try { if (e.sleepStart) startH = new Date(e.sleepStart).getHours(); } catch (_) {}
      if (mins >= 90 || startH >= 20 || startH <= 5) return { night: mins, nap: 0 };
      return { night: 0, nap: mins };
    };
    const scope = insightsScope === "year" ? "year" : "month";
    let key = String(insightsCursor || getLocalDateString().slice(0, 7));
    if (scope === "year") key = key.slice(0, 4);
    else key = key.length >= 7 ? key.slice(0, 7) : getLocalDateString().slice(0, 7);
    const inPeriod = (day) => !!day && day.startsWith(key);
    const prevKey = scope === "year" ? String(Number(key) - 1) : shiftMonthKey(key, -1);
    const inPrev = (day) => !!day && day.startsWith(prevKey);
    const emptyBucket = () => ({ milkMl: 0, waterMl: 0, sleepMin: 0, nightMin: 0, napMin: 0, feeds: 0, nappyWet: 0, nappyDirty: 0, nappyAbnormal: 0, days: new Set() });
    const cur = emptyBucket();
    const prev = emptyBucket();
    const addEvent = (bucket, e) => {
      const day = babyEventDay(e);
      if (!day) return;
      bucket.days.add(day);
      if (e.type === "feed" && e.feedKind === "water") bucket.waterMl += Number(e.amountMl) || 0;
      else if (e.type === "feed") {
        bucket.milkMl += Number(e.amountMl) || 0;
        bucket.feeds += 1;
      } else if (e.type === "sleep") {
        const m = getSleepMin(e);
        bucket.sleepMin += m;
        const sp = sleepSplit(e);
        bucket.nightMin += sp.night;
        bucket.napMin += sp.nap;
      } else if (e.type === "nappy") {
        if (e.wet) bucket.nappyWet += 1;
        if (e.dirty) bucket.nappyDirty += 1;
        if (isAbnormalNappy(e)) bucket.nappyAbnormal += 1;
      }
    };
    (memberEvents || []).forEach((e) => {
      const day = babyEventDay(e);
      if (inPeriod(day)) addEvent(cur, e);
      else if (inPrev(day)) addEvent(prev, e);
    });
    const denomCur = Math.max(cur.days.size, 1);
    const denomPrev = Math.max(prev.days.size, 1);
    const avg = (bucket, field) => bucket[field] / denomCur;
    const avgP = (bucket, field) => bucket[field] / denomPrev;
    const pct = (a, b) => (prev.days.size >= 3 && b > 0 ? Math.round(((a - b) / b) * 100) : null);
    const series = [];
    if (scope === "month") {
      const n = daysInYm(key);
      for (let d = 1; d <= n; d++) {
        const day = key + "-" + pad2i(d);
        let milk = 0, water = 0, sleep = 0, feeds = 0, nappy = 0, night = 0, nap = 0;
        (memberEvents || []).forEach((e) => {
          if (babyEventDay(e) !== day) return;
          if (e.type === "feed" && e.feedKind === "water") water += Number(e.amountMl) || 0;
          else if (e.type === "feed") { milk += Number(e.amountMl) || 0; feeds += 1; }
          else if (e.type === "sleep") {
            const m = getSleepMin(e);
            sleep += m;
            const sp = sleepSplit(e);
            night += sp.night; nap += sp.nap;
          } else if (e.type === "nappy") nappy += 1;
        });
        series.push({ label: String(d), day, milk, water, sleep, feeds, nappy, night, nap });
      }
    } else {
      for (let m = 1; m <= 12; m++) {
        const ym = key + "-" + pad2i(m);
        let milk = 0, water = 0, sleep = 0, feeds = 0, nappy = 0, night = 0, nap = 0, days = new Set();
        (memberEvents || []).forEach((e) => {
          const day = babyEventDay(e);
          if (!day || !day.startsWith(ym)) return;
          days.add(day);
          if (e.type === "feed" && e.feedKind === "water") water += Number(e.amountMl) || 0;
          else if (e.type === "feed") { milk += Number(e.amountMl) || 0; feeds += 1; }
          else if (e.type === "sleep") {
            const mn = getSleepMin(e);
            sleep += mn;
            const sp = sleepSplit(e);
            night += sp.night; nap += sp.nap;
          } else if (e.type === "nappy") nappy += 1;
        });
        series.push({ label: pad2i(m), day: ym + "-01", ym, milk, water, sleep, feeds, nappy, night, nap, activeDays: days.size });
      }
    }
    const stickers = {};
    (memberEvents || []).forEach((e) => {
      const day = babyEventDay(e);
      if (!inPeriod(day)) return;
      if (!stickers[day]) stickers[day] = { fever: false, nappy: false, hasLog: true };
      else stickers[day].hasLog = true;
      if (isAbnormalNappy(e)) stickers[day].nappy = true;
    });
    let feverDays = 0;
    (memberFeverLogs || []).forEach((l) => {
      const day = getLocalDateString(l.timestamp);
      if (!inPeriod(day)) return;
      if (!stickers[day]) stickers[day] = { fever: false, nappy: false, hasLog: false };
      if (!stickers[day].fever) { stickers[day].fever = true; feverDays += 1; }
    });
    // longest gap without logs in period (month only)
    let longestGap = 0;
    if (scope === "month") {
      const n = daysInYm(key);
      let gap = 0;
      const todayStr = getLocalDateString();
      for (let d = 1; d <= n; d++) {
        const day = key + "-" + pad2i(d);
        if (day > todayStr) break;
        if (cur.days.has(day)) gap = 0;
        else { gap += 1; if (gap > longestGap) longestGap = gap; }
      }
    }
    // growth snapshot
    const growths = (memberEvents || []).filter((e) => e && e.type === "growth" && e.memberId === member.id)
      .sort((a, b) => new Date(a.at || 0) - new Date(b.at || 0));
    let growthSnap = null;
    if (growths.length) {
      const latest = growths[growths.length - 1];
      const prevG = growths.length > 1 ? growths[growths.length - 2] : null;
      const w = latest.weightKg != null && latest.weightKg !== "" ? Number(latest.weightKg) : null;
      const h = latest.heightCm != null && latest.heightCm !== "" ? Number(latest.heightCm) : null;
      const pw = prevG && prevG.weightKg != null && prevG.weightKg !== "" ? Number(prevG.weightKg) : null;
      const ph = prevG && prevG.heightCm != null && prevG.heightCm !== "" ? Number(prevG.heightCm) : null;
      growthSnap = {
        at: latest.at,
        weightKg: w,
        heightCm: h,
        weightDelta: w != null && pw != null && !isNaN(w) && !isNaN(pw) ? Math.round((w - pw) * 100) / 100 : null,
        heightDelta: h != null && ph != null && !isNaN(h) && !isNaN(ph) ? Math.round((h - ph) * 10) / 10 : null,
        count: growths.length
      };
    }
    const milkAvg = cur.milkMl / denomCur;
    const waterAvg = cur.waterMl / denomCur;
    const sleepAvg = cur.sleepMin / denomCur;
    const feedsAvg = cur.feeds / denomCur;
    const nappyAvg = (cur.nappyWet + cur.nappyDirty) / denomCur;
    return {
      key, prevKey, scope,
      milkAvg, waterAvg, sleepAvg, feedsAvg, nappyAvg,
      nightAvg: cur.nightMin / denomCur,
      napAvg: cur.napMin / denomCur,
      milkPct: pct(milkAvg, prev.milkMl / denomPrev),
      waterPct: pct(waterAvg, prev.waterMl / denomPrev),
      sleepPct: pct(sleepAvg, prev.sleepMin / denomPrev),
      feedsPct: pct(feedsAvg, prev.feeds / denomPrev),
      nappyPct: pct(nappyAvg, (prev.nappyWet + prev.nappyDirty) / denomPrev),
      activeDays: cur.days.size,
      feverDays,
      nappyAbnormal: cur.nappyAbnormal,
      nappyWet: cur.nappyWet,
      nappyDirty: cur.nappyDirty,
      feedsTotal: cur.feeds,
      longestGap,
      series, stickers, growthSnap,
      prevActiveDays: prev.days.size
    };
  }, [memberEvents, memberFeverLogs, insightsScope, insightsCursor, member.id]);

  const allSortedEvents = useMemo(() => {
    return [...memberEvents].sort((a, b) => new Date(b.at) - new Date(a.at));
  }, [memberEvents]);
  const filteredHistoryEvents = useMemo(() => {
    return allSortedEvents.filter((ev) => {
      if (historyFilter !== "all" && ev.type !== historyFilter) return false;
      const day = babyEventDay(ev);
      if (histDate && day !== histDate) return false;
      if ("" && day && !String(day).startsWith("")) return false;
      if (historySearch.trim()) {
        const q = historySearch.toLowerCase();
        const title = formatBabyEventTitle(ev, lang, memberAge).toLowerCase();
        const notes = (ev.notes || "").toLowerCase();
        const tags = (ev.statusTags || []).join(" ").toLowerCase();
        if (!title.includes(q) && !notes.includes(q) && !tags.includes(q)) return false;
      }
      return true;
    });
  }, [allSortedEvents, historyFilter, historySearch, histDate, "", lang, memberAge]);

  const historyGroupedByMonth = useMemo(() => {
    const groups = {};
    filteredHistoryEvents.forEach((ev) => {
      const day = babyEventDay(ev) || "";
      const ym = day.slice(0, 7) || "unknown";
      if (!groups[ym]) groups[ym] = [];
      groups[ym].push(ev);
    });
    return Object.keys(groups).sort((a, b) => b.localeCompare(a)).map((ym) => ({ ym, events: groups[ym] }));
  }, [filteredHistoryEvents]);
  const feedCount = dayEvents.filter((e) => e.type === "feed").length;
  const nappyCount = dayEvents.filter((e) => e.type === "nappy").length;
  const sleepCount = dayEvents.filter((e) => e.type === "sleep").length;
  const bathCount = dayEvents.filter((e) => e.type === "bath").length;
  const totalMilkMl = dayEvents.filter((e) => e.type === "feed" && e.feedKind !== "water" && e.amountMl).reduce((sum, e) => sum + Number(e.amountMl || 0), 0);
  const totalWaterMl = dayEvents.filter((e) => e.type === "feed" && e.feedKind === "water" && e.amountMl).reduce((sum, e) => sum + Number(e.amountMl || 0), 0);
  const totalMl = totalMilkMl + totalWaterMl;
  const wetCount = dayEvents.filter((e) => e.type === "nappy" && e.wet).length;
  const dirtyCount = dayEvents.filter((e) => e.type === "nappy" && e.dirty).length;
  const lastFeed = [...dayEvents].reverse().find((e) => e.type === "feed");
  const lastFeedLabel = lastFeed ? (() => {
    try {
      const d = new Date(lastFeed.at);
      return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    } catch (_) {
      return "\u2014";
    }
  })() : "\u2014";
  const totalSleepMinutes = useMemo(() => {
    return dayEvents.filter((e) => e.type === "sleep" && e.sleepStart && e.sleepEnd).reduce((sum, e) => {
      const a = new Date(e.sleepStart).getTime();
      const b = new Date(e.sleepEnd).getTime();
      if (!isNaN(a) && !isNaN(b) && b > a) {
        return sum + Math.round((b - a) / 6e4);
      }
      return sum;
    }, 0);
  }, [dayEvents]);
  const sleepDurationLabel = totalSleepMinutes > 0 ? Math.floor(totalSleepMinutes / 60) + "h " + totalSleepMinutes % 60 + "m" : "\u2014";
  const growthRecords = useMemo(() => {
    return memberEvents.filter((e) => e.type === "growth").sort((a, b) => new Date(a.at) - new Date(b.at));
  }, [memberEvents]);
  const growthChart = useMemo(() => {
    const series = (key) => {
      const rows = growthRecords.filter((g) => g[key] != null && g[key] !== "" && !isNaN(Number(g[key])));
      if (rows.length < 1) return null;
      const vals = rows.map((g) => Number(g[key]));
      const minV = Math.min(...vals);
      const maxV = Math.max(...vals);
      const span = Math.max(maxV - minV, 0.1);
      return rows.map((g) => {
        const v = Number(g[key]);
        return { id: g.id, at: g.at, value: v, pct: (v - minV) / span * 100, weight: g.weightKg, height: g.heightCm, head: g.headCm };
      });
    };
    const weight = series("weightKg");
    const height = series("heightCm");
    const head = series("headCm");
    if (!weight && !height && !head) return null;
    return { weight, height, head };
  }, [growthRecords]);
  const shiftDay = (delta) => {
    const d = /* @__PURE__ */ new Date(dayStr + "T12:00:00");
    d.setDate(d.getDate() + delta);
    const ns = getLocalDateString(d);
    setDayStr(ns);
    setMonthCursor(ns.slice(0, 7));
  };
  const openCreate = (type) => {
    setEditing(null);
    setFormOpen(type);
  };
  const openEdit = (ev) => {
    setDetail(null);
    setEditing(ev);
    setFormOpen(ev.type);
  };
  const eventDotClass = (ev) => {
    if (ev.type === "feed") return "bg-[#D5C6E0]";
    if (ev.type === "sleep") return "bg-indigo-400";
    if (ev.type === "growth") return "bg-emerald-500";
    if (ev.type === "bath") return "bg-sakura-500";
    if (ev.wet && ev.dirty) return "bg-violet-400";
    if (ev.dirty) return "bg-amber-400";
    if (ev.wet) return "bg-sky-400";
    return "bg-slate-300";
  };
  const monthGrid = useMemo(() => {
    const [y, m] = monthCursor.split("-").map(Number);
    const first = new Date(y, m - 1, 1);
    const startPad = first.getDay();
    const daysInMonth = new Date(y, m, 0).getDate();
    const byDay = {};
    memberEvents.forEach((ev) => {
      const d = babyEventDay(ev);
      if (!d || !d.startsWith(monthCursor)) return;
      if (!byDay[d]) byDay[d] = { feed: 0, nappy: 0, sleep: 0, growth: 0, bath: 0 };
      if (ev.type === "feed") byDay[d].feed++;
      else if (ev.type === "nappy") byDay[d].nappy++;
      else if (ev.type === "sleep") byDay[d].sleep++;
      else if (ev.type === "growth") byDay[d].growth++;
      else if (ev.type === "bath") byDay[d].bath++;
    });
    const cells = [];
    for (let i = 0; i < startPad; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      const ds = monthCursor + "-" + String(day).padStart(2, "0");
      cells.push({ day, ds, stats: byDay[ds] || null });
    }
    return cells;
  }, [monthCursor, memberEvents]);
  const shiftMonth = (delta) => {
    const [y, m] = monthCursor.split("-").map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setMonthCursor(d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"));
  };
  const jumpToday = () => {
    const t0 = getLocalDateString();
    setDayStr(t0);
    setMonthCursor(t0.slice(0, 7));
    setShowCal(false);
  };
  const applyTemplate = (tpl) => {
    const at = (/* @__PURE__ */ new Date()).toISOString();
    if (tpl === "f120") onSave({ memberId: member.id, type: "feed", at, feedKind: "formula", amountMl: 120 });
    else if (tpl === "f150") onSave({ memberId: member.id, type: "feed", at, feedKind: "formula", amountMl: 150 });
    else if (tpl === "b15") onSave({ memberId: member.id, type: "feed", at, feedKind: "breast", durationMin: 15 });
    else if (tpl === "bboth") onSave({ memberId: member.id, type: "feed", at, feedKind: "breast", durationMin: 20, side: "both" });
    else if (tpl === "solid") onSave({ memberId: member.id, type: "feed", at, feedKind: "solid", foodNote: lang === "zh" ? "\u6B63\u9910" : "Regular meal" });
    else if (tpl === "breakfast") onSave({ memberId: member.id, type: "feed", at, feedKind: "breakfast", calories: 400, foodNote: lang === "zh" ? "\u65E9\u9910" : "Breakfast" });
    else if (tpl === "lunch") onSave({ memberId: member.id, type: "feed", at, feedKind: "lunch", calories: 650, foodNote: lang === "zh" ? "\u5348\u9910" : "Lunch" });
    else if (tpl === "dinner") onSave({ memberId: member.id, type: "feed", at, feedKind: "dinner", calories: 700, foodNote: lang === "zh" ? "\u665A\u9910" : "Dinner" });
    else if (tpl === "snack") onSave({ memberId: member.id, type: "feed", at, feedKind: "snack", calories: 200, foodNote: lang === "zh" ? "\u9EDE\u5FC3/\u5C0F\u98DF" : "Snack" });
    else if (tpl === "water250") onSave({ memberId: member.id, type: "feed", at, feedKind: "water", amountMl: 250, foodNote: lang === "zh" ? "\u98F2\u6C34 250ml" : "Water 250ml" });
    else if (tpl === "water500") onSave({ memberId: member.id, type: "feed", at, feedKind: "water", amountMl: 500, foodNote: lang === "zh" ? "\u98F2\u6C34 500ml" : "Water 500ml" });
    else if (tpl === "wet") onSave({ memberId: member.id, type: "nappy", at, wet: true, dirty: false });
    else if (tpl === "dirty") onSave({ memberId: member.id, type: "nappy", at, wet: false, dirty: true });
    else if (tpl === "both") onSave({ memberId: member.id, type: "nappy", at, wet: true, dirty: true });
    else if (tpl === "nap") {
      const end = /* @__PURE__ */ new Date();
      const start = new Date(end.getTime() - 60 * 6e4);
      onSave({ memberId: member.id, type: "sleep", at: end.toISOString(), sleepStart: start.toISOString(), sleepEnd: end.toISOString() });
    }
    setDayStr(getLocalDateString());
  };

  const parseChildcareJsonImport = (raw) => {
    const errors = [];
    let list = [];
    try {
      const data = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (Array.isArray(data)) list = data;
      else if (data && Array.isArray(data.babyEvents)) list = data.babyEvents;
      else if (data && Array.isArray(data.events)) list = data.events;
      else {
        errors.push(lang === "zh" ? "JSON 必須是陣列或含 babyEvents 的物件" : "JSON must be an array or an object with babyEvents");
        return { events: [], errors };
      }
    } catch (e) {
      errors.push((lang === "zh" ? "JSON 解析失敗: " : "JSON parse error: ") + (e && e.message || String(e)));
      return { events: [], errors };
    }
    const out = [];
    list.forEach((row, idx) => {
      if (!row || typeof row !== "object") {
        errors.push("Row " + (idx + 1) + ": not an object");
        return;
      }
      const type = String(row.type || "").toLowerCase().trim();
      if (!["feed", "nappy", "sleep", "growth"].includes(type)) {
        errors.push("Row " + (idx + 1) + ": invalid type '" + row.type + "'");
        return;
      }
      const ev = {
        memberId: row.memberId || member.id,
        type,
        notes: row.notes || row.note || ""
      };
      // timestamps
      const toIso = (v) => {
        if (!v) return null;
        if (typeof v === "number") return new Date(v).toISOString();
        const d = new Date(v);
        return isNaN(d.getTime()) ? null : d.toISOString();
      };
      if (type === "sleep") {
        const ss = toIso(row.sleepStart || row.start);
        const se = toIso(row.sleepEnd || row.end);
        if (!ss || !se) {
          errors.push("Row " + (idx + 1) + ": sleep needs sleepStart & sleepEnd");
          return;
        }
        ev.sleepStart = ss;
        ev.sleepEnd = se;
        ev.at = se;
      } else {
        const at = toIso(row.at || row.time || row.datetime || row.date);
        if (!at) {
          errors.push("Row " + (idx + 1) + ": missing at/time");
          return;
        }
        ev.at = at;
      }
      if (type === "feed") {
        ev.feedKind = row.feedKind || row.kind || "formula";
        if (row.amountMl != null) ev.amountMl = Number(row.amountMl);
        if (row.durationMin != null) ev.durationMin = Number(row.durationMin);
        if (row.side) ev.side = row.side;
        if (row.calories != null) ev.calories = Number(row.calories);
        if (row.foodNote) ev.foodNote = row.foodNote;
      } else if (type === "nappy") {
        ev.wet = !!(row.wet === true || row.wet === "true" || row.wet === 1 || row.wet === "1");
        ev.dirty = !!(row.dirty === true || row.dirty === "true" || row.dirty === 1 || row.dirty === "1");
      } else if (type === "growth") {
        if (row.weightKg != null) ev.weightKg = Number(row.weightKg);
        if (row.heightCm != null) ev.heightCm = Number(row.heightCm);
        if (row.headCm != null) ev.headCm = Number(row.headCm);
      }
      if (row.id) ev.id = String(row.id);
      out.push(ev);
    });
    return { events: out, errors };
  };

  const handleImportFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target && e.target.result;
      const result = parseChildcareJsonImport(text);
      if (!result.events.length) {
        setImportPreview({ events: [], errors: result.errors.length ? result.errors : [t.babyImportEmpty || "No valid events"] });
        return;
      }
      setImportPreview(result);
    };
    reader.onerror = () => setImportPreview({ events: [], errors: [t.babyImportFail || "Could not read file"] });
    reader.readAsText(file);
  };

  const confirmImport = () => {
    if (!importPreview || !importPreview.events.length) return;
    importPreview.events.forEach((ev) => onSave(ev));
    const n = importPreview.events.length;
    setImportPreview(null);
    setDayStr(getLocalDateString());
    // toast via parent if available — simple alert fallback
    try {
      // parent showToast is not passed; rely on onSave toasts
    } catch (_) {}
  };

  const previewText = feedCount || nappyCount || sleepCount || bathCount ? (lang === "zh"
    ? `${feedCount} ${isOlder ? "飲食" : "餵哺"} · ${nappyCount} ${isOlder ? "排泄" : "換片"}` + (sleepCount ? ` · ${sleepCount} 睡眠` : "") + (!isOlder && bathCount ? ` · ${bathCount} 洗澡` : "")
    : `${feedCount} ${isOlder ? "meals" : "feeds"} · ${nappyCount} ${isOlder ? "excretion" : "nappies"}` + (sleepCount ? ` · ${sleepCount} sleep` : "") + (!isOlder && bathCount ? ` · ${bathCount} bath` : ""))
    : lang === "zh" ? "今日尚無紀錄" : "No events today";
  const dateLabel = (() => {
    try {
      const [y, m, d] = dayStr.split("-").map(Number);
      if (lang === "zh") return `${y}\u5E74${m}\u6708${d}\u65E5`;
      return dayStr;
    } catch (_) {
      return dayStr;
    }
  })();
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-4 childcare-theme childcare-compact" }, showChildcareTip && /* @__PURE__ */ React.createElement("div", { className: "rounded-2xl border border-[#D5C6E0] bg-gradient-to-r from-[#E7F2EC] via-white to-[#FFF8F5] p-3.5 flex items-start gap-3 shadow-sm" }, /* @__PURE__ */ React.createElement("div", { className: "w-10 h-10 rounded-xl bg-[#E7F2EC] text-[#7E6896] flex items-center justify-center shrink-0 text-lg" }, "\u{1F4A1}"), /* @__PURE__ */ React.createElement("div", { className: "flex-1 min-w-0" }, /* @__PURE__ */ React.createElement("p", { className: "text-xs font-semibold text-[#3B3146]" }, lang === "zh" ? "\u5152\u7AE5\u7167\u9867\u63D0\u793A" : "Childcare Guide & Tips"), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-[#7E6896] mt-0.5 leading-relaxed" }, lang === "zh" ? "\u8A18\u9304\u9935\u98DF\u3001\u6392\u6CC4\u3001\u7761\u7720\u8207\u751F\u9577\u3002\u5982\u9700\u67E5\u770B\u8A73\u7D30\u64CD\u4F5C\u6307\u5F15\uFF0C\u53EF\u524D\u5F80\u300C\u8A2D\u5B9A \u2192 \u4F7F\u7528\u8AAA\u660E\u300D\u91CD\u65B0\u958B\u555F\u5C0E\u89BD\u3002" : "Track meals, excretion, sleep, and growth. You can revisit the step-by-step walkthrough in Settings anytime."), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => {
        if (onGoToSettings) onGoToSettings();
        else onBack();
      },
      className: "mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#7E6896] hover:text-[#3B3146] underline underline-offset-2"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "Settings", className: "w-3.5 h-3.5" }),
    /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "\u524D\u5F80\u8A2D\u5B9A\u67E5\u770B\u5152\u7AE5\u5C0E\u89BD" : "Go to Settings for guides")
  )), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: onDismissChildcareTip,
      className: "text-slate-400 hover:text-slate-600 min-h-[44px] min-w-[44px] flex items-center justify-center -mr-1 -mt-1",
      "aria-label": "Dismiss"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-4 h-4" })
  )), /* @__PURE__ */ React.createElement("div", { className: "neo-card p-4 bg-gradient-to-br from-[#E7F2EC] via-[#FFF8F5] to-white" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2 mb-3" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onBack, className: "text-xs font-semibold text-[#7E6896] bg-white border border-[#D5C6E0] px-3 py-1.5 rounded-xl flex items-center gap-1" }, /* @__PURE__ */ React.createElement(Icon, { name: "ArrowLeft", className: "w-3.5 h-3.5" }), t.babyBack || t.back), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-wide text-[#7E6896]" }, t.babyCare), /* @__PURE__ */ React.createElement("span", { className: "text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full bg-[#E7F2EC] text-[#7E6896] border border-[#D5C6E0]" }, memberAge != null ? isOlder ? lang === "zh" ? "4\u201319 \u6B72\u6A21\u5F0F" : "Ages 4\u201319" : lang === "zh" ? "0\u20133 \u6B72\u6A21\u5F0F" : "Ages 0\u20133" : lang === "zh" ? "\u901A\u7528\u6A21\u5F0F" : "General"))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement("div", { className: `w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm ${member.avatarBg || "bg-[#D5C6E0]"}` }, member.avatarEmoji || (isOlder ? "\u{1F9D1}" : "\u{1F476}")), /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex-1" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 flex-wrap" }, /* @__PURE__ */ React.createElement("h2", { className: "font-bold text-slate-800 text-base truncate" }, member.name), /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-[#D5C6E0] text-[#7E6896]" }, previewText)), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-[#7E6896]" }, t.babyCareSub, formatMemberAgeLabel(member, lang) ? ` \xB7 ${formatMemberAgeLabel(member, lang)}` : "")))), babyMembers.length >= 2 && /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 overflow-x-auto no-scrollbar pb-0.5" }, babyMembers.map((m) => {
    const sel = m.id === member.id;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: m.id,
        type: "button",
        onClick: () => onSelectMember && onSelectMember(m.id),
        className: `m3-filter-chip ${sel ? "is-selected" : ""}`
      },
      /* @__PURE__ */ React.createElement("span", { className: `w-6 h-6 rounded-full flex items-center justify-center text-sm ${m.avatarBg || "bg-[#D5C6E0]"}` }, m.avatarEmoji || "\u{1F476}"),
      /* @__PURE__ */ React.createElement("span", { className: "max-w-[160px] truncate" }, m.name)
    );
  })), /* Material 3 segmented control */
  /* @__PURE__ */ React.createElement("div", { className: "m3-seg", role: "tablist", "aria-label": lang === "zh" ? "兒童照護檢視" : "Childcare views" },
    /* @__PURE__ */ React.createElement("button", { type: "button", role: "tab", "aria-selected": viewMode === "day", onClick: () => setViewMode("day"), className: viewMode === "day" ? "is-active" : "" },
      lang === "zh" ? "今日" : "Today"),
    /* @__PURE__ */ React.createElement("button", { type: "button", role: "tab", "aria-selected": viewMode === "history", onClick: () => setViewMode("history"), className: viewMode === "history" ? "is-active" : "" },
      lang === "zh" ? "洞察" : "Insights"),
    /* @__PURE__ */ React.createElement("button", { type: "button", role: "tab", "aria-selected": viewMode === "tools", onClick: () => setViewMode("tools"), className: viewMode === "tools" ? "is-active" : "" },
      lang === "zh" ? "工具" : "Tools")
  ), viewMode === "day" ? /* @__PURE__ */ React.createElement(React.Fragment, null,
    /* @__PURE__ */ React.createElement("div", { className: "neo-card overflow-hidden" },
      /* collapsed day bar */
      /* day nav row */
      /* @__PURE__ */ React.createElement("div", { className: "px-2 pt-2 pb-1 flex items-center gap-1" },
        /* @__PURE__ */ React.createElement("button", {
          type: "button",
          "aria-label": lang === "zh" ? "前一天" : "Previous day",
          onClick: () => { setDayStr(shiftDayStr(dayStr, -1)); setMonthCursor(shiftDayStr(dayStr, -1).slice(0, 7)); },
          className: "neo-btn w-10 h-10 rounded-xl flex items-center justify-center text-[#7E6896] shrink-0"
        }, /* @__PURE__ */ React.createElement(Icon, { name: "ChevronLeft", className: "w-5 h-5" })),
        /* @__PURE__ */ React.createElement("button", {
          type: "button",
          onClick: () => setCalOpen((v) => !v),
          className: "flex-1 min-w-0 px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-left hover:bg-[#FAF5EB]/80 transition"
        },
          /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex items-center gap-2" },
            /* @__PURE__ */ React.createElement(Icon, { name: "Calendar", className: "w-4 h-4 text-[#7E6896] shrink-0" }),
            /* @__PURE__ */ React.createElement("div", { className: "min-w-0" },
              /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold uppercase tracking-wide text-[#7E6896]" }, lang === "zh" ? "日曆" : "Calendar"),
              /* @__PURE__ */ React.createElement("p", { className: "text-sm font-bold text-[#3B3146] truncate" },
                dayStr === getLocalDateString() ? (lang === "zh" ? "今天" : "Today") : dayStr,
                /* @__PURE__ */ React.createElement("span", { className: "ml-2 text-[11px] font-semibold text-[#7E6896]" }, dayEvents.length, " ", lang === "zh" ? "筆" : "logs")
              )
            )
          ),
          /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5 shrink-0" },
            dayStr !== getLocalDateString() ? /* @__PURE__ */ React.createElement("span", {
              role: "button",
              onClick: (e) => { e.stopPropagation(); setDayStr(getLocalDateString()); setMonthCursor(getLocalDateString().slice(0, 7)); },
              className: "text-[10px] font-bold text-[#3B3146] bg-[#D5C6E0] px-2 py-1 rounded-full"
            }, lang === "zh" ? "今天" : "Today") : null,
            /* @__PURE__ */ React.createElement(Icon, { name: calOpen ? "ChevronUp" : "ChevronDown", className: "w-4 h-4 text-[#7E6896]" })
          )
        ),
        /* @__PURE__ */ React.createElement("button", {
          type: "button",
          "aria-label": lang === "zh" ? "後一天" : "Next day",
          onClick: () => { setDayStr(shiftDayStr(dayStr, 1)); setMonthCursor(shiftDayStr(dayStr, 1).slice(0, 7)); },
          className: "neo-btn w-10 h-10 rounded-xl flex items-center justify-center text-[#7E6896] shrink-0"
        }, /* @__PURE__ */ React.createElement(Icon, { name: "ChevronRight", className: "w-5 h-5" }))
      ),
      calOpen ? /* @__PURE__ */ React.createElement("div", { className: "px-3 pb-3 border-t border-[#D7B690]/50" },
        /* month nav */
        /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between py-2" },
          /* @__PURE__ */ React.createElement("button", { type: "button", className: "neo-btn px-2 py-1 text-xs font-bold text-[#7E6896]", onClick: () => setMonthCursor(shiftMonthKey(monthCursor.slice(0, 7), -1)) }, "‹"),
          /* @__PURE__ */ React.createElement("span", { className: "text-xs font-bold text-[#3B3146]" }, monthCursor.slice(0, 7)),
          /* @__PURE__ */ React.createElement("button", { type: "button", className: "neo-btn px-2 py-1 text-xs font-bold text-[#7E6896]", onClick: () => setMonthCursor(shiftMonthKey(monthCursor.slice(0, 7), 1)) }, "›")
        ),
        /* weekday headers */
        /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-7 gap-1 mb-1" },
          ...(lang === "zh" ? ["日","一","二","三","四","五","六"] : ["S","M","T","W","T","F","S"]).map((w, i) =>
            /* @__PURE__ */ React.createElement("div", { key: w + i, className: "text-center text-[10px] font-bold text-[#7E6896] py-1" }, w)
          )
        ),
        /* days grid */
        /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-7 gap-1" },
          ...(() => {
            const ym = (monthCursor || dayStr).slice(0, 7);
            const [yy, mm] = ym.split("-").map(Number);
            const first = new Date(yy, mm - 1, 1);
            const startPad = first.getDay();
            const nDays = daysInYm(ym);
            const cells = [];
            for (let i = 0; i < startPad; i++) cells.push(/* @__PURE__ */ React.createElement("div", { key: "e" + i, className: "h-9" }));
            for (let d = 1; d <= nDays; d++) {
              const ds = ym + "-" + pad2i(d);
              const selected = ds === dayStr;
              const isToday = ds === getLocalDateString();
              const hasEv = memberEvents.some((e) => babyEventDay(e) === ds);
              cells.push(/* @__PURE__ */ React.createElement("button", {
                key: ds,
                type: "button",
                onClick: () => { setDayStr(ds); setCalOpen(false); },
                className: `h-9 rounded-xl text-[11px] font-semibold relative transition ${selected ? "bg-[#7E6896] text-white shadow-sm" : isToday ? "bg-[#D5C6E0] text-[#3B3146]" : "text-[#3B3146] hover:bg-[#FAF5EB]"}`
              }, d, hasEv ? /* @__PURE__ */ React.createElement("span", { className: `absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${selected ? "bg-white" : "bg-[#D7B690]"}` }) : null));
            }
            return cells;
          })()
        )
      ) : null
    ),
    /* M3 Today summary + actions */
    /* @__PURE__ */ React.createElement("div", { className: "neo-card p-3.5 shadow-sm space-y-3" },
      /* @__PURE__ */ React.createElement("p", { className: "m3-section-title mb-0" }, t.babySummaryStrip || (lang === "zh" ? "今日摘要" : "Today at a glance")),
      /* @__PURE__ */ React.createElement("div", { className: "space-y-3" },
        /* @__PURE__ */ React.createElement("div", { className: "m3-stat-row" },
          /* Primary: feeds */
          /* @__PURE__ */ React.createElement("div", { className: "summary-tile is-primary bg-[#E7F2EC] border-[#C3DDD1]" },
            /* @__PURE__ */ React.createElement("p", { className: "label-meta text-[#2B463B]" }, isOlder ? (lang === "zh" ? "正餐/點心" : "Meals") : t.babyFeeds),
            /* @__PURE__ */ React.createElement("p", { className: "val-primary text-[#3B3146]" }, feedCount)
          ),
          /* Primary: milk/water */
          /* @__PURE__ */ React.createElement("div", { className: "summary-tile is-primary bg-[#E7F2EC] border-[#C3DDD1]" },
            /* @__PURE__ */ React.createElement("p", { className: "label-meta text-[#2B463B]" }, isOlder ? (lang === "zh" ? "飲水" : "Water") : (lang === "zh" ? "奶 / 水" : "Milk / Water")),
            /* @__PURE__ */ React.createElement("p", { className: "val-secondary text-[#3B3146] truncate max-w-full px-0.5" }, isOlder ? (totalWaterMl ? totalWaterMl + " ml" : "\u2014") : [totalMilkMl ? (lang === "zh" ? "奶 " : "m ") + totalMilkMl + "ml" : null, totalWaterMl ? (lang === "zh" ? "水 " : "w ") + totalWaterMl + "ml" : null].filter(Boolean).join(" \xB7 ") || "\u2014")
          ),
          /* Primary: nappy */
          /* @__PURE__ */ React.createElement("div", { className: "summary-tile is-primary bg-[#EFE7F5] border-[#D5C6E0]" },
            /* @__PURE__ */ React.createElement("p", { className: "label-meta text-[#544268]" }, isOlder ? (lang === "zh" ? "排泄" : "Excretion") : (lang === "zh" ? "尿 / 便" : "Wet / Dirty")),
            /* @__PURE__ */ React.createElement("p", { className: "val-primary text-[#3B3146]" }, wetCount, "/", dirtyCount)
          ),
          /* Sleep - always show */
          /* @__PURE__ */ React.createElement("div", { className: "summary-tile bg-[#F6EFE2] border-[#D7B690]" },
            /* @__PURE__ */ React.createElement("p", { className: "label-meta text-[#5E462C]" }, lang === "zh" ? "睡眠" : "Sleep"),
            /* @__PURE__ */ React.createElement("p", { className: "val-secondary text-[#3B3146] font-mono" }, sleepDurationLabel),
            !isOlder && lastFeedLabel && lastFeedLabel !== "\u2014" ? /* @__PURE__ */ React.createElement("span", { className: "label-meta text-[#5E526A] mt-0.5" }, lang === "zh" ? "上次餵食 " : "Last feed ", lastFeedLabel) : null
          ),
          /* Bath only if count > 0 */
          !isOlder && bathCount > 0 ? /* @__PURE__ */ React.createElement("div", { className: "summary-tile bg-sakura-50 border-sakura-200" },
            /* @__PURE__ */ React.createElement("p", { className: "label-meta text-sakura-700" }, lang === "zh" ? "沐浴" : "Bath"),
            /* @__PURE__ */ React.createElement("p", { className: "val-primary text-sakura-900" }, bathCount)
          ) : null,
          /* Temp tile - hide when no data */
          (() => {
            const memberCaseIds = new Set((cases || []).filter((cs) => cs && cs.memberId === member.id).map((cs) => cs.id));
            const withTemp = (logs || []).filter((l) => hasValidTemp(l.tempC) && memberCaseIds.has(l.caseId)).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
            const latest = withTemp.length ? withTemp[withTemp.length - 1] : null;
            if (!latest) return null;
            const st = getTempLevel(latest.tempC);
            return /* @__PURE__ */ React.createElement("div", { className: `summary-tile border-2 ${st.box}` },
              /* @__PURE__ */ React.createElement("p", { className: `label-meta ${st.text}` }, t.latestTempLabel || (lang === "zh" ? "體溫" : "Temp")),
              /* @__PURE__ */ React.createElement("p", { className: `val-primary ${st.text}` }, formatTemp ? formatTemp(latest.tempC) : (Number(latest.tempC).toFixed(1) + "\u00b0C")),
              /* @__PURE__ */ React.createElement("span", { className: `chip mt-0.5 ${st.level >= 3 ? "chip-danger" : st.level === 2 ? "chip-warn" : "chip-matcha"}` }, lang === "zh" ? st.labelZh : st.labelEn)
            );
          })()
        )
      ),
      /* Bulk input — M3 tonal */
      /* @__PURE__ */ React.createElement("button", {
        type: "button",
        onClick: () => setBulkOpen(true),
        className: "w-full p-3.5 flex items-center justify-between gap-3 text-left active:scale-[0.99] transition rounded-2xl border border-[var(--m3-outline-variant)] bg-[var(--m3-primary-container)] hover:brightness-[0.98]"
      },
        /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3 min-w-0" },
          /* @__PURE__ */ React.createElement("div", { className: "w-10 h-10 rounded-full bg-[#7E6896] flex items-center justify-center shrink-0 shadow-xs" },
            /* @__PURE__ */ React.createElement(Icon, { name: "ListPlus", className: "w-5 h-5 text-white" })
          ),
          /* @__PURE__ */ React.createElement("div", { className: "min-w-0" },
            /* @__PURE__ */ React.createElement("p", { className: "text-sm font-bold text-[#3B3146] truncate" }, lang === "zh" ? "批次輸入日常紀錄" : "Bulk Input"),
            /* @__PURE__ */ React.createElement("p", { className: "text-[11px] font-semibold text-[#5E526A] truncate" }, lang === "zh" ? "一次新增多筆如廁、睡眠、餐食與飲水" : "Log multiple Meal, Drink, Toilet & Sleep entries at once")
          )
        ),
        /* @__PURE__ */ React.createElement("span", { className: "neo-btn-primary px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0" }, lang === "zh" ? "開啟" : "Open")
      ),
      /* @__PURE__ */ React.createElement("div", { className: "space-y-2 pt-1" }, /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold uppercase tracking-wide text-[#7E6896] px-0.5" }, t.babyQuickTemplates), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1.5" }, isOlder ? [
    ["breakfast", lang === "zh" ? "\u65E9\u9910" : "Breakfast"],
    ["lunch", lang === "zh" ? "\u5348\u9910" : "Lunch"],
    ["dinner", lang === "zh" ? "\u665A\u9910" : "Dinner"],
    ["snack", lang === "zh" ? "\u5C0F\u98DF" : "Snack"],
    ["water250", lang === "zh" ? "\u98F2\u6C34 250ml" : "Water 250ml"],
    ["water500", lang === "zh" ? "\u98F2\u6C34 500ml" : "Water 500ml"],
    ["wet", lang === "zh" ? "\u5C0F\u4FBF" : "Urine"],
    ["dirty", lang === "zh" ? "\u5927\u4FBF" : "Stool"],
    ["both", lang === "zh" ? "\u5927\u5C0F\u4FBF" : "Urine + Stool"],
    ["nap", t.babyTplSleepNap]
  ].map(([k, lab]) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: k,
      type: "button",
      onClick: () => applyTemplate(k),
      className: "text-[11px] font-semibold px-2.5 py-1.5 rounded-full bg-white border border-[#D5C6E0] text-[#4A5730] hover:bg-[#E7F2EC] transition"
    },
    lab
  )) : [
    ["f120", t.babyTplFormula120],
    ["f150", t.babyTplFormula150],
    ["b15", t.babyTplBreast15],
    ["bboth", t.babyTplBreastBoth],
    ["solid", t.babyTplSolid],
    ["wet", t.babyTplNappyWet],
    ["dirty", t.babyTplNappyDirty],
    ["both", t.babyTplNappyBoth],
    ["nap", t.babyTplSleepNap]
  ].map(([k, lab]) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: k,
      type: "button",
      onClick: () => applyTemplate(k),
      className: "text-[11px] font-semibold px-2.5 py-1.5 rounded-full bg-white border border-[#D5C6E0] text-[#4A5730] hover:bg-[#E7F2EC] transition"
    },
    lab
  ))), /* M3 primary log actions */
      /* @__PURE__ */ React.createElement("p", { className: "m3-section-title" }, lang === "zh" ? "快速記錄" : "Quick log"),
      /* @__PURE__ */ React.createElement("div", { className: "m3-fab-row" },
        /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => openCreate("feed"), className: "m3-fab-action" },
          /* @__PURE__ */ React.createElement("span", { className: "m3-fab-icon" }, isOlder ? "🍽️" : "🍼"),
          /* @__PURE__ */ React.createElement("span", null, isOlder ? (lang === "zh" ? "飲食" : "Meal") : (lang === "zh" ? "餵食" : "Feed"))
        ),
        /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => openCreate("nappy"), className: "m3-fab-action" },
          /* @__PURE__ */ React.createElement("span", { className: "m3-fab-icon" }, "💧"),
          /* @__PURE__ */ React.createElement("span", null, isOlder ? (lang === "zh" ? "排泄" : "Toilet") : (lang === "zh" ? "尿片" : "Nappy"))
        ),
        /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => openCreate("sleep"), className: "m3-fab-action" },
          /* @__PURE__ */ React.createElement("span", { className: "m3-fab-icon" }, "😴"),
          /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "睡眠" : "Sleep")
        ),
        /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => openCreate("growth"), className: "m3-fab-action" },
          /* @__PURE__ */ React.createElement("span", { className: "m3-fab-icon" }, "📏"),
          /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "生長" : "Growth")
        ),
        !isOlder ? /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => openCreate("bath"), className: "m3-fab-action" },
          /* @__PURE__ */ React.createElement("span", { className: "m3-fab-icon" }, "🛁"),
          /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "沐浴" : "Bath")
        ) : null
      )
    )
  ),
  /* @__PURE__ */ React.createElement("div", { className: "neo-card p-4" },
    /* @__PURE__ */ React.createElement("p", { className: "m3-section-title" }, lang === "zh" ? "今日時間軸" : "Today's timeline", " · ", dayEvents.length),
    /* @__PURE__ */ React.createElement(
    TimelineList,
    {
      theme: "matcha",
      order: "asc",
      items: mapChildcareEventsToTimelineItems(dayEvents, { lang, age: memberAge, onOpen: setDetail }),
      empty: /* @__PURE__ */ React.createElement("div", { className: "empty-state anim-fade-up" },
        /* @__PURE__ */ React.createElement("div", { className: "empty-icon" }, isOlder ? "🍽️" : "🍼"),
        /* @__PURE__ */ React.createElement("p", { className: "text-sm font-semibold text-slate-700" }, t.babyNoEvents),
        /* @__PURE__ */ React.createElement("p", { className: "label-meta" }, lang === "zh" ? "點下方按鈕開始記錄今天的照護" : "Use the buttons below to log today’s care"),
        /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => openCreate("feed"), className: "mt-1 min-h-[44px] px-4 rounded-xl bg-[#D5C6E0] text-white text-xs font-semibold" }, lang === "zh" ? "記錄飲食" : "Log a feed")
      )
    }
  )
  )) : viewMode === "tools" ? /* @__PURE__ */ React.createElement("div", { className: "space-y-3 childcare-compact" },
    /* @__PURE__ */ React.createElement("p", { className: "m3-section-title" }, lang === "zh" ? "進階照護工具" : "Care tools"),
    /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-[#5E526A] -mt-1 mb-1 px-0.5" },
      lang === "zh" ? "心情、疫苗、生長百分位與睡眠趨勢集中於此，保持今日頁簡潔。" : "Mood, vaccines, growth percentiles and sleep trends live here so Today stays focused."),
    window.FamCareExtra ? /* @__PURE__ */ React.createElement(React.Fragment, null,
      /* @__PURE__ */ React.createElement(window.FamCareExtra.MoodQuickLog, { member, moods, onSave: onSaveMood, onDelete: onDeleteMood, lang }),
      /* @__PURE__ */ React.createElement(window.FamCareExtra.VaccinationLog, { member, vaccines, onSave: onSaveVaccine, onDelete: onDeleteVaccine, lang }),
      /* @__PURE__ */ React.createElement(window.FamCareExtra.GrowthPercentileCard, { member, events, lang }),
      /* @__PURE__ */ React.createElement(window.FamCareExtra.SleepAnalyticsChart, { events, memberId: member.id, lang, daysBack: 14 })
    ) : /* @__PURE__ */ React.createElement("p", { className: "text-sm text-slate-400" }, lang === "zh" ? "工具模組未載入" : "Tools module not loaded")
  ) : (
    /* Insights View — M3 P0/P1 redesign */
    /* @__PURE__ */ React.createElement("div", { className: "space-y-3 childcare-compact" },
      /* Period header */
      /* @__PURE__ */ React.createElement("div", { className: "neo-card p-3.5 space-y-3" },
        /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2 flex-wrap" },
          /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-bold text-[#3B3146]" }, lang === "zh" ? "洞察" : "Insights"),
          /* @__PURE__ */ React.createElement("div", { className: "m3-seg", style: { flex: "0 0 auto", minWidth: "8.5rem" } },
            /* @__PURE__ */ React.createElement("button", { type: "button", className: insightsScope === "month" ? "is-active" : "", onClick: () => { setInsightsScope("month"); const cur = (insightsCursor || getLocalDateString()); setInsightsCursor(cur.length >= 7 ? cur.slice(0, 7) : getLocalDateString().slice(0, 7)); } }, lang === "zh" ? "月" : "Month"),
            /* @__PURE__ */ React.createElement("button", { type: "button", className: insightsScope === "year" ? "is-active" : "", onClick: () => { setInsightsScope("year"); setInsightsCursor(String(insightsCursor || getLocalDateString()).slice(0, 4)); } }, lang === "zh" ? "年" : "Year")
          )
        ),
        /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2" },
          /* @__PURE__ */ React.createElement("button", { type: "button", className: "neo-btn w-10 h-10 rounded-full flex items-center justify-center text-[#7E6896] shrink-0", onClick: () => {
            if (insightsScope === "year") setInsightsCursor(String(Number((insightsData && insightsData.key) || new Date().getFullYear()) - 1));
            else setInsightsCursor(shiftMonthKey((insightsData && insightsData.key) || getLocalDateString().slice(0, 7), -1));
          }, "aria-label": "Previous" }, /* @__PURE__ */ React.createElement(Icon, { name: "ChevronLeft", className: "w-5 h-5" })),
          /* @__PURE__ */ React.createElement("div", { className: "flex-1 text-center" },
            /* @__PURE__ */ React.createElement("p", { className: "text-sm font-bold text-[#3B3146]" }, insightsData ? insightsData.key : "—"),
            /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-[#5E526A]" },
              insightsData
                ? (lang === "zh"
                    ? `${insightsData.activeDays} 天有紀錄` + (insightsScope === "month" ? ` · 最長空窗 ${insightsData.longestGap} 天` : "")
                    : `${insightsData.activeDays} days logged` + (insightsScope === "month" ? ` · longest gap ${insightsData.longestGap}d` : ""))
                : ""
            )
          ),
          /* @__PURE__ */ React.createElement("button", { type: "button", className: "neo-btn w-10 h-10 rounded-full flex items-center justify-center text-[#7E6896] shrink-0", onClick: () => {
            if (insightsScope === "year") setInsightsCursor(String(Number((insightsData && insightsData.key) || new Date().getFullYear()) + 1));
            else setInsightsCursor(shiftMonthKey((insightsData && insightsData.key) || getLocalDateString().slice(0, 7), 1));
          }, "aria-label": "Next" }, /* @__PURE__ */ React.createElement(Icon, { name: "ChevronRight", className: "w-5 h-5" }))
        ),
        /* Hero story */
        insightsData && insightsData.activeDays > 0
          ? /* @__PURE__ */ React.createElement("div", { className: "rounded-2xl bg-[var(--m3-primary-container)] px-3.5 py-3" },
              /* @__PURE__ */ React.createElement("p", { className: "text-sm font-semibold text-[#3B3146] leading-snug" }, (() => {
                const fmtSleep = (mins) => {
                  const m = Math.round(mins || 0);
                  if (m <= 0) return lang === "zh" ? "—" : "—";
                  const h = Math.floor(m / 60), r = m % 60;
                  return h ? (r ? `${h}h ${r}m` : `${h}h`) : `${r}m`;
                };
                const sp = insightsData.sleepPct;
                const sleepPart = fmtSleep(insightsData.sleepAvg);
                const delta = sp == null ? "" : (sp >= 0 ? ` (+${sp}%)` : ` (${sp}%)`);
                if (lang === "zh") {
                  return `睡眠日均 ${sleepPart}${delta}` + (insightsData.feverDays ? ` · 發燒 ${insightsData.feverDays} 天` : "");
                }
                return `Sleep avg ${sleepPart}${delta}` + (insightsData.feverDays ? ` · fever ${insightsData.feverDays}d` : "");
              })()),
              /* @__PURE__ */ React.createElement("p", { className: "text-[10px] text-[#5E526A] mt-1" },
                lang === "zh" ? "個人紀錄摘要，非臨床評估。百分比需上期至少 3 天有紀錄。" : "Personal log summary — not a clinical assessment. % needs ≥3 days in the previous period."
              )
            )
          : /* @__PURE__ */ React.createElement("div", { className: "rounded-2xl border border-dashed border-[#D5C6E0] px-3.5 py-4 text-center" },
              /* @__PURE__ */ React.createElement("p", { className: "text-sm font-semibold text-[#3B3146]" }, lang === "zh" ? "此期間尚無紀錄" : "No logs in this period"),
              /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-[#5E526A] mt-1" }, lang === "zh" ? "到「今日」記錄餵食、睡眠或排泄後，洞察會在此累積。" : "Log feeds, sleep or nappies on Today to build insights here."),
              /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setViewMode("day"), className: "mt-2 neo-btn-primary px-4 py-2 text-xs font-bold rounded-full" }, lang === "zh" ? "前往今日" : "Go to Today")
            )
      ),

      /* Metric cards */
      insightsData && insightsData.activeDays > 0 ? /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-2" },
        (() => {
          const fmtSleep = (mins) => {
            const m = Math.round(mins || 0);
            if (m <= 0) return "—";
            const h = Math.floor(m / 60), r = m % 60;
            return h ? (r ? `${h}h ${r}m` : `${h}h`) : `${r}m`;
          };
          const deltaNode = (p) => /* @__PURE__ */ React.createElement("span", { className: `text-[10px] font-bold ${p == null ? "text-slate-400" : p >= 0 ? "text-[#456C5B]" : "text-[#9E1515]"}` },
            p == null ? (lang === "zh" ? "無對比" : "n/a") : ((p >= 0 ? "+" : "") + p + "%")
          );
          const age = memberAge != null ? memberAge : 99;
          const cards = [];
          cards.push({ key: "sleep", label: lang === "zh" ? "睡眠日均" : "Sleep avg", value: fmtSleep(insightsData.sleepAvg), sub: lang === "zh" ? `夜 ${fmtSleep(insightsData.nightAvg)} · 午睡 ${fmtSleep(insightsData.napAvg)}` : `Night ${fmtSleep(insightsData.nightAvg)} · Nap ${fmtSleep(insightsData.napAvg)}`, pct: insightsData.sleepPct });
          if (age <= 3) cards.push({ key: "feeds", label: lang === "zh" ? "餵食次數" : "Feeds / day", value: (Math.round(insightsData.feedsAvg * 10) / 10).toString(), sub: lang === "zh" ? `共 ${insightsData.feedsTotal} 次` : `${insightsData.feedsTotal} total`, pct: insightsData.feedsPct });
          if (age < 1 || (age >= 1 && age <= 3)) cards.push({ key: "milk", label: lang === "zh" ? "奶量日均" : "Milk avg", value: Math.round(insightsData.milkAvg) + " ml", sub: "", pct: insightsData.milkPct });
          if (age >= 1) cards.push({ key: "water", label: lang === "zh" ? "水量日均" : "Water avg", value: Math.round(insightsData.waterAvg) + " ml", sub: "", pct: insightsData.waterPct });
          if (age > 3) cards.push({ key: "feeds", label: lang === "zh" ? "餐次日均" : "Meals / day", value: (Math.round(insightsData.feedsAvg * 10) / 10).toString(), sub: lang === "zh" ? `共 ${insightsData.feedsTotal} 次` : `${insightsData.feedsTotal} total`, pct: insightsData.feedsPct });
          cards.push({ key: "nappy", label: isOlder ? (lang === "zh" ? "排泄日均" : "Toilet / day") : (lang === "zh" ? "尿片日均" : "Nappy / day"), value: (Math.round(insightsData.nappyAvg * 10) / 10).toString(), sub: lang === "zh" ? `濕 ${insightsData.nappyWet} · 便 ${insightsData.nappyDirty}` : `Wet ${insightsData.nappyWet} · Dirty ${insightsData.nappyDirty}`, pct: insightsData.nappyPct });
          return cards.slice(0, 4).map((c) => /* @__PURE__ */ React.createElement("button", {
            key: c.key, type: "button",
            onClick: () => setInsightMetric(c.key === "feeds" ? "feeds" : c.key),
            className: `m3-stat text-left transition ${insightMetric === c.key || (c.key === "feeds" && insightMetric === "feeds") ? "ring-2 ring-[#7E6896]/40" : ""}`
          },
            /* @__PURE__ */ React.createElement("p", { className: "m3-stat-label" }, c.label),
            /* @__PURE__ */ React.createElement("p", { className: "m3-stat-value" }, c.value),
            c.sub ? /* @__PURE__ */ React.createElement("p", { className: "text-[10px] text-[#5E526A] mt-0.5 truncate" }, c.sub) : null,
            /* @__PURE__ */ React.createElement("div", { className: "mt-1" }, deltaNode(c.pct))
          ));
        })()
      ) : null,

      /* Single chart with metric chips */
      insightsData && insightsData.activeDays > 0 ? /* @__PURE__ */ React.createElement("div", { className: "neo-card p-3.5 space-y-3" },
        /* @__PURE__ */ React.createElement("p", { className: "m3-section-title mb-0" }, lang === "zh" ? "趨勢" : "Trend"),
        /* @__PURE__ */ React.createElement("div", { className: "m3-chip-row" },
          (() => {
            const age = memberAge != null ? memberAge : 99;
            const chips = [{ id: "sleep", zh: "睡眠", en: "Sleep" }];
            if (age <= 3) chips.push({ id: "feeds", zh: "餵食", en: "Feeds" });
            if (age < 1 || age <= 3) chips.push({ id: "milk", zh: "奶量", en: "Milk" });
            if (age >= 1) chips.push({ id: "water", zh: "水", en: "Water" });
            if (age > 3) chips.push({ id: "feeds", zh: "餐次", en: "Meals" });
            chips.push({ id: "nappy", zh: isOlder ? "排泄" : "尿片", en: isOlder ? "Toilet" : "Nappy" });
            const seen = new Set();
            return chips.filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true))).map((c) =>
              /* @__PURE__ */ React.createElement("button", {
                key: c.id, type: "button",
                onClick: () => setInsightMetric(c.id),
                className: `m3-filter-chip ${insightMetric === c.id ? "is-selected" : ""}`
              }, lang === "zh" ? c.zh : c.en)
            );
          })()
        ),
        /* @__PURE__ */ React.createElement("div", { className: "flex items-end gap-0.5 h-28 mt-1" },
          ((insightsData && insightsData.series) || []).map((s, idx) => {
            const metric = insightMetric || "sleep";
            const raw = metric === "nappy" ? (s.nappy || 0) : (s[metric] || 0);
            const seriesVals = ((insightsData && insightsData.series) || []).map((x) => metric === "nappy" ? (x.nappy || 0) : (x[metric] || 0));
            const maxV = Math.max(1, ...seriesVals);
            const h = Math.max(raw ? 4 : 2, Math.round((raw / maxV) * 100));
            const title = s.day + ": " + raw;
            return /* @__PURE__ */ React.createElement("button", {
              key: metric + idx,
              type: "button",
              title,
              onClick: () => { if (insightsScope === "month" && s.day) { setDayStr(s.day); setViewMode("day"); } },
              className: "flex-1 flex flex-col items-center justify-end h-full min-w-0 gap-0.5 bg-transparent border-0 p-0",
              style: { cursor: insightsScope === "month" ? "pointer" : "default" }
            },
              /* @__PURE__ */ React.createElement("div", {
                className: "w-full rounded-t-md min-w-0",
                style: { height: h + "%", background: metric === "sleep" ? "#7E6896" : metric === "water" ? "#8FB8A6" : metric === "nappy" ? "#C49E72" : "#A893BC", opacity: raw ? 0.9 : 0.18 }
              }),
              (insightsScope === "month" ? (idx % 2 === 0 || idx === seriesVals.length - 1) : true)
                ? /* @__PURE__ */ React.createElement("span", { className: "text-[8px] text-slate-400 truncate w-full text-center" }, s.label)
                : /* @__PURE__ */ React.createElement("span", { className: "text-[8px] text-transparent" }, ".")
            );
          })
        ),
        /* @__PURE__ */ React.createElement("p", { className: "text-[10px] text-[#5E526A] text-center" },
          insightsScope === "month"
            ? (lang === "zh" ? "點長條可跳到該日「今日」檢視" : "Tap a bar to open that day on Today")
            : (lang === "zh" ? "年檢視為每月合計" : "Year view shows monthly totals")
        )
      ) : null,

      /* Year monthly summary list */
      insightsData && insightsScope === "year" && insightsData.activeDays > 0 ? /* @__PURE__ */ React.createElement("div", { className: "neo-card p-3.5 space-y-2" },
        /* @__PURE__ */ React.createElement("p", { className: "m3-section-title" }, lang === "zh" ? "每月摘要" : "Monthly summary"),
        ((insightsData && insightsData.series) || []).filter((s) => s.activeDays > 0).map((s) => {
          const fmtSleep = (mins) => {
            const m = Math.round(mins || 0);
            if (m <= 0) return "—";
            const h = Math.floor(m / 60), r = m % 60;
            return h ? `${h}h${r ? " " + r + "m" : ""}` : `${r}m`;
          };
          return /* @__PURE__ */ React.createElement("button", {
            key: s.ym || s.label,
            type: "button",
            onClick: () => { setInsightsScope("month"); setInsightsCursor((s.ym || (insightsData.key + "-" + s.label))); },
            className: "w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 bg-[var(--m3-surface-low)] border border-[var(--m3-outline-variant)] text-left hover:bg-[var(--m3-primary-container)] transition"
          },
            /* @__PURE__ */ React.createElement("div", null,
              /* @__PURE__ */ React.createElement("p", { className: "text-sm font-bold text-[#3B3146]" }, s.ym || s.label),
              /* @__PURE__ */ React.createElement("p", { className: "text-[10px] text-[#5E526A]" }, lang === "zh" ? `${s.activeDays} 天有紀錄` : `${s.activeDays} days logged`)
            ),
            /* @__PURE__ */ React.createElement("div", { className: "text-right text-[11px] text-[#5E526A]" },
              /* @__PURE__ */ React.createElement("p", null, lang === "zh" ? "睡眠 " : "Sleep ", fmtSleep(s.sleep / Math.max(s.activeDays, 1))),
              /* @__PURE__ */ React.createElement("p", null, (s.feeds || 0) + (lang === "zh" ? " 次餵食" : " feeds"))
            )
          );
        })
      ) : null,

      /* Flags this month */
      insightsData && insightsScope === "month" ? /* @__PURE__ */ React.createElement("div", { className: "neo-card p-3.5 space-y-3" },
        /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2 flex-wrap" },
          /* @__PURE__ */ React.createElement("p", { className: "m3-section-title mb-0" }, lang === "zh" ? "本月標記" : "Flags this month"),
          /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5 flex-wrap" },
            /* @__PURE__ */ React.createElement("span", { className: "m3-filter-chip is-selected text-[10px]" }, "🌡️ ", lang === "zh" ? `發燒 ${insightsData.feverDays}` : `Fever ${insightsData.feverDays}`),
            /* @__PURE__ */ React.createElement("span", { className: "m3-filter-chip text-[10px]" }, "🧷 ", lang === "zh" ? `異常 ${insightsData.nappyAbnormal}` : `Nappy ${insightsData.nappyAbnormal}`)
          )
        ),
        /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-7 gap-1" },
          ...(lang === "zh" ? ["日","一","二","三","四","五","六"] : ["S","M","T","W","T","F","S"]).map((w, i) =>
            /* @__PURE__ */ React.createElement("div", { key: "iw" + i, className: "text-center text-[10px] font-bold text-[#7E6896]" }, w)
          ),
          ...(() => {
            const key = (insightsData && insightsData.key) || getLocalDateString().slice(0, 7);
            const [yy, mm] = key.split("-").map(Number);
            const startPad = new Date(yy, mm - 1, 1).getDay();
            const nDays = daysInYm(key);
            const stickers = (insightsData && insightsData.stickers) || {};
            const cells = [];
            for (let i = 0; i < startPad; i++) cells.push(/* @__PURE__ */ React.createElement("div", { key: "ie" + i, className: "h-10" }));
            for (let d = 1; d <= nDays; d++) {
              const ds = key + "-" + pad2i(d);
              const st = stickers[ds] || {};
              const flagged = st.fever || st.nappy;
              cells.push(/* @__PURE__ */ React.createElement("button", {
                key: ds,
                type: "button",
                onClick: () => { setDayStr(ds); setViewMode("day"); setCalOpen(false); },
                className: `h-10 rounded-xl flex flex-col items-center justify-center relative transition ${flagged ? "bg-[#E9E0F0] ring-1 ring-[#7E6896]/35" : st.hasLog ? "bg-[#FAF5EB]" : "bg-transparent hover:bg-[#FAF5EB]/80"}`
              },
                /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-bold text-[#3B3146]" }, d),
                /* @__PURE__ */ React.createElement("span", { className: "text-[9px] leading-none" }, (st.fever ? "🌡️" : "") + (st.nappy ? "🧷" : "") || (st.hasLog ? "·" : ""))
              ));
            }
            return cells;
          })()
        ),
        /* @__PURE__ */ React.createElement("p", { className: "text-[10px] text-[#5E526A] text-center" }, lang === "zh" ? "點日期可跳到「今日」檢視該天紀錄" : "Tap a date to open that day on Today")
      ) : null,

      /* Growth snapshot */
      insightsData && insightsData.growthSnap ? /* @__PURE__ */ React.createElement("div", { className: "neo-card p-3.5 space-y-2" },
        /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between" },
          /* @__PURE__ */ React.createElement("p", { className: "m3-section-title mb-0" }, lang === "zh" ? "生長快照" : "Growth snapshot"),
          /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setViewMode("tools"), className: "text-[11px] font-semibold text-[#7E6896]" }, lang === "zh" ? "參考百分位 →" : "Percentiles →")
        ),
        /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-2" },
          /* @__PURE__ */ React.createElement("div", { className: "m3-stat" },
            /* @__PURE__ */ React.createElement("p", { className: "m3-stat-label" }, lang === "zh" ? "體重" : "Weight"),
            /* @__PURE__ */ React.createElement("p", { className: "m3-stat-value" }, insightsData.growthSnap.weightKg != null ? insightsData.growthSnap.weightKg + " kg" : "—"),
            insightsData.growthSnap.weightDelta != null
              ? /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold mt-0.5 " + (insightsData.growthSnap.weightDelta >= 0 ? "text-[#456C5B]" : "text-[#9E1515]") },
                  (insightsData.growthSnap.weightDelta >= 0 ? "+" : "") + insightsData.growthSnap.weightDelta + " kg")
              : null
          ),
          /* @__PURE__ */ React.createElement("div", { className: "m3-stat" },
            /* @__PURE__ */ React.createElement("p", { className: "m3-stat-label" }, lang === "zh" ? "身高" : "Height"),
            /* @__PURE__ */ React.createElement("p", { className: "m3-stat-value" }, insightsData.growthSnap.heightCm != null ? insightsData.growthSnap.heightCm + " cm" : "—"),
            insightsData.growthSnap.heightDelta != null
              ? /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold mt-0.5 " + (insightsData.growthSnap.heightDelta >= 0 ? "text-[#456C5B]" : "text-[#9E1515]") },
                  (insightsData.growthSnap.heightDelta >= 0 ? "+" : "") + insightsData.growthSnap.heightDelta + " cm")
              : null
          )
        ),
        /* @__PURE__ */ React.createElement("p", { className: "text-[10px] text-[#5E526A]" },
          (insightsData.growthSnap.at ? getLocalDateString(insightsData.growthSnap.at) : "") +
          (lang === "zh" ? ` · 共 ${insightsData.growthSnap.count} 筆生長紀錄` : ` · ${insightsData.growthSnap.count} growth entries`)
        )
      ) : null
    )
  ), (viewMode !== "day" && viewMode !== "tools" && growthRecords.length > 0) && /* @__PURE__ */ React.createElement("div", { className: "neo-card p-4 space-y-4" },
    /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2" },
      /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-bold text-[#3B3146] flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Icon, { name: "Activity", className: "w-4 h-4 text-[#7E6896]" }), t.babyGrowth),
      /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-semibold text-[#7E6896]" }, growthRecords.length, " ", lang === "zh" ? "\u7B46" : "entries")
    ),
    growthChart && growthChart.weight && growthChart.weight.length >= 2 ? /* @__PURE__ */ React.createElement("div", { className: "rounded-xl bg-[#FAF5EB] border border-[#D5C6E0] p-3" },
      /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold text-[#7E6896] mb-2" }, lang === "zh" ? "體重趨勢 (kg)" : "Weight trend (kg)"),
      /* @__PURE__ */ React.createElement("div", { className: "flex items-end gap-1 h-24" }, growthChart.weight.map((pt) => /* @__PURE__ */ React.createElement("div", { key: "w-" + pt.id, className: "flex-1 flex flex-col items-center justify-end h-full gap-1 min-w-0" },
        /* @__PURE__ */ React.createElement("span", { className: "text-[9px] font-mono font-bold text-[#7E6896] truncate w-full text-center" }, pt.value),
        /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-[28px] mx-auto rounded-t-md bg-[#D5C6E0]", style: { height: Math.max(10, pt.pct) + "%" }, title: String(pt.value) })
      ))),
      /* @__PURE__ */ React.createElement("div", { className: "flex justify-between mt-1 text-[9px] text-slate-400 font-mono" },
        /* @__PURE__ */ React.createElement("span", null, growthChart.weight[0].at ? getLocalDateString(growthChart.weight[0].at) : ""),
        /* @__PURE__ */ React.createElement("span", null, growthChart.weight[growthChart.weight.length - 1].at ? getLocalDateString(growthChart.weight[growthChart.weight.length - 1].at) : "")
      )
    ) : null,
    growthChart && growthChart.height && growthChart.height.length >= 2 ? /* @__PURE__ */ React.createElement("div", { className: "rounded-xl bg-sky-50 border border-sky-100 p-3" },
      /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold text-sky-700 mb-2" }, lang === "zh" ? "身高趨勢 (cm)" : "Height trend (cm)"),
      /* @__PURE__ */ React.createElement("div", { className: "flex items-end gap-1 h-24" }, growthChart.height.map((pt) => /* @__PURE__ */ React.createElement("div", { key: "h-" + pt.id, className: "flex-1 flex flex-col items-center justify-end h-full gap-1 min-w-0" },
        /* @__PURE__ */ React.createElement("span", { className: "text-[9px] font-mono font-bold text-sky-800 truncate w-full text-center" }, pt.value),
        /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-[28px] mx-auto rounded-t-md bg-sky-400", style: { height: Math.max(10, pt.pct) + "%" }, title: String(pt.value) })
      ))),
      /* @__PURE__ */ React.createElement("div", { className: "flex justify-between mt-1 text-[9px] text-slate-400 font-mono" },
        /* @__PURE__ */ React.createElement("span", null, growthChart.height[0].at ? getLocalDateString(growthChart.height[0].at) : ""),
        /* @__PURE__ */ React.createElement("span", null, growthChart.height[growthChart.height.length - 1].at ? getLocalDateString(growthChart.height[growthChart.height.length - 1].at) : "")
      )
    ) : null,
    !isOlder && growthChart && growthChart.head && growthChart.head.length >= 2 ? /* @__PURE__ */ React.createElement("div", { className: "rounded-xl bg-violet-50 border border-violet-100 p-3" },
      /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold text-violet-700 mb-2" }, lang === "zh" ? "頭圍趨勢 (cm)" : "Head circumference (cm)"),
      /* @__PURE__ */ React.createElement("div", { className: "flex items-end gap-1 h-20" }, growthChart.head.map((pt) => /* @__PURE__ */ React.createElement("div", { key: "hc-" + pt.id, className: "flex-1 flex flex-col items-center justify-end h-full gap-1 min-w-0" },
        /* @__PURE__ */ React.createElement("span", { className: "text-[9px] font-mono font-bold text-violet-800 truncate w-full text-center" }, pt.value),
        /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-[28px] mx-auto rounded-t-md bg-violet-400", style: { height: Math.max(10, pt.pct) + "%" }, title: String(pt.value) })
      )))
    ) : null,
    /* @__PURE__ */ React.createElement("div", { className: "overflow-x-auto" },
      /* @__PURE__ */ React.createElement("table", { className: "w-full text-xs text-left" },
        /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", { className: "text-[10px] uppercase tracking-wide text-[#7E6896] border-b border-[#D5C6E0]" },
          /* @__PURE__ */ React.createElement("th", { className: "py-1.5 pr-2 font-bold" }, lang === "zh" ? "日期" : "Date"),
          /* @__PURE__ */ React.createElement("th", { className: "py-1.5 pr-2 font-bold" }, t.babyWeightKg),
          /* @__PURE__ */ React.createElement("th", { className: "py-1.5 pr-2 font-bold" }, t.babyHeightCm),
          !isOlder && /* @__PURE__ */ React.createElement("th", { className: "py-1.5 font-bold" }, t.babyHeadCm)
        )),
        /* @__PURE__ */ React.createElement("tbody", null, [...growthRecords].reverse().map((g) => /* @__PURE__ */ React.createElement("tr", { key: g.id, className: "border-b border-[#E7F2EC] last:border-0" },
          /* @__PURE__ */ React.createElement("td", { className: "py-2 pr-2 font-mono text-slate-600 whitespace-nowrap" }, g.at ? getLocalDateString(g.at) : "\u2014"),
          /* @__PURE__ */ React.createElement("td", { className: "py-2 pr-2 font-semibold text-[#3B3146]" }, g.weightKg != null ? g.weightKg : "\u2014"),
          /* @__PURE__ */ React.createElement("td", { className: "py-2 pr-2 text-slate-700" }, g.heightCm != null ? g.heightCm : "\u2014"),
          !isOlder && /* @__PURE__ */ React.createElement("td", { className: "py-2 text-slate-700" }, g.headCm != null ? g.headCm : "\u2014")
        )))
      )
    )
  ), detail && /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop", onClick: () => setDetail(null) }, /* @__PURE__ */ React.createElement("div", { className: "rounded-t-3xl sm:rounded-2xl max-w-md w-full modal-sheet flex flex-col overflow-hidden p-5 space-y-3", onClick: (e) => e.stopPropagation() }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm" }, t.babyDetail), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setDetail(null), className: "p-2 text-slate-400" }, /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-4 h-4" }))), /* @__PURE__ */ React.createElement("p", { className: "text-sm font-semibold text-slate-800" }, formatBabyEventTitle(detail, lang, memberAge)), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500" }, detail.at ? new Date(detail.at).toLocaleString() : ""), (detail.statusTags || []).length > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1" }, detail.statusTags.map((tg) => /* @__PURE__ */ React.createElement("span", { key: tg, className: "text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E7F2EC] text-[#3B3146] border border-[#7E6896]" }, tg))), detail.notes && /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 italic" }, detail.notes), (detail.images && detail.images.length ? detail.images : detail.image ? [detail.image] : []).length > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2 pt-1" }, (detail.images && detail.images.length ? detail.images : [detail.image]).filter(Boolean).map((src, i) => /* @__PURE__ */ React.createElement("img", { key: i, src, alt: "", className: "h-20 w-20 object-cover rounded-lg border border-[#D5C6E0]", onClick: () => typeof onPreviewImage === "function" && onPreviewImage(src) }))), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 pt-2" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => openEdit(detail), className: "flex-1 min-h-[44px] bg-[#D5C6E0] text-white text-xs font-semibold rounded-xl" }, t.babyEditEvent), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => {
    onDelete(detail.id);
    setDetail(null);
  }, className: "neo-btn neo-btn-danger min-h-[44px] px-4 text-xs font-semibold rounded-xl" }, t.babyDeleteEvent)))), formOpen && /* @__PURE__ */ React.createElement(
    BabyEventForm,
    {
      type: formOpen,
      memberId: member.id,
      memberAge,
      initial: editing,
      onClose: () => {
        setFormOpen(null);
        setEditing(null);
      },
      onSave: (ev) => {
        onSave(ev);
        setFormOpen(null);
        setEditing(null);
      },
      t,
      lang
    }
  ), bulkOpen && /* @__PURE__ */ React.createElement(
    BulkChildcareModal,
    {
      memberId: member.id,
      memberAge,
      initialDate: dayStr,
      onClose: () => setBulkOpen(false),
      onSaveAll: (evs) => {
        (evs || []).forEach((ev) => onSave(ev));
        setBulkOpen(false);
      },
      lang
    }
  ));
}
function BabyEventForm({ type, memberId, memberAge, initial, onClose, onSave, t, lang }) {
  const isOlder = memberAge != null && memberAge >= 4;
  const PRESET_NAPPY_TAGS = isOlder ? lang === "zh" ? ["\u6392\u4FBF\u6B63\u5E38", "\u8179\u7009/\u6C34\u6A23", "\u4FBF\u79D8/\u4E7E\u786C", "\u6392\u5C3F\u6B63\u5E38", "\u983B\u5C3F", "\u5C3F\u8272\u504F\u6DF1", "\u8179\u8139", "\u6D88\u5316\u4E0D\u826F"] : ["Normal stool", "Diarrhea", "Constipated", "Normal urine", "Frequent urination", "Dark urine", "Bloating", "Indigestion"] : lang === "zh" ? ["\u6B63\u5E38", "\u8EDF\u4FBF", "\u786C\u4FBF", "\u6C34\u6A23", "\u9ECF\u6DB2", "\u7DA0\u8272", "\u9EC3\u8272", "\u5E36\u8840\u7D72", "\u81ED\u5473\u91CD", "\u7D05\u75B9", "\u91CF\u5C11", "\u91CF\u591A"] : ["Normal", "Soft", "Hard", "Watery", "Mucus", "Green", "Yellow", "Blood-tinged", "Strong odour", "Rash", "Small amount", "Large amount"];
  const nowLocal = toDatetimeLocalValue(initial && initial.at ? initial.at : null);
  const [atLocal, setAtLocal] = useState(nowLocal);
  const [feedKind, setFeedKind] = useState(initial && initial.feedKind || (isOlder ? "breakfast" : "formula"));
  const [calories, setCalories] = useState(initial && initial.calories != null ? String(initial.calories) : "");
  const [amountMl, setAmountMl] = useState(initial && initial.amountMl != null ? String(initial.amountMl) : "");
  const [durationMin, setDurationMin] = useState(initial && initial.durationMin != null ? String(initial.durationMin) : "");
  const [foodNote, setFoodNote] = useState(initial && initial.foodNote || "");
  const [side, setSide] = useState(initial && initial.side || "");
  const [wet, setWet] = useState(initial ? !!initial.wet : true);
  const [dirty, setDirty] = useState(initial ? !!initial.dirty : false);
  const [statusTags, setStatusTags] = useState(() => Array.isArray(initial && initial.statusTags) ? [...initial.statusTags] : []);
  const [customTag, setCustomTag] = useState("");
  const [notes, setNotes] = useState(initial && initial.notes || initial && initial.stoolNote || "");
  const [images, setImages] = useState(() => Array.isArray(initial && initial.images) ? initial.images.slice(0, 3) : initial && initial.image ? [initial.image] : []);
  const [sleepStart, setSleepStart] = useState(toDatetimeLocalValue(initial && initial.sleepStart ? initial.sleepStart : null));
  const [sleepEnd, setSleepEnd] = useState(toDatetimeLocalValue(initial && initial.sleepEnd ? initial.sleepEnd : null));
  const [weightKg, setWeightKg] = useState(initial && initial.weightKg != null ? String(initial.weightKg) : "");
  const [heightCm, setHeightCm] = useState(initial && initial.heightCm != null ? String(initial.heightCm) : "");
  const [headCm, setHeadCm] = useState(initial && initial.headCm != null ? String(initial.headCm) : "");
  const toggleTag = (tag) => {
    setStatusTags((prev) => prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]);
  };
  const addCustomTag = () => {
    const tag = customTag.trim();
    if (!tag) return;
    setStatusTags((prev) => prev.includes(tag) ? prev : [...prev, tag]);
    setCustomTag("");
  };
  const submit = (e) => {
    e.preventDefault();
    let atIso = (/* @__PURE__ */ new Date()).toISOString();
    try {
      if (atLocal) {
        const d = new Date(atLocal);
        if (!isNaN(d.getTime())) atIso = d.toISOString();
      }
    } catch (_) {
    }
    const base = {
      id: initial && initial.id,
      memberId,
      type,
      at: atIso,
      notes: notes.trim() || void 0
    };
    if (type === "feed") {
      onSave({
        ...base,
        feedKind,
        calories: calories !== "" ? Number(calories) : void 0,
        amountMl: amountMl !== "" ? Number(amountMl) : void 0,
        durationMin: durationMin !== "" ? Number(durationMin) : void 0,
        foodNote: foodNote.trim() || void 0,
        side: side || void 0
      });
    } else if (type === "nappy") {
      onSave({
        ...base,
        wet: !!wet,
        dirty: !!dirty,
        statusTags: statusTags.length ? statusTags : void 0,
        images: images && images.length ? images.slice(0, 3) : void 0,
        image: images && images[0] ? images[0] : void 0
      });
    } else if (type === "sleep") {
      let ss = atIso, se = atIso;
      try {
        if (sleepStart) {
          const d = new Date(sleepStart);
          if (!isNaN(d.getTime())) ss = d.toISOString();
        }
        if (sleepEnd) {
          const d = new Date(sleepEnd);
          if (!isNaN(d.getTime())) se = d.toISOString();
        }
      } catch (_) {
      }
      onSave({ ...base, at: se, sleepStart: ss, sleepEnd: se });
    } else if (type === "growth") {
      onSave({
        ...base,
        weightKg: weightKg !== "" ? Number(weightKg) : void 0,
        heightCm: heightCm !== "" ? Number(heightCm) : void 0,
        headCm: headCm !== "" ? Number(headCm) : void 0
      });
    } else if (type === "bath") {
      onSave({
        ...base,
        durationMin: durationMin !== "" ? Number(durationMin) : void 0
      });
    }
  };
  const title = type === "feed" ? isOlder ? t.babyAddFeed : t.babyAddFeedBaby || t.babyAddFeed : type === "nappy" ? isOlder ? t.babyAddNappy : t.babyAddNappyBaby || t.babyAddNappy : type === "sleep" ? t.babyAddSleep : type === "bath" ? t.babyAddBath || "Log bath" : t.babyAddGrowth;
  const sel = "bg-[#D5C6E0] text-white border-[#D5C6E0]";
  const unsel = "bg-white text-slate-600 border-[#D5C6E0]";
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop", onClick: onClose }, /* @__PURE__ */ React.createElement("form", { onSubmit: submit, className: "rounded-t-3xl sm:rounded-2xl max-w-md w-full modal-sheet flex flex-col overflow-hidden p-5 space-y-3 max-h-[90vh] overflow-y-auto", onClick: (e) => e.stopPropagation() }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm" }, title), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "p-2 text-slate-400" }, /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-4 h-4" }))), type !== "sleep" && /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-semibold text-slate-600" }, t.babyEventTime, /* @__PURE__ */ React.createElement("input", { type: "datetime-local", value: atLocal, onChange: (e) => setAtLocal(e.target.value), className: "mt-1 w-full rounded-xl px-3 py-2 text-sm", required: true }), /* @__PURE__ */ React.createElement(TimeQuickChips, { value: atLocal, onChange: setAtLocal, lang })), type === "feed" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "text-xs font-semibold text-slate-600 mb-1.5" }, t.babyFeedKind), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1.5" }, isOlder ? [
    ["breakfast", lang === "zh" ? "\u65E9\u9910" : "Breakfast"],
    ["lunch", lang === "zh" ? "\u5348\u9910" : "Lunch"],
    ["dinner", lang === "zh" ? "\u665A\u9910" : "Dinner"],
    ["snack", lang === "zh" ? "\u9EDE\u5FC3/\u5C0F\u98DF" : "Snack"],
    ["water", lang === "zh" ? "\u98F2\u6C34/\u6C34\u5206" : "Water/Drink"],
    ["other", lang === "zh" ? "\u5176\u4ED6" : "Other"]
  ].map(([k, lab]) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: k,
      type: "button",
      onClick: () => setFeedKind(k),
      className: `px-2.5 py-1.5 rounded-full text-[11px] font-semibold border ${feedKind === k ? sel : unsel}`
    },
    lab
  )) : [
    ["breast", t.babyBreast],
    ["formula", t.babyFormula],
    ["solid", t.babySolid],
    ["mixed", t.babyMixed],
    ["other", t.babyOther]
  ].map(([k, lab]) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: k,
      type: "button",
      onClick: () => setFeedKind(k),
      className: `px-2.5 py-1.5 rounded-full text-[11px] font-semibold border ${feedKind === k ? sel : unsel}`
    },
    lab
  )))), isOlder && feedKind !== "water" && /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-semibold text-slate-600" }, t.caloriesLabel || (lang === "zh" ? "\u5361\u8DEF\u91CC (kcal)" : "Calories (kcal)"), /* @__PURE__ */ React.createElement("input", { type: "number", min: "0", step: "1", value: calories, onChange: (e) => setCalories(e.target.value), className: "mt-1 w-full rounded-xl px-3 py-2 text-sm", placeholder: "e.g. 450" })), !isOlder && (feedKind === "formula" || feedKind === "mixed" || feedKind === "other") || isOlder && (feedKind === "water" || feedKind === "other") ? /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-semibold text-slate-600" }, t.babyAmountMl || (lang === "zh" ? "\u651D\u53D6\u91CF/\u98F2\u6C34\u91CF (ml)" : "Amount (ml)"), /* @__PURE__ */ React.createElement("input", { type: "number", min: "0", step: "1", value: amountMl, onChange: (e) => setAmountMl(e.target.value), className: "mt-1 w-full rounded-xl px-3 py-2 text-sm", placeholder: "250" })) : null, !isOlder && (feedKind === "breast" || feedKind === "mixed") && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-semibold text-slate-600" }, t.babyDurationMin, /* @__PURE__ */ React.createElement("input", { type: "number", min: "0", step: "1", value: durationMin, onChange: (e) => setDurationMin(e.target.value), className: "mt-1 w-full rounded-xl px-3 py-2 text-sm", placeholder: "15" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "text-xs font-semibold text-slate-600 mb-1.5" }, t.babySide), /* @__PURE__ */ React.createElement("div", { className: "flex gap-1.5" }, [["L", t.babySideL], ["R", t.babySideR], ["both", t.babySideBoth]].map(([k, lab]) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: k,
      type: "button",
      onClick: () => setSide(k),
      className: `px-3 py-1.5 rounded-full text-[11px] font-semibold border ${side === k ? sel : unsel}`
    },
    lab
  ))))), /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-semibold text-slate-600" }, t.babyFoodNote, /* @__PURE__ */ React.createElement("input", { type: "text", value: foodNote, onChange: (e) => setFoodNote(e.target.value), className: "mt-1 w-full rounded-xl px-3 py-2 text-sm", placeholder: lang === "zh" ? "\u98DF\u7269\u5167\u5BB9\u3001\u6C34\u5206\u6216\u5099\u8A3B" : "Food details, drink type, or notes" }))), type === "nappy" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => setWet((v) => !v),
      className: `flex-1 min-h-[44px] rounded-xl text-xs font-semibold border transition ${wet ? "bg-[#B8D4E8] text-[#2F4A5C] border-[#D5C6E0] ring-2 ring-[#B8D4E8]/80" : unsel}`
    },
    isOlder ? lang === "zh" ? "\u5C0F\u4FBF (Urine)" : "Urine" : t.babyWet
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => setDirty((v) => !v),
      className: `flex-1 min-h-[44px] rounded-xl text-xs font-semibold border transition ${dirty ? "bg-[#E8C9A0] text-[#5C4520] border-[#7E6896] ring-2 ring-[#E8C9A0]/80" : unsel}`
    },
    isOlder ? lang === "zh" ? "\u5927\u4FBF (Stool)" : "Stool" : t.babyDirty
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "text-xs font-semibold text-slate-600 mb-1" }, isOlder ? lang === "zh" ? "\u6392\u6CC4 / \u6D88\u5316\u72C0\u614B" : "Status & Symptoms" : t.babyNappyStatus), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1.5 mb-2" }, PRESET_NAPPY_TAGS.map((tag) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: tag,
      type: "button",
      onClick: () => toggleTag(tag),
      className: `px-2.5 py-1.5 rounded-full text-[11px] font-semibold border transition ${statusTags.includes(tag) ? "bg-[#D5C6E0] text-white border-[#D5C6E0]" : "bg-white text-slate-600 border-[#D5C6E0] hover:bg-[#E7F2EC]"}`
    },
    tag
  )), statusTags.filter((tg) => !PRESET_NAPPY_TAGS.includes(tg)).map((tag) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: tag,
      type: "button",
      onClick: () => toggleTag(tag),
      className: "px-2.5 py-1.5 rounded-full text-[11px] font-semibold border bg-[#D5C6E0] text-white border-[#D5C6E0]"
    },
    tag,
    " \xD7"
  ))), /* @__PURE__ */ React.createElement("div", { className: "flex gap-1.5" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      value: customTag,
      onChange: (e) => setCustomTag(e.target.value),
      onKeyDown: (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          addCustomTag();
        }
      },
      className: "flex-1 rounded-xl px-3 py-2 text-sm",
      placeholder: t.babyCustomTag
    }
  ), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: addCustomTag, className: "min-h-[40px] px-3 rounded-xl bg-[#E7F2EC] text-[#7E6896] border border-[#D5C6E0] text-xs font-semibold" }, t.babyAddTag)))), type === "sleep" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-semibold text-slate-600" }, t.babySleepStart, /* @__PURE__ */ React.createElement("input", { type: "datetime-local", value: sleepStart, onChange: (e) => setSleepStart(e.target.value), className: "mt-1 w-full rounded-xl px-3 py-2 text-sm", required: true })), /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-semibold text-slate-600" }, t.babySleepEnd, /* @__PURE__ */ React.createElement("input", { type: "datetime-local", value: sleepEnd, onChange: (e) => setSleepEnd(e.target.value), className: "mt-1 w-full rounded-xl px-3 py-2 text-sm", required: true }))), type === "growth" && /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 gap-2" }, /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-semibold text-slate-600" }, t.babyWeightKg, /* @__PURE__ */ React.createElement("input", { type: "number", min: "0", step: "0.01", value: weightKg, onChange: (e) => setWeightKg(e.target.value), className: "mt-1 w-full rounded-xl px-3 py-2 text-sm", placeholder: "e.g. 24.5" })), /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-semibold text-slate-600" }, t.babyHeightCm, /* @__PURE__ */ React.createElement("input", { type: "number", min: "0", step: "0.1", value: heightCm, onChange: (e) => setHeightCm(e.target.value), className: "mt-1 w-full rounded-xl px-3 py-2 text-sm", placeholder: "e.g. 125" })), !isOlder && /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-semibold text-slate-600" }, t.babyHeadCm, /* @__PURE__ */ React.createElement("input", { type: "number", min: "0", step: "0.1", value: headCm, onChange: (e) => setHeadCm(e.target.value), className: "mt-1 w-full rounded-xl px-3 py-2 text-sm", placeholder: "e.g. 48" }))), type === "bath" && /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-semibold text-slate-600" }, t.babyBathDuration || (lang === "zh" ? "時長（分鐘）" : "Duration (min)"), /* @__PURE__ */ React.createElement("input", { type: "number", min: "0", step: "1", value: durationMin, onChange: (e) => setDurationMin(e.target.value), className: "mt-1 w-full rounded-xl px-3 py-2 text-sm", placeholder: "15" })), /* @__PURE__ */ React.createElement("label", { className: "block text-xs font-semibold text-slate-600" }, lang === "zh" ? "\u5099\u8A3B" : "Notes", /* @__PURE__ */ React.createElement("input", { type: "text", value: notes, onChange: (e) => setNotes(e.target.value), className: "mt-1 w-full rounded-xl px-3 py-2 text-sm" })), /* @__PURE__ */ React.createElement("button", { type: "submit", className: "w-full min-h-[44px] bg-[#D5C6E0] hover:bg-[#7E6896] text-white font-semibold text-sm rounded-xl" }, t.babySaveEvent)));
}
function BulkChildcareModal({ memberId, memberAge, initialDate, onClose, onSaveAll, lang }) {
  const isOlder = memberAge != null && memberAge >= 4;
  const [dateStr, setDateStr] = useState(initialDate || getLocalDateString());
  const nowHm = () => {
    const d = /* @__PURE__ */ new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  };
  const makeRow = (kind) => {
    const id = "row_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
    const hm = nowHm();
    if (kind === "toilet") {
      return { id, kind: "toilet", time: hm, wet: true, dirty: false, tag: "", notes: "" };
    }
    if (kind === "sleep") {
      return { id, kind: "sleep", startTime: "13:00", endTime: "14:30", notes: "" };
    }
    if (kind === "drink") {
      return { id, kind: "drink", time: hm, feedKind: isOlder ? "water" : "formula", amountMl: isOlder ? "250" : "150", durationMin: "", notes: "" };
    }
    return { id, kind: "meal", time: hm, feedKind: isOlder ? "lunch" : "solid", foodNote: "", calories: "", notes: "" };
  };
  const [rows, setRows] = useState(() => [
    makeRow("meal"),
    makeRow("drink"),
    makeRow("toilet"),
    makeRow("sleep")
  ]);
  const addRow = (kind) => setRows((prev) => [...prev, makeRow(kind)]);
  const updateRow = (id, patch) => setRows((prev) => prev.map((r) => r.id === id ? { ...r, ...patch } : r));
  const removeRow = (id) => setRows((prev) => prev.filter((r) => r.id !== id));
  const toIsoOnDate = (dStr, hm) => {
    const tStr = hm && /^\d{2}:\d{2}$/.test(hm) ? hm : "12:00";
    const dt = new Date(`${dStr}T${tStr}:00`);
    return isNaN(dt.getTime()) ? (/* @__PURE__ */ new Date()).toISOString() : dt.toISOString();
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!rows.length) return;
    const events = [];
    rows.forEach((r) => {
      if (r.kind === "toilet") {
        events.push({
          memberId,
          type: "nappy",
          at: toIsoOnDate(dateStr, r.time),
          wet: !!r.wet,
          dirty: !!r.dirty,
          statusTags: r.tag ? [r.tag] : void 0,
          notes: r.notes.trim() || void 0
        });
      } else if (r.kind === "sleep") {
        const ss = new Date(`${dateStr}T${r.startTime || "21:00"}:00`);
        let se = new Date(`${dateStr}T${r.endTime || "07:00"}:00`);
        if (!isNaN(ss.getTime()) && !isNaN(se.getTime()) && se <= ss) {
          se = new Date(se.getTime() + 86400000);
        }
        const ssIso = isNaN(ss.getTime()) ? (/* @__PURE__ */ new Date()).toISOString() : ss.toISOString();
        const seIso = isNaN(se.getTime()) ? ssIso : se.toISOString();
        events.push({
          memberId,
          type: "sleep",
          at: seIso,
          sleepStart: ssIso,
          sleepEnd: seIso,
          notes: r.notes.trim() || void 0
        });
      } else if (r.kind === "drink") {
        events.push({
          memberId,
          type: "feed",
          at: toIsoOnDate(dateStr, r.time),
          feedKind: r.feedKind || (isOlder ? "water" : "formula"),
          amountMl: r.amountMl !== "" ? Number(r.amountMl) : void 0,
          durationMin: r.durationMin !== "" ? Number(r.durationMin) : void 0,
          notes: r.notes.trim() || void 0
        });
      } else if (r.kind === "meal") {
        events.push({
          memberId,
          type: "feed",
          at: toIsoOnDate(dateStr, r.time),
          feedKind: r.feedKind || (isOlder ? "lunch" : "solid"),
          foodNote: r.foodNote.trim() || void 0,
          calories: r.calories !== "" ? Number(r.calories) : void 0,
          notes: r.notes.trim() || void 0
        });
      }
    });
    onSaveAll(events);
  };
  const kindMeta = {
    meal: { icon: "🍽️", en: "Meal", zh: "餐食", badge: "bg-sakura-100 text-sakura-800 border-sakura-200" },
    drink: { icon: "🥛", en: "Milk / Water", zh: "奶 / 飲水", badge: "bg-sky-50 text-sky-800 border-sky-200" },
    toilet: { icon: "🚽", en: isOlder ? "Toilet" : "Nappy / Toilet", zh: isOlder ? "如廁" : "換片 / 如廁", badge: "bg-amber-50 text-amber-800 border-amber-200" },
    sleep: { icon: "🌙", en: "Sleep", zh: "睡眠", badge: "bg-indigo-50 text-indigo-800 border-indigo-200" }
  };
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop", onClick: onClose },
    /* @__PURE__ */ React.createElement("div", { className: "rounded-t-3xl sm:rounded-2xl max-w-2xl w-full modal-sheet flex flex-col overflow-hidden", onClick: (e) => e.stopPropagation() },
      /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex items-center justify-between gap-3 px-5 py-4 border-b border-sakura-100/80" },
        /* @__PURE__ */ React.createElement("div", null,
          /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-4 h-4 text-sakura-600" }), lang === "zh" ? "批量輸入照護紀錄" : "Bulk Childcare Input"),
          /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 mt-0.5" }, lang === "zh" ? "一次新增多筆如廁、睡眠、餐食與飲水／奶量" : "Log multiple toilet, sleep, meal, and milk/water entries at once")
        ),
        /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "p-1.5 text-slate-500 hover:text-slate-700" }, /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-5 h-5" }))
      ),
      /* @__PURE__ */ React.createElement("form", { id: "bulk-childcare-form", onSubmit: handleSubmit, className: "flex-1 min-h-0 overflow-y-auto p-5 space-y-4" },
        /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-end justify-between gap-3 neo-card-sm p-3.5" },
          /* @__PURE__ */ React.createElement("label", { className: "text-xs font-semibold text-slate-700" },
            lang === "zh" ? "記錄日期" : "Log date",
            /* @__PURE__ */ React.createElement("input", { type: "date", value: dateStr, onChange: (e) => setDateStr(e.target.value), className: "mt-1 rounded-xl px-3 py-1.5 text-xs", required: true })
          ),
          /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1.5" },
            ["meal", "drink", "toilet", "sleep"].map((k) => /* @__PURE__ */ React.createElement("button", {
              key: k,
              type: "button",
              onClick: () => addRow(k),
              className: "neo-btn px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 flex items-center gap-1"
            }, /* @__PURE__ */ React.createElement("span", null, kindMeta[k].icon), "+ ", lang === "zh" ? kindMeta[k].zh : kindMeta[k].en))
          )
        ),
        rows.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "neo-card-sm p-6 text-center text-xs text-slate-500" }, lang === "zh" ? "請點上方按鈕新增紀錄列" : "Tap any category button above to add a row.") : /* @__PURE__ */ React.createElement("div", { className: "space-y-3" }, rows.map((r, idx) => {
          const meta = kindMeta[r.kind];
          return /* @__PURE__ */ React.createElement("div", { key: r.id, className: "neo-card-sm p-3.5 space-y-2.5" },
            /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2" },
              /* @__PURE__ */ React.createElement("span", { className: `inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${meta.badge}` },
                /* @__PURE__ */ React.createElement("span", null, meta.icon),
                "#", idx + 1, " · ", lang === "zh" ? meta.zh : meta.en
              ),
              /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => removeRow(r.id), className: "text-xs font-semibold text-slate-400 hover:text-rose-600 px-2 py-1" }, "×")
            ),
            r.kind === "meal" && /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-4 gap-2" },
              /* @__PURE__ */ React.createElement("label", { className: "text-[11px]" }, lang === "zh" ? "時間" : "Time",
                /* @__PURE__ */ React.createElement("input", { type: "time", value: r.time, onChange: (e) => updateRow(r.id, { time: e.target.value }), className: "mt-1 w-full text-xs", required: true })
              ),
              /* @__PURE__ */ React.createElement("label", { className: "text-[11px]" }, lang === "zh" ? "餐別" : "Meal type",
                /* @__PURE__ */ React.createElement("select", { value: r.feedKind, onChange: (e) => updateRow(r.id, { feedKind: e.target.value }), className: "mt-1 w-full text-xs" },
                  (isOlder ? [["breakfast", lang === "zh" ? "早餐" : "Breakfast"], ["lunch", lang === "zh" ? "午餐" : "Lunch"], ["dinner", lang === "zh" ? "晚餐" : "Dinner"], ["snack", lang === "zh" ? "點心" : "Snack"]] : [["solid", lang === "zh" ? "副食品/固體" : "Solid food"], ["mixed", lang === "zh" ? "混合餵食" : "Mixed"], ["other", lang === "zh" ? "其他" : "Other"]]).map(([v, lab]) => /* @__PURE__ */ React.createElement("option", { key: v, value: v }, lab))
                )
              ),
              /* @__PURE__ */ React.createElement("label", { className: "text-[11px] sm:col-span-2" }, lang === "zh" ? "食物內容" : "Food details",
                /* @__PURE__ */ React.createElement("input", { type: "text", value: r.foodNote, onChange: (e) => updateRow(r.id, { foodNote: e.target.value }), placeholder: lang === "zh" ? "例如：粥、水果、雞肉" : "e.g. Oatmeal, fruit, chicken", className: "mt-1 w-full text-xs" })
              )
            ),
            r.kind === "drink" && /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-4 gap-2" },
              /* @__PURE__ */ React.createElement("label", { className: "text-[11px]" }, lang === "zh" ? "時間" : "Time",
                /* @__PURE__ */ React.createElement("input", { type: "time", value: r.time, onChange: (e) => updateRow(r.id, { time: e.target.value }), className: "mt-1 w-full text-xs", required: true })
              ),
              /* @__PURE__ */ React.createElement("label", { className: "text-[11px]" }, lang === "zh" ? "飲品" : "Type",
                /* @__PURE__ */ React.createElement("select", { value: r.feedKind, onChange: (e) => updateRow(r.id, { feedKind: e.target.value }), className: "mt-1 w-full text-xs" },
                  [["water", lang === "zh" ? "飲水 / 飲料" : "Water / Drink"], ["formula", lang === "zh" ? "配方奶 / 鮮奶" : "Formula / Milk"], ["breast", lang === "zh" ? "母乳" : "Breast milk"]].map(([v, lab]) => /* @__PURE__ */ React.createElement("option", { key: v, value: v }, lab))
                )
              ),
              /* @__PURE__ */ React.createElement("label", { className: "text-[11px]" }, r.feedKind === "breast" ? (lang === "zh" ? "時長 (分)" : "Duration (min)") : (lang === "zh" ? "容量 (ml)" : "Amount (ml)"),
                /* @__PURE__ */ React.createElement("input", { type: "number", min: "0", value: r.feedKind === "breast" ? r.durationMin : r.amountMl, onChange: (e) => updateRow(r.id, r.feedKind === "breast" ? { durationMin: e.target.value } : { amountMl: e.target.value }), placeholder: r.feedKind === "breast" ? "15" : "200", className: "mt-1 w-full text-xs" })
              ),
              /* @__PURE__ */ React.createElement("label", { className: "text-[11px]" }, lang === "zh" ? "備註" : "Notes",
                /* @__PURE__ */ React.createElement("input", { type: "text", value: r.notes, onChange: (e) => updateRow(r.id, { notes: e.target.value }), placeholder: lang === "zh" ? "可選" : "Optional", className: "mt-1 w-full text-xs" })
              )
            ),
            r.kind === "toilet" && /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-4 gap-2 items-end" },
              /* @__PURE__ */ React.createElement("label", { className: "text-[11px]" }, lang === "zh" ? "時間" : "Time",
                /* @__PURE__ */ React.createElement("input", { type: "time", value: r.time, onChange: (e) => updateRow(r.id, { time: e.target.value }), className: "mt-1 w-full text-xs", required: true })
              ),
              /* @__PURE__ */ React.createElement("div", { className: "flex gap-1.5" },
                /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => updateRow(r.id, { wet: !r.wet }), className: `flex-1 min-h-[38px] rounded-xl text-[11px] font-semibold border ${r.wet ? "bg-sky-100 text-sky-900 border-sky-300" : "bg-white/70 text-slate-600 border-sakura-200"}` }, isOlder ? (lang === "zh" ? "小便" : "Urine") : (lang === "zh" ? "濕" : "Wet")),
                /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => updateRow(r.id, { dirty: !r.dirty }), className: `flex-1 min-h-[38px] rounded-xl text-[11px] font-semibold border ${r.dirty ? "bg-amber-100 text-amber-900 border-amber-300" : "bg-white/70 text-slate-600 border-sakura-200"}` }, isOlder ? (lang === "zh" ? "大便" : "Stool") : (lang === "zh" ? "便" : "Dirty"))
              ),
              /* @__PURE__ */ React.createElement("label", { className: "text-[11px]" }, lang === "zh" ? "狀態" : "Status",
                /* @__PURE__ */ React.createElement("select", { value: r.tag, onChange: (e) => updateRow(r.id, { tag: e.target.value }), className: "mt-1 w-full text-xs" },
                  /* @__PURE__ */ React.createElement("option", { value: "" }, lang === "zh" ? "正常 / 無備註" : "Normal / None"),
                  ["Normal", "Soft", "Hard", "Diarrhea", "Constipated"].map((tg) => /* @__PURE__ */ React.createElement("option", { key: tg, value: tg }, tg))
                )
              ),
              /* @__PURE__ */ React.createElement("label", { className: "text-[11px]" }, lang === "zh" ? "備註" : "Notes",
                /* @__PURE__ */ React.createElement("input", { type: "text", value: r.notes, onChange: (e) => updateRow(r.id, { notes: e.target.value }), placeholder: lang === "zh" ? "可選" : "Optional", className: "mt-1 w-full text-xs" })
              )
            ),
            r.kind === "sleep" && /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-2" },
              /* @__PURE__ */ React.createElement("label", { className: "text-[11px]" }, lang === "zh" ? "入睡時間" : "Sleep start",
                /* @__PURE__ */ React.createElement("input", { type: "time", value: r.startTime, onChange: (e) => updateRow(r.id, { startTime: e.target.value }), className: "mt-1 w-full text-xs", required: true })
              ),
              /* @__PURE__ */ React.createElement("label", { className: "text-[11px]" }, lang === "zh" ? "醒來時間" : "Wake end",
                /* @__PURE__ */ React.createElement("input", { type: "time", value: r.endTime, onChange: (e) => updateRow(r.id, { endTime: e.target.value }), className: "mt-1 w-full text-xs", required: true })
              ),
              /* @__PURE__ */ React.createElement("label", { className: "text-[11px]" }, lang === "zh" ? "備註" : "Notes",
                /* @__PURE__ */ React.createElement("input", { type: "text", value: r.notes, onChange: (e) => updateRow(r.id, { notes: e.target.value }), placeholder: lang === "zh" ? "例如：午睡 / 夜睡" : "e.g. Nap / Night sleep", className: "mt-1 w-full text-xs" })
              )
            )
          );
        }))
      ),
      /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex justify-end gap-2 px-5 py-3.5 modal-footer-safe" },
        /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "neo-btn px-4 py-2.5 text-xs font-semibold text-slate-700" }, lang === "zh" ? "取消" : "Cancel"),
        /* @__PURE__ */ React.createElement("button", { type: "submit", form: "bulk-childcare-form", disabled: rows.length === 0, className: "neo-btn neo-btn-primary px-5 py-2.5 text-xs font-semibold disabled:opacity-50" }, lang === "zh" ? `儲存 ${rows.length} 筆紀錄` : `Save ${rows.length} entries`)
      )
    )
  );
}
function FamilyOverview({ family, cases, medicines, logs, babyEvents, lastDataModified, homeFocus = "all", onHomeFocusChange, onOpenMember, onOpenAddMember, onOpenBabyCare, onRecordIntake, onSkipMed, onDoseAction, formatTemp, t, lang }) {
  const todayStr = getLocalDateString();
  const focus = homeFocus === "childcare" || homeFocus === "health" ? homeFocus : "all";
  const memberScore = (mem) => {
    const mCases = (cases || []).filter((cs) => cs.memberId === mem.id);
    const active = mCases.filter((cs) => cs.status === "Active");
    const caseIds = mCases.map((cs) => cs.id);
    const hasDueMed = (medicines || []).some((m) => caseIds.includes(m.caseId) && !m.archived && !isMedInactive(m, todayStr));
    const childcare = typeof isChildcareMember === "function" ? isChildcareMember(mem, babyEvents) : true;
    return { active: active.length, hasDueMed, childcare };
  };
  let displayFamily = [...(family || [])];
  if (focus === "childcare") {
    displayFamily = displayFamily.filter((mem) => memberScore(mem).childcare).sort((a, b) => {
      const sa = memberScore(a), sb = memberScore(b);
      return (sb.active - sa.active) || ((sb.hasDueMed ? 1 : 0) - (sa.hasDueMed ? 1 : 0));
    });
  } else if (focus === "health") {
    displayFamily = displayFamily.filter((mem) => {
      const s = memberScore(mem);
      return s.active > 0 || s.hasDueMed;
    }).sort((a, b) => {
      const sa = memberScore(a), sb = memberScore(b);
      return (sb.active - sa.active) || ((sb.hasDueMed ? 1 : 0) - (sa.hasDueMed ? 1 : 0));
    });
  }
  if (!family || family.length === 0) {
    return /* @__PURE__ */ React.createElement("div", { className: "neo-card p-10 text-center space-y-5 my-6" }, /* @__PURE__ */ React.createElement("div", { className: "w-20 h-20 bg-sakura-50 text-sakura-400 rounded-full flex items-center justify-center mx-auto shadow-inner text-3xl" }, "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-lg" }, t.noMembersYet), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-slate-500 max-w-sm mx-auto mt-2" }, t.noMembersDesc)), /* @__PURE__ */ React.createElement("button", { onClick: onOpenAddMember, className: "bg-sakura-600 hover:bg-sakura-700 text-white font-semibold px-5 py-3 rounded-2xl text-sm inline-flex items-center gap-2 shadow-sm transition" }, /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-4 h-4" }), t.addMember));
  }
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-5" }, /* @__PURE__ */ React.createElement("div", { className: "page-hero flex items-start justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h2", null, lang === "zh" ? "家庭總覽" : "Family overview"), lastDataModified && /* @__PURE__ */ React.createElement("p", { className: "page-hero-meta" }, (lang === "zh" ? "最後更新 " : "Last updated "), formatLastModified(lastDataModified)), /* @__PURE__ */ React.createElement("p", { className: "page-hero-sub" }, lang === "zh" ? "點選成員卡片進入個人照護頁" : "Tap a member card to open their care page")), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onOpenAddMember, className: "neo-btn-primary shrink-0 text-xs font-semibold px-3.5 py-2 rounded-full flex items-center gap-1" }, /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-3.5 h-3.5" }), t.addMember)),
  (() => {
    const careMem = (family || []).find((m) => typeof isChildcareMember === "function" && isChildcareMember(m, babyEvents));
    return careMem && onOpenBabyCare ? /* @__PURE__ */ React.createElement("div", { className: "flex justify-end" }, /* @__PURE__ */ React.createElement("button", {
      type: "button",
      onClick: () => onOpenBabyCare(careMem.id),
      className: "neo-btn-primary px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
    }, /* @__PURE__ */ React.createElement(Icon, { name: "HeartPulse", className: "w-3.5 h-3.5" }), lang === "zh" ? `前往 ${careMem.name} 照護` : `Open ${careMem.name}'s Care`)) : null;
  })(),
  /* @__PURE__ */ React.createElement("div", { className: "care-switcher" },
    /* @__PURE__ */ React.createElement("button", {
      type: "button",
      className: focus === "all" ? "is-active" : "",
      onClick: () => onHomeFocusChange && onHomeFocusChange("all")
    }, /* @__PURE__ */ React.createElement(Icon, { name: "User", className: "w-4 h-4" }), /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "全部" : "All")),
    /* @__PURE__ */ React.createElement("button", {
      type: "button",
      className: focus === "childcare" ? "is-active" : "",
      onClick: () => onHomeFocusChange && onHomeFocusChange("childcare")
    }, /* @__PURE__ */ React.createElement(Icon, { name: "HeartPulse", className: "w-4 h-4" }), /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "照護" : "Childcare")),
    /* @__PURE__ */ React.createElement("button", {
      type: "button",
      className: focus === "health" ? "is-active" : "",
      onClick: () => onHomeFocusChange && onHomeFocusChange("health")
    }, /* @__PURE__ */ React.createElement(Icon, { name: "Activity", className: "w-4 h-4" }), /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "健康" : "Health"))
  ),
  displayFamily.length === 0 && family && family.length > 0 ? /* @__PURE__ */ React.createElement("div", { className: "neo-card p-8 text-center space-y-2" },
    /* @__PURE__ */ React.createElement("p", { className: "text-sm font-semibold text-slate-700" }, focus === "childcare" ? (lang === "zh" ? "目前沒有兒科照護對象" : "No childcare members in focus") : (lang === "zh" ? "目前沒有進行中的健康項目" : "No active health items in focus")),
    /* @__PURE__ */ React.createElement("button", { type: "button", className: "text-xs font-semibold text-sakura-600 underline", onClick: () => onHomeFocusChange && onHomeFocusChange("all") }, lang === "zh" ? "查看全部成員" : "Show all members")
  ) : null,
  (() => {
    const totalActive = (cases || []).filter((c) => c.status === "Active").length;
    const totalDue = (medicines || []).reduce((acc, m) => {
      if (m.archived || isMedInactive(m, todayStr)) return acc;
      const cs = (cases || []).find((c) => c.id === m.caseId);
      if (cs && cs.status !== "Active") return acc;
      return acc + getTodayDoseSlots(m, todayStr).filter((s) => s.status === "pending").length;
    }, 0);
    const totalCareToday = (babyEvents || []).filter((ev) => ev && ev.at && getLocalDateString(ev.at) === todayStr).length;
    return /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-3 gap-2.5" },
      /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onHomeFocusChange && onHomeFocusChange("health"), className: "neo-card-sm p-3 text-left hover:bg-white/85 transition" },
        /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold uppercase tracking-wide text-slate-500" }, lang === "zh" ? "活躍個案" : "Active Cases"),
        /* @__PURE__ */ React.createElement("p", { className: "text-lg font-extrabold text-sakura-700 mt-0.5" }, totalActive)
      ),
      /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onHomeFocusChange && onHomeFocusChange("health"), className: "neo-card-sm p-3 text-left hover:bg-white/85 transition" },
        /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold uppercase tracking-wide text-slate-500" }, lang === "zh" ? "今日待服" : "Doses Due"),
        /* @__PURE__ */ React.createElement("p", { className: `text-lg font-extrabold mt-0.5 ${totalDue > 0 ? "text-amber-700" : "text-emerald-700"}` }, totalDue)
      ),
      /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onHomeFocusChange && onHomeFocusChange("childcare"), className: "neo-card-sm p-3 text-left hover:bg-white/85 transition" },
        /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold uppercase tracking-wide text-slate-500" }, lang === "zh" ? "今日照護" : "Care Today"),
        /* @__PURE__ */ React.createElement("p", { className: "text-lg font-extrabold text-slate-800 mt-0.5" }, totalCareToday)
      )
    );
  })(),
  /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch" }, [...displayFamily].map((mem) => {
    const mCases = cases.filter((c) => c.memberId === mem.id);
    const active = mCases.filter((c) => c.status === "Active");
    const caseIds = mCases.map((c) => c.id);
    const meds = medicines.filter((m) => caseIds.includes(m.caseId) && !m.archived && !isMedInactive(m, todayStr) && (() => { const cs = (cases || []).find((c) => c.id === m.caseId); return !cs || cs.status === "Active"; })());
    const pendingSlots = [];
    meds.forEach((m) => {
      getTodayDoseSlots(m, todayStr).filter((s) => s.status === "pending").forEach((slot) => {
        pendingSlots.push({
          med: m,
          doseKey: slot.doseKey,
          time: slot.time || "",
          isLate: !!slot.isLate,
          isPRN: !!slot.isPRN,
          name: m.name,
          dosage: m.dosage
        });
      });
    });
    const now = nowLocalMins();
    pendingSlots.sort((a, b) => {
      var _a, _b;
      const am = a.time ? (_a = parseDoseMins(a.time)) != null ? _a : 9999 : 9999;
      const bm = b.time ? (_b = parseDoseMins(b.time)) != null ? _b : 9999 : 9999;
      return am - bm;
    });
    const upcoming = pendingSlots.filter((s) => {
      if (!s.time) return true;
      const mins = parseDoseMins(s.time);
      return mins == null || mins >= now;
    });
    const nextMed = upcoming[0] || pendingSlots[0] || null;
    const nextMedTime = nextMed ? nextMed.time || null : null;
    const dueMeds = pendingSlots;
    return {
      mem,
      mCases,
      active,
      caseIds,
      meds,
      dueMeds,
      nextMed,
      nextMedTime,
      hasDueMed: pendingSlots.length > 0,
      activeCount: active.length,
      sortName: (mem.name || "").toLowerCase()
    };
  }).sort((a, b) => {
    if (a.hasDueMed !== b.hasDueMed) return a.hasDueMed ? -1 : 1;
    if (a.hasDueMed && b.hasDueMed) {
      const ta = a.nextMedTime || "99:99";
      const tb = b.nextMedTime || "99:99";
      if (ta !== tb) return ta.localeCompare(tb);
    }
    if (a.activeCount !== b.activeCount) return b.activeCount - a.activeCount;
    return a.sortName.localeCompare(b.sortName, void 0, { sensitivity: "base" });
  }).map(({ mem, active, dueMeds, nextMed }) => {
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        key: mem.id,
        role: "button",
        tabIndex: 0,
        onClick: () => onOpenMember(mem.id),
        onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpenMember(mem.id); } },
        className: `text-left rounded-3xl border p-5 transition relative overflow-hidden h-full flex flex-col gap-3 cursor-pointer ${dueMeds.length > 0 ? "bg-gradient-to-br from-sakura-50 via-white to-sakura-50/80 border-sakura-300 shadow-md ring-2 ring-sakura-200/80 hover:ring-sakura-300" : "bg-white border-sakura-100 shadow-sm hover:border-sakura-300 hover:shadow-md"}`
      },
      dueMeds.length > 0 && /* @__PURE__ */ React.createElement("span", { className: "absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wide bg-sakura-600 text-white px-2 py-0.5 rounded-full shadow-sm" }, lang === "zh" ? "\u5F85\u670D\u85E5" : "Med due"),
      /* @__PURE__ */ React.createElement("div", { className: `flex items-start gap-3 shrink-0 ${dueMeds.length > 0 ? "pr-14" : ""}` }, /* @__PURE__ */ React.createElement("div", { className: `w-14 h-14 rounded-2xl ${mem.avatarBg || "bg-sakura-500"} flex items-center justify-center text-3xl shadow-sm shrink-0` }, mem.avatarEmoji || "\u{1F9D1}"), /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex-1" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 leading-snug break-words" }, mem.name), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500" }, mem.relation, getMemberAge(mem) != null ? ` \xB7 ${getMemberAge(mem)}` : ""), /* @__PURE__ */ React.createElement("span", { className: `inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${active.length ? "bg-[#E7F2EC] text-[#3B3146]" : "bg-emerald-50 text-emerald-700"}` }, active.length ? lang === "zh" ? `${active.length} \u500B\u6D3B\u8E8D\u500B\u6848` : `${active.length} active case(s)` : lang === "zh" ? "\u5065\u5EB7" : "Healthy"))),
      /* Clinical snapshot: allergies + known medical history */
      /* @__PURE__ */ React.createElement("div", { className: "rounded-2xl border border-sakura-100/90 bg-washi-50/80 px-3 py-2 space-y-1" },
        /* @__PURE__ */ React.createElement("div", { className: "flex items-start gap-1.5 min-w-0" },
          /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-wide text-rose-600 shrink-0 pt-0.5" }, lang === "zh" ? "\u904E\u654F" : "Allergy"),
          /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-700 leading-snug break-words min-w-0" }, (mem.allergies && String(mem.allergies).trim()) ? String(mem.allergies).trim() : (lang === "zh" ? "\u7121\u5DF2\u77E5\u904E\u654F" : "No known allergies"))
        ),
        /* @__PURE__ */ React.createElement("div", { className: "flex items-start gap-1.5 min-w-0" },
          /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-wide text-slate-500 shrink-0 pt-0.5" }, lang === "zh" ? "\u75C5\u53F2" : "History"),
          /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-600 leading-snug break-words min-w-0 line-clamp-2" }, (mem.medicalHistory && String(mem.medicalHistory).trim()) ? String(mem.medicalHistory).trim() : (lang === "zh" ? "\u7121\u5DF2\u77E5\u75C5\u53F2" : "No known history"))
        )
      ),
      isChildcareMember(mem, babyEvents) ? (() => {
        const sum = getChildcareTodaySummary(mem, babyEvents, lang);
        const lastG = (babyEvents || []).filter((e) => e.memberId === mem.id && e.type === "growth").sort((a, b) => new Date(b.at) - new Date(a.at))[0];
        return /* @__PURE__ */ React.createElement("button", { type: "button", onClick: (e) => { e.stopPropagation(); if (onOpenBabyCare) onOpenBabyCare(mem.id); }, className: "w-full text-left rounded-2xl p-3 border border-[#7E6896] bg-gradient-to-r from-[#E7F2EC] to-[#FFF8F5] space-y-1 hover:ring-2 hover:ring-[#7E6896]/60 transition tap-scale" }, /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold uppercase tracking-wide text-[#3B3146] flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement("span", { className: "inline-flex items-center justify-center w-5 h-5 rounded-lg bg-white/90 text-xs shadow-2xs" }, sum.isOlder ? "\u{1F37D}\uFE0F" : "\u{1F37C}"), t.babyCare, /* @__PURE__ */ React.createElement("span", { className: "font-semibold normal-case tracking-normal text-[#3B3146]" }, sum.isOlder ? lang === "zh" ? "4\u201319 \u6B72" : "4\u201319" : lang === "zh" ? "0\u20133 \u6B72" : "0\u20133")), /* @__PURE__ */ React.createElement("p", { className: "text-xs font-semibold text-[#3B3146]" }, sum.text), lastG && /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-[#3B3146]" }, lang === "zh" ? "\u6700\u8FD1\u751F\u9577" : "Latest growth", ":", " ", [lastG.weightKg != null ? lastG.weightKg + " kg" : null, lastG.heightCm != null ? lastG.heightCm + " cm" : null].filter(Boolean).join(" \xB7 ") || "\u2014"));
      })() : null,
      /* @__PURE__ */ React.createElement("div", { className: `shrink-0 rounded-2xl p-3 space-y-1.5 border ${dueMeds.length ? "bg-sakura-100/80 border-sakura-300" : "bg-sakura-50/60 border-sakura-100"}` }, /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold uppercase tracking-wide text-sakura-700" }, lang === "zh" ? "\u4E0B\u4E00\u6B21\u670D\u85E5" : "Next medicine"), nextMed ? /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-700 font-medium" }, nextMed.name, nextMed.dosage ? /* @__PURE__ */ React.createElement("span", { className: "text-slate-500" }, " \xB7 ", nextMed.dosage) : null, nextMed.time ? /* @__PURE__ */ React.createElement("span", { className: "text-sakura-700 font-mono ml-1" }, nextMed.time) : null, nextMed.isLate ? /* @__PURE__ */ React.createElement("span", { className: "ml-1 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full bg-amber-600 text-white" }, lang === "zh" ? "\u9072\u5230" : "Late") : null, dueMeds.length > 1 ? /* @__PURE__ */ React.createElement("span", { className: "block text-[10px] text-slate-500 mt-0.5" }, lang === "zh" ? `\u4ECA\u65E5\u5C1A\u9918 ${dueMeds.length} \u5291` : `${dueMeds.length} doses left today`) : null) : /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 italic" }, lang === "zh" ? "\u4ECA\u65E5\u7121\u9700\u670D\u85E5" : "No medicine due today")),
      active.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1" }, active.slice(0, 3).map((c) => /* @__PURE__ */ React.createElement("span", { key: c.id, className: "text-[10px] bg-[#E7F2EC] text-[#3B3146] border border-[#7E6896] px-2 py-0.5 rounded-xl break-words leading-snug max-w-full" }, c.title)))
    );
  })));
}
function DashboardView({ member, memberCases, activeCases, memberMeds, cases, logs, babyEvents, family, onSelectMember, onBackToFamily, onSelectCase, onOpenCreateCase, onOpenAddMember, onOpenMemberProfile, onOpenBabyCare, onSaveBabyEvent, onDeleteBabyEvent, onRecordIntake, onSkipMed, onDoseAction, formatTemp, t, lang }) {
  if (!member) {
    return /* @__PURE__ */ React.createElement("div", { className: "neo-card p-10 text-center space-y-5 my-6" }, /* @__PURE__ */ React.createElement("div", { className: "w-20 h-20 bg-sakura-50 text-sakura-400 rounded-full flex items-center justify-center mx-auto shadow-inner" }, /* @__PURE__ */ React.createElement(Icon, { name: "User", className: "w-10 h-10" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-lg" }, t.noMembersYet), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-slate-500 max-w-sm mx-auto mt-2 leading-relaxed" }, t.noMembersDesc)), /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: onOpenAddMember,
        className: "bg-sakura-500 hover:bg-sakura-600 text-white font-semibold px-5 py-3 rounded-2xl text-sm inline-flex items-center gap-2 shadow-sm transition"
      },
      /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-4 h-4" }),
      /* @__PURE__ */ React.createElement("span", null, t.addMember)
    ));
  }
  const activeCaseIds = activeCases.map((c) => c.id);
  const recentLogs = logs.filter((l) => activeCaseIds.includes(l.caseId)).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  const latestLog = recentLogs.find((l) => hasValidTemp(l.tempC)) || null;
  const todayStr = getLocalDateString();
  const dueMeds = [];
  memberMeds.forEach((m) => {
    const parentCase = cases.find((c) => c.id === m.caseId);
    getTodayDoseSlots(m, todayStr).filter((s) => s.status === "pending").forEach((slot) => {
      dueMeds.push({
        medId: m.id,
        name: m.name,
        dosage: m.dosage,
        caseTitle: parentCase ? parentCase.title : "",
        doseKey: slot.doseKey,
        time: slot.time,
        isLate: slot.isLate,
        isPRN: slot.isPRN
      });
    });
  });
  dueMeds.sort((a, b) => String(a.time || "99:99").localeCompare(String(b.time || "99:99")));
  const nextMedItem = dueMeds.length > 0 ? dueMeds[0] : null;
  const isHealthy = activeCases.length === 0;
  const timelineItems = [];
  recentLogs.slice(0, 6).forEach((l) => {
    const parent = cases.find((c) => c.id === l.caseId);
    const withTemp = hasValidTemp(l.tempC);
    const symText = (l.symptoms || []).slice(0, 3).join(lang === "zh" ? "\u3001" : ", ");
    timelineItems.push({
      id: l.id,
      type: "log",
      time: l.timestamp,
      title: withTemp ? formatTemp(l.tempC) : symText || (lang === "zh" ? "\u75C7\u72C0 / \u89C0\u5BDF\u7D00\u9304" : "Symptom / Note Log"),
      subtitle: withTemp ? symText || (l.notes || "") : symText ? l.notes || "" : l.notes || "",
      caseTitle: parent ? parent.title : "",
      caseId: l.caseId,
      high: withTemp && getTempLevel(l.tempC).level >= 3
    });
  });
  activeCases.forEach((c) => {
    timelineItems.push({
      id: "case-" + c.id,
      type: "case",
      time: c.startDate + "T00:00",
      title: c.title,
      subtitle: t.onset + ": " + c.startDate,
      caseId: c.id,
      high: false
    });
  });
  timelineItems.sort((a, b) => new Date(b.time) - new Date(a.time));
  const childcareSum = isChildcareMember(member, babyEvents) ? getChildcareTodaySummary(member, babyEvents, lang) : null;
  const scrollToSection = (id) => {
    try {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (_) {}
  };
  return /* @__PURE__ */ React.createElement("div", { className: "page-stack" }, onBackToFamily && /* @__PURE__ */ React.createElement("button", { onClick: onBackToFamily, className: "neo-btn text-xs font-semibold text-cedar-500 px-3 py-1.5 rounded-xl flex items-center gap-1" }, /* @__PURE__ */ React.createElement(Icon, { name: "ArrowLeft", className: "w-3.5 h-3.5" }), lang === "zh" ? "\u8FD4\u56DE\u5BB6\u5EAD\u7E3D\u89BD" : "Back to family"), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 overflow-x-auto no-scrollbar py-0.5" }, (family || []).map((m) => {
    const sel = m.id === member.id;
    const activeCount = (cases || []).filter((cs) => cs.memberId === m.id && cs.status === "Active").length;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: m.id,
        type: "button",
        onClick: () => onSelectMember && onSelectMember(m.id),
        className: `shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-full text-xs font-semibold border transition ${sel ? "bg-[#7E6896] text-white border-[#7E6896] shadow-sm" : "bg-white text-[#7E6896] border-[#D5C6E0] hover:bg-[#E7F2EC]"}`
      },
      /* @__PURE__ */ React.createElement("span", { className: `w-6 h-6 rounded-full flex items-center justify-center text-sm ${m.avatarBg || "bg-[#D5C6E0]"}` }, m.avatarEmoji || "\u{1F9D1}"),
      /* @__PURE__ */ React.createElement("span", { className: "max-w-[88px] truncate" }, m.name),
      activeCount > 0 ? /* @__PURE__ */ React.createElement("span", { className: `min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center ${sel ? "bg-white/25 text-white" : "bg-sakura-500 text-white"}` }, activeCount) : null
    );
  })), /* @__PURE__ */ React.createElement("div", { className: "neo-card overflow-visible" }, /* @__PURE__ */ React.createElement("div", { className: "bg-gradient-to-br from-sakura-50 via-white to-washi-50 p-5 sm:p-6 space-y-3.5" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start gap-4" }, /* @__PURE__ */ React.createElement("div", { className: `w-16 h-16 sm:w-20 sm:h-20 rounded-2xl ${member.avatarBg || "bg-sakura-500"} flex items-center justify-center shadow-md text-4xl leading-none shrink-0` }, member.avatarEmoji || "\u{1F9D1}"), /* @__PURE__ */ React.createElement("div", { className: "flex-1 min-w-0" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center justify-between gap-2" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center gap-2" }, /* @__PURE__ */ React.createElement("h2", { className: "text-xl sm:text-2xl font-bold text-slate-800 leading-snug break-words" }, member.name), /* @__PURE__ */ React.createElement("span", { className: `text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${isHealthy ? "bg-emerald-100 text-emerald-700" : "bg-[#E7F2EC] text-[#3B3146]"}` }, isHealthy ? t.personStatusHealthy : t.personStatusMonitoring)), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onOpenMemberProfile(member), className: "text-xs font-semibold text-[#7E6896] bg-white border border-[#D5C6E0] hover:bg-[#E7F2EC] px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 transition" }, /* @__PURE__ */ React.createElement(Icon, { name: "User", className: "w-3.5 h-3.5" }), t.viewProfile)), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 mt-0.5" }, member.relation, formatMemberAgeLabel(member, lang) ? " \xB7 " + formatMemberAgeLabel(member, lang) : ""), /* Clinical snapshot */
      /* @__PURE__ */ React.createElement("div", { className: "mt-3 w-full rounded-2xl neo-card-sm px-3 py-2.5 space-y-1.5" },
        /* @__PURE__ */ React.createElement("div", { className: "flex items-start gap-2 min-w-0" },
          /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-wide text-rose-500 shrink-0 w-14" }, t.allergies || (lang === "zh" ? "過敏" : "Allergy")),
          /* @__PURE__ */ React.createElement("p", { className: "text-[12px] text-slate-700 leading-snug break-words min-w-0" }, (member.allergies && String(member.allergies).trim()) ? String(member.allergies).trim() : (t.noAllergies || (lang === "zh" ? "無已知過敏" : "No known allergies")))
        ),
        /* @__PURE__ */ React.createElement("div", { className: "flex items-start gap-2 min-w-0" },
          /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-wide text-slate-400 shrink-0 w-14" }, t.medicalHistory || (lang === "zh" ? "病史" : "History")),
          /* @__PURE__ */ React.createElement("p", { className: "text-[12px] text-slate-600 leading-snug break-words min-w-0" }, (member.medicalHistory && String(member.medicalHistory).trim()) ? String(member.medicalHistory).trim() : (lang === "zh" ? "無已知病史" : "No known history"))
        )
      ),
      /* Status + Latest temperature row */
      /* @__PURE__ */ React.createElement("div", { className: "mt-3 flex items-center gap-2 flex-wrap" },
        /* @__PURE__ */ React.createElement("div", { className: `flex items-center gap-1.5 neo-card-sm px-3 py-1.5 border ${latestLog ? getTempLevel(latestLog.tempC).box : "border-slate-200"}` },
          /* @__PURE__ */ React.createElement(Icon, { name: "Thermometer", className: `w-4 h-4 ${latestLog ? getTempLevel(latestLog.tempC).text : "text-sakura-400"}` }),
          /* @__PURE__ */ React.createElement("span", { className: "text-xs text-slate-500" }, t.latestTempLabel),
          /* @__PURE__ */ React.createElement("span", { className: `font-bold text-sm ${latestLog ? getTempTextClass(latestLog.tempC) : "text-slate-400"}` }, latestLog ? formatTemp(latestLog.tempC) : "--")
        ),
        /* @__PURE__ */ React.createElement("span", { className: "text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white border border-[#D5C6E0] text-[#3B3146]" }, lang === "zh" ? `\u5F85\u670D ${dueMeds.length} \u5291` : `${dueMeds.length} due`),
        /* @__PURE__ */ React.createElement("span", { className: "text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white border border-[#D5C6E0] text-[#3B3146]" }, lang === "zh" ? `\u9032\u884C\u4E2D\u500B\u6848 ${activeCases.length}` : `${activeCases.length} active case(s)`),
        latestLog ? /* @__PURE__ */ React.createElement("span", { className: "text-[11px] text-slate-400" }, new Date(latestLog.timestamp).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })) : null
      ))))), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 overflow-x-auto no-scrollbar pb-0.5" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => scrollToSection("member-todays-care"), className: "shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-[#D5C6E0] text-[#3B3146] hover:bg-[#E7F2EC] transition inline-flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement(Icon, { name: "Pill", className: "w-3.5 h-3.5 text-[#7E6896]" }), t.todaysCare), childcareSum && /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onOpenBabyCare && onOpenBabyCare(), className: "shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#E7F2EC] border border-[#C3DDD1] text-[#3B3146] hover:brightness-95 transition inline-flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement("span", null, childcareSum.isOlder ? "\u{1F37D}\uFE0F" : "\u{1F37C}"), t.babyCare), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => scrollToSection("member-active-cases"), className: "shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-[#D5C6E0] text-[#3B3146] hover:bg-[#E7F2EC] transition inline-flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement(Icon, { name: "Activity", className: "w-3.5 h-3.5 text-[#7E6896]" }), t.activeCasesTitle), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => scrollToSection("member-health-story"), className: "shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-[#D5C6E0] text-[#3B3146] hover:bg-[#E7F2EC] transition inline-flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement(Icon, { name: "Clock", className: "w-3.5 h-3.5 text-[#7E6896]" }), t.healthStory)), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 lg:grid-cols-5 gap-5" }, /* @__PURE__ */ React.createElement("div", { className: "lg:col-span-2 space-y-5" }, /* @__PURE__ */ React.createElement("div", { id: "member-todays-care", className: "neo-card p-5 space-y-4 scroll-mt-4", "data-care-meds": "1" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm flex items-center gap-2" }, /* @__PURE__ */ React.createElement("div", { className: "w-7 h-7 rounded-lg bg-sakura-100 flex items-center justify-center" }, /* @__PURE__ */ React.createElement(Icon, { name: "Pill", className: "w-4 h-4 text-sakura-500" })), t.todaysCare), dueMeds.length > 0 && /* @__PURE__ */ React.createElement("span", { className: "text-[11px] font-semibold bg-[#E7F2EC] text-[#3B3146] px-2 py-0.5 rounded-full" }, dueMeds.length)), childcareSum && (() => {
    const sum = childcareSum;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        onClick: () => onOpenBabyCare && onOpenBabyCare(),
        className: "w-full text-left rounded-2xl border border-[#D5C6E0] bg-gradient-to-r from-[#E7F2EC] via-[#FFF8F5] to-white p-3.5 hover:border-[#D5C6E0] hover:shadow-sm transition tap-scale"
      },
      /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2 mb-1.5" }, /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold uppercase tracking-wide text-[#B8956A] flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement("span", null, sum.isOlder ? "\u{1F37D}\uFE0F" : "\u{1F37C}"), t.babyCare, /* @__PURE__ */ React.createElement("span", { className: "font-semibold normal-case tracking-normal text-[#7E6896]" }, sum.isOlder ? lang === "zh" ? "4\u201319 \u6B72" : "4\u201319" : lang === "zh" ? "0\u20133 \u6B72" : "0\u20133")), /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-semibold text-[#7E6896] bg-white border border-[#D5C6E0] px-2 py-0.5 rounded-full" }, lang === "zh" ? "\u958B\u555F" : "Open")),
      /* @__PURE__ */ React.createElement("p", { className: "text-xs font-semibold text-[#3B3146]" }, sum.text),
      sum.empty && /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-[#7E6896] mt-0.5" }, lang === "zh" ? "\u9EDE\u64CA\u65B0\u589E\u4ECA\u65E5\u7D00\u9304" : "Tap to add today\u2019s logs")
    );
  })(), dueMeds.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "text-center py-4" }, /* @__PURE__ */ React.createElement("div", { className: "w-12 h-12 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto mb-2" }, /* @__PURE__ */ React.createElement(Icon, { name: "CheckCircle2", className: "w-6 h-6" })), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500" }, t.allTakenToday), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-400 mt-1" }, t.noMedsToday)) : /* @__PURE__ */ React.createElement("div", { className: "space-y-2.5" }, dueMeds.map((slot) => /* @__PURE__ */ React.createElement("div", { key: slot.doseKey + "-" + slot.medId, className: `flex items-center justify-between gap-3 rounded-2xl p-3 neo-card-sm ${slot.isLate ? "ring-1 ring-amber-300/80" : ""}` }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex-1" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5 flex-wrap" }, /* @__PURE__ */ React.createElement("p", { className: "font-semibold text-sm text-slate-800 leading-snug break-words" }, slot.name), slot.time && /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-mono font-bold bg-white border border-sakura-200 text-sakura-700 px-1.5 py-0.5 rounded-full" }, slot.time), slot.isPRN && /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-semibold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full" }, lang === "zh" ? "\u4E0D\u5B9A\u6642" : "PRN"), slot.isLate && /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full bg-amber-500 text-white shadow-sm" }, lang === "zh" ? "\u9072\u5230" : "Late")), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 break-words" }, slot.dosage), slot.caseTitle && /* @__PURE__ */ React.createElement("p", { className: "text-[10px] text-sakura-600 mt-0.5 break-words" }, slot.caseTitle)), /* @__PURE__ */ React.createElement("div", { className: "m3-btn-group shrink-0", role: "group", "aria-label": lang === "zh" ? "用藥操作" : "Dose actions" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => onDoseAction ? onDoseAction(slot.medId, slot.doseKey, "taken") : onRecordIntake(slot.medId),
      className: "m3-btn-filled"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "Check", className: "w-3.5 h-3.5" }),
    t.takeNow
  ), (onDoseAction || onSkipMed) && /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => onDoseAction ? onDoseAction(slot.medId, slot.doseKey, "skipped") : onSkipMed(slot.medId),
      className: "is-muted"
    },
    lang === "zh" ? "略過" : "Skip"
  )))))), /* @__PURE__ */ React.createElement("div", { id: "member-active-cases", className: "neo-card p-5 space-y-3 scroll-mt-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm flex items-center gap-2" }, /* @__PURE__ */ React.createElement("div", { className: "w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center" }, /* @__PURE__ */ React.createElement(Icon, { name: "Activity", className: "w-4 h-4 text-amber-600" })), t.activeCasesTitle), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: (e) => { e.preventDefault(); e.stopPropagation(); if (typeof onOpenCreateCase === "function") onOpenCreateCase(); }, className: "bg-[#7E6896] hover:opacity-95 text-white text-[11px] font-semibold px-3 py-1.5 rounded-full inline-flex items-center gap-1 shadow-sm transition" }, /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-3.5 h-3.5" }), t.logNewIllness)), activeCases.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "text-center py-5" }, /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500" }, t.noActiveCases)) : /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, activeCases.map((c) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: c.id,
      onClick: () => onSelectCase(c.id),
      className: "w-full text-left neo-row p-3.5 transition flex items-center justify-between group hover:brightness-[0.99]"
    },
    /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex-1 pr-2" }, /* @__PURE__ */ React.createElement("p", { className: "font-semibold text-sm text-slate-800 leading-snug break-words" }, c.title), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 mt-0.5" }, t.onset, ": ", c.startDate)),
    /* @__PURE__ */ React.createElement(Icon, { name: "ChevronRight", className: "w-4 h-4 text-slate-300 group-hover:text-sakura-400 transition" })
  ))))), /* @__PURE__ */ React.createElement("div", { id: "member-health-story", className: "lg:col-span-3 scroll-mt-4" }, /* @__PURE__ */ React.createElement("div", { className: "neo-card p-5 h-full" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2 mb-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm flex items-center gap-2" }, /* @__PURE__ */ React.createElement("div", { className: "w-7 h-7 rounded-lg bg-sky-50 flex items-center justify-center" }, /* @__PURE__ */ React.createElement(Icon, { name: "Clock", className: "w-4 h-4 text-sky-600" })), t.healthStory), activeCases.length > 0 && /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onSelectCase(activeCases[0].id), className: "text-[11px] font-semibold text-[#7E6896] bg-white border border-[#D5C6E0] hover:bg-[#E7F2EC] px-2.5 py-1 rounded-full inline-flex items-center gap-1 transition" }, t.viewTimeline, /* @__PURE__ */ React.createElement(Icon, { name: "ChevronRight", className: "w-3.5 h-3.5" }))), /* @__PURE__ */ React.createElement(
    TimelineList,
    {
      theme: "sakura",
      order: "desc",
      items: mapHealthStoryToTimelineItems(timelineItems.slice(0, 8), { onSelectCase }),
      empty: /* @__PURE__ */ React.createElement("div", { className: "text-center py-12 anim-fade-up" }, /* @__PURE__ */ React.createElement("div", { className: "text-3xl mb-2" }, "\u{1F49A}"), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-slate-500" }, t.warmHealthyMsg), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: onOpenCreateCase,
          className: "mt-4 text-xs font-semibold text-sakura-600 hover:text-sakura-700 underline underline-offset-2"
        },
        t.startCare
      ))
    }
  )))));
}
function MemberPageHeader({
  member,
  family,
  cases,
  pageLabel,
  pageBadge,
  summaryText,
  subtitle,
  onSelectMember,
  onBack,
  showAddMember,
  onOpenAddMember,
  lang,
  t
}) {
  if (!member) return null;
  const list = family || [];
  return /* @__PURE__ */ React.createElement("div", { className: "neo-card p-4 bg-gradient-to-br from-[#E7F2EC] via-[#FFF8F5] to-white space-y-3" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2" }, onBack ? /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onBack, className: "text-xs font-semibold text-[#7E6896] bg-white border border-[#D5C6E0] px-3 py-1.5 rounded-xl flex items-center gap-1" }, /* @__PURE__ */ React.createElement(Icon, { name: "ArrowLeft", className: "w-3.5 h-3.5" }), t.babyBack || t.back || (lang === "zh" ? "返回" : "Back")) : /* @__PURE__ */ React.createElement("span", { className: "w-1" }), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-wide text-[#7E6896]" }, pageLabel), pageBadge ? /* @__PURE__ */ React.createElement("span", { className: "text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full bg-[#E7F2EC] text-[#7E6896] border border-[#D5C6E0]" }, pageBadge) : null)), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement("div", { className: `w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm ${member.avatarBg || "bg-[#D5C6E0]"}` }, member.avatarEmoji || "\u{1F9D1}"), /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex-1" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 flex-wrap" }, /* @__PURE__ */ React.createElement("h2", { className: "font-bold text-slate-800 text-base truncate" }, member.name), summaryText ? /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-[#D5C6E0] text-[#7E6896]" }, summaryText) : null), subtitle ? /* @__PURE__ */ React.createElement("p", { className: "text-xs text-[#7E6896]" }, subtitle) : null)), list.length >= 1 && /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 overflow-x-auto no-scrollbar pb-0.5" }, list.map((m) => {
    const sel = m.id === member.id;
    const activeCount = (cases || []).filter((c) => c.memberId === m.id && c.status === "Active").length;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: m.id,
        type: "button",
        onClick: () => onSelectMember && onSelectMember(m.id),
        className: `shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-full text-xs font-semibold border transition ${sel ? "bg-sakura-600 text-white border-sakura-600 shadow-sm" : "bg-white text-sakura-700 border-[#D5C6E0] hover:bg-[#E7F2EC]"}`
      },
      /* @__PURE__ */ React.createElement("span", { className: `w-6 h-6 rounded-full flex items-center justify-center text-sm ${m.avatarBg || "bg-[#D5C6E0]"}` }, m.avatarEmoji || "\u{1F9D1}"),
      /* @__PURE__ */ React.createElement("span", { className: "max-w-[160px] truncate" }, m.name),
      activeCount > 0 ? /* @__PURE__ */ React.createElement("span", { className: `min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center ${sel ? "bg-white/25 text-white" : "bg-sakura-600 text-white"}` }, activeCount) : null
    );
  }), showAddMember && onOpenAddMember ? /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: onOpenAddMember,
      className: "shrink-0 inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-semibold bg-white text-[#7E6896] border border-dashed border-[#D5C6E0] hover:bg-[#E7F2EC]"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-3.5 h-3.5" }),
    /* @__PURE__ */ React.createElement("span", null, t.addMember || (lang === "zh" ? "新增" : "Add"))
  ) : null));
}

function CasesListView({ member, cases, logs, family, onSelectMember, onSelectCase, onOpenCreateCase, onTogglePinCase, onOpenAddMember, formatTemp, t, lang }) {
  const [filterStatus, setFilterStatus] = useState("Active");
  const [searchQuery, setSearchQuery] = useState("");
  if (!member) {
    return /* @__PURE__ */ React.createElement("div", { className: "neo-card p-10 text-center space-y-5 my-6" }, /* @__PURE__ */ React.createElement("div", { className: "w-16 h-16 bg-sakura-50 text-sakura-400 rounded-full flex items-center justify-center mx-auto shadow-inner" }, /* @__PURE__ */ React.createElement(Icon, { name: "User", className: "w-8 h-8" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base" }, t.noMembersYet), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 max-w-sm mx-auto mt-1" }, t.noMembersDesc)), /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: onOpenAddMember,
        className: "bg-sakura-600 hover:bg-sakura-700 text-white font-semibold px-4 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5 shadow-sm transition"
      },
      /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-4 h-4" }),
      /* @__PURE__ */ React.createElement("span", null, t.addMember)
    ));
  }
  const activeCases = cases.filter((c) => c.status === "Active");
  const recoveredCases = cases.filter((c) => c.status === "Recovered");
  const q = searchQuery.trim().toLowerCase();
  const filteredCases = sortCasesPinnedFirst(cases.filter((c) => {
    if (filterStatus === "Active" && c.status !== "Active") return false;
    if (filterStatus === "Recovered" && c.status !== "Recovered") return false;
    if (!q) return true;
    const hay = [c.title, c.diagnosis, c.doctorName, ...(c.symptoms || [])].filter(Boolean).join(" ").toLowerCase();
    return hay.includes(q);
  }));
  const grouped = {};
  filteredCases.forEach((c) => {
    const { year: y, month: m } = parseLocalYearMonth(c.startDate);
    if (!grouped[y]) grouped[y] = {};
    if (!grouped[y][m]) grouped[y][m] = [];
    grouped[y][m].push(c);
  });
  const years = Object.keys(grouped).map(Number).sort((a, b) => b - a);
  const monthNames = lang === "zh" ? ["1\u6708", "2\u6708", "3\u6708", "4\u6708", "5\u6708", "6\u6708", "7\u6708", "8\u6708", "9\u6708", "10\u6708", "11\u6708", "12\u6708"] : ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, /* @__PURE__ */ React.createElement(MemberPageHeader, {
    member,
    family,
    cases,
    pageLabel: t.cases || (lang === "zh" ? "患病個案" : "Illness"),
    pageBadge: lang === "zh" ? `${activeCases.length} 進行中` : `${activeCases.length} active`,
    summaryText: activeCases.length > 0 ? (lang === "zh" ? `監測中 ${activeCases.length} 個案` : `Monitoring ${activeCases.length}`) : (lang === "zh" ? "暫無進行中個案" : "No active cases"),
    subtitle: (lang === "zh" ? "進行中與已康復的患病歷程" : "Active and recovered sickness records") + (formatMemberAgeLabel(member, lang) ? ` · ${formatMemberAgeLabel(member, lang)}` : ""),
    onSelectMember,
    showAddMember: true,
    onOpenAddMember,
    lang,
    t
  }), /* @__PURE__ */ React.createElement("div", { className: "neo-card p-4 space-y-3" },
    /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-end gap-2 flex-wrap" },
      /* @__PURE__ */ React.createElement(
        "button",
        {
          onClick: onOpenCreateCase,
          className: "bg-[#7E6896] hover:opacity-95 text-white font-semibold px-3.5 py-2 rounded-full text-xs flex items-center gap-1 transition shadow-sm shrink-0"
        },
        /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-4 h-4" }),
        /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "紀錄新病情" : "Log Case")
      )
    ),
    /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between flex-wrap gap-2" },
      /* @__PURE__ */ React.createElement("input", {
        type: "search",
        value: searchQuery,
        onChange: (e) => setSearchQuery(e.target.value),
        placeholder: lang === "zh" ? "搜尋個案、症狀或診斷…" : "Search cases, symptoms, diagnosis…",
        className: "flex-1 min-w-[180px] text-xs rounded-xl px-3 py-2"
      }),
      /* @__PURE__ */ React.createElement("div", { className: "flex gap-1.5 flex-wrap" }, /* @__PURE__ */ React.createElement(
        "button",
        {
          onClick: () => setFilterStatus("Active"),
          className: `px-3 py-1.5 rounded-full text-xs font-semibold border transition ${filterStatus === "Active" ? "bg-[#7E6896] text-white border-[#7E6896] shadow-sm" : "bg-white text-slate-600 border-[#D5C6E0] hover:bg-[#E7F2EC]"}`
        },
        lang === "zh" ? "\u9032\u884C\u4E2D" : "Active",
        " (",
        activeCases.length,
        ")"
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          onClick: () => setFilterStatus("Recovered"),
          className: `px-3 py-1.5 rounded-full text-xs font-semibold border transition ${filterStatus === "Recovered" ? "bg-emerald-600 text-white border-emerald-600 shadow-sm" : "bg-white text-slate-600 border-[#D5C6E0] hover:bg-[#E7F2EC]"}`
        },
        lang === "zh" ? "\u5DF2\u5EB7\u5FA9" : "Recovered",
        " (",
        recoveredCases.length,
        ")"
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          onClick: () => setFilterStatus("All"),
          className: `px-3 py-1.5 rounded-full text-xs font-semibold border transition ${filterStatus === "All" ? "bg-[#3B3146] text-white border-[#3B3146] shadow-sm" : "bg-white text-slate-600 border-[#D5C6E0] hover:bg-[#E7F2EC]"}`
        },
        lang === "zh" ? "\u5168\u90E8" : "All",
        " (",
        cases.length,
        ")"
      ))
    )
  ), filteredCases.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "neo-card p-8 text-center text-xs text-slate-500 shadow-sm" }, q ? (lang === "zh" ? "找不到符合搜尋條件的個案。" : "No cases match your search.") : filterStatus === "Active" && (lang === "zh" ? "\u76EE\u524D\u6C92\u6709\u9032\u884C\u4E2D\u7684\u60A3\u75C5\u500B\u6848\u3002" : "No active sickness cases."), !q && filterStatus === "Recovered" && (lang === "zh" ? "\u76EE\u524D\u6C92\u6709\u5DF2\u5EB7\u5FA9\u7684\u500B\u6848\u7D00\u9304\u3002" : "No recovered case records."), !q && filterStatus === "All" && (lang === "zh" ? "\u5C1A\u7121\u4EFB\u4F55\u60A3\u75C5\u500B\u6848\u7D00\u9304\u3002" : "No case records found.")) : /* @__PURE__ */ React.createElement("div", { className: "space-y-6" }, years.map((y) => /* @__PURE__ */ React.createElement("div", { key: y, className: "space-y-3" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2" }, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-bold text-sakura-700" }, y), /* @__PURE__ */ React.createElement("div", { className: "h-px flex-1 bg-sakura-100" })), Object.keys(grouped[y]).map(Number).sort((a, b) => b - a).map((m) => /* @__PURE__ */ React.createElement("div", { key: m, className: "space-y-2.5" }, /* @__PURE__ */ React.createElement("p", { className: "text-[11px] font-semibold uppercase tracking-wide text-slate-400 ml-1" }, monthNames[m]), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" }, grouped[y][m].map((c) => {
    const caseLogs = logs.filter((l) => l.caseId === c.id).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    const latestTempLog = caseLogs.find((l) => hasValidTemp(l.tempC)) || null;
    const latestAnyLog = caseLogs[0] || null;
    const visitCount = (c.visits || []).length;
    const isActive = c.status === "Active";
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        key: c.id,
        role: "button",
        tabIndex: 0,
        onClick: () => onSelectCase(c.id),
        onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelectCase(c.id); } },
        className: `text-left neo-tile p-5 transition space-y-3 relative overflow-hidden flex flex-col justify-between cursor-pointer ${isActive ? "ring-2 ring-sakura-300/60" : ""}`
      },
      /* @__PURE__ */ React.createElement("span", { className: `absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full shadow-sm ${isActive ? "bg-sakura-600 text-white" : "bg-emerald-600 text-white"}` }, isActive ? lang === "zh" ? "\u9032\u884C\u4E2D" : "Active" : lang === "zh" ? "\u5DF2\u5EB7\u5FA9" : "Recovered"), /* @__PURE__ */ React.createElement("button", { type: "button", title: c.pinned ? (lang === "zh" ? "取消釘選" : "Unpin") : (lang === "zh" ? "釘選" : "Pin"), onClick: (e) => { e.stopPropagation(); if (typeof onTogglePinCase === "function") onTogglePinCase(c.id); }, className: `absolute top-3 left-3 text-[11px] font-bold px-2 py-0.5 rounded-full border shadow-sm ${c.pinned ? "bg-amber-100 text-amber-800 border-amber-200" : "bg-white/90 text-slate-500 border-slate-200"}` }, c.pinned ? "📌" : "📍"),
      /* @__PURE__ */ React.createElement("div", { className: "space-y-3 w-full" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start gap-3 pr-16" }, /* @__PURE__ */ React.createElement("div", { className: `w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm shrink-0 ${isActive ? "bg-sakura-100 text-sakura-600" : "bg-emerald-50 text-emerald-600"}` }, /* @__PURE__ */ React.createElement(Icon, { name: isActive ? "Activity" : "CheckCircle2", className: "w-6 h-6" })), /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex-1" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm leading-snug break-words" }, c.title), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 mt-0.5" }, t.onset, ": ", c.startDate), /* @__PURE__ */ React.createElement("span", { className: `inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${isActive ? "bg-[#E7F2EC] text-[#3B3146]" : "bg-slate-100 text-slate-600"}` }, lang === "zh" ? `${caseLogs.length} \u7B46\u7D00\u9304${visitCount ? ` \xB7 ${visitCount} \u6B21\u8A3A\u75C7` : ""}` : `${caseLogs.length} log(s)${visitCount ? ` \xB7 ${visitCount} visit(s)` : ""}`))), /* @__PURE__ */ React.createElement("div", { className: `rounded-2xl p-3 space-y-1 border ${isActive ? "bg-sakura-100/70 border-sakura-200" : "bg-sakura-50/60 border-sakura-100"}` }, /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold uppercase tracking-wide text-sakura-600" }, latestTempLog ? t.latestTempLabel || (lang === "zh" ? "\u6700\u65B0\u9AD4\u6EAB" : "Latest temp") : latestAnyLog ? lang === "zh" ? "\u6700\u65B0\u7D00\u9304" : "Latest log" : t.diagnosis || (lang === "zh" ? "\u8A3A\u65B7" : "Diagnosis")), latestTempLog ? /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-700 font-medium flex items-center justify-between gap-2" }, /* @__PURE__ */ React.createElement("span", { className: `font-bold ${getTempTextClass(latestTempLog.tempC)}` }, formatTemp(latestTempLog.tempC)), /* @__PURE__ */ React.createElement("span", { className: "text-[10px] text-slate-400 shrink-0" }, new Date(latestTempLog.timestamp).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }))) : latestAnyLog ? /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-700 font-medium break-words" }, [(latestAnyLog.symptoms || []).slice(0, 2).join(lang === "zh" ? "\u3001" : ", "), latestAnyLog.notes].filter(Boolean).join(" \xB7 ") || (lang === "zh" ? "\u89C0\u5BDF\u7D00\u9304" : "Symptom check-in")) : c.diagnosis ? /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-700 font-medium break-words" }, c.diagnosis) : /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-400 italic" }, lang === "zh" ? "\u5C1A\u672A\u6709\u75C7\u72C0\u6216\u9AD4\u6EAB\u7D00\u9304" : "No logs recorded yet"))),
      /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2 w-full pt-0.5" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1 min-w-0" }, c.symptoms && c.symptoms.length > 0 ? c.symptoms.slice(0, 3).map((s, idx) => /* @__PURE__ */ React.createElement("span", { key: idx, className: "text-[10px] bg-[#E7F2EC] text-[#3B3146] border border-[#7E6896] px-2 py-0.5 rounded-full break-words" }, s)) : /* @__PURE__ */ React.createElement("span", { className: "text-[10px] text-slate-400 break-words" }, c.doctorName || (lang === "zh" ? "\u9EDE\u64CA\u67E5\u770B\u6B77\u7A0B" : "Tap to open"))), /* @__PURE__ */ React.createElement(Icon, { name: "ChevronRight", className: "w-4 h-4 text-sakura-400 shrink-0" }))
    );
  }))))))));
}
function RemindersView({ member, memberMeds, cases, family, onSelectMember, onRecordIntake, onSkipMed, onDoseAction, onOpenAddMed, onOpenAddMember, onEditMed, onDeleteMed, onToggleArchive, t, lang }) {
  const [showSwipeTip, setShowSwipeTip] = useState(() => {
    try {
      return localStorage.getItem("famcare_swipe_tip") !== "1";
    } catch (e) {
      return true;
    }
  });
  const [medFilter, setMedFilter] = useState("active");
  const [medViewMode, setMedViewMode] = useState("today");
  const [histDate, setHistDate] = useState(() => getLocalDateString());
  const [histFilter, setHistFilter] = useState("all");
  const [timeSheet, setTimeSheet] = useState(null);
  const dismissSwipeTip = () => {
    setShowSwipeTip(false);
    try {
      localStorage.setItem("famcare_swipe_tip", "1");
    } catch (e) {
    }
  };
  const openTimeSheet = (medId, doseKey, action, currentIso, title) => {
    setTimeSheet({
      medId,
      doseKey,
      action: action || "taken",
      actedAtLocal: toDatetimeLocalValue(currentIso || null),
      title: title || ""
    });
  };
  const confirmTimeSheet = () => {
    if (!timeSheet || !onDoseAction) {
      setTimeSheet(null);
      return;
    }
    const iso = fromDatetimeLocalValue(timeSheet.actedAtLocal);
    onDoseAction(timeSheet.medId, timeSheet.doseKey, timeSheet.action, { actedAt: iso });
    setTimeSheet(null);
  };
  if (!member) {
    return /* @__PURE__ */ React.createElement("div", { className: "neo-card p-10 text-center space-y-5 my-6" }, /* @__PURE__ */ React.createElement("div", { className: "w-16 h-16 bg-sakura-50 text-sakura-400 rounded-full flex items-center justify-center mx-auto shadow-inner" }, /* @__PURE__ */ React.createElement(Icon, { name: "User", className: "w-8 h-8" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base" }, t.noMembersYet), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 max-w-sm mx-auto mt-1" }, t.noMembersDesc)), /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: onOpenAddMember,
        className: "bg-sakura-500 hover:bg-sakura-600 text-white font-semibold px-4 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5 shadow-sm transition"
      },
      /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-4 h-4" }),
      /* @__PURE__ */ React.createElement("span", null, t.addMember)
    ));
  }
  const todayStr = getLocalDateString();
  const activeMeds = memberMeds.filter((m) => !isMedInactive(m, todayStr));
  const archivedMeds = memberMeds.filter((m) => isMedInactive(m, todayStr));
  const shown = medFilter === "active" ? activeMeds : archivedMeds;
  const allOutcomes = collectMedOutcomes(memberMeds);
  let histItems;
  if (histDate) {
    // Day view: show every scheduled dose slot for that calendar day (pending included)
    histItems = [];
    memberMeds.forEach((m) => {
      const slots = getDoseSlotsForDate(m, histDate);
      slots.forEach((slot) => {
        if (histFilter === "taken" && slot.status !== "taken") return;
        if (histFilter === "skipped" && slot.status !== "skipped") return;
        if (histFilter === "pending" && slot.status !== "pending") return;
        histItems.push({
          id: m.id + "|" + slot.doseKey,
          medId: m.id,
          medName: m.name,
          dosage: m.dosage,
          doseKey: slot.doseKey,
          date: slot.date,
          time: slot.time,
          status: slot.status,
          actedAt: slot.actedAt,
          isLate: !!slot.isLate
        });
      });
    });
    histItems.sort((a, b) => {
      const ta = parseDoseMins(a.time);
      const tb = parseDoseMins(b.time);
      if (ta != null && tb != null && ta !== tb) return ta - tb;
      if (ta != null && tb == null) return -1;
      if (ta == null && tb != null) return 1;
      return String(a.medName || "").localeCompare(String(b.medName || ""));
    });
  } else {
    histItems = allOutcomes.filter((it) => {
      if (histFilter === "taken" && it.status !== "taken") return false;
      if (histFilter === "skipped" && it.status !== "skipped") return false;
      if (histFilter === "pending") return false;
      return true;
    }).sort((a, b) => String(b.actedAt || "").localeCompare(String(a.actedAt || "")));
  }
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-5" }, /* @__PURE__ */ React.createElement(MemberPageHeader, {
    member,
    family,
    cases,
    pageLabel: t.medicines || (lang === "zh" ? "用藥提醒" : "Medicines"),
    pageBadge: lang === "zh" ? "處方管理" : "Prescriptions",
    summaryText: (() => {
      const activeMeds = (memberMeds || []).filter((m) => !m.archived);
      return activeMeds.length > 0 ? (lang === "zh" ? `${activeMeds.length} 項進行中` : `${activeMeds.length} active`) : (lang === "zh" ? "暫無進行中處方" : "No active meds");
    })(),
    subtitle: (lang === "zh" ? "進行中與已結束的處方" : "Active and archived prescriptions") + (formatMemberAgeLabel(member, lang) ? ` · ${formatMemberAgeLabel(member, lang)}` : ""),
    onSelectMember,
    showAddMember: true,
    onOpenAddMember,
    lang,
    t
  }), (() => {
    let dueCount = 0;
    let lateCount = 0;
    let takenCount = 0;
    activeMeds.forEach((m) => {
      getTodayDoseSlots(m, todayStr).forEach((s) => {
        if (s.status === "taken") takenCount++;
        else if (s.status === "pending") {
          dueCount++;
          if (s.isLate) lateCount++;
        }
      });
    });
    return /* @__PURE__ */ React.createElement("div", { className: "neo-card p-4 space-y-3" },
      /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2 flex-wrap" },
        /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5 flex-wrap" },
          /* @__PURE__ */ React.createElement("span", { className: `text-[11px] font-semibold px-2.5 py-1 rounded-full border ${dueCount > 0 ? "bg-[#F7EBDD] border-[#D7B690] text-[#3B3146]" : "bg-[#E7F2EC] border-[#C3DDD1] text-[#3B3146]"}` }, lang === "zh" ? `\u5F85\u670D ${dueCount}` : `${dueCount} due`),
          lateCount > 0 && /* @__PURE__ */ React.createElement("span", { className: "text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-500 text-white" }, lang === "zh" ? `\u9072\u5230 ${lateCount}` : `${lateCount} late`),
          /* @__PURE__ */ React.createElement("span", { className: "text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#E7F2EC] border border-[#C3DDD1] text-[#3B3146]" }, lang === "zh" ? `\u5DF2\u670D ${takenCount}` : `${takenCount} taken`)
        ),
        /* @__PURE__ */ React.createElement("button", { onClick: onOpenAddMed, className: "bg-[#7E6896] hover:opacity-95 text-white font-semibold px-3.5 py-2 rounded-full text-xs flex items-center gap-1 transition shadow-sm shrink-0" }, /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-4 h-4" }), /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "\u65B0\u589E\u8655\u65B9\u85E5" : "Add Medication"))
      ),
      /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2 items-center pt-2 border-t border-[#D5C6E0]/50" },
        /* @__PURE__ */ React.createElement("div", { className: "inline-flex rounded-full border border-[#D5C6E0] bg-white p-0.5 shadow-sm" }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            onClick: () => setMedViewMode("today"),
            className: `px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${medViewMode === "today" ? "bg-[#7E6896] text-white shadow-sm" : "text-slate-600 hover:bg-[#E7F2EC]"}`
          },
          lang === "zh" ? "\u4ECA\u65E5\u5291\u91CF" : "Today"
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            onClick: () => setMedViewMode("history"),
            className: `px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${medViewMode === "history" ? "bg-[#7E6896] text-white shadow-sm" : "text-slate-600 hover:bg-[#E7F2EC]"}`
          },
          lang === "zh" ? "\u670D\u85E5\u7D00\u9304" : "History"
        )),
        medViewMode === "today" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { onClick: () => setMedFilter("active"), className: `px-3 py-1.5 rounded-full text-xs font-semibold border transition ${medFilter === "active" ? "bg-[#7E6896] text-white border-[#7E6896] shadow-sm" : "bg-white text-slate-600 border-[#D5C6E0] hover:bg-[#E7F2EC]"}` }, lang === "zh" ? "\u9032\u884C\u4E2D" : "Active", " (", activeMeds.length, ")"), /* @__PURE__ */ React.createElement("button", { onClick: () => setMedFilter("archived"), className: `px-3 py-1.5 rounded-full text-xs font-semibold border transition ${medFilter === "archived" ? "bg-[#3B3146] text-white border-[#3B3146] shadow-sm" : "bg-white text-slate-600 border-[#D5C6E0] hover:bg-[#E7F2EC]"}` }, lang === "zh" ? "\u5DF2\u7D50\u675F" : "Archived", " (", archivedMeds.length, ")"))
      )
    );
  })(), medViewMode === "history" ? /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "neo-card p-4 shadow-sm space-y-3" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center gap-2 justify-between" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-bold text-slate-900" }, lang === "zh" ? "\u6B77\u53F2\u670D\u85E5\u7D00\u9304" : "Medicine history"), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500" }, lang === "zh" ? "\u6309\u65E5\u671F\u6AA2\u8996\u9810\u5B9A\u5291\u91CF\uFF0C\u53EF\u88DC\u8A18\u6216\u7DE8\u8F2F\u5BE6\u969B\u670D\u7528\u6642\u9593\u8207\u72C0\u614B" : "Review scheduled doses by day; add or edit taken times and status")), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "date",
      value: histDate,
      onChange: (e) => setHistDate(e.target.value),
      className: "text-xs border border-sakura-100 rounded-xl px-3 py-2 bg-white text-slate-700"
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1.5" }, [
    { k: "all", zh: "\u5168\u90E8", en: "All" },
    { k: "pending", zh: "\u5F85\u670D", en: "Pending" },
    { k: "taken", zh: "\u5DF2\u670D", en: "Taken" },
    { k: "skipped", zh: "\u7565\u904E", en: "Skipped" }
  ].map((f) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: f.k,
      type: "button",
      onClick: () => setHistFilter(f.k),
      className: `px-3 py-1 rounded-full text-[11px] font-semibold border transition ${histFilter === f.k ? "bg-sakura-500 text-white border-sakura-400" : "bg-white text-slate-600 border-sakura-100"}`
    },
    lang === "zh" ? f.zh : f.en
  )), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => setHistDate(getLocalDateString()),
      className: "px-3 py-1 rounded-full text-[11px] font-semibold border border-slate-200 text-slate-600 bg-white"
    },
    lang === "zh" ? "\u4ECA\u5929" : "Today"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => {
        setHistDate("");
        setHistFilter("all");
      },
      className: "px-3 py-1 rounded-full text-[11px] font-semibold border border-slate-200 text-slate-600 bg-white"
    },
    lang === "zh" ? "\u5168\u90E8\u65E5\u671F" : "All dates"
  ))), histItems.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "neo-card p-8 text-center text-xs text-slate-500 shadow-sm" }, lang === "zh" ? "\u6B64\u689D\u4EF6\u4E0B\u6C92\u6709\u670D\u85E5\u7D00\u9304\u3002\u53EF\u6539\u65E5\u671F\u6216\u6A19\u8A18\u300C\u5168\u90E8\u65E5\u671F\u300D\u3002" : "No dose records for this filter. Try another date or \u201CAll dates\u201D.") : /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, histItems.map((it) => /* @__PURE__ */ React.createElement("div", { key: it.id, className: `rounded-2xl border p-3.5 flex items-start gap-3 shadow-sm ${it.status === "taken" ? "bg-emerald-50/80 border-emerald-200" : it.status === "skipped" ? "bg-[#FAF5EB] border-slate-200" : it.isLate ? "bg-amber-50/80 border-amber-200" : "bg-white border-sakura-100"}` }, /* @__PURE__ */ React.createElement("div", { className: `w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-lg ${it.status === "taken" ? "bg-emerald-100" : it.status === "skipped" ? "bg-slate-200" : it.isLate ? "bg-amber-100" : "bg-sakura-50"}` }, it.status === "taken" ? "✅" : it.status === "skipped" ? "⏭️" : it.isLate ? "⏰" : "⏳"), /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex-1" }, /* @__PURE__ */ React.createElement("p", { className: "text-sm font-bold text-slate-800 break-words" }, it.medName), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 mt-0.5" }, it.dosage || "", it.time ? ` · ${lang === "zh" ? "預定" : "Sched."} ${it.time}` : ` · ${lang === "zh" ? "全日" : "Daily"}`, it.date ? ` · ${it.date}` : ""), it.status === "pending" ? /* @__PURE__ */ React.createElement("p", { className: "text-[11px] font-semibold text-amber-800 mt-1" }, lang === "zh" ? (it.isLate ? "已過預定時間 — 可補記" : "待服 — 可補記或標記略過") : (it.isLate ? "Past scheduled time — can backfill" : "Pending — mark taken or skipped")) : /* @__PURE__ */ React.createElement("p", { className: "text-[11px] font-semibold text-slate-700 mt-1" }, it.status === "taken" ? lang === "zh" ? "實際服用" : "Taken at" : lang === "zh" ? "略過於" : "Skipped at", " ", /* @__PURE__ */ React.createElement("span", { className: "font-mono" }, formatActedAtLabel(it.actedAt, { withDate: true }) || "—")), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1.5 mt-2" }, it.status === "pending" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onDoseAction && onDoseAction(it.medId, it.doseKey, "taken"), className: "min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-sakura-500 text-white" }, lang === "zh" ? "已服" : "Took"), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => openTimeSheet(it.medId, it.doseKey, "taken", null, it.medName), className: "min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white border border-sakura-200 text-sakura-700" }, lang === "zh" ? "指定時間" : "Set time"), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onDoseAction && onDoseAction(it.medId, it.doseKey, "skipped"), className: "min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white border border-slate-200 text-slate-600" }, lang === "zh" ? "略過" : "Skip")) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => openTimeSheet(it.medId, it.doseKey, "setTime", it.actedAt, it.medName), className: "min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white border border-emerald-200 text-emerald-800" }, lang === "zh" ? "改時間" : "Edit time"), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onDoseAction && onDoseAction(it.medId, it.doseKey, it.status === "taken" ? "skipped" : "taken"), className: "min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white border border-slate-200 text-slate-600" }, it.status === "taken" ? (lang === "zh" ? "改為略過" : "Mark skip") : (lang === "zh" ? "改為已服" : "Mark took")), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onDoseAction && onDoseAction(it.medId, it.doseKey, "undo"), className: "min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white border border-slate-200 text-slate-600" }, lang === "zh" ? "撤銷" : "Undo")))), /* @__PURE__ */ React.createElement("span", { className: `text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full shrink-0 ${it.status === "taken" ? "bg-emerald-500 text-white" : it.status === "skipped" ? "bg-slate-500 text-white" : it.isLate ? "bg-amber-500 text-white" : "bg-sakura-500 text-white"}` }, it.status === "taken" ? lang === "zh" ? "已服" : "Took" : it.status === "skipped" ? lang === "zh" ? "略過" : "Skip" : it.isLate ? lang === "zh" ? "遲到" : "Late" : lang === "zh" ? "待服" : "Due"))))) : /* @__PURE__ */ React.createElement(React.Fragment, null, showSwipeTip && shown.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "rounded-2xl border border-sakura-200 bg-gradient-to-r from-sakura-50 to-white p-3.5 flex items-start gap-3 shadow-sm lg:hidden" }, /* @__PURE__ */ React.createElement("div", { className: "w-10 h-10 rounded-xl bg-sakura-100 text-sakura-600 flex items-center justify-center shrink-0 text-lg" }, "\u{1F448}"), /* @__PURE__ */ React.createElement("div", { className: "flex-1 min-w-0" }, /* @__PURE__ */ React.createElement("p", { className: "text-xs font-semibold text-slate-800" }, lang === "zh" ? "\u6ED1\u52D5\u63D0\u793A" : "Swipe tips"), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 mt-0.5" }, lang === "zh" ? "\u2190 \u5411\u5DE6\u6ED1\uFF1A\u7D50\u675F\uFF0F\u6B78\u6A94\uFF08\u5DF2\u7D50\u675F\u53EF\u9084\u539F\uFF09\u3000\u2192 \u5411\u53F3\u6ED1\uFF1A\u522A\u9664\u3000\xB7 \u5E95\u90E8\u53EF\u7DE8\u8F2F\uFF0F\u670D\u85E5\uFF0F\u7565\u904E" : "\u2190 Swipe left: archive / restore\u3000\u2192 Swipe right: delete\u3000\xB7 Footer: edit / take / skip")), /* @__PURE__ */ React.createElement("button", { onClick: dismissSwipeTip, className: "text-slate-400 hover:text-slate-600 min-h-[44px] min-w-[44px] flex items-center justify-center", "aria-label": "Dismiss" }, /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-4 h-4" }))), shown.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "neo-card p-8 text-center text-xs text-slate-500 shadow-sm" }, medFilter === "active" ? lang === "zh" ? "\u6C92\u6709\u9032\u884C\u4E2D\u7684\u85E5\u7269\u3002" : "No active medicines." : lang === "zh" ? "\u6C92\u6709\u5DF2\u7D50\u675F\u7684\u85E5\u7269\u3002" : "No archived medicines.") : /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" }, shown.map((m) => {
    const isTakenToday = isMedTakenToday(m, todayStr);
    const isSkippedToday = isMedSkippedToday(m, todayStr);
    const isArchived = medFilter === "archived";
    const isLate = !isArchived && isMedLateToday(m, todayStr);
    const isDue = !isArchived && isMedDueToday(m, todayStr);
    const parentCase = cases.find((c) => c.id === m.caseId);
    const statusLabel = isArchived ? lang === "zh" ? "\u5DF2\u7D50\u675F" : "Archived" : isTakenToday ? lang === "zh" ? "\u5DF2\u670D\u85E5" : "Taken" : isSkippedToday ? lang === "zh" ? "\u5DF2\u7565\u904E" : "Skipped" : isLate ? lang === "zh" ? "\u9072\u5230" : "Late" : lang === "zh" ? "\u5F85\u670D\u85E5" : "Med due";
    const statusCls = isArchived ? "bg-slate-400 text-white" : isTakenToday ? "bg-emerald-500 text-white" : isSkippedToday ? "bg-slate-500 text-white" : isLate ? "bg-amber-500 text-white" : "bg-sakura-500 text-white";
    const cardCls = isArchived ? "neo-tile opacity-90" : isDue && isLate ? "neo-tile ring-2 ring-amber-300/70" : isDue ? "neo-tile ring-2 ring-sakura-300/60" : "neo-tile";
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        key: m.id,
        className: `relative overflow-hidden rounded-3xl border transition flex flex-col justify-between ${cardCls}`,
        onTouchStart: (e) => {
          e.currentTarget.dataset.sx = e.touches[0].clientX;
        },
        onTouchEnd: (e) => {
          const sx = parseFloat(e.currentTarget.dataset.sx || "0");
          const dx = e.changedTouches[0].clientX - sx;
          const arch = e.currentTarget.querySelector("[data-actions-archive]");
          const del = e.currentTarget.querySelector("[data-actions-delete]");
          arch == null ? void 0 : arch.classList.add("translate-x-full");
          del == null ? void 0 : del.classList.add("-translate-x-full");
          if (dx < -70) arch == null ? void 0 : arch.classList.remove("translate-x-full");
          if (dx > 70) del == null ? void 0 : del.classList.remove("-translate-x-full");
        }
      },
      /* @__PURE__ */ React.createElement("span", { className: `absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full shadow-sm ${statusCls}` }, statusLabel),
      /* @__PURE__ */ React.createElement("div", { className: "p-5 space-y-3 flex-1 flex flex-col justify-between" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-3" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start gap-3 pr-16" }, /* @__PURE__ */ React.createElement("div", { className: `w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm shrink-0 ${isArchived ? "bg-slate-100 text-slate-500" : isTakenToday ? "bg-emerald-50 text-emerald-600" : isSkippedToday ? "bg-slate-100 text-slate-500" : isLate ? "bg-amber-100 text-amber-700" : isDue ? "bg-sakura-100 text-sakura-600" : "bg-emerald-50 text-emerald-600"}` }, /* @__PURE__ */ React.createElement(Icon, { name: isArchived ? "Archive" : isTakenToday ? "CheckCircle2" : isSkippedToday ? "X" : "Pill", className: "w-6 h-6" })), /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex-1" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-800 text-sm leading-snug break-words" }, m.name), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 break-words mt-0.5" }, m.dosage, " \xB7 ", m.frequency), parentCase && /* @__PURE__ */ React.createElement("span", { className: "inline-block mt-1 text-[10px] font-semibold bg-[#E7F2EC] text-[#3B3146] border border-[#7E6896] px-2 py-0.5 rounded-xl break-words leading-snug max-w-full" }, parentCase.title))), /* @__PURE__ */ React.createElement("div", { className: `rounded-2xl p-3 space-y-1.5 border ${isDue ? "bg-sakura-100/70 border-sakura-200" : "bg-sakura-50/60 border-sakura-100"}` }, /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold uppercase tracking-wide text-sakura-600" }, t.doseTimesLabel || (lang === "zh" ? "\u670D\u85E5\u6642\u9593" : "Scheduled times")), m.doseTimes && m.doseTimes.length > 0 ? /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1" }, m.doseTimes.map((tm, ti) => /* @__PURE__ */ React.createElement("span", { key: ti, className: "text-[11px] font-mono font-semibold bg-white/90 text-sakura-700 border border-sakura-200 px-2 py-0.5 rounded-full" }, tm))) : /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-400 italic" }, lang === "zh" ? "\u672A\u6307\u5B9A\u6642\u9593\u9EDE" : "No fixed times"), (m.startDate || m.durationDays) && /* @__PURE__ */ React.createElement("p", { className: "text-[10px] text-slate-500 pt-0.5" }, m.startDate || "", m.durationDays ? lang === "zh" ? ` \xB7 \u5171 ${m.durationDays} \u5929` : ` \xB7 ${m.durationDays} day(s)` : ""), m.notes && /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-600 italic break-words" }, m.notes))), !isArchived && /* @__PURE__ */ React.createElement("div", { className: "space-y-1.5 pt-1" }, getTodayDoseSlots(m, todayStr).map((slot) => /* @__PURE__ */ React.createElement("div", { key: slot.doseKey, className: `rounded-xl border px-2 py-1.5 ${slot.status === "taken" ? "bg-emerald-50 border-emerald-200" : slot.status === "skipped" ? "bg-slate-100 border-slate-200" : slot.isLate ? "bg-amber-50 border-amber-200" : "bg-white border-sakura-100"}` }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement("span", { className: "text-[11px] font-mono font-bold text-slate-700 w-12 shrink-0" }, slot.time || (lang === "zh" ? "\u5168\u65E5" : "Day")), /* @__PURE__ */ React.createElement("span", { className: `text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full shrink-0 ${slot.status === "taken" ? "bg-emerald-500 text-white" : slot.status === "skipped" ? "bg-slate-500 text-white" : slot.isLate ? "bg-amber-500 text-white" : "bg-sakura-500 text-white"}` }, slot.status === "taken" ? lang === "zh" ? "\u5DF2\u670D" : "Took" : slot.status === "skipped" ? lang === "zh" ? "\u7565\u904E" : "Skip" : slot.isLate ? lang === "zh" ? "\u9072\u5230" : "Late" : lang === "zh" ? "\u5F85\u670D" : "Due"), slot.status === "taken" && slot.actedAt && /* @__PURE__ */ React.createElement("span", { className: "text-[10px] text-emerald-800 font-medium truncate" }, lang === "zh" ? "\u5BE6\u969B " : "at ", formatActedAtLabel(slot.actedAt)), /* @__PURE__ */ React.createElement("div", { className: "flex-1" }), slot.status === "pending" ? /* @__PURE__ */ React.createElement("div", { className: "m3-btn-group", role: "group", "aria-label": lang === "zh" ? "用藥操作" : "Dose actions" }, /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: () => onDoseAction ? onDoseAction(m.id, slot.doseKey, "taken") : onRecordIntake(m.id),
          className: "m3-btn-filled"
        },
        /* @__PURE__ */ React.createElement(Icon, { name: "Check", className: "w-3.5 h-3.5" }),
        t.takeNow
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: () => openTimeSheet(m.id, slot.doseKey, "taken", null, m.name),
          className: "",
          title: lang === "zh" ? "指定實際時間" : "Set actual time"
        },
        lang === "zh" ? "時間" : "Time"
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: () => onDoseAction ? onDoseAction(m.id, slot.doseKey, "skipped") : onSkipMed && onSkipMed(m.id),
          className: "is-muted"
        },
        lang === "zh" ? "略過" : "Skip"
      )) : /* @__PURE__ */ React.createElement(React.Fragment, null, slot.status === "taken" && /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: () => openTimeSheet(m.id, slot.doseKey, "setTime", slot.actedAt, m.name),
          className: "min-h-[36px] px-2 py-1 rounded-lg text-[11px] font-semibold bg-white border border-emerald-200 text-emerald-800"
        },
        lang === "zh" ? "\u6539\u6642\u9593" : "Edit time"
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: () => onDoseAction && onDoseAction(m.id, slot.doseKey, "undo"),
          className: "min-h-[36px] px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white border border-slate-200 text-slate-600"
        },
        lang === "zh" ? "\u64A4\u92B7" : "Undo"
      )))))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5 pt-1" }, /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: () => onEditMed(m),
          title: lang === "zh" ? "\u7DE8\u8F2F" : "Edit",
          className: `${isArchived ? "flex-1" : "w-10"} min-h-[40px] px-2.5 py-2 rounded-xl border border-sakura-100 text-xs font-semibold text-slate-600 hover:bg-sakura-50 bg-white flex items-center justify-center gap-1 transition`
        },
        /* @__PURE__ */ React.createElement(Icon, { name: "Edit3", className: "w-4 h-4" }),
        isArchived && /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "\u7DE8\u8F2F" : "Edit")
      ))),
      /* @__PURE__ */ React.createElement("div", { "data-actions-archive": true, className: `absolute inset-y-0 right-0 w-28 text-white flex flex-col items-center justify-center gap-2 translate-x-full transition-transform z-10 ${isArchived ? "bg-emerald-500" : "bg-slate-600"}` }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onToggleArchive && onToggleArchive(m), className: "flex flex-col items-center gap-1 text-xs font-semibold px-3 py-2 min-h-[44px]" }, /* @__PURE__ */ React.createElement(Icon, { name: isArchived ? "RotateCcw" : "Archive", className: "w-5 h-5" }), isArchived ? lang === "zh" ? "\u9084\u539F" : "Restore" : lang === "zh" ? "\u7D50\u675F" : "Archive"), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: (e) => e.currentTarget.parentElement.classList.add("translate-x-full"), className: "text-[10px] opacity-80 underline" }, lang === "zh" ? "\u95DC\u9589" : "Close")),
      /* @__PURE__ */ React.createElement("div", { "data-actions-delete": true, className: "absolute inset-y-0 left-0 w-28 bg-sakura-500 text-white flex flex-col items-center justify-center gap-2 -translate-x-full transition-transform z-10" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onDeleteMed(m.id), className: "flex flex-col items-center gap-1 text-xs font-semibold px-3 py-2 min-h-[44px]" }, /* @__PURE__ */ React.createElement(Icon, { name: "Trash2", className: "w-5 h-5" }), lang === "zh" ? "\u522A\u9664" : "Delete"), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: (e) => e.currentTarget.parentElement.classList.add("-translate-x-full"), className: "text-[10px] opacity-80 underline" }, lang === "zh" ? "\u95DC\u9589" : "Close"))
    );
  }))), timeSheet && /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop", onClick: () => setTimeSheet(null) }, /* @__PURE__ */ React.createElement("div", { className: "rounded-t-3xl sm:rounded-2xl max-w-sm w-full modal-sheet p-5 space-y-4", onClick: (e) => e.stopPropagation() }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-2" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-bold text-slate-900" }, timeSheet.action === "setTime" ? lang === "zh" ? "\u4FEE\u6539\u5BE6\u969B\u670D\u7528\u6642\u9593" : "Edit actual time" : lang === "zh" ? "\u8A18\u9304\u5BE6\u969B\u670D\u7528\u6642\u9593" : "Log actual taken time"), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 mt-0.5 break-words" }, timeSheet.title)), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setTimeSheet(null), className: "text-slate-400 hover:text-slate-600 p-1" }, /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-4 h-4" }))), /* @__PURE__ */ React.createElement("label", { className: "block space-y-1.5" }, /* @__PURE__ */ React.createElement("span", { className: "text-[11px] font-semibold text-slate-600" }, lang === "zh" ? "\u65E5\u671F\u8207\u6642\u9593" : "Date & time"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "datetime-local",
      value: timeSheet.actedAtLocal,
      onChange: (e) => setTimeSheet((s) => s ? { ...s, actedAtLocal: e.target.value } : s),
      className: "w-full text-sm border border-sakura-100 rounded-xl px-3 py-2.5 bg-white text-slate-800"
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => setTimeSheet((s) => s ? { ...s, actedAtLocal: toDatetimeLocalValue(null) } : s),
      className: "flex-1 min-h-[40px] rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 bg-white"
    },
    lang === "zh" ? "\u8A2D\u70BA\u73FE\u5728" : "Use now"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: confirmTimeSheet,
      className: "flex-1 min-h-[40px] rounded-xl bg-sakura-500 text-white text-xs font-semibold"
    },
    lang === "zh" ? "\u78BA\u8A8D\u5132\u5B58" : "Save"
  )))));
}
function TutorialOverlay({ kind, t, lang, onClose }) {
  const appSteps = [
    { title: t.tut1Title, body: t.tut1Body, icon: "Sparkles" },
    { title: t.tut2Title, body: t.tut2Body, icon: "Activity" },
    { title: t.tut3Title, body: t.tut3Body, icon: "User" },
    { title: t.tut4Title, body: t.tut4Body, icon: "Plus" },
    { title: t.tut5Title, body: t.tut5Body, icon: "FileText" },
    { title: t.tut6Title, body: t.tut6Body, icon: "Edit3" },
    { title: t.tut7Title, body: t.tut7Body, icon: "Pill" },
    { title: t.tut8Title, body: t.tut8Body, icon: "Settings" },
    { title: t.tut9Title, body: t.tut9Body, icon: "Globe" },
    { title: t.tut10Title, body: t.tut10Body, icon: "CheckCircle2" }
  ];
  const babySteps = [
    { title: t.babyTut1Title, body: t.babyTut1Body, icon: "Baby" },
    { title: t.babyTut2Title, body: t.babyTut2Body, icon: "Clock" },
    { title: t.babyTut3Title, body: t.babyTut3Body, icon: "Plus" },
    { title: t.babyTut4Title, body: t.babyTut4Body, icon: "Activity" },
    { title: t.babyTut5Title, body: t.babyTut5Body, icon: "CheckCircle2" }
  ];
  const steps = kind === "baby" ? babySteps : appSteps;
  const [idx, setIdx] = useState(0);
  const total = steps.length;
  const step = steps[idx] || steps[0];
  const isLast = idx >= total - 1;
  const isBaby = kind === "baby";
  const accent = isBaby ? "bg-[#D5C6E0] hover:bg-[#7E6896]" : "bg-sakura-500 hover:bg-sakura-600";
  const soft = isBaby ? "from-[#E7F2EC] via-[#FFF8F5] to-white border-[#D5C6E0]" : "from-sakura-50 via-[#FFF8F5] to-white border-sakura-100";
  const progressLabel = (t.tutorialProgress || "Step {n} of {total}").replace("{n}", String(idx + 1)).replace("{total}", String(total));
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop", onClick: onClose }, /* @__PURE__ */ React.createElement(
    "div",
    {
      className: `rounded-t-3xl sm:rounded-2xl max-w-md w-full modal-sheet overflow-hidden border ${isBaby ? "border-matcha-200" : "border-sakura-100"}`,
      onClick: (e) => e.stopPropagation()
    },
    /* @__PURE__ */ React.createElement("div", { className: `px-5 py-4 bg-gradient-to-r ${soft} border-b` }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2 mb-2" }, /* @__PURE__ */ React.createElement("p", { className: `text-[10px] font-bold uppercase tracking-wide ${isBaby ? "text-[#7E6896]" : "text-sakura-600"}` }, isBaby ? t.babyTutTitle : t.tutorialTitle), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "text-[11px] font-semibold text-slate-500 hover:text-slate-700 px-2 py-1 rounded-lg" }, t.tutorialSkip)), /* @__PURE__ */ React.createElement("div", { className: "flex gap-1 mb-3" }, steps.map((_, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: `h-1.5 flex-1 rounded-full transition ${i <= idx ? isBaby ? "bg-[#D5C6E0]" : "bg-sakura-500" : "bg-slate-200"}` }))), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 font-medium" }, progressLabel)),
    /* @__PURE__ */ React.createElement("div", { className: "px-5 py-5 space-y-3" }, /* @__PURE__ */ React.createElement("div", { className: `w-12 h-12 rounded-2xl flex items-center justify-center ${isBaby ? "bg-[#E7F2EC] text-[#7E6896]" : "bg-sakura-100 text-sakura-600"}` }, /* @__PURE__ */ React.createElement(Icon, { name: step.icon, className: "w-6 h-6" })), /* @__PURE__ */ React.createElement("h3", { className: "text-base font-bold text-slate-900" }, step.title), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-slate-600 leading-relaxed" }, step.body)),
    /* @__PURE__ */ React.createElement("div", { className: "px-5 pb-5 flex items-center gap-2 modal-footer-safe" }, idx > 0 ? /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        onClick: () => setIdx((i) => Math.max(0, i - 1)),
        className: "min-h-[44px] px-4 rounded-xl text-xs font-semibold border border-slate-200 text-slate-600 bg-white"
      },
      t.tutorialBack
    ) : /* @__PURE__ */ React.createElement("div", { className: "flex-1" }), /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        onClick: () => {
          if (isLast) onClose();
          else setIdx((i) => i + 1);
        },
        className: `flex-1 min-h-[44px] rounded-xl text-xs font-semibold text-white ${accent}`
      },
      isLast ? t.tutorialDone : t.tutorialNext
    ))
  ));
}
function ConfigView({
  family,
  cases,
  logs,
  medicines,
  babyEvents,
  securityPin,
  autoBackupEnabled,
  onToggleAutoBackup,
  onExport,
  onImport,
  onReset,
  onOpenPinSetup,
  onOpenSetupWizard,
  onOpenAddMember,
  onOpenMemberProfile,
  onEditMember,
  appVersion,
  releaseDate,
  buildId,
  updateStatus,
  availableVersion,
  onCheckUpdates,
  onApplyUpdate,
  autoCheckUpdates,
  onToggleAutoCheck,
  onNotify,
  onOpenAppTutorial,
  onOpenBabyTutorial,
  onInstallApp,
  installStatus,
  canInstall,
  fontScale,
  onFontScaleChange,
  t,
  lang,
  notifEnabled = false,
  onToggleNotif
}) {
  // Live P2P sync status for Local Network Sync card
  const [syncStatus, setSyncStatus] = useState({
    connected: false,
    peers: 0,
    error: null,
    phase: "idle", // idle | joining | waiting | paired | syncing | completed | error
    roomCode: "",
    waitingMs: 0,
    strategy: ""
  });
  const [syncMode, setSyncMode] = useState(() => {
    try {
      const saved = localStorage.getItem("famcare_sync_mode");
      if (saved === "overwrite" || saved === "merge") return saved;
    } catch (_) {}
    return "merge";
  });
  useEffect(() => {
    try { localStorage.setItem("famcare_sync_mode", syncMode); } catch (_) {}
    window.__famcareSyncMode = syncMode;
  }, [syncMode]);
  useEffect(() => {
    const apply = (st, extra) => {
      const peers = st && typeof st.peers === "number" ? st.peers : 0;
      const connected = !!(st && st.connected);
      const error = st && st.error ? st.error : null;
      const waitingMs = st && typeof st.waitingMs === "number" ? st.waitingMs : 0;
      const strategy = st && st.strategy ? st.strategy : null;
      const explicitPhase = (st && st.phase) || (extra && extra.phase) || null;
      let phase = "idle";
      if (explicitPhase) phase = explicitPhase;
      else if (error) phase = "error";
      else if (!connected) phase = "idle";
      else if (peers > 0) phase = "paired";
      else phase = "waiting";
      setSyncStatus((prev) => {
        // Preserve transient phases (joining / syncing / completed) briefly unless explicit
        if (!explicitPhase && (prev.phase === "syncing" || prev.phase === "completed" || prev.phase === "joining")) {
          if (connected && peers > 0 && prev.phase === "joining") phase = "paired";
          else if (!connected) phase = "idle";
          else phase = prev.phase;
        }
        return {
          connected,
          peers,
          error,
          phase,
          waitingMs,
          strategy: strategy || prev.strategy || "",
          roomCode: (extra && extra.roomCode) || prev.roomCode || ""
        };
      });
    };
    // Initial snapshot
    if (window.FamCareSync && typeof window.FamCareSync.getStatus === "function") {
      try { apply(window.FamCareSync.getStatus()); } catch (_) {}
    }
    let unsub = null;
    if (window.FamCareSync && typeof window.FamCareSync.onStatus === "function") {
      unsub = window.FamCareSync.onStatus((st) => apply(st));
    }
    const onEvt = (ev) => apply(ev.detail || {});
    window.addEventListener("famcare-sync-status", onEvt);
    const onData = () => {
      setSyncStatus((prev) => ({ ...prev, phase: "syncing" }));
      // After merge prompt path, UI will move to completed via toast handler; soft timeout fallback
      setTimeout(() => {
        setSyncStatus((prev) => prev.phase === "syncing" ? { ...prev, phase: prev.peers > 0 ? "paired" : "waiting" } : prev);
      }, 12000);
    };
    window.addEventListener("famcare-sync-data", onData);
    return () => {
      if (typeof unsub === "function") unsub();
      window.removeEventListener("famcare-sync-status", onEvt);
      window.removeEventListener("famcare-sync-data", onData);
    };
  }, []);
  const installLabel = installStatus === "installed" ? (lang === "zh" ? "已安裝至主畫面" : "Installed on home screen") : (lang === "zh" ? "安裝應用至主畫面" : "Install app on home screen");
  const installHint = installStatus === "installed" ? (lang === "zh" ? "您已可從主畫面開啟 FamCare" : "You can open FamCare from your home screen") : installStatus === "ios" ? (lang === "zh" ? "iPhone：點分享 → 加至主畫面" : "iPhone: Share → Add to Home Screen") : (lang === "zh" ? "安裝後可更像原生應用一樣離線使用" : "Install for a full-screen offline experience");
  const [cfgFocus, setCfgFocus] = useState("all");
  const jumpCfg = (id) => {
    try {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (_) {}
  };
  const settingsTabs = [
    { id: "all", zh: "全部", en: "All", target: null },
    { id: "members", zh: "成員", en: "Members", target: "cfg-members" },
    { id: "display", zh: "顯示", en: "Display", target: "cfg-display" },
    { id: "security", zh: "安全", en: "Security", target: "cfg-security" },
    { id: "backup", zh: "備份", en: "Backup", target: "cfg-backup" },
    { id: "sync", zh: "同步", en: "Sync", target: "cfg-sync" },
    { id: "system", zh: "系統", en: "System", target: "cfg-system" }
  ];
  return /* @__PURE__ */ React.createElement("div", { className: "settings-page", "data-focus": cfgFocus },
    /* Hero */
    /* @__PURE__ */ React.createElement("div", { className: "settings-hero" },
      /* @__PURE__ */ React.createElement("h2", null, t.settings || (lang === "zh" ? "設定" : "Settings")),
      /* @__PURE__ */ React.createElement("p", { className: "text-[12px] text-[#5E526A] mt-1 leading-relaxed" },
        lang === "zh" ? "管理家庭成員、顯示、安全、備份與本機同步。" : "Manage family members, display, security, backup and local sync."
      ),
      /* @__PURE__ */ React.createElement("div", { className: "settings-status" },
        /* @__PURE__ */ React.createElement("span", null, `${(family || []).length} ${lang === "zh" ? "位成員" : "members"}`),
        /* @__PURE__ */ React.createElement("span", { className: securityPin ? "" : "is-muted" }, securityPin ? (lang === "zh" ? "PIN 已啟用" : "PIN on") : (lang === "zh" ? "PIN 未設定" : "PIN off")),
        /* @__PURE__ */ React.createElement("span", { className: "is-muted" }, appVersion)
      )
    ),
    /* Sticky section nav */
    /* @__PURE__ */ React.createElement("div", { className: "settings-nav-wrap" },
      /* @__PURE__ */ React.createElement("div", { className: "settings-nav", role: "tablist", "aria-label": lang === "zh" ? "設定分類" : "Settings sections" },
        settingsTabs.map((tab) => /* @__PURE__ */ React.createElement("button", {
          key: tab.id,
          type: "button",
          role: "tab",
          "aria-selected": cfgFocus === tab.id,
          className: cfgFocus === tab.id ? "is-active" : "",
          onClick: () => {
            setCfgFocus(tab.id);
            if (tab.target) setTimeout(() => jumpCfg(tab.target), 40);
            else try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (_) {}
          }
        }, lang === "zh" ? tab.zh : tab.en))
      )
    ),
    /* System group: install + notifications */
    /* @__PURE__ */ React.createElement("div", { id: "cfg-system", "data-sec": "system", className: "settings-sec neo-card p-4 space-y-3 overflow-hidden scroll-mt-20" },
      /* @__PURE__ */ React.createElement("div", { className: "settings-sec-head" },
        /* @__PURE__ */ React.createElement("div", { className: "settings-sec-icon" }, "⚙️"),
        /* @__PURE__ */ React.createElement("div", null,
          /* @__PURE__ */ React.createElement("h3", null, lang === "zh" ? "系統與裝置" : "System & device"),
          /* @__PURE__ */ React.createElement("p", null, lang === "zh" ? "安裝、通知與本機提醒" : "Install, notifications and local reminders")
        )
      ),
      /* @__PURE__ */ React.createElement("div", { className: "settings-sec-body space-y-3" },
        /* @__PURE__ */ React.createElement("button", {
          type: "button",
          onClick: function () { if (onInstallApp) onInstallApp(); },
          disabled: installStatus === "installed",
          className: "settings-tile-action " + (installStatus === "installed" ? "" : "is-primary")
        },
          /* @__PURE__ */ React.createElement("div", { className: "w-10 h-10 rounded-xl bg-white/90 flex items-center justify-center shrink-0 text-lg shadow-sm" }, installStatus === "installed" ? "✅" : "📱"),
          /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex-1" },
            /* @__PURE__ */ React.createElement("p", { className: "text-sm font-bold text-[#3B3146]" }, installLabel),
            /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-[#5E526A] mt-0.5 leading-snug" }, installHint)
          )
        ),
        window.FamCareExtra ? /* @__PURE__ */ React.createElement(window.FamCareExtra.NotificationPanel, { medicines, lang, enabled: notifEnabled, onToggle: onToggleNotif }) : null
      )
    ),
    /* @__PURE__ */ React.createElement("div", { id: "cfg-members", "data-sec": "members", className: "settings-sec neo-card p-5 space-y-4 overflow-hidden scroll-mt-20" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-3 -mx-5 -mt-5 mb-4 px-5 py-3.5 rounded-t-2xl bg-gradient-to-r from-sakura-100 via-honey-50 to-matcha-50 border-b border-sakura-100/80" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3 min-w-0" }, /* @__PURE__ */ React.createElement("div", { className: "p-2.5 rounded-xl bg-white/80 text-sakura-600 shadow-xs shrink-0" }, /* @__PURE__ */ React.createElement(Icon, { name: "User", className: "w-5 h-5" })), /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-sm text-slate-900 leading-snug break-words" }, lang === "zh" ? "\u6210\u54E1\u7BA1\u7406" : "Member Management"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 leading-snug break-words" }, lang === "zh" ? "\u9EDE\u9078\u6A19\u7C64\u67E5\u770B\u6216\u7DE8\u8F2F\u6210\u54E1\u6A94\u6848" : "Tap a tag to view or edit profile"))), /* @__PURE__ */ React.createElement("button", { onClick: onOpenAddMember, className: "bg-sakura-500 hover:bg-sakura-600 text-white text-xs font-semibold px-3 py-2 rounded-xl flex items-center gap-1 shadow-sm transition shrink-0" }, /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-3.5 h-3.5" }), t.addMember)), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2" }, family && family.length > 0 ? family.map((mem) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: mem.id,
      onClick: () => onOpenMemberProfile(mem),
      className: "inline-flex items-center gap-2 bg-sakura-50 hover:bg-sakura-100 border border-sakura-200 text-slate-800 text-xs font-semibold px-3 py-2 rounded-full transition"
    },
    /* @__PURE__ */ React.createElement("span", { className: `w-7 h-7 rounded-full ${mem.avatarBg || "bg-sakura-500"} flex items-center justify-center text-sm` }, mem.avatarEmoji || "\u{1F9D1}"),
    mem.name
  )) : /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-400 italic py-1" }, t.noMembersYet))), /* @__PURE__ */ React.createElement("div", { id: "cfg-display", "data-sec": "display", className: "settings-sec neo-card p-5 space-y-4 overflow-hidden scroll-mt-20" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-3 -mx-5 -mt-5 mb-2 px-5 py-3.5 rounded-t-2xl bg-gradient-to-r from-sky-50 via-white to-washi-50 border-b border-sky-100/80" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3 min-w-0" }, /* @__PURE__ */ React.createElement("div", { className: "p-2.5 rounded-xl bg-white/80 text-sky-700 shadow-xs shrink-0" }, /* @__PURE__ */ React.createElement(Icon, { name: "Settings", className: "w-5 h-5" })), /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-sm text-slate-900 leading-snug break-words" }, lang === "zh" ? "\u6587\u5B57\u5927\u5C0F" : "Text size"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 leading-snug break-words" }, lang === "zh" ? "\u8ABF\u6574\u5168\u61C9\u7528\u7A0B\u5F0F\u7684\u95B1\u8B80\u5C3A\u5BF8" : "Adjust reading size across the app")))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-3 gap-2" }, [
    { id: "standard", labelEn: "Standard", labelZh: "\u6A19\u6E96", sample: "Aa" },
    { id: "big", labelEn: "Big", labelZh: "\u8F03\u5927", sample: "Aa" },
    { id: "large", labelEn: "Large", labelZh: "\u6700\u5927", sample: "Aa" }
  ].map((opt) => {
    const active = (fontScale || "standard") === opt.id;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: opt.id,
        type: "button",
        onClick: () => onFontScaleChange && onFontScaleChange(opt.id),
        className: `rounded-2xl border px-2 py-3 text-center transition min-h-[72px] flex flex-col items-center justify-center gap-1 ${active ? "bg-sakura-50 border-sakura-300 ring-2 ring-sakura-200 shadow-sm" : "bg-white border-sakura-100 hover:bg-sakura-50/50"}`
      },
      /* @__PURE__ */ React.createElement("span", { className: `font-bold text-slate-800 leading-none ${opt.id === "standard" ? "text-base" : opt.id === "big" ? "text-lg" : "text-xl"}` }, opt.sample),
      /* @__PURE__ */ React.createElement("span", { className: `text-xs font-semibold ${active ? "text-sakura-700" : "text-slate-600"}` }, lang === "zh" ? opt.labelZh : opt.labelEn)
    );
  })), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 leading-relaxed" }, lang === "zh" ? "\u9810\u89BD\uFF1A\u6B64\u6BB5\u8AAA\u660E\u6703\u96A8\u9078\u9805\u8B8A\u5927\u3002\u5361\u7247\u8207\u6309\u9215\u6BD4\u4F8B\u5927\u81F4\u4FDD\u6301\u4E0D\u8B8A\u3002" : "Preview: this help text scales with your choice. Cards and buttons keep a balanced layout.")), /* @__PURE__ */ React.createElement("div", { id: "cfg-security", "data-sec": "security", className: "settings-sec neo-card p-5 space-y-4 overflow-hidden scroll-mt-20" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-3 -mx-5 -mt-5 mb-4 px-5 py-3.5 rounded-t-2xl bg-gradient-to-r from-[#F9ECE2] via-[#FDF7F2] to-washi-50 border-b border-washi-200" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3 min-w-0" }, /* @__PURE__ */ React.createElement("div", { className: `p-2.5 rounded-xl shrink-0 shadow-xs ${securityPin ? "bg-emerald-100 text-emerald-700" : "bg-white/80 text-amber-700"}` }, /* @__PURE__ */ React.createElement(Icon, { name: securityPin ? "ShieldCheck" : "Lock", className: "w-5 h-5" })), /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-sm text-slate-900 leading-snug break-words" }, lang === "zh" ? "6 \u4F4D\u6578\u5B89\u5168 PIN \u78BC\u9632\u8B77" : "6-Digit Security PIN"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 leading-snug break-words" }, securityPin ? t.pinStatusProtected : t.pinStatusUnprotected))), /* @__PURE__ */ React.createElement("button", { onClick: onOpenPinSetup, className: "bg-[#5A4A4A] hover:bg-[#4A3A3A] text-white text-xs font-semibold px-3 py-2 rounded-xl transition flex items-center gap-1 shadow-sm shrink-0" }, /* @__PURE__ */ React.createElement(Icon, { name: "KeyRound", className: "w-3.5 h-3.5" }), /* @__PURE__ */ React.createElement("span", null, securityPin ? t.changePin : t.setPin))), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 leading-relaxed" }, lang === "zh" ? "\u555F\u7528\u5F8C\uFF0C\u958B\u555F\u61C9\u7528\u7A0B\u5F0F\u53CA\u57F7\u884C\u5C0E\u51FA\u5099\u4EFD\u3001\u5C0E\u5165\u9084\u539F\u3001\u522A\u9664\u6210\u54E1\u6216\u500B\u6848\u7B49\u654F\u611F\u64CD\u4F5C\u6642\u5747\u9700\u8F38\u5165 PIN \u78BC\u9A57\u8B49\u3002" : "When active, opening the app and sensitive actions (export, restore, delete) require your 6-digit PIN."), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-amber-800/90 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2 leading-relaxed" }, lang === "zh" ? "\u6CE8\u610F\uFF1APIN \u50C5\u70BA\u672C\u6A5F\u64CD\u4F5C\u9632\u8B77\uFF0C\u4E0D\u662F\u52A0\u5BC6\u3002\u8ACB\u5B9A\u671F\u532F\u51FA\u5099\u4EFD\u4E26\u59A5\u5584\u4FDD\u7BA1\u3002" : "Note: The PIN is a local friction barrier only \u2014 not encryption. Export backups regularly and store them safely.")), /* @__PURE__ */ React.createElement("div", { id: "cfg-updates", "data-sec": "system", className: "settings-sec neo-card p-5 space-y-4 overflow-hidden scroll-mt-20" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-3 -mx-5 -mt-5 mb-4 px-5 py-3.5 rounded-t-2xl bg-gradient-to-r from-[#F4ECF6] via-[#FCF8FC] to-washi-50 border-b border-purple-100/80" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3 min-w-0" }, /* @__PURE__ */ React.createElement("div", { className: "p-2.5 rounded-xl bg-white/80 text-purple-700 shadow-xs shrink-0" }, /* @__PURE__ */ React.createElement(Icon, { name: "Sparkles", className: "w-5 h-5" })), /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-sm text-slate-900 leading-snug break-words" }, t.versionControls), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 leading-snug break-words" }, t.installedVersion, ": ", /* @__PURE__ */ React.createElement("span", { className: "font-mono font-semibold text-purple-700" }, appVersion)))), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: onCheckUpdates,
      disabled: updateStatus === "checking",
      className: "bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 text-xs font-semibold px-3 py-2 rounded-xl transition flex items-center gap-1.5 disabled:opacity-50 shrink-0"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "RefreshCw", className: `w-3.5 h-3.5 ${updateStatus === "checking" ? "animate-spin text-purple-600" : ""}` }),
    /* @__PURE__ */ React.createElement("span", null, updateStatus === "checking" ? t.checking : t.checkUpdates)
  )), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-3 text-xs bg-[#FAF5EB] p-3 rounded-xl border border-sakura-100/80" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "text-slate-400 block text-[10px] uppercase font-bold" }, t.releaseDate), /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-slate-800" }, releaseDate)), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "text-slate-400 block text-[10px] uppercase font-bold" }, t.buildId), /* @__PURE__ */ React.createElement("span", { className: "font-mono font-semibold text-slate-700" }, buildId))), updateStatus === "checking" && /* @__PURE__ */ React.createElement("div", { className: "bg-[#FAF5EB] border border-slate-200 text-slate-600 px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Icon, { name: "RefreshCw", className: "w-4 h-4 animate-spin text-slate-500 flex-shrink-0" }), /* @__PURE__ */ React.createElement("span", null, t.checking)), updateStatus === "latest" && /* @__PURE__ */ React.createElement("div", { className: "bg-emerald-50 border border-emerald-200 text-emerald-800 px-3.5 py-3 rounded-xl text-xs space-y-2" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 font-medium" }, /* @__PURE__ */ React.createElement(Icon, { name: "CheckCircle2", className: "w-4 h-4 text-emerald-600 flex-shrink-0" }), /* @__PURE__ */ React.createElement("span", null, t.latestVersionNotice)), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      disabled: true,
      className: "w-full bg-emerald-100/90 border border-emerald-300 text-emerald-800 font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 cursor-default opacity-90"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "Check", className: "w-3.5 h-3.5 text-emerald-700" }),
    /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "\u7121\u9700\u66F4\u65B0\uFF08\u5DF2\u662F\u6700\u65B0\u7248\u672C\uFF09" : "No update required (Latest version)")
  )), updateStatus === "available" && /* @__PURE__ */ React.createElement("div", { className: "bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-xl text-xs space-y-2" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 font-semibold" }, /* @__PURE__ */ React.createElement(Icon, { name: "AlertTriangle", className: "w-4 h-4 text-amber-600 flex-shrink-0" }), /* @__PURE__ */ React.createElement("span", null, t.updateAvailableNotice.replace("{ver}", availableVersion || "New"))), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: onApplyUpdate,
      className: "w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2 px-3 rounded-lg transition shadow-xs flex items-center justify-center gap-1.5"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "RefreshCw", className: "w-3.5 h-3.5" }),
    /* @__PURE__ */ React.createElement("span", null, t.applyUpdate)
  )), updateStatus === "offline" && /* @__PURE__ */ React.createElement("div", { className: "bg-[#FAF5EB] border border-[#D7B690] text-[#3B3146] px-3.5 py-3 rounded-xl text-xs space-y-1" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 font-semibold" }, /* @__PURE__ */ React.createElement(Icon, { name: "WifiOff", className: "w-4 h-4 text-[#9E7850] flex-shrink-0" }), /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "無法線上檢查更新" : "Unable to check for updates")), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-600 leading-relaxed" }, lang === "zh" ? "目前處於離線狀態或使用本機檔案 (file://) 開啟，請於連網的網頁伺服器環境下再試。" : "You are currently offline or running from a local file (file://). Connect to the hosted web URL to check for updates.")), /* @__PURE__ */ React.createElement("button", {
    type: "button",
    onClick: onApplyUpdate,
    className: "w-full mt-2 min-h-[40px] rounded-xl border border-slate-200 bg-white text-[12px] font-semibold text-slate-600 hover:bg-[#FAF5EB] transition flex items-center justify-center gap-1.5"
  }, /* @__PURE__ */ React.createElement(Icon, { name: "RefreshCw", className: "w-3.5 h-3.5" }), lang === "zh" ? "強制清除快取並重新載入" : "Force clear cache & reload"), /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between pt-2 border-t border-sakura-50" }, /* @__PURE__ */ React.createElement("span", { className: "text-xs text-slate-600" }, t.autoCheckLabel), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "checkbox",
      checked: autoCheckUpdates,
      onChange: (e) => onToggleAutoCheck(e.target.checked),
      className: "w-4 h-4 accent-purple-600 rounded cursor-pointer"
    }
  ))), /* @__PURE__ */ React.createElement("div", { "data-sec": "backup", className: "settings-sec neo-card p-5 space-y-3 overflow-hidden scroll-mt-20" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-3 -mx-5 -mt-5 mb-3 px-5 py-3.5 rounded-t-2xl bg-gradient-to-r from-[#FBEFEB] via-[#FFF8F6] to-washi-50 border-b border-sakura-100/80" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3 min-w-0" }, /* @__PURE__ */ React.createElement("div", { className: "p-2.5 rounded-xl bg-white/80 text-sakura-600 shadow-xs shrink-0" }, /* @__PURE__ */ React.createElement(Icon, { name: "Download", className: "w-5 h-5" })), /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-sm text-slate-900 leading-snug break-words" }, lang === "zh" ? "\u81EA\u52D5\u6A94\u6848\u4E0B\u8F09\u5099\u4EFD" : "Auto-Download Backup File"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 leading-snug break-words" }, t.autoDownloadBackup))), /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: autoBackupEnabled, onChange: (e) => onToggleAutoBackup(e.target.checked), className: "w-5 h-5 accent-sakura-400 rounded cursor-pointer shrink-0" })), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 leading-relaxed" }, lang === "zh" ? "\u958B\u555F\u5F8C\uFF0C\u6BCF\u7576\u65B0\u589E\u9AD4\u6EAB\u7D00\u9304\u3001\u7528\u85E5\u6216\u75C5\u60C5\u500B\u6848\u6642\uFF0C\u5C07\u81EA\u52D5\u4E0B\u8F09\u4E00\u4EFD\u6700\u65B0 JSON \u96E2\u7DDA\u5099\u4EFD\u6A94\u3002" : "When enabled, adding vitals, medicines, or cases automatically downloads a fresh JSON backup file.")), /* @__PURE__ */ React.createElement("div", { id: "cfg-backup", "data-sec": "backup", className: "settings-sec neo-card p-5 space-y-4 overflow-hidden scroll-mt-20" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-3 -mx-5 -mt-5 mb-4 px-5 py-3.5 rounded-t-2xl bg-gradient-to-r from-[#EAF3F5] via-[#F7FBFC] to-washi-50 border-b border-sky-100/80" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3 min-w-0" }, /* @__PURE__ */ React.createElement("div", { className: "p-2.5 rounded-xl bg-white/80 text-sky-700 shadow-xs shrink-0" }, /* @__PURE__ */ React.createElement(Icon, { name: "Settings", className: "w-5 h-5" })), /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-sm text-slate-900 leading-snug break-words" }, t.backupRestore), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 leading-snug break-words" }, lang === "zh" ? "\u5C0E\u51FA\uFF0F\u9084\u539F JSON \u6A94\u6848\u8207\u8A2D\u5B9A\u7CBE\u9748" : "Export / restore JSON backups & setup wizard")))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3" }, /* @__PURE__ */ React.createElement("button", { onClick: onExport, className: "bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 p-3.5 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 transition" }, /* @__PURE__ */ React.createElement(Icon, { name: "Download", className: "w-4 h-4" }), /* @__PURE__ */ React.createElement("span", null, t.exportData)), /* @__PURE__ */ React.createElement("label", { className: "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 p-3.5 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 transition cursor-pointer" }, /* @__PURE__ */ React.createElement(Icon, { name: "Upload", className: "w-4 h-4" }), /* @__PURE__ */ React.createElement("span", null, t.importData), /* @__PURE__ */ React.createElement("input", { type: "file", accept: ".json", onChange: onImport, className: "hidden" }))), /* @__PURE__ */ React.createElement("div", { className: "border-t border-sakura-100/80 pt-3 space-y-2" }, /* @__PURE__ */ React.createElement("button", { onClick: onOpenSetupWizard, className: "w-full bg-sakura-50 hover:bg-[#E7F2EC] text-[#3B3146] border border-sakura-200 p-2.5 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 transition" }, /* @__PURE__ */ React.createElement(Icon, { name: "Sparkles", className: "w-4 h-4" }), /* @__PURE__ */ React.createElement("span", null, t.setupWizard || (lang === "zh" ? "\u8A2D\u5B9A\u7CBE\u9748 / \u6B61\u8FCE\u5C0E\u89BD" : "Setup Wizard / Onboarding"))), /* @__PURE__ */ React.createElement("button", { onClick: onReset, className: "w-full bg-slate-100 hover:bg-sakura-50 text-slate-600 hover:text-sakura-500 border border-sakura-100 hover:border-sakura-200 p-2.5 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 transition" }, /* @__PURE__ */ React.createElement(Icon, { name: "RefreshCw", className: "w-4 h-4" }), /* @__PURE__ */ React.createElement("span", null, t.resetDemo)))), /* @__PURE__ */ React.createElement("div", { id: "cfg-sync", "data-sec": "sync", className: "settings-sec neo-card p-5 space-y-3 overflow-hidden scroll-mt-20" },
  /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-3 -mx-5 -mt-5 mb-3 px-5 py-3.5 rounded-t-2xl bg-gradient-to-r from-[#E7F2EC] via-[#FFF8F5] to-washi-50 border-b border-sakura-100/80" },
    /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3 min-w-0" },
      /* @__PURE__ */ React.createElement("div", { className: "p-2.5 rounded-xl bg-white/80 text-sakura-600 shadow-xs shrink-0" }, /* @__PURE__ */ React.createElement(Icon, { name: "Share2", className: "w-5 h-5" })),
      /* @__PURE__ */ React.createElement("div", { className: "min-w-0" },
        /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-sm text-slate-900 leading-snug" }, lang === "zh" ? "本機網絡同步" : "Local Network Sync"),
        /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500" }, lang === "zh" ? "同一 Wi-Fi 下與另一部裝置同步資料" : "Sync with another device on the same Wi-Fi")
      )
    )
  ),
  /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 leading-relaxed" }, lang === "zh" ? "輸入相同的房間代碼（至少 4 個字元）。兩部裝置透過加密點對點連線交換資料，資料不會上傳到伺服器。兩邊都需按「加入」。" : "Enter the same room code (at least 4 characters) on both devices, then tap Join. Data is exchanged over encrypted peer-to-peer — nothing is stored on a server."),
  // Sync mode: merge vs overwrite
  /* @__PURE__ */ React.createElement("div", { className: "rounded-xl border border-sakura-100 bg-white p-3 space-y-2" },
    /* @__PURE__ */ React.createElement("p", { className: "text-xs font-semibold text-slate-800" }, lang === "zh" ? "預設套用方式（每次仍可改）" : "Default apply mode (changeable each time)"),
    /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-2" },
      /* @__PURE__ */ React.createElement("button", {
        type: "button",
        onClick: () => setSyncMode("merge"),
        className: "rounded-xl border px-2 py-2.5 text-left transition " + (syncMode === "merge" ? "bg-emerald-50 border-emerald-300 ring-2 ring-emerald-200" : "bg-slate-50 border-slate-200 hover:bg-slate-100")
      },
        /* @__PURE__ */ React.createElement("p", { className: "text-xs font-bold " + (syncMode === "merge" ? "text-emerald-800" : "text-slate-700") }, lang === "zh" ? "合併" : "Merge"),
        /* @__PURE__ */ React.createElement("p", { className: "text-[10px] leading-snug mt-0.5 " + (syncMode === "merge" ? "text-emerald-700/80" : "text-slate-500") }, lang === "zh" ? "兩邊都保留；相同 ID 以較新為準" : "Keep both sides; same ID → newer wins")
      ),
      /* @__PURE__ */ React.createElement("button", {
        type: "button",
        onClick: () => setSyncMode("overwrite"),
        className: "rounded-xl border px-2 py-2.5 text-left transition " + (syncMode === "overwrite" ? "bg-amber-50 border-amber-300 ring-2 ring-amber-200" : "bg-slate-50 border-slate-200 hover:bg-slate-100")
      },
        /* @__PURE__ */ React.createElement("p", { className: "text-xs font-bold " + (syncMode === "overwrite" ? "text-amber-900" : "text-slate-700") }, lang === "zh" ? "覆寫" : "Overwrite"),
        /* @__PURE__ */ React.createElement("p", { className: "text-[10px] leading-snug mt-0.5 " + (syncMode === "overwrite" ? "text-amber-800/80" : "text-slate-500") }, lang === "zh" ? "用對方資料取代本機（含刪除）" : "Replace this device with theirs (deletes apply)")
      )
    ),
    /* @__PURE__ */ React.createElement("p", { className: "text-[10px] text-slate-500 leading-relaxed" },
      syncMode === "overwrite"
        ? (lang === "zh" ? "預設選項：每次收到資料時仍可改選。覆寫會讓本機獨有紀錄消失。" : "Default only — you can still choose each time data arrives. Overwrite removes local-only records.")
        : (lang === "zh" ? "預設選項：每次收到資料時仍可改選。合併時刪除不會傳到另一部裝置。" : "Default only — you can still choose each time data arrives. Merge does not propagate deletions.")
    )
  ),
  // Live status badge
  (() => {
    const phase = syncStatus.phase || "idle";
    const peers = syncStatus.peers || 0;
    const err = syncStatus.error;
    const waitSec = Math.max(0, Math.floor((syncStatus.waitingMs || 0) / 1000));
    const strategy = syncStatus.strategy || "";
    const map = {
      idle: {
        zh: "尚未連線",
        en: "Not connected",
        cls: "bg-slate-100 text-slate-600 border-slate-200",
        dot: "bg-slate-400"
      },
      joining: {
        zh: "正在加入房間…",
        en: "Joining room…",
        cls: "bg-amber-50 text-amber-800 border-amber-200",
        dot: "bg-amber-500 animate-pulse"
      },
      waiting: {
        zh: "已加入 — 等待對方配對" + (waitSec > 0 ? "（" + waitSec + " 秒）" : ""),
        en: "Joined — waiting for peer" + (waitSec > 0 ? " (" + waitSec + "s)" : ""),
        cls: "bg-sky-50 text-sky-800 border-sky-200",
        dot: "bg-sky-500 animate-pulse"
      },
      paired: {
        zh: "已成功配對（" + peers + " 部裝置）",
        en: "Paired successfully (" + peers + " peer" + (peers === 1 ? "" : "s") + ")",
        cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
        dot: "bg-emerald-500"
      },
      syncing: {
        zh: "同步中…",
        en: "Syncing…",
        cls: "bg-violet-50 text-violet-800 border-violet-200",
        dot: "bg-violet-500 animate-pulse"
      },
      completed: {
        zh: "同步完成",
        en: "Sync completed",
        cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
        dot: "bg-emerald-500"
      },
      error: {
        zh: "連線錯誤",
        en: "Connection error",
        cls: "bg-rose-50 text-rose-800 border-rose-200",
        dot: "bg-rose-500"
      }
    };
    const info = map[phase] || map.idle;
    const waitHint = phase === "waiting" && waitSec >= 15
      ? (lang === "zh"
        ? "仍在尋找對方。請確認：兩邊房間代碼相同、都已按「加入」、同一 Wi‑Fi、關閉 VPN。可兩邊都按「離開」後再同時加入。配對常需 10–30 秒。"
        : "Still searching. Check: same room code, both tapped Join, same Wi‑Fi, VPN off. Leave on both devices then join together. Pairing often takes 10–30s.")
      : null;
    return /* @__PURE__ */ React.createElement("div", {
      className: "rounded-xl border px-3 py-2.5 flex items-start gap-2.5 " + info.cls,
      role: "status",
      "aria-live": "polite"
    },
      /* @__PURE__ */ React.createElement("span", { className: "mt-1.5 w-2 h-2 rounded-full shrink-0 " + info.dot }),
      /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex-1" },
        /* @__PURE__ */ React.createElement("p", { className: "text-xs font-semibold leading-snug" }, lang === "zh" ? info.zh : info.en),
        syncStatus.roomCode ? /* @__PURE__ */ React.createElement("p", { className: "text-[11px] opacity-80 mt-0.5" }, (lang === "zh" ? "房間：" : "Room: ") + syncStatus.roomCode + (strategy ? " · " + strategy : "")) : null,
        err ? /* @__PURE__ */ React.createElement("p", { className: "text-[11px] mt-1 break-words opacity-90" }, String(err)) : null,
        waitHint ? /* @__PURE__ */ React.createElement("p", { className: "text-[11px] mt-1 leading-relaxed opacity-90" }, waitHint) : null,
        phase === "paired" || phase === "syncing" || phase === "completed" ? /* @__PURE__ */ React.createElement("p", { className: "text-[11px] opacity-75 mt-1" }, lang === "zh" ? "資料會在配對後自動交換；收到對方資料時會詢問是否合併。" : "Data is exchanged after pairing. You will be asked to confirm before merging remote data.") : null
      )
    );
  })(),
  /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2" },
    /* @__PURE__ */ React.createElement("input", {
      id: "sync-room-code",
      type: "text",
      placeholder: lang === "zh" ? "房間代碼（建議 6+ 字元）" : "Room code (6+ chars recommended)",
      className: "flex-1 min-w-[140px] rounded-xl px-3 py-2 text-sm uppercase font-mono font-bold tracking-wider",
      defaultValue: (() => {
        try {
          const p = new URLSearchParams(window.location.search).get("syncRoom");
          if (p && p.trim().length >= 4) return p.trim().toUpperCase();
          return localStorage.getItem("famcare_last_sync_room") || "HOME";
        } catch (_) { return "HOME"; }
      })(),
      autoCapitalize: "characters",
      autoCorrect: "off",
      spellCheck: false
    }),
    /* @__PURE__ */ React.createElement("button", {
      type: "button",
      title: lang === "zh" ? "複製代碼" : "Copy room code",
      className: "neo-btn px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 shrink-0 flex items-center gap-1",
      onClick: () => {
        const notify = typeof onNotify === "function" ? onNotify : () => {};
        const input = document.getElementById("sync-room-code");
        const code = ((input && input.value) || "").trim().toUpperCase();
        if (!code) return;
        try {
          navigator.clipboard.writeText(code);
          notify(lang === "zh" ? "已複製房間代碼：" + code : "Copied room code: " + code);
        } catch (_) {
          notify(code);
        }
      }
    }, /* @__PURE__ */ React.createElement(Icon, { name: "Copy", className: "w-3.5 h-3.5" }), lang === "zh" ? "複製" : "Copy"),
    /* @__PURE__ */ React.createElement("button", {
      type: "button",
      title: lang === "zh" ? "產生隨機代碼" : "Generate random room code",
      className: "neo-btn px-3 py-2 rounded-xl text-xs font-semibold text-sakura-700 shrink-0",
      onClick: () => {
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        let out = "";
        for (let i = 0; i < 8; i++) out += chars[Math.floor(Math.random() * chars.length)];
        const input = document.getElementById("sync-room-code");
        if (input) input.value = out;
      }
    }, lang === "zh" ? "隨機" : "Random"),
    /* @__PURE__ */ React.createElement("button", {
      type: "button",
      className: "neo-btn neo-btn-primary px-4 py-2 rounded-xl text-xs font-semibold shrink-0",
      onClick: async () => {
        const notify = typeof onNotify === "function" ? onNotify : (msg) => { try { alert(msg); } catch (_) {} };
        const input = document.getElementById("sync-room-code");
        const code = ((input && input.value) || "HOME").trim().toUpperCase();
        if (!code || code.length < 4) {
          notify(lang === "zh" ? "房間代碼至少需要 4 個字元" : "Room code needs at least 4 characters");
          return;
        }
        try { localStorage.setItem("famcare_last_sync_room", code); } catch (_) {}
        if (!window.FamCareSync || typeof window.FamCareSync.join !== "function") {
          notify(lang === "zh" ? "同步模組尚未載入，請確認已連線並重新整理頁面" : "Sync module not loaded. Check network and refresh the page.");
          setSyncStatus((prev) => ({ ...prev, phase: "error", error: lang === "zh" ? "同步模組尚未載入" : "Sync module not loaded" }));
          return;
        }
        try {
          if (input) input.value = code;
          setSyncStatus((prev) => ({ ...prev, phase: "joining", roomCode: code, error: null }));
          await window.FamCareSync.join(
            code,
            () => {
              if (!window.__famcareSyncOrigin) {
                window.__famcareSyncOrigin = "dev_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
              }
              return {
                family: family || [],
                cases: cases || [],
                logs: logs || [],
                medicines: medicines || [],
                babyEvents: babyEvents || [],
                exportDate: new Date().toISOString(),
                source: "famcare-sync",
                syncOrigin: window.__famcareSyncOrigin
              };
            },
            (remote) => {
              if (remote && Array.isArray(remote.family)) {
                setSyncStatus((prev) => ({ ...prev, phase: "syncing" }));
                notify(lang === "zh" ? "收到對方資料（請確認合併；兩邊資料都會保留）" : "Received remote data (confirm merge — both sides are kept)");
              }
            }
          );
          setSyncStatus((prev) => ({
            ...prev,
            phase: prev.peers > 0 ? "paired" : "waiting",
            roomCode: code,
            connected: true,
            error: null
          }));
          notify(lang === "zh" ? "已加入房間 " + code + " — 等待對方加入" : "Joined room " + code + " — waiting for peer");
        } catch (e) {
          const msg = (e && e.message) ? e.message : String(e);
          setSyncStatus((prev) => ({ ...prev, phase: "error", error: msg, connected: false }));
          notify(lang === "zh" ? "無法加入：" + msg : "Could not join: " + msg);
        }
      }
    }, lang === "zh" ? "加入" : "Join"),
    syncStatus.connected && syncStatus.peers > 0 && /* @__PURE__ */ React.createElement("button", {
      type: "button",
      className: "neo-btn px-3.5 py-2 rounded-xl text-xs font-semibold text-emerald-700 border border-emerald-200 bg-emerald-50/80 shrink-0",
      onClick: () => {
        const notify = typeof onNotify === "function" ? onNotify : () => {};
        if (!window.FamCareSync || typeof window.FamCareSync.push !== "function") return;
        if (!window.__famcareSyncOrigin) {
          window.__famcareSyncOrigin = "dev_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
        }
        const ok = window.FamCareSync.push({
          family: family || [],
          cases: cases || [],
          logs: logs || [],
          medicines: medicines || [],
          babyEvents: babyEvents || [],
          exportDate: new Date().toISOString(),
          source: "famcare-sync",
          syncOrigin: window.__famcareSyncOrigin
        });
        if (ok) {
          setSyncStatus((prev) => ({ ...prev, phase: "syncing" }));
          notify(lang === "zh" ? "已主動傳送最新資料給對方" : "Pushed latest snapshot to peer");
        }
      }
    }, lang === "zh" ? "立即同步" : "Sync Now"),
    syncStatus.connected && /* @__PURE__ */ React.createElement("button", {
      type: "button",
      className: "neo-btn px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 shrink-0",
      onClick: async () => {
        const notify = typeof onNotify === "function" ? onNotify : (msg) => { try { alert(msg); } catch (_) {} };
        try {
          if (window.FamCareSync && window.FamCareSync.leave) await window.FamCareSync.leave();
        } catch (_) {}
        setSyncStatus({ connected: false, peers: 0, error: null, phase: "idle", roomCode: "" });
        notify(lang === "zh" ? "已離開房間" : "Left room");
      }
    }, lang === "zh" ? "離開" : "Leave")
  ),
  syncStatus.connected && syncStatus.roomCode && /* @__PURE__ */ React.createElement("div", { className: "rounded-xl bg-white/75 border border-sakura-200/70 p-3 flex items-center justify-between gap-3" },
    /* @__PURE__ */ React.createElement("div", { className: "min-w-0" },
      /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold uppercase tracking-wide text-sakura-700" }, lang === "zh" ? "配對代碼（另一部裝置輸入）" : "Pairing code (enter on other device)"),
      /* @__PURE__ */ React.createElement("p", { className: "text-base font-mono font-extrabold tracking-[0.2em] text-slate-900 mt-0.5" }, syncStatus.roomCode)
    ),
    /* @__PURE__ */ React.createElement("button", {
      type: "button",
      className: "neo-btn px-3 py-1.5 rounded-xl text-[11px] font-semibold text-sakura-700 shrink-0",
      onClick: () => {
        const notify = typeof onNotify === "function" ? onNotify : () => {};
        try {
          const u = new URL(window.location.href);
          u.searchParams.set("syncRoom", syncStatus.roomCode);
          navigator.clipboard.writeText(u.toString());
          notify(lang === "zh" ? "已複製配對連結" : "Copied pairing link");
        } catch (_) {}
      }
    }, lang === "zh" ? "複製配對連結" : "Copy Link")
  ),
  /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 leading-relaxed" }, lang === "zh" ? "提示：建議使用 6 字元以上隨機代碼以提升隱私；兩部裝置須在同一網絡。已配對後可按「立即同步」主動推送更新。" : "Tip: use a 6+ character random code for better privacy; both devices should be on the same network. Once paired, tap Sync Now anytime to push new edits.")
), /* @__PURE__ */ React.createElement("div", { className: "bg-white border border-sakura-100 rounded-2xl p-5 shadow-sm space-y-3 overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-3 -mx-5 -mt-5 mb-3 px-5 py-3.5 rounded-t-2xl bg-gradient-to-r from-[#FDF2F0] via-[#FFF8F6] to-washi-50 border-b border-sakura-100/80" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3 min-w-0" }, /* @__PURE__ */ React.createElement("div", { className: "p-2.5 rounded-xl bg-white/80 text-sakura-600 shadow-xs shrink-0" }, /* @__PURE__ */ React.createElement(Icon, { name: "AlertCircle", className: "w-5 h-5" })), /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h4", { className: "font-bold text-slate-900 text-sm leading-snug break-words" }, t.reportBug), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 leading-snug break-words" }, t.reportBugDesc)))), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 leading-relaxed" }, t.reportBugSoon), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => {
        if (BUG_REPORT_FORM_URL) {
          window.open(BUG_REPORT_FORM_URL, "_blank", "noopener,noreferrer");
        } else if (typeof onNotify === "function") {
          onNotify(t.reportBugSoon);
        }
      },
      className: `w-full min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition border ${BUG_REPORT_FORM_URL ? "bg-sakura-500 hover:bg-sakura-600 text-white border-sakura-400" : "bg-slate-100 text-slate-500 border-slate-200 cursor-default"}`
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "FileText", className: "w-4 h-4" }),
    /* @__PURE__ */ React.createElement("span", null, t.reportBugOpen)
  ), /* @__PURE__ */ React.createElement("div", { className: "text-[10px] text-slate-400 text-center pt-2 space-y-1" },
  /* @__PURE__ */ React.createElement("p", null, "FamCare v6.3.2"),
  /* @__PURE__ */ React.createElement("p", null, "© 2026 Mr H · Non-commercial personal use · Not a medical product"),
  /* @__PURE__ */ React.createElement("p", null, "Local sync: Trystero (MIT) by Dan Motzenbecker — peer-to-peer only, no FamCare health cloud")
)), /* @__PURE__ */ React.createElement("div", { className: "bg-white border border-sakura-100 rounded-2xl p-5 shadow-sm space-y-3 overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-3 -mx-5 -mt-5 mb-3 px-5 py-3.5 rounded-t-2xl bg-gradient-to-r from-[#EEF6EE] via-[#F8FBF8] to-washi-50 border-b border-care-200/70" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3 min-w-0" }, /* @__PURE__ */ React.createElement("div", { className: "p-2.5 rounded-xl bg-white/80 text-emerald-700 shadow-xs shrink-0" }, /* @__PURE__ */ React.createElement(Icon, { name: "Info", className: "w-5 h-5" })), /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h4", { className: "font-bold text-slate-900 text-sm leading-snug break-words" }, lang === "zh" ? "\u4F7F\u7528\u8AAA\u660E / \u7528\u6236\u624B\u518A" : "User Manual & Guide"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 leading-snug break-words" }, lang === "zh" ? "\u96E2\u7DDA\u904B\u4F5C\u3001\u75C5\u60C5\u8207\u5B30\u5152\u7167\u9867\u91CD\u9EDE" : "Offline use, illness & baby care")))), /* @__PURE__ */ React.createElement("div", { className: "space-y-2 text-xs text-slate-700 leading-relaxed" }, /* @__PURE__ */ React.createElement("p", { className: "font-semibold text-sakura-700" }, t.reminderQuestionTitle), /* @__PURE__ */ React.createElement("p", null, t.reminderQuestionAnswer), /* @__PURE__ */ React.createElement("p", { className: "font-semibold text-slate-800 pt-1" }, lang === "zh" ? "\u57FA\u672C\u6D41\u7A0B" : "Basics"), /* @__PURE__ */ React.createElement("ul", { className: "list-disc pl-4 space-y-1 text-[11px] text-slate-600" }, /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "\u5148\u65B0\u589E\u5BB6\u5EAD\u6210\u54E1\uFF08\u5EFA\u8B70\u586B\u5BEB\u51FA\u751F\u65E5\u671F\u4EE5\u81EA\u52D5\u8A08\u7B97\u5E74\u9F61\uFF09\u3002" : "Add family members first (date of birth recommended so age stays accurate)."), /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "\u75C5\u60C5\uFF1A\u70BA\u6210\u54E1\u5EFA\u7ACB\u500B\u6848 \u2192 \u8A18\u9304\u8A3A\u75C7\u3001\u9AD4\u6EAB\uFF0F\u75C7\u72C0\u3001\u8655\u65B9\u85E5\u3002" : "Illness: create a case \u2192 log visits, vitals/symptoms, prescribed medicines."), /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "\u85E5\u7269\u4EE5\u300C\u6BCF\u4E00\u5291\u300D\u8FFD\u8E64\uFF1B\u53EF\u6A19\u8A18\u5DF2\u670D\u3001\u7565\u904E\u6216\u64A4\u92B7\uFF0C\u4E26\u5BEB\u5165\u6642\u9593\u8EF8\u3002" : "Medicines are tracked per dose; mark taken, skipped, or undo \u2014 logged on the timeline."), /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "資料僅存本機；請用設定頁定期匯出 JSON 備份。可選本機網絡同步：同一 Wi‑Fi 配對兩部裝置，收到資料時可選合併或覆寫。" : "Data stays on device; export JSON backups regularly from Settings. Optional Local Network Sync pairs two devices on the same Wi‑Fi (Merge or Overwrite when data arrives)."), /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "\u53EF\u8A2D\u5B9A 6 \u4F4D\u6578 PIN \u4FDD\u8B77\u958B\u555F\u61C9\u7528\u8207\u654F\u611F\u64CD\u4F5C\u3002" : "Optional 6-digit PIN protects app open and sensitive actions.")), /* @__PURE__ */ React.createElement("p", { className: "font-semibold text-[#7E6896] pt-1" }, lang === "zh" ? "\u5B30\u5152\u7167\u9867\uFF08\u7D04 0\u20135 \u6B72\uFF09" : "Baby care (ages about 0\u20135)"), /* @__PURE__ */ React.createElement("ul", { className: "list-disc pl-4 space-y-1 text-[11px] text-slate-600" }, /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "\u7B26\u5408\u5E74\u9F61\u7684\u6210\u54E1\u6703\u5728\u5BB6\u5EAD\u7E3D\u89BD\u8207\u500B\u4EBA\u300C\u4ECA\u65E5\u7167\u9867\u300D\u770B\u5230\u5B30\u5152\u7167\u9867\u5165\u53E3\u3002" : "Eligible members show a baby-care entry on family overview and Today\u2019s Care."), /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "\u53EF\u8A18\u9304\u9935\u98DF\u3001\u63DB\u7247\uFF08\u542B\u60C5\u6CC1\u6A19\u7C64\uFF09\u3001\u7761\u7720\u6642\u6BB5\u8207\u751F\u9577\u6578\u64DA\u3002" : "Log feeds, nappies (with status tags), sleep stretches, and growth measurements."), /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "\u4EE5\u65E5\u671F\u700F\u89BD\u6642\u9593\u8EF8\uFF1B\u6709\u5169\u4F4D\u4EE5\u4E0A\u5E7C\u7AE5\u6642\u53EF\u5728\u9802\u90E8\u5207\u63DB\u6210\u54E1\u3002" : "Browse by day on the timeline; switch children in the top bar when more than one is under 6."), /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "\u751F\u9577\u7D00\u9304\u6703\u986F\u793A\u8868\u683C\uFF1B\u6709\u8DB3\u5920\u9AD4\u91CD\u9EDE\u6642\u6703\u986F\u793A\u7C21\u55AE\u8DA8\u52E2\u3002" : "Growth entries appear in a table; a simple weight trend shows when enough points exist.")), /* @__PURE__ */ React.createElement("div", { className: "pt-3 space-y-2 border-t border-sakura-100" }, /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500" }, t.tutorialReplayHint), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => onOpenAppTutorial && onOpenAppTutorial(),
      className: "w-full min-h-[44px] rounded-xl text-xs font-semibold bg-sakura-50 hover:bg-[#E7F2EC] text-[#3B3146] border border-sakura-200 flex items-center justify-center gap-2"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "Sparkles", className: "w-4 h-4" }),
    t.tutorialReplay
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => onOpenBabyTutorial && onOpenBabyTutorial(),
      className: "w-full min-h-[44px] rounded-xl text-xs font-semibold bg-[#E7F2EC] hover:bg-[#E7F2EC] text-[#7E6896] border border-[#D5C6E0] flex items-center justify-center gap-2"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "Baby", className: "w-4 h-4" }),
    t.tutorialReplayBaby
  )))), /* @__PURE__ */ React.createElement("div", { className: "text-center space-y-1.5 pt-4 pb-2 border-t border-sakura-100/80" }, /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-400 italic max-w-lg mx-auto leading-normal" }, t.disclaimer), /* @__PURE__ */ React.createElement("p", { className: "text-xs font-semibold text-slate-600" }, t.credits)));
}
function CaseDetailView({ caseItem, logs, medicines, member, family, cases, onSelectMember, onBack, onOpenAddLog, onEditLog, onDeleteLog, onOpenAddMed, onEditMed, onDeleteMed, onEditCase, onOpenReport, onOpenAddVisit, onEditVisit, onDeleteVisit, onRecordIntake, onSkipMed, onDoseAction, onPreviewImage, onUpdateCaseStatus, onDeleteCase, formatTemp, t, lang }) {
  const [timeSheet, setTimeSheet] = useState(null);
  const openTimeSheet = (medId, doseKey, action, currentIso, title) => {
    setTimeSheet({
      medId,
      doseKey,
      action: action || "taken",
      actedAtLocal: toDatetimeLocalValue(currentIso || null),
      title: title || ""
    });
  };
  const confirmTimeSheet = () => {
    if (!timeSheet || !onDoseAction) {
      setTimeSheet(null);
      return;
    }
    const iso = fromDatetimeLocalValue(timeSheet.actedAtLocal);
    onDoseAction(timeSheet.medId, timeSheet.doseKey, timeSheet.action, { actedAt: iso });
    setTimeSheet(null);
  };
  const sortedLogs = useMemo(() => [...logs].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)), [logs]);
  const todayStr = getLocalDateString();
  const visits = caseItem.visits || [];
  const hasConsult = visits.some((v) => v.type === "consultation" || v.type === "followup" || v.type === "advice");
  const hasFollowup = visits.some((v) => v.type === "followup");
  const hasMonitoring = sortedLogs.length > 0 || medicines.length > 0;
  const isRecovered = caseItem.status === "Recovered";
  const stages = [
    { id: "onset", label: lang === "zh" ? "\u767C\u75C5" : "Onset", done: true },
    { id: "consult", label: lang === "zh" ? "\u8A3A\u75C7" : "Consulted", done: hasConsult },
    { id: "monitor", label: lang === "zh" ? "\u89C0\u5BDF" : "Monitoring", done: hasMonitoring || hasConsult },
    { id: "followup", label: lang === "zh" ? "\u8986\u8A3A" : "Follow-up", done: hasFollowup },
    { id: "recovered", label: lang === "zh" ? "\u5EB7\u5FA9" : "Recovered", done: isRecovered }
  ];
  const currentStageIdx = isRecovered ? 4 : hasFollowup ? 3 : hasMonitoring ? 2 : hasConsult ? 1 : 0;
  const journeyEvents = useMemo(() => {
    const events = [];
    events.push({
      id: "onset",
      at: toSafeEventTime(caseItem.startDate, "00:00:00"),
      kind: "onset",
      title: lang === "zh" ? "\u75C5\u7A0B\u958B\u59CB" : "Illness onset",
      detail: caseItem.title + (caseItem.symptoms && caseItem.symptoms.length ? " \xB7 " + caseItem.symptoms.join(lang === "zh" ? "\u3001" : ", ") : "")
    });
    visits.forEach((v) => {
      events.push({
        id: v.id,
        at: toSafeEventTime(v.date || caseItem.startDate, "12:00:00"),
        kind: "visit",
        title: v.type === "followup" ? lang === "zh" ? "\u8986\u8A3A" : "Follow-up" : v.type === "advice" ? lang === "zh" ? "\u91AB\u56D1 / \u7D50\u679C" : "Advice / outcome" : lang === "zh" ? "\u8A3A\u75C7" : "Consultation",
        detail: [v.doctorName, v.diagnosis, v.advice, v.outcome].filter(Boolean).join(" \xB7 ")
      });
    });
    sortedLogs.forEach((l) => {
      const withTemp = hasValidTemp(l.tempC);
      events.push({
        id: l.id,
        at: toSafeEventTime(l.timestamp, "09:00:00"),
        kind: "log",
        title: withTemp ? formatTemp(l.tempC) : lang === "zh" ? "\u75C7\u72C0 / \u89C0\u5BDF\u7D00\u9304" : "Symptom / Note Log",
        detail: [(l.symptoms || []).join(lang === "zh" ? "\u3001" : ", "), l.notes].filter(Boolean).join(" \xB7 "),
        log: l
      });
    });
    medicines.forEach((m) => {
      const med = ensureMedOutcomes(m);
      events.push({
        id: "med-" + med.id,
        at: toSafeEventTime(med.startDate || med.createdAt || caseItem.startDate, "08:00:00"),
        kind: "med",
        title: (lang === "zh" ? "\u85E5\u7269\uFF1A" : "Med: ") + med.name,
        detail: [med.dosage, med.frequency, (med.doseTimes || []).join(", ")].filter(Boolean).join(" \xB7 ")
      });
      (med.outcomes || []).forEach((o) => {
        if (!o || !o.doseKey || !o.actedAt) return;
        const timeLabel = o.time ? o.time : lang === "zh" ? "\u5168\u65E5" : "daily";
        if (o.status === "taken") {
          const actual = formatActedAtLabel(o.actedAt);
          events.push({
            id: "dose-" + med.id + "-" + o.doseKey,
            at: toSafeEventTime(o.actedAt),
            kind: "intake",
            title: (lang === "zh" ? "\u5DF2\u670D\u85E5\uFF1A" : "Took: ") + med.name,
            detail: [med.dosage, (lang === "zh" ? "\u9810\u5B9A " : "Sched. ") + timeLabel, actual ? (lang === "zh" ? "\u5BE6\u969B " : "Actual ") + actual : ""].filter(Boolean).join(" \xB7 ")
          });
        } else if (o.status === "skipped") {
          const actual = formatActedAtLabel(o.actedAt);
          events.push({
            id: "dose-" + med.id + "-" + o.doseKey,
            at: toSafeEventTime(o.actedAt),
            kind: "skip",
            title: (lang === "zh" ? "\u5DF2\u7565\u904E\uFF1A" : "Skipped: ") + med.name,
            detail: [(lang === "zh" ? "\u9810\u5B9A " : "Sched. ") + timeLabel, actual ? (lang === "zh" ? "\u65BC " : "at ") + actual : "", lang === "zh" ? "\u7565\u904E\u6B64\u5291" : "Dose skipped"].filter(Boolean).join(" \xB7 ")
          });
        }
      });
    });
    if (isRecovered) {
      events.push({
        id: "recovered",
        at: toSafeEventTime(caseItem.recoveredAt || caseItem.updatedAt || (/* @__PURE__ */ new Date()).toISOString()),
        kind: "recovered",
        title: lang === "zh" ? "\u6A19\u793A\u70BA\u5DF2\u5EB7\u5FA9" : "Marked recovered",
        detail: ""
      });
    }
    const endOfToday = /* @__PURE__ */ new Date();
    endOfToday.setHours(23, 59, 59, 999);
    const endMs = endOfToday.getTime();
    const occurred = events.filter((ev) => {
      if (!ev.at) return true;
      const t2 = new Date(ev.at).getTime();
      if (isNaN(t2)) return true;
      return t2 <= endMs;
    });
    return occurred.sort((a, b) => {
      const ta = a.at ? new Date(a.at).getTime() : 0;
      const tb = b.at ? new Date(b.at).getTime() : 0;
      return (isNaN(ta) ? 0 : ta) - (isNaN(tb) ? 0 : tb);
    });
  }, [caseItem, visits, sortedLogs, medicines, isRecovered, lang, formatTemp]);
  const jumpCase = (id) => {
    try {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (_) {}
  };
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-6" }, /* @__PURE__ */ React.createElement(MemberPageHeader, {
    member: member || null,
    family,
    cases,
    pageLabel: lang === "zh" ? "個案詳情" : "Case detail",
    pageBadge: caseItem && caseItem.status === "Active" ? (lang === "zh" ? "進行中" : "Active") : (lang === "zh" ? "已康復" : "Recovered"),
    summaryText: caseItem && caseItem.title ? caseItem.title : (caseItem && caseItem.diagnosis ? caseItem.diagnosis : (lang === "zh" ? "患病個案" : "Illness case")),
    subtitle: (caseItem && caseItem.startDate ? (lang === "zh" ? `開始於 ${caseItem.startDate}` : `Started ${caseItem.startDate}`) : "") + (member && formatMemberAgeLabel(member, lang) ? ` · ${formatMemberAgeLabel(member, lang)}` : ""),
    onSelectMember,
    onBack,
    lang,
    t
  }), /* @__PURE__ */ React.createElement("div", { className: "neo-card p-4 space-y-3" }, /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold uppercase tracking-wide text-sakura-600" }, lang === "zh" ? "\u75C5\u7A0B\u968E\u6BB5" : "Care stages"), /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-1" }, stages.map((s, i) => /* @__PURE__ */ React.createElement("div", { key: s.id, className: "flex-1 flex flex-col items-center min-w-0" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center w-full" }, i > 0 && /* @__PURE__ */ React.createElement("div", { className: `h-0.5 flex-1 ${stages[i - 1].done ? "bg-sakura-500" : "bg-slate-100"}` }), /* @__PURE__ */ React.createElement("div", { className: `w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${s.done ? "bg-sakura-500 text-white" : i === currentStageIdx ? "bg-[#E7F2EC] text-[#3B3146] ring-2 ring-sakura-300" : "bg-slate-100 text-slate-400"}` }, i + 1), i < stages.length - 1 && /* @__PURE__ */ React.createElement("div", { className: `h-0.5 flex-1 ${s.done ? "bg-sakura-500" : "bg-slate-100"}` })), /* @__PURE__ */ React.createElement("span", { className: `text-[9px] mt-1.5 font-semibold text-center leading-tight ${s.done ? "text-sakura-700" : "text-slate-400"}` }, s.label)))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 border-t border-[#D5C6E0]/50" }, [
    { id: "case-overview", zh: "\u6982\u89BD", en: "Overview" },
    { id: "case-visits", zh: "\u8A3A\u75C7", en: "Visits" },
    { id: "case-meds", zh: "\u85E5\u7269", en: "Meds" },
    { id: "case-journey", zh: "\u6B77\u7A0B", en: "Journey" }
  ].map((sec) => /* @__PURE__ */ React.createElement("button", { key: sec.id, type: "button", onClick: () => jumpCase(sec.id), className: "shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-[#D5C6E0] text-[#3B3146] hover:bg-[#E7F2EC] transition" }, lang === "zh" ? sec.zh : sec.en)))), /* @__PURE__ */ React.createElement("div", { id: "case-overview", className: "neo-card p-5 space-y-4 overflow-hidden scroll-mt-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-3 -mx-5 -mt-5 mb-4 px-5 py-3.5 rounded-t-2xl bg-gradient-to-r from-sakura-100 via-honey-50 to-matcha-50 border-b border-sakura-100/80" }, /* @__PURE__ */ React.createElement("div", { className: "flex-1" }), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2" }, /* @__PURE__ */ React.createElement("button", { onClick: () => onEditCase(caseItem), className: "bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition" }, /* @__PURE__ */ React.createElement(Icon, { name: "Edit3", className: "w-3.5 h-3.5" }), /* @__PURE__ */ React.createElement("span", null, t.editCase)), /* @__PURE__ */ React.createElement("button", { onClick: onOpenReport, className: "bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition" }, /* @__PURE__ */ React.createElement(Icon, { name: "FileText", className: "w-3.5 h-3.5" }), /* @__PURE__ */ React.createElement("span", null, t.generateReport)), /* @__PURE__ */ React.createElement("button", { onClick: onDeleteCase, className: "bg-sakura-50 hover:bg-sakura-100 text-sakura-500 p-2 rounded-xl transition" }, /* @__PURE__ */ React.createElement(Icon, { name: "Trash2", className: "w-4 h-4" })))), /* @__PURE__ */ React.createElement("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2" }, /* @__PURE__ */ React.createElement("h2", { className: "text-xl font-bold text-slate-900 leading-snug break-words" }, caseItem.title), /* @__PURE__ */ React.createElement("span", { className: `text-xs font-bold px-2.5 py-0.5 rounded-full ${caseItem.status === "Active" ? "bg-sakura-100 text-sakura-600" : "bg-emerald-100 text-emerald-700"}` }, caseItem.status === "Active" ? lang === "zh" ? "\u60A3\u75C5\u4E2D" : "Active" : lang === "zh" ? "\u5DF2\u5EB7\u5FA9" : "Recovered")), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 mt-1" }, t.onset, ": ", caseItem.startDate, " ", caseItem.doctorName ? `\u2022 ${t.doctor}: ${caseItem.doctorName}` : "")), /* @__PURE__ */ React.createElement("div", null, caseItem.status === "Active" ? /* @__PURE__ */ React.createElement("button", { onClick: () => onUpdateCaseStatus("Recovered"), className: "bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-2 rounded-xl transition shadow-xs" }, lang === "zh" ? "\u6A19\u8A18\u70BA\u5DF2\u5EB7\u5FA9" : "Mark Recovered") : /* @__PURE__ */ React.createElement("button", { onClick: () => onUpdateCaseStatus("Active"), className: "bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold px-3 py-2 rounded-xl transition" }, lang === "zh" ? "\u91CD\u65B0\u958B\u555F\u500B\u6848" : "Re-open Case"))), /* @__PURE__ */ React.createElement("div", { className: "bg-[#FAF5EB] p-4 rounded-xl border border-sakura-100/70 space-y-2 text-xs" }, caseItem.diagnosis && /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("strong", null, t.diagnosis, ":"), " ", /* @__PURE__ */ React.createElement("span", { className: "text-slate-800 font-medium" }, caseItem.diagnosis)), caseItem.doctorComments && /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("strong", null, t.doctorComments, ":"), " ", /* @__PURE__ */ React.createElement("span", { className: "text-slate-700 italic" }, caseItem.doctorComments)), caseItem.remarks && /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("strong", null, t.remarks, ":"), " ", /* @__PURE__ */ React.createElement("span", { className: "text-slate-700" }, caseItem.remarks)), caseItem.symptoms && caseItem.symptoms.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1 pt-1" }, caseItem.symptoms.map((s, i) => /* @__PURE__ */ React.createElement("span", { key: i, className: "bg-sakura-50 border border-sakura-200 text-sakura-800 text-[10px] px-2.5 py-0.5 rounded-full font-medium" }, s)))), caseItem.images && caseItem.images.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "space-y-2 pt-2 border-t" }, /* @__PURE__ */ React.createElement("h4", { className: "font-bold text-slate-800 text-xs flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement(Icon, { name: "ImageIcon", className: "w-4 h-4 text-sakura-600" }), /* @__PURE__ */ React.createElement("span", null, t.attachedPhotos, " (", caseItem.images.length, ")")), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2 overflow-x-auto py-1" }, caseItem.images.map((imgSrc, idx) => /* @__PURE__ */ React.createElement("div", { key: idx, onClick: () => onPreviewImage(imgSrc), className: "relative group w-20 h-20 rounded-xl overflow-hidden border border-sakura-100 bg-slate-100 flex-shrink-0 cursor-pointer" }, /* @__PURE__ */ React.createElement("img", { src: imgSrc, alt: "Medical document", className: "w-full h-full object-cover" })))))), /* @__PURE__ */ React.createElement("div", { id: "case-visits", className: "neo-card p-4 shadow-sm space-y-3 scroll-mt-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-sm text-slate-800 flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Icon, { name: "Stethoscope", className: "w-4 h-4 text-sakura-500" }), t.medicalJourney || (lang === "zh" ? "\u8A3A\u75C7\u8207\u91AB\u56D1" : "Visits & advice")), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onOpenAddVisit, className: "text-xs font-semibold text-sakura-600 bg-sakura-50 border border-sakura-200 px-2.5 py-1 rounded-lg flex items-center gap-1" }, /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-3.5 h-3.5" }), t.addVisit)), !(caseItem.visits && caseItem.visits.length) ? /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-400 italic" }, t.noVisitsYet) : /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, [...caseItem.visits].sort((a, b) => new Date(a.date) - new Date(b.date)).map((v) => /* @__PURE__ */ React.createElement("div", { key: v.id, className: "rounded-xl border border-sakura-100 bg-sakura-50/40 p-3 text-xs space-y-1" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-2 flex-wrap" }, /* @__PURE__ */ React.createElement("span", { className: "font-semibold text-slate-800" }, v.date, " \xB7 ", v.type === "followup" ? t.visitFollowup || "Follow-up" : v.type === "advice" ? t.visitAdvice || "Advice" : t.visitConsultation || "Consultation"), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1" }, v.doctorName && /* @__PURE__ */ React.createElement("span", { className: "text-slate-500 mr-1" }, v.doctorName), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onEditVisit && onEditVisit(v), className: "m3-icon-btn" }, /* @__PURE__ */ React.createElement(Icon, { name: "Edit3", className: "w-3.5 h-3.5" })), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onDeleteVisit && onDeleteVisit(v.id), className: "m3-icon-btn is-danger" }, /* @__PURE__ */ React.createElement(Icon, { name: "Trash2", className: "w-3.5 h-3.5" })))), v.diagnosis && /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("span", { className: "text-slate-500" }, lang === "zh" ? "\u8A3A\u65B7" : "Diagnosis", ":"), " ", v.diagnosis), v.advice && /* @__PURE__ */ React.createElement("p", { className: "text-slate-700 italic" }, v.advice), v.outcome && /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("span", { className: "text-slate-500" }, t.visitOutcome, ":"), " ", v.outcome), v.image && /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onPreviewImage && onPreviewImage(v.image), className: "mt-1 block" }, /* @__PURE__ */ React.createElement("img", { src: v.image, alt: "", className: "h-16 rounded-lg border border-sakura-100 object-cover" })))))), /* @__PURE__ */ React.createElement("div", { id: "case-meds", className: "neo-card p-5 space-y-4 scroll-mt-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-sm flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Icon, { name: "Pill", className: "w-4 h-4 text-sakura-600" }), /* @__PURE__ */ React.createElement("span", null, t.prescribedMeds, " (", medicines.length, ")")), /* @__PURE__ */ React.createElement("button", { onClick: onOpenAddMed, className: "bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 font-semibold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 transition" }, /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-3.5 h-3.5" }), /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "\u65B0\u589E\u85E5\u7269" : "Add Meds"))), medicines.length === 0 ? /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-400 italic text-center py-4" }, lang === "zh" ? "\u6B64\u500B\u6848\u5C1A\u672A\u65B0\u589E\u8655\u65B9\u85E5\u7269\u3002" : "No prescribed medicines added to this case.") : /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3" }, medicines.map((m) => {
    const isTakenToday = isMedTakenToday(m, todayStr);
    const isSkippedToday = isMedSkippedToday(m, todayStr);
    const isLate = isMedLateToday(m, todayStr);
    return /* @__PURE__ */ React.createElement("div", { key: m.id, className: `border p-3.5 rounded-2xl space-y-3 flex flex-col ${isLate ? "bg-amber-50/70 border-amber-200" : "bg-[#FAF5EB] border-sakura-100"}` }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start gap-2" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex-1" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5 flex-wrap" }, /* @__PURE__ */ React.createElement("h4", { className: "font-bold text-slate-900 text-xs leading-snug break-words" }, m.name), isLate && /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-amber-500 text-white" }, lang === "zh" ? "\u9072\u5230" : "Late"), isSkippedToday && /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-slate-500 text-white" }, lang === "zh" ? "\u5DF2\u7565\u904E" : "Skipped"), isTakenToday && /* @__PURE__ */ React.createElement("span", { className: "text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-emerald-500 text-white" }, lang === "zh" ? "\u5DF2\u670D\u85E5" : "Taken")), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 mt-0.5" }, m.dosage, " \u2022 ", m.frequency), (m.startDate || m.durationDays) && /* @__PURE__ */ React.createElement("p", { className: "text-[10px] text-sakura-600 mt-0.5" }, m.startDate ? m.startDate : "", m.durationDays ? lang === "zh" ? ` \xB7 ${m.durationDays} \u5929` : ` \xB7 ${m.durationDays} days` : "")), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1 shrink-0" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onEditMed(m), title: lang === "zh" ? "\u7DE8\u8F2F" : "Edit", className: "m3-icon-btn is-tonal", title: lang === "zh" ? "編輯" : "Edit" }, /* @__PURE__ */ React.createElement(Icon, { name: "Edit3", className: "w-4 h-4" })), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onDeleteMed(m.id), title: lang === "zh" ? "刪除" : "Delete", className: "m3-icon-btn is-tonal is-danger" }, /* @__PURE__ */ React.createElement(Icon, { name: "Trash2", className: "w-4 h-4" })))), m.doseTimes && m.doseTimes.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1" }, m.doseTimes.map((tm, i) => /* @__PURE__ */ React.createElement("span", { key: i, className: "text-[10px] font-mono font-semibold bg-white text-sakura-700 border border-sakura-100 px-2 py-0.5 rounded-full" }, tm))), /* @__PURE__ */ React.createElement("div", { className: "space-y-1.5 pt-0.5" }, getTodayDoseSlots(m, todayStr).map((slot) => /* @__PURE__ */ React.createElement("div", { key: slot.doseKey, className: `flex items-center gap-1.5 rounded-xl border px-2 py-1.5 ${slot.status === "taken" ? "bg-emerald-50 border-emerald-200" : slot.status === "skipped" ? "bg-slate-100 border-slate-200" : slot.isLate ? "bg-amber-50 border-amber-200" : "bg-white border-sakura-100"}` }, /* @__PURE__ */ React.createElement("span", { className: "text-[11px] font-mono font-bold text-slate-700 w-12 shrink-0" }, slot.time || (lang === "zh" ? "\u5168\u65E5" : "Day")), /* @__PURE__ */ React.createElement("span", { className: `text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full ${slot.status === "taken" ? "bg-emerald-500 text-white" : slot.status === "skipped" ? "bg-slate-500 text-white" : slot.isLate ? "bg-amber-500 text-white" : "bg-sakura-500 text-white"}` }, slot.status === "taken" ? lang === "zh" ? "\u5DF2\u670D" : "Took" : slot.status === "skipped" ? lang === "zh" ? "\u7565\u904E" : "Skip" : slot.isLate ? lang === "zh" ? "\u9072\u5230" : "Late" : lang === "zh" ? "\u5F85\u670D" : "Due"), slot.status === "taken" && slot.actedAt && /* @__PURE__ */ React.createElement("span", { className: "text-[10px] text-emerald-800 font-medium truncate" }, lang === "zh" ? "\u5BE6\u969B " : "at ", formatActedAtLabel(slot.actedAt)), /* @__PURE__ */ React.createElement("div", { className: "flex-1" }), slot.status === "pending" ? /* @__PURE__ */ React.createElement("div", { className: "m3-btn-group", role: "group", "aria-label": lang === "zh" ? "用藥操作" : "Dose actions" },
      /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: () => onDoseAction ? onDoseAction(m.id, slot.doseKey, "taken") : onRecordIntake(m.id),
          className: "m3-btn-filled"
        },
        /* @__PURE__ */ React.createElement(Icon, { name: "Check", className: "w-3.5 h-3.5" }),
        t.takeNow
      ),
      /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: () => openTimeSheet(m.id, slot.doseKey, "taken", null, m.name),
          title: lang === "zh" ? "指定實際時間" : "Set actual time"
        },
        lang === "zh" ? "時間" : "Time"
      ),
      /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: () => onDoseAction ? onDoseAction(m.id, slot.doseKey, "skipped") : onSkipMed && onSkipMed(m.id),
          className: "is-muted"
        },
        lang === "zh" ? "略過" : "Skip"
      )
    ) : /* @__PURE__ */ React.createElement("div", { className: "m3-btn-group", role: "group" },
      slot.status === "taken" && /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: () => openTimeSheet(m.id, slot.doseKey, "setTime", slot.actedAt, m.name)
        },
        lang === "zh" ? "改時間" : "Edit time"
      ),
      /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          onClick: () => onDoseAction && onDoseAction(m.id, slot.doseKey, "undo"),
          className: "is-muted"
        },
        lang === "zh" ? "撤銷" : "Undo"
      )
    )))));
  }))), /* @__PURE__ */ React.createElement("div", { id: "case-journey", className: "neo-card p-5 space-y-4 scroll-mt-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between flex-wrap gap-2" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-sm flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Icon, { name: "Activity", className: "w-4 h-4 text-sakura-500" }), /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "\u75C5\u7A0B\u6B77\u7A0B" : "Care journey", " (", journeyEvents.length, ")")), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2" }, /* @__PURE__ */ React.createElement("button", { onClick: onOpenAddVisit, className: "bg-white border border-sakura-200 text-sakura-700 font-semibold px-2.5 py-1.5 rounded-xl text-xs flex items-center gap-1" }, /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-3.5 h-3.5" }), t.addVisit), /* @__PURE__ */ React.createElement("button", { onClick: onOpenAddLog, className: "bg-sakura-500 hover:bg-sakura-600 text-white font-semibold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1" }, /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-3.5 h-3.5" }), /* @__PURE__ */ React.createElement("span", null, t.logVitals)))), (() => {
    const tempLogs = sortedLogs.filter((l) => hasValidTemp(l.tempC));
    const latestT = tempLogs.length ? tempLogs[tempLogs.length - 1] : null;
    if (!latestT) return null;
    const st = getTempLevel(latestT.tempC);
    return /* @__PURE__ */ React.createElement("div", { className: `neo-card p-4 mb-3 border-2 ${st.box}` },
      /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between gap-3" },
        /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2.5" },
          /* @__PURE__ */ React.createElement("div", { className: `w-10 h-10 rounded-xl flex items-center justify-center ${st.bg}` },
            /* @__PURE__ */ React.createElement(Icon, { name: "Thermometer", className: `w-5 h-5 ${st.text}` })
          ),
          /* @__PURE__ */ React.createElement("div", null,
            /* @__PURE__ */ React.createElement("p", { className: "text-[10px] font-bold uppercase tracking-wide text-slate-500" }, t.latestTempLabel || (lang === "zh" ? "最新體溫" : "Latest temperature")),
            /* @__PURE__ */ React.createElement("p", { className: `text-lg font-bold ${st.text}` }, formatTemp(latestT.tempC),
              /* @__PURE__ */ React.createElement("span", { className: `ml-2 text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${st.bg} ${st.text}` }, lang === "zh" ? st.labelZh : st.labelEn)
            )
          )
        ),
        /* @__PURE__ */ React.createElement("span", { className: "text-[11px] text-slate-400 shrink-0" }, new Date(latestT.timestamp).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }))
      ),
      /* @__PURE__ */ React.createElement(TempTrendGraphic, { logs: tempLogs, formatTemp, lang, maxPoints: 8 }), /* @__PURE__ */ React.createElement(TempLegend, { lang })
    );
  })(), /* @__PURE__ */ React.createElement(
    TimelineList,
    {
      theme: "sakura",
      order: "asc",
      items: mapCareJourneyToTimelineItems(journeyEvents, { onEditLog, onDeleteLog, lang }),
      empty: /* @__PURE__ */ React.createElement("div", { className: "text-center py-8 space-y-2 anim-fade-up" }, /* @__PURE__ */ React.createElement("div", { className: "text-3xl" }, "\u{1FA7A}"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 font-medium" }, lang === "zh" ? "\u5C1A\u7121\u6B77\u7A0B\u7D00\u9304" : "No journey events yet"), /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-400" }, lang === "zh" ? "\u8A18\u9304\u9AD4\u6EAB\u3001\u75C7\u72C0\u6216\u8A3A\u75C7\uFF0C\u75C5\u7A0B\u6703\u986F\u793A\u5728\u9019\u88E1\u3002"  : "Log vitals, symptoms, or a visit \u2014 the journey will appear here."))
    }
  )),
  timeSheet && /* @__PURE__ */ React.createElement("div", {
    className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop",
    onClick: () => setTimeSheet(null)
  }, /* @__PURE__ */ React.createElement("div", {
    className: "rounded-t-3xl sm:rounded-2xl max-w-sm w-full modal-sheet p-5 space-y-4",
    onClick: (e) => e.stopPropagation()
  },
    /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-2" },
      /* @__PURE__ */ React.createElement("div", null,
        /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-bold text-slate-900" },
          timeSheet.action === "setTime"
            ? (lang === "zh" ? "修改實際服用時間" : "Edit actual time")
            : (lang === "zh" ? "記錄實際服用時間" : "Log actual taken time")
        ),
        /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 mt-0.5 break-words" }, timeSheet.title)
      ),
      /* @__PURE__ */ React.createElement("button", {
        type: "button",
        onClick: () => setTimeSheet(null),
        className: "m3-icon-btn"
      }, /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-4 h-4" }))
    ),
    /* @__PURE__ */ React.createElement("label", { className: "block space-y-1.5" },
      /* @__PURE__ */ React.createElement("span", { className: "m3-field-label" }, lang === "zh" ? "日期與時間" : "Date & time"),
      /* @__PURE__ */ React.createElement("input", {
        type: "datetime-local",
        value: timeSheet.actedAtLocal,
        onChange: (e) => setTimeSheet((s) => s ? { ...s, actedAtLocal: e.target.value } : s),
        className: "w-full"
      })
    ),
    /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" },
      /* @__PURE__ */ React.createElement("button", {
        type: "button",
        onClick: () => setTimeSheet((s) => s ? { ...s, actedAtLocal: toDatetimeLocalValue(null) } : s),
        className: "flex-1 min-h-[40px] rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 bg-white"
      }, lang === "zh" ? "設為現在" : "Use now"),
      /* @__PURE__ */ React.createElement("button", {
        type: "button",
        onClick: confirmTimeSheet,
        className: "flex-1 min-h-[40px] rounded-xl bg-[#7E6896] text-white text-xs font-semibold"
      }, lang === "zh" ? "確認儲存" : "Save")
    )
  ))
  );
}
function MemberProfileModal({ member, onClose, onEditMember, onDeleteMember, t, lang }) {
  if (!member) return null;
  const age = typeof getMemberAge === "function" ? getMemberAge(member) : member.age;
  const row = (label, value) => /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-3 py-3 border-b border-sakura-50 last:border-0" },
    /* @__PURE__ */ React.createElement("span", { className: "text-[12px] font-semibold text-slate-500 shrink-0" }, label),
    /* @__PURE__ */ React.createElement("span", { className: "text-[13px] font-medium text-slate-800 text-right break-words" }, value || "—")
  );
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop" },
    /* @__PURE__ */ React.createElement("div", { className: "rounded-t-3xl sm:rounded-2xl max-w-md w-full modal-sheet flex flex-col overflow-hidden" },
      /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-sakura-100 via-honey-50 to-matcha-50 border-b border-sakura-100/80" },
        /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base leading-snug break-words" }, t.memberProfile || (lang === "zh" ? "健康檔案" : "Health Profile")),
        /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "text-slate-400 hover:text-slate-600 p-1 shrink-0" }, /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-5 h-5" }))
      ),
      /* @__PURE__ */ React.createElement("div", { className: "flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-5 space-y-4 text-xs" },
        /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" },
          /* @__PURE__ */ React.createElement("div", { className: `w-14 h-14 rounded-2xl ${member.avatarBg || "bg-sakura-500"} flex items-center justify-center text-3xl shadow-sm ring-2 ring-white/80 shrink-0` }, member.avatarEmoji || "\u{1F9D1}"),
          /* @__PURE__ */ React.createElement("div", { className: "min-w-0" },
            /* @__PURE__ */ React.createElement("p", { className: "text-base font-bold text-slate-900 break-words" }, member.name),
            /* @__PURE__ */ React.createElement("p", { className: "text-[12px] text-slate-500 font-medium" }, member.relation || "", age != null && age !== "" ? ` · ${age}` : "")
          )
        ),
        /* @__PURE__ */ React.createElement("div", { className: "neo-card-sm px-4" },
          row(t.sex || (lang === "zh" ? "性別" : "Sex"), member.sex === "Female" ? (t.female || "Female") : (t.male || "Male")),
          row(t.age || (lang === "zh" ? "年齡" : "Age"), age != null && age !== "" ? String(age) : "—"),
          row(lang === "zh" ? "出生日期" : "Date of birth", member.dob || "—"),
          row(t.bloodType || (lang === "zh" ? "血型" : "Blood type"), member.bloodType || "N/A"),
          row(t.allergies || (lang === "zh" ? "過敏" : "Allergies"), member.allergies),
          row(t.medicalHistory || (lang === "zh" ? "病史" : "History"), member.medicalHistory)
        )
      ),
      /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex flex-col sm:flex-row sm:justify-end gap-2 px-5 pt-3 border-t border-sakura-100 bg-[#FAF5EB] modal-footer-safe" },
        onDeleteMember ? /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onDeleteMember(member), className: "neo-btn neo-btn-danger px-4 py-2.5 rounded-xl font-semibold text-xs order-2 sm:order-1" }, lang === "zh" ? "刪除成員" : "Delete member") : null,
        /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onEditMember && onEditMember(member), className: "neo-btn neo-btn-primary px-4 py-2.5 rounded-xl font-semibold text-xs order-1 sm:order-2" }, lang === "zh" ? "編輯資料" : "Edit profile")
      )
    )
  );
}


function AddEditMemberModal({ memberToEdit, onClose, onSave, t, lang }) {
  const isEdit = !!memberToEdit;
  const [name, setName] = useState(memberToEdit ? memberToEdit.name : "");
  const [relation, setRelation] = useState(memberToEdit ? memberToEdit.relation : (lang === "zh" ? "兒子" : "Son"));
  const [sex, setSex] = useState(memberToEdit ? memberToEdit.sex || "Male" : "Male");
  const [dob, setDob] = useState(memberToEdit ? memberToEdit.dob || "" : "");
  const [age, setAge] = useState(memberToEdit && memberToEdit.age != null && memberToEdit.age !== "" ? String(memberToEdit.age) : "");
  const [bloodType, setBloodType] = useState(memberToEdit ? memberToEdit.bloodType || "N/A" : "N/A");
  const [allergies, setAllergies] = useState(memberToEdit ? memberToEdit.allergies || "" : "");
  const [medicalHistory, setMedicalHistory] = useState(memberToEdit ? memberToEdit.medicalHistory || "" : "");
  const [avatarBg, setAvatarBg] = useState(memberToEdit ? memberToEdit.avatarBg || "bg-sakura-500" : "bg-sakura-500");
  const [avatarEmoji, setAvatarEmoji] = useState(memberToEdit ? memberToEdit.avatarEmoji || "\u{1F9D1}" : "\u{1F9D1}");
  const [showCustomEmoji, setShowCustomEmoji] = useState(false);
  const [customEmojiInput, setCustomEmojiInput] = useState("");

  const PREDEFINED_AVATARS = [
    { id: "a1", bg: "bg-sakura-500" }, { id: "a2", bg: "bg-sakura-500" }, { id: "a3", bg: "bg-pink-200" },
    { id: "a4", bg: "bg-amber-100" }, { id: "a5", bg: "bg-orange-100" }, { id: "a6", bg: "bg-emerald-200" },
    { id: "a7", bg: "bg-sky-200" }, { id: "a8", bg: "bg-violet-200" }, { id: "a9", bg: "bg-sakura-200" },
    { id: "a10", bg: "bg-stone-300" }
  ];
  const ASIAN_FACE_EMOJIS = ["\u{1F989}", "\u{1F9D1}", "\u{1F468}", "\u{1F469}", "\u{1F466}", "\u{1F467}", "\u{1F474}", "\u{1F475}"];
  const relationOptions = lang === "zh"
    ? ["本人", "父親", "母親", "兒子", "女兒", "配偶", "祖父", "祖母", "其他"]
    : ["Self", "Father", "Mother", "Son", "Daughter", "Spouse", "Grandfather", "Grandmother", "Other"];

  const fieldCls = "mt-1 w-full rounded-xl px-3 py-2.5 text-sm text-slate-800 outline-none";
  const labelCls = "font-semibold text-slate-700 block mb-1 text-xs";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const fromDob = calcAgeFromDob(dob);
    const ageVal = fromDob != null ? fromDob : age ? parseInt(age, 10) : "";
    onSave({
      id: memberToEdit ? memberToEdit.id : "f_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
      name: name.trim(),
      relation,
      sex,
      dob: dob || "",
      age: ageVal === "" || isNaN(ageVal) ? "" : ageVal,
      bloodType,
      allergies: allergies.trim(),
      medicalHistory: medicalHistory.trim(),
      avatarBg,
      avatarEmoji: avatarEmoji || "\u{1F9D1}",
      avatarImage: memberToEdit ? memberToEdit.avatarImage || null : null
    });
  };

  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop" },
    /* @__PURE__ */ React.createElement("div", { className: "rounded-t-3xl sm:rounded-2xl max-w-md w-full modal-sheet flex flex-col overflow-hidden" },
      /* header — same language as illness Edit modal */
      /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-sakura-100 via-honey-50 to-matcha-50 border-b border-sakura-100/80" },
        /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base leading-snug break-words" }, isEdit ? (lang === "zh" ? "編輯成員" : "Edit member") : (lang === "zh" ? "新增成員" : "Add member")),
        /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "text-slate-400 hover:text-slate-600 p-1 shrink-0" }, /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-5 h-5" }))
      ),
      /* @__PURE__ */ React.createElement("form", { id: "member-form", onSubmit: handleSubmit, className: "flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-5 space-y-4 text-xs" },
/* Hero avatar */
      /* @__PURE__ */ React.createElement("div", { className: "flex flex-col items-center text-center pt-1 pb-2" },
        /* @__PURE__ */ React.createElement("div", { className: `w-20 h-20 rounded-2xl ${avatarBg} flex items-center justify-center text-4xl shadow-md ring-2 ring-white/80` }, avatarEmoji),
        /* @__PURE__ */ React.createElement("p", { className: "mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400" }, lang === "zh" ? "頭像" : "Avatar")
      ),
      /* @__PURE__ */ React.createElement("div", { className: "rounded-2xl neo-card-sm p-4 space-y-3" },
        /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap justify-center gap-2" }, PREDEFINED_AVATARS.map((a) => /* @__PURE__ */ React.createElement("button", {
          key: a.id, type: "button", onClick: () => setAvatarBg(a.bg),
          className: `w-9 h-9 rounded-2xl ${a.bg} transition ${avatarBg === a.bg ? "ring-2 ring-offset-2 ring-sakura-400 scale-105" : "opacity-90"}`
        }))),
        /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap justify-center gap-1.5 pt-1" }, ASIAN_FACE_EMOJIS.map((em) => /* @__PURE__ */ React.createElement("button", {
          key: em, type: "button", onClick: () => { setAvatarEmoji(em); setShowCustomEmoji(false); },
          className: `w-11 h-11 rounded-2xl text-xl flex items-center justify-center border transition ${avatarEmoji === em ? "border-sakura-400 bg-sakura-50" : "border-slate-100 bg-white"}`
        }, em)), /* @__PURE__ */ React.createElement("button", {
          type: "button", onClick: () => setShowCustomEmoji(!showCustomEmoji),
          className: "w-11 h-11 rounded-2xl border border-dashed border-sakura-300 text-sakura-500 text-lg font-bold"
        }, "+")),
        showCustomEmoji && /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" },
          /* @__PURE__ */ React.createElement("input", { type: "text", maxLength: 4, value: customEmojiInput, onChange: (e) => setCustomEmojiInput(e.target.value), className: fieldCls + " flex-1", placeholder: lang === "zh" ? "貼上表情" : "Paste emoji" }),
          /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => { if (customEmojiInput.trim()) { setAvatarEmoji(customEmojiInput.trim()); setShowCustomEmoji(false); } }, className: "px-3 rounded-2xl bg-sakura-500 text-white text-xs font-semibold" }, lang === "zh" ? "使用" : "Use")
        )
      ),
      /* @__PURE__ */ React.createElement("div", { className: "rounded-[22px] bg-white border border-sakura-100 p-4 space-y-3.5 shadow-sm" },
        /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "姓名 *" : "Name *"), /* @__PURE__ */ React.createElement("input", { required: true, value: name, onChange: (e) => setName(e.target.value), className: fieldCls, placeholder: lang === "zh" ? "例如：小明" : "e.g. Alex" })),
        /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-3" },
          /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "關係" : "Relationship"), /* @__PURE__ */ React.createElement("select", { value: relation, onChange: (e) => setRelation(e.target.value), className: fieldCls }, relationOptions.map((r) => /* @__PURE__ */ React.createElement("option", { key: r, value: r }, r)))),
          /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "性別" : "Sex"), /* @__PURE__ */ React.createElement("select", { value: sex, onChange: (e) => setSex(e.target.value), className: fieldCls }, /* @__PURE__ */ React.createElement("option", { value: "Male" }, t.male || "Male"), /* @__PURE__ */ React.createElement("option", { value: "Female" }, t.female || "Female")))
        ),
        /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-3" },
          /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "出生日期" : "Date of birth"), /* @__PURE__ */ React.createElement("input", { type: "date", value: dob, onChange: (e) => setDob(e.target.value), className: fieldCls })),
          /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "或年齡" : "Or age"), /* @__PURE__ */ React.createElement("input", { type: "number", min: "0", max: "120", value: age, onChange: (e) => setAge(e.target.value), className: fieldCls, placeholder: "0–120" }))
        ),
        /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "血型" : "Blood type"), /* @__PURE__ */ React.createElement("select", { value: bloodType, onChange: (e) => setBloodType(e.target.value), className: fieldCls }, ["N/A", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((b) => /* @__PURE__ */ React.createElement("option", { key: b, value: b }, b)))),
        /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "過敏" : "Allergies"), /* @__PURE__ */ React.createElement("input", { value: allergies, onChange: (e) => setAllergies(e.target.value), className: fieldCls, placeholder: lang === "zh" ? "例如：盤尼西林" : "e.g. Penicillin" })),
        /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "已知病史" : "Medical history"), /* @__PURE__ */ React.createElement("input", { value: medicalHistory, onChange: (e) => setMedicalHistory(e.target.value), className: fieldCls, placeholder: lang === "zh" ? "例如：哮喘" : "e.g. Asthma" }))
      ),
      
      ),
      /* footer — match illness modal Cancel | Save */
      /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex justify-end gap-2 px-5 pt-3 border-t border-sakura-100 bg-[#FAF5EB] modal-footer-safe" },
        /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "neo-btn px-4 py-2.5 rounded-xl font-semibold text-slate-600 text-xs" }, t.cancel || (lang === "zh" ? "取消" : "Cancel")),
        /* @__PURE__ */ React.createElement("button", { type: "submit", form: "member-form", className: "neo-btn neo-btn-primary px-4 py-2.5 rounded-xl font-semibold text-xs" }, isEdit ? (t.save || (lang === "zh" ? "儲存" : "Save")) : (lang === "zh" ? "新增" : "Add"))
      )
    )
  );
}

function AddCaseModal({ member, caseToEdit, onClose, onSave, t, lang }) {
  const [title, setTitle] = useState(caseToEdit ? caseToEdit.title : "");
  const [startDate, setStartDate] = useState(caseToEdit ? caseToEdit.startDate : (() => getLocalDateString()));
  const [doctorName, setDoctorName] = useState(caseToEdit ? caseToEdit.doctorName || "" : "");
  const [diagnosis, setDiagnosis] = useState(caseToEdit ? caseToEdit.diagnosis || "" : "");
  const [doctorComments, setDoctorComments] = useState(caseToEdit ? caseToEdit.doctorComments || "" : "");
  const [remarks, setRemarks] = useState(caseToEdit ? caseToEdit.remarks || "" : "");
  const [selectedSymptoms, setSelectedSymptoms] = useState(caseToEdit ? caseToEdit.symptoms || [] : []);
  const [customSymptom, setCustomSymptom] = useState("");
  const [images, setImages] = useState(caseToEdit ? caseToEdit.images || [] : []);
  const symptomList = lang === "zh" ? PREDEFINED_SYMPTOMS_ZH : PREDEFINED_SYMPTOMS_EN;
  const toggleSymptom = (sym) => {
    if (selectedSymptoms.includes(sym)) {
      setSelectedSymptoms(selectedSymptoms.filter((s) => s !== sym));
    } else {
      setSelectedSymptoms([...selectedSymptoms, sym]);
    }
  };
  const handleAddCustom = (e) => {
    e.preventDefault();
    if (customSymptom.trim() && !selectedSymptoms.includes(customSymptom.trim())) {
      setSelectedSymptoms([...selectedSymptoms, customSymptom.trim()]);
      setCustomSymptom("");
    }
  };
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    for (const file of files) {
      const compressed = await compressImage(file);
      setImages((prev) => [...prev, compressed]);
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      ...caseToEdit || {},
      id: caseToEdit ? caseToEdit.id : "c_" + Date.now(),
      memberId: member ? member.id : caseToEdit ? caseToEdit.memberId : "",
      title: title.trim(),
      startDate,
      status: caseToEdit ? caseToEdit.status : "Active",
      doctorName: doctorName.trim(),
      diagnosis: diagnosis.trim(),
      doctorComments: doctorComments.trim(),
      visits: caseToEdit ? caseToEdit.visits || [] : [],
      symptoms: selectedSymptoms,
      remarks: remarks.trim(),
      images
    });
  };
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-t-3xl sm:rounded-2xl max-w-md w-full modal-sheet flex flex-col overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-sakura-100 via-honey-50 to-matcha-50 border-b border-sakura-100/80" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base leading-snug break-words" }, caseToEdit ? t.editCase : `${t.logNewIllness} (${member ? member.name : ""})`), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "text-slate-400 hover:text-slate-600 p-1 shrink-0" }, /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-5 h-5" }))), /* @__PURE__ */ React.createElement("form", { id: "case-form", onSubmit: handleSubmit, className: "flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-5 space-y-4 text-xs" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u60A3\u75C5\u540D\u7A31 *" : "Sickness Title *"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      required: true,
      placeholder: t.phCaseTitle,
      value: title,
      onChange: (e) => setTitle(e.target.value),
      className: "w-full p-2.5 rounded-xl outline-none"
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, t.onset), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "date",
      value: startDate,
      onChange: (e) => setStartDate(e.target.value),
      className: "w-full min-w-0 p-2.5 border rounded-xl bg-white outline-none focus:ring-2 focus:ring-sakura-300"
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, t.doctor), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      placeholder: t.phDoctor,
      value: doctorName,
      onChange: (e) => setDoctorName(e.target.value),
      className: "w-full min-w-0 p-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-sakura-300"
    }
  ))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, t.diagnosis), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      placeholder: t.phDiagnosis,
      value: diagnosis,
      onChange: (e) => setDiagnosis(e.target.value),
      className: "w-full p-2.5 rounded-xl outline-none"
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u9078\u64C7\u75C7\u72C0 (\u53EF\u8907\u9078)" : "Select Symptoms (Multiple)"), selectedSymptoms.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1.5 mb-2" }, selectedSymptoms.map((sym) => /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      key: "csel-" + sym,
      onClick: () => toggleSymptom(sym),
      className: "inline-flex items-center gap-1 px-2.5 py-1 text-[11px] rounded-full font-semibold bg-sakura-500 text-white shadow-sm"
    },
    sym,
    /* @__PURE__ */ React.createElement("span", { className: "opacity-80" }, "\xD7")
  ))), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 neo-inset rounded-xl" }, symptomList.map((sym) => {
    const active = selectedSymptoms.includes(sym);
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        key: sym,
        onClick: () => toggleSymptom(sym),
        className: `px-2.5 py-1 rounded-full font-medium transition ${active ? "bg-sakura-500 text-white shadow-sm" : "bg-white text-sakura-800 border border-sakura-200 hover:bg-sakura-100"}`
      },
      sym
    );
  })), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 mt-2" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      placeholder: t.phCustomSymptom,
      value: customSymptom,
      onChange: (e) => setCustomSymptom(e.target.value),
      onKeyDown: (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          handleAddCustom(e);
        }
      },
      className: "flex-1 p-2 rounded-xl text-xs outline-none"
    }
  ), /* @__PURE__ */ React.createElement("button", { onClick: handleAddCustom, type: "button", className: "px-3 py-2 bg-sakura-500 text-white font-semibold rounded-xl min-h-[44px]" }, lang === "zh" ? "\u65B0\u589E" : "Add"))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, t.doctorComments), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      rows: 2,
      placeholder: t.phDoctorComments,
      value: doctorComments,
      onChange: (e) => setDoctorComments(e.target.value),
      className: "w-full p-2.5 rounded-xl outline-none"
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, t.remarks), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      placeholder: t.phRemarks,
      value: remarks,
      onChange: (e) => setRemarks(e.target.value),
      className: "w-full p-2.5 rounded-xl outline-none"
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, t.attachImages), /* @__PURE__ */ React.createElement("label", { className: "border-2 border-dashed border-slate-300 rounded-xl p-3 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#FAF5EB] transition" }, /* @__PURE__ */ React.createElement(Icon, { name: "ImageIcon", className: "w-5 h-5 text-slate-400 mb-1" }), /* @__PURE__ */ React.createElement("span", { className: "text-[11px] text-slate-600" }, t.selectImagePrompt), /* @__PURE__ */ React.createElement("input", { type: "file", accept: "image/*", multiple: true, onChange: handleImageUpload, className: "hidden" })), images.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 overflow-x-auto py-2" }, images.map((img, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "relative w-14 h-14 rounded-lg overflow-hidden border" }, /* @__PURE__ */ React.createElement("img", { src: img, alt: "preview", className: "w-full h-full object-cover" }), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => setImages(images.filter((_, idx) => idx !== i)),
      className: "absolute top-0.5 right-0.5 bg-sakura-500 text-white p-0.5 rounded-full"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-3 h-3" })
  )))))), /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex justify-end gap-2 px-5 pt-3 border-t border-sakura-100 bg-[#FAF5EB] modal-footer-safe" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "neo-btn px-4 py-2.5 rounded-xl font-semibold text-slate-600 text-xs" }, t.cancel), /* @__PURE__ */ React.createElement("button", { type: "submit", form: "case-form", className: "neo-btn neo-btn-primary px-4 py-2.5 rounded-xl font-semibold text-xs" }, t.save))));
}
function AddLogModal({ caseId, logToEdit, onClose, onSave, tempUnit, lang, t }) {
  const [tempC, setTempC] = useState(() => {
    if (logToEdit && hasValidTemp(logToEdit.tempC)) {
      const n = Number(logToEdit.tempC);
      return tempUnit === "F" ? (n * 9 / 5 + 32).toFixed(1) : n.toFixed(1);
    }
    return "";
  });
  const [timestamp, setTimestamp] = useState(() => toDatetimeLocalValue(logToEdit ? logToEdit.timestamp : null));
  const [selectedSymptoms, setSelectedSymptoms] = useState(logToEdit ? logToEdit.symptoms || [] : []);
  const [customSymptom, setCustomSymptom] = useState("");
  const [notes, setNotes] = useState(logToEdit ? logToEdit.notes || "" : "");
  const [formError, setFormError] = useState("");
  const symptomList = lang === "zh" ? PREDEFINED_SYMPTOMS_ZH : PREDEFINED_SYMPTOMS_EN;
  const toggleSymptom = (sym) => {
    setFormError("");
    if (selectedSymptoms.includes(sym)) {
      setSelectedSymptoms(selectedSymptoms.filter((s) => s !== sym));
    } else {
      setSelectedSymptoms([...selectedSymptoms, sym]);
    }
  };
  const handleAddCustomSymptom = (e) => {
    if (e) e.preventDefault();
    const v = customSymptom.trim();
    if (!v) return;
    setFormError("");
    if (!selectedSymptoms.includes(v)) {
      setSelectedSymptoms([...selectedSymptoms, v]);
    }
    setCustomSymptom("");
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTemp = String(tempC != null ? tempC : "").trim();
    let finalTempC = null;
    if (trimmedTemp !== "") {
      const parsedTemp = parseFloat(trimmedTemp);
      if (!isNaN(parsedTemp)) {
        finalTempC = tempUnit === "F" ? (parsedTemp - 32) * 5 / 9 : parsedTemp;
      }
    }
    if (finalTempC === null && selectedSymptoms.length === 0 && !notes.trim()) {
      setFormError(lang === "zh" ? "\u8ACB\u81F3\u5C11\u586B\u5BEB\u9AD4\u6EAB\u3001\u9078\u64C7\u75C7\u72C0\u6216\u8F38\u5165\u5099\u8A3B\u5176\u4E2D\u4E00\u9805" : "Please enter a temperature, select a symptom, or add a note");
      return;
    }
    let saveTs = timestamp;
    if (saveTs && saveTs.length === 16) saveTs = saveTs + ":00";
    onSave({
      id: logToEdit ? logToEdit.id : "l_" + Date.now(),
      caseId,
      timestamp: saveTs,
      tempC: finalTempC,
      symptoms: selectedSymptoms,
      notes: notes.trim()
    });
  };
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-t-3xl sm:rounded-2xl max-w-sm w-full modal-sheet flex flex-col overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-sakura-100 via-honey-50 to-matcha-50 border-b border-sakura-100/80" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base leading-snug break-words" }, logToEdit ? t.editLog : t.logVitals), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "text-slate-400 hover:text-slate-600 p-1" }, /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-5 h-5" }))), /* @__PURE__ */ React.createElement("form", { id: "log-form", onSubmit: handleSubmit, className: "flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-5 space-y-4 text-xs" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u9AD4\u6EAB\uFF08\u9078\u586B\uFF09" : "Body Temperature (Optional)", " (\xB0", tempUnit, ")"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "number",
      step: "0.1",
      inputMode: "decimal",
      placeholder: tempUnit === "F" ? lang === "zh" ? "\u9078\u586B\uFF0C\u4F8B\uFF1A98.6" : "Optional, e.g. 98.6" : lang === "zh" ? "\u9078\u586B\uFF0C\u4F8B\uFF1A37.0" : "Optional, e.g. 37.0",
      value: tempC,
      onChange: (e) => {
        setTempC(e.target.value);
        setFormError("");
      },
      className: "w-full p-3 border rounded-xl text-lg font-bold text-center outline-none focus:ring-2 focus:ring-sakura-300"
    }
  ), /* @__PURE__ */ React.createElement("p", { className: "text-[10px] text-slate-400 mt-1" }, lang === "zh" ? "\u5982\u672A\u91CF\u5EA6\u9AD4\u6EAB\uFF0C\u53EF\u7559\u7A7A\u4E26\u53EA\u8A18\u9304\u75C7\u72C0\u6216\u5099\u8A3B" : "Leave blank to log symptoms or notes without a temperature")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u65E5\u671F\u8207\u6642\u9593" : "Date & Time"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "datetime-local",
      required: true,
      value: timestamp,
      onChange: (e) => setTimestamp(e.target.value),
      className: "w-full p-2.5 rounded-xl outline-none"
    }
  ), /* @__PURE__ */ React.createElement(TimeQuickChips, { value: timestamp, onChange: setTimestamp, lang })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u7576\u524D\u75C7\u72C0" : "Current Symptoms"), selectedSymptoms.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1.5 mb-2" }, selectedSymptoms.map((sym) => /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      key: "sel-" + sym,
      onClick: () => toggleSymptom(sym),
      className: "inline-flex items-center gap-1 px-2.5 py-1 text-[11px] rounded-full font-semibold bg-sakura-500 text-white shadow-sm"
    },
    sym,
    /* @__PURE__ */ React.createElement("span", { className: "opacity-80" }, "\xD7")
  ))), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 neo-inset rounded-xl" }, symptomList.map((sym) => {
    const active = selectedSymptoms.includes(sym);
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        key: sym,
        onClick: () => toggleSymptom(sym),
        className: `px-2.5 py-0.5 text-[11px] rounded-full font-medium transition ${active ? "bg-sakura-500 text-white shadow-sm" : "bg-white text-sakura-800 border border-sakura-200 hover:bg-sakura-50"}`
      },
      sym
    );
  })), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 mt-2" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      value: customSymptom,
      onChange: (e) => setCustomSymptom(e.target.value),
      onKeyDown: (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          handleAddCustomSymptom(e);
        }
      },
      placeholder: lang === "zh" ? "\u81EA\u8A02\u75C7\u72C0\u2026" : "Custom symptom\u2026",
      className: "flex-1 p-2.5 rounded-xl outline-none"
    }
  ), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: handleAddCustomSymptom, className: "px-3 py-2 bg-sakura-500 text-white rounded-xl text-xs font-semibold min-h-[44px]" }, lang === "zh" ? "\u52A0\u5165" : "Add"))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u751F\u547D\u9AD4\u5FB5\u5099\u8A3B" : "Remarks / Vitals Note"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      placeholder: t.phLogNotes,
      value: notes,
      onChange: (e) => {
        setNotes(e.target.value);
        setFormError("");
      },
      className: "w-full p-2.5 rounded-xl outline-none"
    }
  )), formError && /* @__PURE__ */ React.createElement("p", { className: "text-sakura-600 text-[11px] font-semibold bg-sakura-50 border border-sakura-200 rounded-xl px-3 py-2" }, formError)), /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex justify-end gap-2 px-5 pt-3 border-t border-sakura-100 bg-[#FAF5EB] modal-footer-safe" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "neo-btn px-4 py-2.5 rounded-xl font-semibold text-slate-600 text-xs" }, t.cancel), /* @__PURE__ */ React.createElement("button", { type: "submit", form: "log-form", className: "neo-btn neo-btn-primary px-4 py-2.5 rounded-xl font-semibold text-xs" }, t.save))));
}
function AddMultiMedModal({ caseId, medToEdit, onClose, onSaveBatch, t, lang }) {
  const [medList, setMedList] = useState(() => {
    var _a;
    const today = getLocalDateString();
    if (medToEdit) {
      return [{
        name: medToEdit.name,
        dosage: medToEdit.dosage,
        frequency: medToEdit.frequency,
        doseTimesStr: (medToEdit.doseTimes || []).join(", "),
        draftTime: "",
        startDate: medToEdit.startDate || "",
        durationDays: (_a = medToEdit.durationDays) != null ? _a : "",
        notes: medToEdit.notes || ""
      }];
    }
    return [{ name: "", dosage: "", frequency: lang === "zh" ? "\u6BCF\u65E53\u6B21" : "3 times a day", doseTimesStr: "08:00, 13:00, 19:00", draftTime: "", startDate: today, durationDays: "", notes: "" }];
  });
  const handleAddField = () => {
    setMedList([
      ...medList,
      { name: "", dosage: "", frequency: lang === "zh" ? "\u6BCF6\u5C0F\u6642\u4E00\u6B21" : "Every 6 hours", doseTimesStr: "08:00, 14:00, 20:00", draftTime: "", startDate: getLocalDateString(), durationDays: "", notes: "" }
    ]);
  };
  const handleRemoveField = (idx) => {
    setMedList(medList.filter((_, i) => i !== idx));
  };
  const handleChange = (idx, field, val) => {
    const updated = [...medList];
    updated[idx][field] = val;
    setMedList(updated);
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    const validMeds = medList.filter((m) => m.name.trim() !== "").map((m) => ({
      id: medToEdit ? medToEdit.id : "m_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
      caseId,
      name: m.name.trim(),
      dosage: m.dosage.trim() || (lang === "zh" ? "1 \u6B21" : "1 dose"),
      frequency: m.frequency.trim(),
      doseTimes: m.doseTimesStr.split(",").map((s) => s.trim()).filter(Boolean),
      startDate: m.startDate || getLocalDateString(),
      durationDays: m.durationDays !== "" && m.durationDays != null ? parseInt(m.durationDays, 10) || null : null,
      notes: m.notes.trim(),
      intakes: medToEdit ? medToEdit.intakes || [] : [],
      skips: medToEdit ? medToEdit.skips || [] : [],
      outcomes: medToEdit ? ensureMedOutcomes(medToEdit).outcomes || [] : [],
      archived: medToEdit ? !!medToEdit.archived : false
    }));
    if (validMeds.length > 0) {
      onSaveBatch(validMeds);
    }
  };
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-t-3xl sm:rounded-2xl max-w-lg w-full modal-sheet flex flex-col overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-sakura-100 via-honey-50 to-matcha-50 border-b border-sakura-100/80" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Icon, { name: "Pill", className: "w-5 h-5 text-sakura-600" }), medToEdit ? t.editMed : t.prescribedMeds), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "text-slate-400 hover:text-slate-600 p-1" }, /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-5 h-5" }))), /* @__PURE__ */ React.createElement("form", { id: "med-form", onSubmit: handleSubmit, className: "flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-5 space-y-4 text-xs" }, medList.map((med, idx) => /* @__PURE__ */ React.createElement("div", { key: idx, className: "bg-[#FAF5EB] border border-sakura-100 p-3.5 rounded-xl space-y-3 relative" }, medList.length > 1 && /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => handleRemoveField(idx),
      className: "absolute top-2 right-2 text-sakura-400 hover:text-sakura-600"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-4 h-4" })
  ), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-2" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u85E5\u7269\u540D\u7A31 *" : "Medicine Name *"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      required: true,
      placeholder: t.phMedName,
      value: med.name,
      onChange: (e) => handleChange(idx, "name", e.target.value),
      className: "w-full p-2 border rounded-lg bg-white outline-none focus:ring-2 focus:ring-sakura-300"
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u55AE\u6B21\u5291\u91CF" : "Dosage Amount"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      placeholder: t.phDosage,
      value: med.dosage,
      onChange: (e) => handleChange(idx, "dosage", e.target.value),
      className: "w-full p-2 border rounded-lg bg-white outline-none focus:ring-2 focus:ring-sakura-300"
    }
  ))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-2" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u670D\u7528\u983B\u7387" : "Frequency"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      placeholder: t.phFrequency,
      value: med.frequency,
      onChange: (e) => handleChange(idx, "frequency", e.target.value),
      className: "w-full p-2 border rounded-lg bg-white outline-none focus:ring-2 focus:ring-sakura-300"
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "col-span-2" }, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1.5" }, t.doseTimesLabel), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1.5 mb-2" }, (med.doseTimesStr || "").split(",").map((s) => s.trim()).filter(Boolean).map((tm, ti) => /* @__PURE__ */ React.createElement("span", { key: ti, className: "inline-flex items-center gap-1 bg-sakura-100 text-sakura-800 text-xs font-mono font-semibold px-2.5 py-1 rounded-full" }, tm, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => {
    const times = (med.doseTimesStr || "").split(",").map((s) => s.trim()).filter(Boolean);
    times.splice(ti, 1);
    handleChange(idx, "doseTimesStr", times.join(", "));
  }, className: "text-sakura-500 hover:text-sakura-700 ml-0.5" }, "\xD7")))), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 items-stretch" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "time",
      value: med.draftTime || "",
      onChange: (e) => handleChange(idx, "draftTime", e.target.value),
      className: "flex-1 p-2 border border-sakura-100 rounded-xl bg-white text-sm outline-none focus:ring-2 focus:ring-sakura-300 min-h-[44px]"
    }
  ), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      inputMode: "numeric",
      placeholder: "HH:MM",
      value: med.draftTime || "",
      onChange: (e) => {
        let v = e.target.value.replace(/[^0-9:]/g, "");
        if (v.length === 2 && !(med.draftTime || "").includes(":")) v = v + ":";
        if (v.length > 5) v = v.slice(0, 5);
        handleChange(idx, "draftTime", v);
      },
      className: "w-24 p-2 border border-sakura-100 rounded-xl bg-white text-sm font-mono outline-none focus:ring-2 focus:ring-sakura-300 min-h-[44px] sm:hidden",
      "aria-label": "Time HH:MM"
    }
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => {
        let v = (med.draftTime || "").trim();
        if (/^\d{1,2}$/.test(v)) v = v.padStart(2, "0") + ":00";
        if (/^\d{1,2}:\d{1,2}$/.test(v)) {
          const [h, m] = v.split(":");
          v = String(Math.min(23, parseInt(h, 10) || 0)).padStart(2, "0") + ":" + String(Math.min(59, parseInt(m, 10) || 0)).padStart(2, "0");
        }
        if (!/^\d{2}:\d{2}$/.test(v)) return;
        const times = (med.doseTimesStr || "").split(",").map((s) => s.trim()).filter(Boolean);
        if (!times.includes(v)) {
          times.push(v);
          times.sort();
          const updated = [...medList];
          updated[idx] = { ...updated[idx], doseTimesStr: times.join(", "), draftTime: "" };
          setMedList(updated);
        } else {
          handleChange(idx, "draftTime", "");
        }
      },
      className: "px-4 py-2 bg-sakura-500 text-white rounded-xl text-sm font-semibold min-h-[44px] min-w-[44px]"
    },
    "+"
  )), /* @__PURE__ */ React.createElement("p", { className: "text-[10px] text-slate-400 mt-1" }, lang === "zh" ? "\u9078\u64C7\u6642\u9593\u5F8C\u6309 + \u52A0\u5165\u6A19\u7C64" : "Pick a time, then tap + to add"))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, t.medStartDate || (lang === "zh" ? "\u958B\u59CB\u65E5\u671F" : "Start date")), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "date",
      value: med.startDate || "",
      onChange: (e) => handleChange(idx, "startDate", e.target.value),
      className: "w-full min-w-0 p-2 border border-sakura-100 rounded-xl bg-white outline-none focus:ring-2 focus:ring-sakura-300 min-h-[44px]"
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, t.medDuration || (lang === "zh" ? "\u6301\u7E8C\u5929\u6578" : "Duration (days)")), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "number",
      min: "1",
      inputMode: "numeric",
      placeholder: lang === "zh" ? "\u4F8B\u5982 5" : "e.g. 5",
      value: med.durationDays || "",
      onChange: (e) => handleChange(idx, "durationDays", e.target.value),
      className: "w-full min-w-0 p-2 border border-sakura-100 rounded-xl bg-white outline-none focus:ring-2 focus:ring-sakura-300 min-h-[44px]"
    }
  ))), /* @__PURE__ */ React.createElement("p", { className: "text-[10px] text-slate-400 -mt-1" }, t.medDurationHint || ""), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u7279\u5225\u53EE\u5680 / \u5099\u8A3B" : "Special Precautions / Notes"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      placeholder: t.phMedNotes,
      value: med.notes,
      onChange: (e) => handleChange(idx, "notes", e.target.value),
      className: "w-full p-2 border rounded-lg bg-white outline-none focus:ring-2 focus:ring-sakura-300"
    }
  )))), !medToEdit && /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: handleAddField,
      className: "w-full py-2 bg-blue-50 text-blue-700 border border-blue-200 font-semibold rounded-xl flex items-center justify-center gap-1 hover:bg-blue-100 transition"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "Plus", className: "w-4 h-4" }),
    /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "\u518D\u65B0\u589E\u4E00\u7A2E\u85E5\u7269" : "Add Another Medicine")
  )), /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex justify-end gap-2 px-5 pt-3 border-t border-sakura-100 bg-[#FAF5EB] modal-footer-safe" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "neo-btn px-4 py-2.5 rounded-xl font-semibold text-slate-600 text-xs" }, t.cancel), /* @__PURE__ */ React.createElement("button", { type: "submit", form: "med-form", className: "neo-btn neo-btn-primary px-4 py-2.5 rounded-xl font-semibold text-xs" }, t.save))));
}
function AddVisitModal({ caseId, visitToEdit, onClose, onSave, t, lang }) {
  const [date, setDate] = useState(visitToEdit ? visitToEdit.date || "" : getLocalDateString());
  const [type, setType] = useState(visitToEdit ? visitToEdit.type || "consultation" : "consultation");
  const [doctorName, setDoctorName] = useState(visitToEdit ? visitToEdit.doctorName || "" : "");
  const [diagnosis, setDiagnosis] = useState(visitToEdit ? visitToEdit.diagnosis || "" : "");
  const [advice, setAdvice] = useState(visitToEdit ? visitToEdit.advice || "" : "");
  const [outcome, setOutcome] = useState(visitToEdit ? visitToEdit.outcome || "" : "");
  const [image, setImage] = useState(visitToEdit ? visitToEdit.image || null : null);
  const handleImage = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setImage(compressed);
    } catch (err) {
      console.warn(err);
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!date) return;
    onSave({
      id: visitToEdit ? visitToEdit.id : "v" + Date.now(),
      caseId,
      date,
      type,
      doctorName: doctorName.trim(),
      diagnosis: diagnosis.trim(),
      advice: advice.trim(),
      outcome: outcome.trim(),
      image: image || null
    });
  };
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-t-3xl sm:rounded-2xl max-w-md w-full modal-sheet flex flex-col overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-sakura-100 via-honey-50 to-matcha-50 border-b border-sakura-100/80" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base" }, visitToEdit ? t.editVisit || "Edit visit" : t.addVisit), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "text-slate-400 hover:text-slate-600 p-1" }, /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-5 h-5" }))), /* @__PURE__ */ React.createElement("form", { id: "visit-form", onSubmit: handleSubmit, className: "flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-5 space-y-3 text-xs" }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u65E5\u671F" : "Date"), /* @__PURE__ */ React.createElement("input", { type: "date", required: true, value: date, onChange: (e) => setDate(e.target.value), className: "w-full min-w-0 p-2.5 border border-sakura-100 rounded-xl bg-white" })), /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u985E\u578B" : "Type"), /* @__PURE__ */ React.createElement("select", { value: type, onChange: (e) => setType(e.target.value), className: "w-full min-w-0 p-2.5 border border-sakura-100 rounded-xl bg-white min-h-[44px]" }, /* @__PURE__ */ React.createElement("option", { value: "consultation" }, t.visitConsultation), /* @__PURE__ */ React.createElement("option", { value: "followup" }, t.visitFollowup), /* @__PURE__ */ React.createElement("option", { value: "advice" }, t.visitAdvice)))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u91AB\u751F" : "Doctor"), /* @__PURE__ */ React.createElement("input", { value: doctorName, onChange: (e) => setDoctorName(e.target.value), className: "w-full p-2.5 border border-sakura-100 rounded-xl", placeholder: "Dr. \u2026" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u8A3A\u65B7" : "Diagnosis"), /* @__PURE__ */ React.createElement("input", { value: diagnosis, onChange: (e) => setDiagnosis(e.target.value), className: "w-full p-2.5 border border-sakura-100 rounded-xl" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, t.doctorComments), /* @__PURE__ */ React.createElement("textarea", { rows: 3, value: advice, onChange: (e) => setAdvice(e.target.value), className: "w-full p-2.5 border border-sakura-100 rounded-xl" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, t.visitOutcome), /* @__PURE__ */ React.createElement("input", { value: outcome, onChange: (e) => setOutcome(e.target.value), className: "w-full p-2.5 border border-sakura-100 rounded-xl", placeholder: lang === "zh" ? "\u4F8B\u5982\uFF1A\u958B\u85E5\u3001\u8F49\u4ECB\u3001\u9700\u8986\u8A3A" : "e.g. meds prescribed, follow-up needed" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, t.attachVisitPhoto || (lang === "zh" ? "\u9644\u52A0\u76F8\u7247" : "Photo")), /* @__PURE__ */ React.createElement("input", { type: "file", accept: "image/*", onChange: handleImage, className: "w-full text-xs" }), image && /* @__PURE__ */ React.createElement("img", { src: image, alt: "", className: "mt-2 h-20 rounded-lg object-cover border border-sakura-100" }))), /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex justify-end gap-2 px-5 pt-3 border-t border-sakura-100 bg-[#FAF5EB] modal-footer-safe" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "neo-btn px-4 py-2.5 rounded-xl font-semibold text-slate-600 text-xs" }, t.cancel), /* @__PURE__ */ React.createElement("button", { type: "submit", form: "visit-form", className: "neo-btn neo-btn-primary px-4 py-2.5 rounded-xl font-semibold text-xs" }, t.save))));
}
function ReportModal({ caseId, generateReportText, onClose, showToast, t, lang }) {
  const [templateType, setTemplateType] = useState("clinical");
  const [includeTemp, setIncludeTemp] = useState(true);
  const [includeMeds, setIncludeMeds] = useState(true);
  const [includeNotes, setIncludeNotes] = useState(true);
  const reportText = useMemo(() => {
    return generateReportText(caseId, templateType, { includeTemp, includeMeds, includeNotes });
  }, [caseId, templateType, includeTemp, includeMeds, includeNotes, generateReportText]);
  const handleCopy = () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(reportText).then(() => {
          showToast(t.reportCopied);
        }).catch(() => {
          fallbackCopyText(reportText);
        });
      } else {
        fallbackCopyText(reportText);
      }
    } catch (err) {
      fallbackCopyText(reportText);
    }
  };
  const fallbackCopyText = (text) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand("copy");
      showToast(t.reportCopied);
    } catch (err) {
      console.error("Copy failed", err);
    }
    document.body.removeChild(textArea);
  };
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-t-3xl sm:rounded-2xl max-w-lg w-full modal-sheet flex flex-col overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-sakura-100 via-honey-50 to-matcha-50 border-b border-sakura-100/80" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Icon, { name: "FileText", className: "w-5 h-5 text-sakura-600" }), t.generateReport), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "text-slate-400 hover:text-slate-600 p-1" }, /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-5 h-5" }))), /* @__PURE__ */ React.createElement("div", { className: "flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-5 space-y-3 text-xs" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1.5" }, lang === "zh" ? "\u9078\u64C7\u5831\u544A\u7BC4\u672C" : "Select Template Standard"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-2" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => setTemplateType("clinical"),
      className: `p-3 rounded-2xl border text-left transition ${templateType === "clinical" ? "bg-sakura-50 border-sakura-400 text-sakura-800" : "bg-white text-slate-600 border-sakura-100"}`
    },
    /* @__PURE__ */ React.createElement("span", { className: "font-bold text-xs block" }, t.clinicalReport),
    /* @__PURE__ */ React.createElement("span", { className: "text-[10px] opacity-70" }, lang === "zh" ? "\u7D66\u91AB\u751F\u7684\u81E8\u5E8A\u6458\u8981" : "Clinical summary for doctor")
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => setTemplateType("caregiver"),
      className: `p-3 rounded-2xl border text-left transition ${templateType === "caregiver" ? "bg-sakura-50 border-sakura-400 text-sakura-800" : "bg-white text-slate-600 border-sakura-100"}`
    },
    /* @__PURE__ */ React.createElement("span", { className: "font-bold text-xs block" }, t.caregiverReport),
    /* @__PURE__ */ React.createElement("span", { className: "text-[10px] opacity-70" }, lang === "zh" ? "\u8ACB\u5047 / \u81F4\u5B78\u6821\u901A\u77E5" : "Absence note for school")
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => setTemplateType("full"),
      className: `p-3 rounded-2xl border text-left transition ${templateType === "full" ? "bg-sakura-50 border-sakura-400 text-sakura-800" : "bg-white text-slate-600 border-sakura-100"}`
    },
    /* @__PURE__ */ React.createElement("span", { className: "font-bold text-xs block" }, t.fullReport),
    /* @__PURE__ */ React.createElement("span", { className: "text-[10px] opacity-70" }, lang === "zh" ? "\u5B8C\u6574\u500B\u4EBA\u7D00\u9304" : "Complete personal record")
  ))), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-4 pt-1" }, /* @__PURE__ */ React.createElement("label", { className: "flex items-center gap-1.5 cursor-pointer font-medium text-slate-700" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: includeTemp, onChange: (e) => setIncludeTemp(e.target.checked), className: "rounded text-sakura-600" }), /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "\u5305\u542B\u9AD4\u6EAB\u75C7\u72C0\u6642\u9593\u8EF8" : "Include Temp Timeline")), /* @__PURE__ */ React.createElement("label", { className: "flex items-center gap-1.5 cursor-pointer font-medium text-slate-700" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: includeMeds, onChange: (e) => setIncludeMeds(e.target.checked), className: "rounded text-sakura-600" }), /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "\u5305\u542B\u8655\u65B9\u7528\u85E5" : "Include Meds")), /* @__PURE__ */ React.createElement("label", { className: "flex items-center gap-1.5 cursor-pointer font-medium text-slate-700" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: includeNotes, onChange: (e) => setIncludeNotes(e.target.checked), className: "rounded text-sakura-600" }), /* @__PURE__ */ React.createElement("span", null, lang === "zh" ? "\u5305\u542B\u91AB\u56D1\u53EE\u5680" : "Include Doctor Advice"))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u5831\u544A\u9810\u89BD\uFF08\u683C\u5F0F\u5316\u6587\u5B57\uFF09" : "Report Preview (Formatted Text)"), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      readOnly: true,
      rows: 10,
      value: reportText,
      className: "w-full p-3 font-mono text-[11px] bg-slate-900 text-slate-100 rounded-xl leading-relaxed border border-slate-700"
    }
  ))), /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex justify-end gap-2 px-5 pt-3 border-t border-sakura-100 bg-white flex-wrap text-xs modal-footer-safe" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "neo-btn px-4 py-2.5 rounded-xl font-semibold text-slate-600 text-xs" }, t.close), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: () => {
        const w = window.open("", "_blank");
        if (!w) return;
        w.document.write("<html><head><title>FamCare Report</title><style>body{font-family:system-ui,sans-serif;padding:24px;white-space:pre-wrap;line-height:1.5;color:#333} @media print{body{padding:0}}</style></head><body>");
        w.document.write('<pre style="font-family:inherit;white-space:pre-wrap">' + reportText.replace(/</g, "&lt;") + "</pre>");
        w.document.write("</body></html>");
        w.document.close();
        setTimeout(() => {
          try {
            w.print();
          } catch (e) {
          }
        }, 300);
      },
      className: "px-4 py-2.5 border border-sakura-200 text-sakura-700 rounded-xl font-semibold flex items-center gap-1"
    },
    t.printReport || (lang === "zh" ? "\u5217\u5370" : "Print")
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: handleCopy,
      className: "px-4 py-2.5 bg-sakura-500 hover:bg-sakura-600 text-white rounded-xl font-semibold flex items-center gap-1 shadow-xs transition"
    },
    /* @__PURE__ */ React.createElement(Icon, { name: "Copy", className: "w-4 h-4" }),
    /* @__PURE__ */ React.createElement("span", null, t.copyReport)
  ))));
}
function PinSetupModal({ securityPin, onClose, onSavePin, t, lang }) {
  const [currentPin, setCurrentPin] = useState("");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState("");
  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (securityPin) {
      if (currentPin !== securityPin) {
        setError(lang === "zh" ? "\u76EE\u524D PIN \u78BC\u4E0D\u6B63\u78BA" : "Current PIN is incorrect");
        return;
      }
    }
    if (!pin || pin.length !== 6) {
      setError(lang === "zh" ? "\u65B0 PIN \u78BC\u5FC5\u9808\u6B63\u597D\u70BA 6 \u4F4D\u6578\u5B57" : "New PIN must be exactly 6 digits");
      return;
    }
    if (pin !== confirmPin) {
      setError(lang === "zh" ? "\u5169\u6B21\u8F38\u5165\u7684\u65B0 PIN \u4E0D\u4E00\u81F4" : "New PIN entries do not match");
      return;
    }
    onSavePin(pin);
  };
  const handleRemovePin = () => {
    if (!securityPin) {
      onSavePin("");
      return;
    }
    if (currentPin !== securityPin) {
      setError(lang === "zh" ? "\u8ACB\u8F38\u5165\u6B63\u78BA\u7684\u76EE\u524D PIN \u78BC\u4EE5\u89E3\u9664\u9632\u8B77" : "Enter your current PIN to remove protection");
      return;
    }
    onSavePin("");
  };
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-t-3xl sm:rounded-2xl max-w-xs w-full modal-sheet flex flex-col overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-sakura-100 via-honey-50 to-matcha-50 border-b border-sakura-100/80" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Icon, { name: "Lock", className: "w-5 h-5 text-sakura-500" }), /* @__PURE__ */ React.createElement("span", null, securityPin ? t.changePin : t.setPin)), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "text-slate-400 hover:text-slate-600 p-1" }, /* @__PURE__ */ React.createElement(Icon, { name: "X", className: "w-5 h-5" }))), /* @__PURE__ */ React.createElement("form", { id: "pin-setup-form", onSubmit: handleSubmit, className: "flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-5 space-y-3 text-xs" }, securityPin ? /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u76EE\u524D PIN \u78BC *" : "Current PIN *"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "password",
      inputMode: "numeric",
      maxLength: 6,
      placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022",
      value: currentPin,
      onChange: (e) => {
        setCurrentPin(e.target.value.replace(/\D/g, ""));
        setError("");
      },
      className: "w-full p-3 border border-sakura-100 rounded-xl text-center font-mono text-lg font-bold tracking-widest outline-none focus:ring-2 focus:ring-sakura-300"
    }
  )) : null, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u65B0 6 \u4F4D PIN \u78BC *" : "New 6-digit PIN *"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "password",
      inputMode: "numeric",
      maxLength: 6,
      placeholder: "123456",
      value: pin,
      onChange: (e) => {
        setPin(e.target.value.replace(/\D/g, ""));
        setError("");
      },
      className: "w-full p-3 border border-sakura-100 rounded-xl text-center font-mono text-lg font-bold tracking-widest outline-none focus:ring-2 focus:ring-sakura-300"
    }
  )), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("label", { className: "font-semibold text-slate-700 block mb-1" }, lang === "zh" ? "\u78BA\u8A8D\u65B0 PIN \u78BC *" : "Confirm new PIN *"), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "password",
      inputMode: "numeric",
      maxLength: 6,
      placeholder: "123456",
      value: confirmPin,
      onChange: (e) => {
        setConfirmPin(e.target.value.replace(/\D/g, ""));
        setError("");
      },
      className: "w-full p-3 border border-sakura-100 rounded-xl text-center font-mono text-lg font-bold tracking-widest outline-none focus:ring-2 focus:ring-sakura-300"
    }
  )), error && /* @__PURE__ */ React.createElement("p", { className: "text-sakura-600 text-[11px] text-center font-medium" }, error)), /* @__PURE__ */ React.createElement("div", { className: "shrink-0 flex flex-col gap-2 px-5 pt-3 border-t border-sakura-100 bg-white text-xs modal-footer-safe" }, /* @__PURE__ */ React.createElement("button", { type: "submit", form: "pin-setup-form", className: "w-full py-2.5 bg-sakura-500 hover:bg-sakura-600 text-white rounded-xl font-semibold" }, t.save), securityPin && /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      onClick: handleRemovePin,
      className: "w-full py-2 bg-sakura-50 text-sakura-700 border border-sakura-200 rounded-xl font-semibold hover:bg-sakura-100"
    },
    t.removePin
  ))));
}
function LoginScreen({ correctPin, lang, t, onSuccess, onForgot, showForgotConfirm, onCancelForgot, onConfirmReset }) {
  const [enteredPin, setEnteredPin] = useState("");
  const [error, setError] = useState(false);
  const handleSubmit = (e) => {
    e.preventDefault();
    if (enteredPin === correctPin) onSuccess();
    else {
      setError(true);
      setEnteredPin("");
    }
  };
  return /* @__PURE__ */ React.createElement("div", { className: "min-h-screen bg-[#FAF5EB] flex flex-col items-center justify-center p-6 safe-pb" }, /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-sm bg-white rounded-3xl shadow-xl border border-sakura-100 p-8 space-y-6 text-center" }, /* @__PURE__ */ React.createElement(AppLogo, { className: "w-20 h-20 rounded-3xl shadow-md mx-auto" }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h1", { className: "text-xl font-bold text-slate-900" }, "FamCare"), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-slate-500 mt-1" }, lang === "zh" ? "\u8ACB\u8F38\u5165 PIN \u78BC\u4EE5\u7E7C\u7E8C" : "Enter PIN to continue")), /* @__PURE__ */ React.createElement("form", { onSubmit: handleSubmit, className: "space-y-4" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "password",
      inputMode: "numeric",
      autoFocus: true,
      maxLength: 6,
      placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022",
      value: enteredPin,
      onChange: (e) => {
        setEnteredPin(e.target.value.replace(/\D/g, ""));
        setError(false);
      },
      className: `w-full p-4 border rounded-2xl text-center font-mono text-2xl font-bold tracking-[0.4em] outline-none focus:ring-2 min-h-[56px] ${error ? "border-sakura-400 bg-sakura-50" : "border-sakura-100 focus:ring-sakura-300"}`
    }
  ), error && /* @__PURE__ */ React.createElement("p", { className: "text-sakura-500 text-sm font-semibold" }, t.invalidPin || (lang === "zh" ? "PIN \u78BC\u932F\u8AA4" : "Incorrect PIN")), /* @__PURE__ */ React.createElement("button", { type: "submit", className: "w-full py-3.5 bg-sakura-500 hover:bg-sakura-600 text-white rounded-2xl font-semibold text-sm min-h-[48px]" }, lang === "zh" ? "\u89E3\u9396" : "Unlock")), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onForgot, className: "text-xs text-slate-500 underline underline-offset-2 hover:text-sakura-600" }, lang === "zh" ? "\u5FD8\u8A18 PIN \u78BC\uFF1F" : "Forgot PIN?")), showForgotConfirm && /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-t-3xl sm:rounded-2xl max-w-sm w-full modal-sheet p-6 space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base" }, lang === "zh" ? "\u91CD\u8A2D\u61C9\u7528\u7A0B\u5F0F\uFF1F" : "Reset the app?"), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-slate-600" }, lang === "zh" ? "\u5FD8\u8A18 PIN \u6703\u6E05\u9664\u6240\u6709\u5BB6\u5EAD\u6210\u54E1\u3001\u500B\u6848\u3001\u85E5\u7269\u8207\u8A2D\u5B9A\uFF0C\u7136\u5F8C\u91CD\u65B0\u958B\u59CB\u3002\u6B64\u64CD\u4F5C\u7121\u6CD5\u5FA9\u539F\u3002" : "Forgot PIN will clear all family members, cases, medicines and settings, then start fresh. This cannot be undone."), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 pt-2" }, /* @__PURE__ */ React.createElement("button", { onClick: onCancelForgot, className: "flex-1 py-3 border border-sakura-100 rounded-xl font-semibold text-slate-600 min-h-[44px]" }, lang === "zh" ? "\u53D6\u6D88" : "Cancel"), /* @__PURE__ */ React.createElement("button", { onClick: onConfirmReset, className: "neo-btn neo-btn-danger flex-1 py-3 rounded-xl font-semibold min-h-[44px]" }, lang === "zh" ? "\u6E05\u9664\u4E26\u91CD\u8A2D" : "Clear & reset")))));
}
function PinVerifyModal({ correctPin, onClose, onSuccess, t, lang }) {
  const [enteredPin, setEnteredPin] = useState("");
  const [error, setError] = useState(false);
  const handleSubmit = (e) => {
    e.preventDefault();
    if (enteredPin === correctPin) {
      onSuccess();
    } else {
      setError(true);
      setEnteredPin("");
    }
  };
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 modal-backdrop" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-2xl max-w-xs w-full p-6 space-y-4 text-center modal-sheet overflow-y-auto" }, /* @__PURE__ */ React.createElement("div", { className: "w-12 h-12 rounded-full bg-sakura-100 text-sakura-500 flex items-center justify-center mx-auto" }, /* @__PURE__ */ React.createElement(Icon, { name: "ShieldAlert", className: "w-6 h-6" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base" }, t.pinRequiredTitle), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 mt-1" }, t.enterPinDesc)), /* @__PURE__ */ React.createElement("form", { onSubmit: handleSubmit, className: "space-y-3" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "password",
      inputMode: "numeric",
      autoFocus: true,
      maxLength: 6,
      placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022",
      value: enteredPin,
      onChange: (e) => {
        setEnteredPin(e.target.value.replace(/\D/g, ""));
        setError(false);
      },
      className: `w-full p-3 border rounded-xl text-center font-mono text-xl font-bold tracking-widest outline-none focus:ring-2 ${error ? "border-sakura-400 ring-sakura-300 bg-sakura-50" : "focus:ring-sakura-300"}`
    }
  ), error && /* @__PURE__ */ React.createElement("p", { className: "text-sakura-500 text-xs font-semibold" }, t.invalidPin), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 pt-2" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, className: "neo-btn flex-1 py-2 rounded-xl font-semibold text-slate-600 text-xs" }, t.cancel), /* @__PURE__ */ React.createElement("button", { type: "submit", className: "flex-1 py-2 bg-slate-900 text-white rounded-xl font-semibold text-xs hover:bg-slate-800" }, t.confirm)))));
}
function SystemMessageDialog({ title, message, type, onClose, onConfirm, actions, t }) {
  const iconMap = {
    success: /* @__PURE__ */ React.createElement(Icon, { name: "CheckCircle2", className: "w-10 h-10 text-emerald-500 mx-auto" }),
    error: /* @__PURE__ */ React.createElement(Icon, { name: "AlertCircle", className: "w-10 h-10 text-sakura-400 mx-auto" }),
    info: /* @__PURE__ */ React.createElement(Icon, { name: "Info", className: "w-10 h-10 text-blue-500 mx-auto" }),
    confirm: /* @__PURE__ */ React.createElement(Icon, { name: "Pill", className: "w-10 h-10 text-sakura-500 mx-auto" }),
    sync: /* @__PURE__ */ React.createElement(Icon, { name: "RefreshCw", className: "w-10 h-10 text-sakura-500 mx-auto" })
  };
  const isConfirm = type === "confirm";
  const hasActions = Array.isArray(actions) && actions.length > 0;
  const footer = hasActions
    ? /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-2" }, actions.map((a, i) => /* @__PURE__ */ React.createElement("button", {
        key: a.id || i,
        type: "button",
        onClick: () => { if (a.onClick) a.onClick(); },
        className: a.className || (a.primary ? "w-full py-2.5 bg-[#5A4A4A] hover:bg-[#4A3A3A] text-white rounded-xl font-semibold text-xs transition" : a.danger ? "neo-btn neo-btn-danger w-full py-2.5 rounded-xl font-semibold text-xs" : "neo-btn w-full py-2.5 text-slate-600 rounded-xl font-semibold text-xs")
      }, a.label)))
    : isConfirm
      ? /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement("button", { onClick: onClose, className: "neo-btn flex-1 py-2.5 text-slate-600 rounded-xl font-semibold text-xs" }, t.cancel), /* @__PURE__ */ React.createElement("button", { onClick: () => { if (onConfirm) onConfirm(); }, className: "neo-btn neo-btn-danger flex-1 py-2.5 rounded-xl font-semibold text-xs" }, t.confirm))
      : /* @__PURE__ */ React.createElement("button", {
          onClick: () => { if (onConfirm) onConfirm(); onClose(); },
          className: "w-full py-2.5 bg-[#5A4A4A] hover:bg-[#4A3A3A] text-white rounded-xl font-semibold text-xs transition"
        }, t.confirm);
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-t-3xl sm:rounded-2xl max-w-xs w-full p-6 text-center space-y-4 modal-sheet" }, iconMap[type] || iconMap.info, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base" }, title), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 mt-1 leading-relaxed whitespace-pre-line" }, message)), footer));
}
function OnboardingModal({
  step,
  setStep,
  lang,
  setLang,
  t,
  onClose,
  onStartTrial,
  onStartFresh,
  onOpenImport,
  onClearPin,
  onWipeAndStartNew,
  onSaveWizardMember,
  onSaveWizardPin,
  hasExistingData,
  securityPin,
  onStartAppTutorial
}) {
  const [showUpdates, setShowUpdates] = useState(true);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [wizName, setWizName] = useState("");
  const [wizRelation, setWizRelation] = useState(lang === "zh" ? "本人" : "Self");
  const [wizSex, setWizSex] = useState("Male");
  const [wizDob, setWizDob] = useState("");
  const [wizAge, setWizAge] = useState("");
  const [wizBlood, setWizBlood] = useState("N/A");
  const [wizAllergies, setWizAllergies] = useState("");
  const [wizHistory, setWizHistory] = useState("");
  const [wizBg, setWizBg] = useState("bg-sakura-500");
  const [wizEmoji, setWizEmoji] = useState("\u{1F989}");
  const [createdMembers, setCreatedMembers] = useState([]);
  const [wizPin, setWizPin] = useState("");
  const [wizConfirmPin, setWizConfirmPin] = useState("");
  const [wizPinError, setWizPinError] = useState("");
  const [wizPinSaved, setWizPinSaved] = useState(false);
  const [accountSaved, setAccountSaved] = useState(false);

  useEffect(() => {
    if (step === "wizard_account" && !accountSaved) {
      setWizRelation(lang === "zh" ? "本人" : "Self");
    }
  }, [lang, step, accountSaved]);

  const PREDEFINED_AVATARS = [
    { id: "a1", bg: "bg-sakura-500" },
    { id: "a2", bg: "bg-sakura-500" },
    { id: "a3", bg: "bg-pink-200" },
    { id: "a4", bg: "bg-amber-100" },
    { id: "a5", bg: "bg-orange-100" },
    { id: "a6", bg: "bg-emerald-200" },
    { id: "a7", bg: "bg-sky-200" },
    { id: "a8", bg: "bg-violet-200" },
    { id: "a9", bg: "bg-sakura-200" },
    { id: "a10", bg: "bg-stone-300" }
  ];
  const WIZARD_EMOJIS = ["\u{1F989}", "\u{1F9D1}", "\u{1F468}", "\u{1F469}", "\u{1F466}", "\u{1F467}"];
  const FLOW_STEPS = ["wizard_account", "wizard_pin", "wizard_member", "wizard_complete"];
  const flowIndex = FLOW_STEPS.indexOf(step);
  const showFlowProgress = flowIndex >= 0;
  const flowLabels = lang === "zh" ? ["注意事項", "帳戶設定", "家庭成員", "完成"] : ["Notes", "Account", "Family", "Done"];

  const finishOnboard = (launchTutorial = false) => {
    idbSet("fam_health_onboarded", true);
    idbSet("fam_health_last_onboard_ver", APP_VERSION);
    onClose();
    if (launchTutorial && typeof onStartAppTutorial === "function") onStartAppTutorial();
  };

  const resetWizardFields = (forMember = false) => {
    setWizName("");
    setWizAge("");
    setWizDob("");
    setWizAllergies("");
    setWizHistory("");
    setWizBlood("N/A");
    setWizSex("Male");
    setWizBg("bg-sakura-500");
    setWizEmoji("\u{1F989}");
    setWizRelation(forMember ? (t.relSon || (lang === "zh" ? "兒子" : "Son")) : (lang === "zh" ? "本人" : "Self"));
  };

  const startNewSetupFlow = async () => {
    if (onWipeAndStartNew) await onWipeAndStartNew();
    setCreatedMembers([]);
    setAccountSaved(false);
    setWizPin("");
    setWizConfirmPin("");
    setWizPinError("");
    setWizPinSaved(false);
    setConfirmWipe(false);
    resetWizardFields(false);
    setStep("limits");
  };

  const handleClickNewUser = () => {
    if (hasExistingData) setConfirmWipe(true);
    else startNewSetupFlow();
  };

  const buildCurrentMember = () => {
    const fromDob = calcAgeFromDob(wizDob);
    const ageVal = fromDob != null ? fromDob : wizAge ? parseInt(wizAge, 10) : "";
    return {
      id: "f_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
      name: wizName.trim(),
      relation: wizRelation,
      sex: wizSex,
      dob: wizDob || "",
      age: ageVal === "" || isNaN(ageVal) ? "" : ageVal,
      bloodType: wizBlood,
      allergies: wizAllergies.trim(),
      medicalHistory: wizHistory.trim(),
      avatarBg: wizBg,
      avatarEmoji: wizEmoji || "\u{1F989}",
      avatarImage: null
    };
  };

  const handleAccountSubmit = (e) => {
    e.preventDefault();
    if (!wizName.trim()) return;
    const mem = buildCurrentMember();
    if (onSaveWizardMember) onSaveWizardMember(mem);
    setCreatedMembers([mem]);
    setAccountSaved(true);
    setWizPin("");
    setWizConfirmPin("");
    setWizPinError("");
    setStep("wizard_pin");
  };

  const handlePinSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setWizPinError("");
    if (wizPin) {
      if (wizPin.length !== 6) {
        setWizPinError(lang === "zh" ? "PIN 碼必須剛好為 6 位數字" : "PIN must be exactly 6 digits");
        return;
      }
      if (wizPin !== wizConfirmPin) {
        setWizPinError(lang === "zh" ? "兩次輸入的 PIN 碼不一致" : "PIN entries do not match");
        return;
      }
      if (onSaveWizardPin) onSaveWizardPin(wizPin);
      setWizPinSaved(true);
    } else {
      if (onSaveWizardPin) onSaveWizardPin("");
      setWizPinSaved(false);
    }
    resetWizardFields(true);
    setStep("wizard_member");
  };

  const skipPin = () => {
    if (onSaveWizardPin) onSaveWizardPin("");
    setWizPinSaved(false);
    resetWizardFields(true);
    setStep("wizard_member");
  };

  const handleAddAnotherMember = () => {
    if (!wizName.trim()) return;
    const mem = buildCurrentMember();
    if (onSaveWizardMember) onSaveWizardMember(mem);
    setCreatedMembers((prev) => [...prev, mem]);
    resetWizardFields(true);
  };

  const handleMemberContinue = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (wizName.trim()) {
      const mem = buildCurrentMember();
      if (onSaveWizardMember) onSaveWizardMember(mem);
      setCreatedMembers((prev) => [...prev, mem]);
      resetWizardFields(true);
    }
    setStep("wizard_complete");
  };

  const relationOptions = lang === "zh"
    ? ["本人", "父親", "母親", "兒子", "女兒", "配偶", "祖父", "祖母", "其他"]
    : ["Self", "Father", "Mother", "Son", "Daughter", "Spouse", "Grandfather", "Grandmother", "Other"];

  const fieldCls = "mt-1.5 w-full rounded-2xl border border-sakura-200/80 bg-[#FAF5EB]/40 px-4 py-3.5 text-[15px] text-slate-800 outline-none focus:ring-2 focus:ring-sakura-300 focus:border-sakura-300 placeholder:text-slate-400 transition";
  const labelCls = "text-[13px] font-semibold text-slate-600 tracking-tight";
  const sectionTitle = "text-[11px] font-bold uppercase tracking-wider text-slate-400";

  const avatarPicker = /* @__PURE__ */ React.createElement("div", { className: "space-y-4" },
    /* @__PURE__ */ React.createElement("div", { className: "flex justify-center" },
      /* @__PURE__ */ React.createElement("div", { className: `w-24 h-24 rounded-[28px] ${wizBg} flex items-center justify-center text-5xl shadow-md border border-white ring-4 ring-sakura-100` }, wizEmoji)
    ),
    /* @__PURE__ */ React.createElement("div", null,
      /* @__PURE__ */ React.createElement("p", { className: sectionTitle + " mb-2 text-center" }, lang === "zh" ? "顏色" : "Colour"),
      /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap justify-center gap-2.5" }, PREDEFINED_AVATARS.map((a) => /* @__PURE__ */ React.createElement("button", {
        key: a.id, type: "button", onClick: () => setWizBg(a.bg),
        className: `w-9 h-9 rounded-2xl ${a.bg} transition shadow-sm ${wizBg === a.bg ? "ring-2 ring-offset-2 ring-sakura-400 scale-105" : "opacity-90 hover:opacity-100"}`
      })))
    ),
    /* @__PURE__ */ React.createElement("div", null,
      /* @__PURE__ */ React.createElement("p", { className: sectionTitle + " mb-2 text-center" }, lang === "zh" ? "表情" : "Emoji"),
      /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap justify-center gap-2" }, WIZARD_EMOJIS.map((em) => /* @__PURE__ */ React.createElement("button", {
        key: em, type: "button", onClick: () => setWizEmoji(em),
        className: `w-12 h-12 rounded-2xl text-2xl flex items-center justify-center border transition ${wizEmoji === em ? "border-sakura-400 bg-sakura-50 shadow-sm scale-105" : "border-slate-100 bg-white hover:bg-sakura-50"}`
      }, em)))
    )
  );

  const memberFields = () => /* @__PURE__ */ React.createElement(React.Fragment, null,
    avatarPicker,
    /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "姓名 *" : "Name *"), /* @__PURE__ */ React.createElement("input", { required: true, value: wizName, onChange: (e) => setWizName(e.target.value), className: fieldCls, placeholder: lang === "zh" ? "例如：小明" : "e.g. Alex" })),
    /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-3" },
      /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "關係" : "Relationship"), /* @__PURE__ */ React.createElement("select", { value: wizRelation, onChange: (e) => setWizRelation(e.target.value), className: fieldCls }, relationOptions.map((r) => /* @__PURE__ */ React.createElement("option", { key: r, value: r }, r)))),
      /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "性別" : "Sex"), /* @__PURE__ */ React.createElement("select", { value: wizSex, onChange: (e) => setWizSex(e.target.value), className: fieldCls }, /* @__PURE__ */ React.createElement("option", { value: "Male" }, t.male || "Male"), /* @__PURE__ */ React.createElement("option", { value: "Female" }, t.female || "Female")))
    ),
    /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-3" },
      /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "出生日期" : "Date of birth"), /* @__PURE__ */ React.createElement("input", { type: "date", value: wizDob, onChange: (e) => setWizDob(e.target.value), className: fieldCls })),
      /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "或年齡" : "Or age"), /* @__PURE__ */ React.createElement("input", { type: "number", min: "0", max: "120", value: wizAge, onChange: (e) => setWizAge(e.target.value), className: fieldCls, placeholder: "0–120" }))
    ),
    /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "血型" : "Blood type"), /* @__PURE__ */ React.createElement("select", { value: wizBlood, onChange: (e) => setWizBlood(e.target.value), className: fieldCls }, ["N/A", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((b) => /* @__PURE__ */ React.createElement("option", { key: b, value: b }, b)))),
    /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "過敏" : "Allergies"), /* @__PURE__ */ React.createElement("input", { value: wizAllergies, onChange: (e) => setWizAllergies(e.target.value), className: fieldCls, placeholder: lang === "zh" ? "例如：盤尼西林" : "e.g. Penicillin" })),
    /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: labelCls }, lang === "zh" ? "已知病史" : "Medical history"), /* @__PURE__ */ React.createElement("input", { value: wizHistory, onChange: (e) => setWizHistory(e.target.value), className: fieldCls, placeholder: lang === "zh" ? "例如：哮喘" : "e.g. Asthma" }))
  );

  const backBtn = (to) => /* @__PURE__ */ React.createElement("button", {
    type: "button", onClick: () => setStep(to),
    className: "inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-500 hover:text-sakura-600 transition"
  }, /* @__PURE__ */ React.createElement(Icon, { name: "ArrowLeft", className: "w-4 h-4" }), lang === "zh" ? "返回" : "Back");

  const primaryBtn = (label, opts = {}) => /* @__PURE__ */ React.createElement("button", {
    type: opts.type || "button", onClick: opts.onClick, disabled: opts.disabled,
    className: "w-full min-h-[52px] rounded-2xl bg-sakura-500 hover:bg-sakura-600 active:bg-sakura-600 text-white text-[15px] font-semibold shadow-sm transition disabled:opacity-50"
  }, label);

  return /* @__PURE__ */ React.createElement("div", {
    className: "fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 modal-backdrop"
  }, /* @__PURE__ */ React.createElement("div", {
    className: "rounded-t-3xl sm:rounded-2xl max-w-md w-full modal-sheet flex flex-col overflow-hidden"
  },
    /* Header card */
    /* @__PURE__ */ React.createElement("div", { className: "shrink-0 px-5 pt-5 pb-2" },
      /* @__PURE__ */ React.createElement("div", { className: "rounded-[22px] bg-white border border-sakura-100 px-4 py-3.5 flex items-center gap-3 shadow-sm" },
        /* @__PURE__ */ React.createElement(AppLogo, { className: "w-12 h-12 rounded-2xl shadow-sm shrink-0" }),
        /* @__PURE__ */ React.createElement("div", { className: "min-w-0" },
          /* @__PURE__ */ React.createElement("h2", { className: "font-bold text-slate-800 text-[15px] tracking-tight" }, t.onboardWelcome),
          /* @__PURE__ */ React.createElement("p", { className: "text-[12px] text-slate-500 mt-0.5" }, t.onboardSubtitle)
        )
      )
    ),

    showFlowProgress && /* @__PURE__ */ React.createElement("div", { className: "shrink-0 px-6 pt-3 pb-1" },
      /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5" }, FLOW_STEPS.map((s, idx) => /* @__PURE__ */ React.createElement("div", {
        key: s, className: `h-1 flex-1 rounded-full transition-all duration-300 ${idx <= flowIndex ? "bg-sakura-500" : "bg-sakura-100"}`
      }))),
      /* @__PURE__ */ React.createElement("div", { className: "flex justify-between mt-1.5 px-0.5" }, flowLabels.map((lab, idx) => /* @__PURE__ */ React.createElement("span", {
        key: lab, className: `text-[9px] font-bold tracking-wide ${idx === flowIndex ? "text-sakura-600" : idx < flowIndex ? "text-sakura-400" : "text-slate-300"}`
      }, lab))),
      /* @__PURE__ */ React.createElement("p", { className: "text-[13px] font-semibold text-slate-700 mt-2.5" },
        lang === "zh" ? `步驟 ${flowIndex + 1} / ${FLOW_STEPS.length}` : `Step ${flowIndex + 1} of ${FLOW_STEPS.length}`,
        " · ", flowLabels[flowIndex]
      )
    ),

    /* @__PURE__ */ React.createElement("div", {
      className: "flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 pt-2 pb-6 space-y-4",
      style: { WebkitOverflowScrolling: "touch" }
    },

      step === "welcome" && !confirmWipe && /* @__PURE__ */ React.createElement(React.Fragment, null,
        /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between bg-white rounded-2xl px-4 py-3 border border-sakura-100 shadow-sm" },
          /* @__PURE__ */ React.createElement("span", { className: "text-[13px] font-semibold text-slate-600" }, t.onboardLang),
          /* @__PURE__ */ React.createElement("button", {
            type: "button",
            onClick: () => setLang(lang === "en" ? "zh" : "en"),
            className: "h-8 w-16 rounded-full bg-[#E7F2EC] border border-[#D5C6E0]/50 relative flex items-center px-0.5"
          },
            /* @__PURE__ */ React.createElement("span", { className: `absolute left-0.5 w-[calc(50%-2px)] h-7 rounded-full bg-white shadow-sm transition-transform ${lang === "zh" ? "translate-x-full" : ""}` }),
            /* @__PURE__ */ React.createElement("span", { className: "relative z-10 flex-1 text-center text-[10px] font-bold text-[#3B3146]" }, "EN"),
            /* @__PURE__ */ React.createElement("span", { className: "relative z-10 flex-1 text-center text-[10px] font-bold text-[#3B3146]" }, "中")
          )
        ),
        /* @__PURE__ */ React.createElement("div", { className: "rounded-[22px] border border-sakura-100 overflow-hidden bg-white shadow-sm" },
          /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setShowUpdates(!showUpdates), className: "w-full flex items-center justify-between px-4 py-3.5 text-left" },
            /* @__PURE__ */ React.createElement("span", { className: "text-[13px] font-semibold text-slate-700" }, t.onboardUpdates),
            /* @__PURE__ */ React.createElement(Icon, { name: "ChevronRight", className: `w-4 h-4 text-slate-400 transition ${showUpdates ? "rotate-90" : ""}` })
          ),
          showUpdates && /* @__PURE__ */ React.createElement("div", { className: "px-4 pb-4 text-[12px] text-slate-600 space-y-1.5 border-t border-sakura-50" },
            lang === "zh"
              ? /* @__PURE__ */ React.createElement(React.Fragment, null,
                  /* @__PURE__ */ React.createElement("p", null, "• 嬰幼兒照顧、藥物按劑追蹤"),
                  /* @__PURE__ */ React.createElement("p", null, "• 離線 PWA、JSON 備份、6 位 PIN"),
                  /* @__PURE__ */ React.createElement("p", null, "• 桃粉 × 檜木溫暖色調")
                )
              : /* @__PURE__ */ React.createElement(React.Fragment, null,
                  /* @__PURE__ */ React.createElement("p", null, "• Childcare & dose-level medicines"),
                  /* @__PURE__ */ React.createElement("p", null, "• Offline PWA, JSON backup, 6-digit PIN"),
                  /* @__PURE__ */ React.createElement("p", null, "• Konpeito Sugar Candy palette (Soft Lilac, Matcha Milk Mint, Vanilla Cream & Honey Oak)")
                )
          )
        ),
        /* @__PURE__ */ React.createElement("div", { className: "space-y-2.5 pt-1" },
          primaryBtn(t.onboardNewUser, { onClick: handleClickNewUser }),
          /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setStep("returning"), className: "w-full min-h-[48px] rounded-2xl bg-white border border-sakura-200 text-slate-700 text-[14px] font-semibold shadow-sm" }, t.onboardReturning),
          /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => { onStartTrial(); finishOnboard(true); }, className: "w-full min-h-[48px] rounded-2xl bg-white border border-emerald-200 text-emerald-700 text-[14px] font-semibold" }, t.onboardTrial)
        ),
        hasExistingData && /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => finishOnboard(false), className: "w-full text-[12px] text-slate-500 py-2 underline" }, t.onboardContinue)
      ),

      step === "welcome" && confirmWipe && /* @__PURE__ */ React.createElement("div", { className: "space-y-4 text-center py-4" },
        /* @__PURE__ */ React.createElement("div", { className: "w-16 h-16 rounded-3xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto" }, /* @__PURE__ */ React.createElement(Icon, { name: "AlertTriangle", className: "w-8 h-8" })),
        /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-lg" }, lang === "zh" ? "清除現有資料？" : "Wipe existing data?"),
        /* @__PURE__ */ React.createElement("p", { className: "text-[13px] text-slate-600 leading-relaxed px-2" }, lang === "zh" ? "將清除所有成員、個案、用藥與 PIN，並重新開始設定。" : "This erases all members, cases, medicines, and PIN, then restarts setup."),
        /* @__PURE__ */ React.createElement("div", { className: "flex gap-2.5" },
          /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setConfirmWipe(false), className: "flex-1 min-h-[48px] rounded-2xl border border-slate-200 text-[13px] font-semibold text-slate-600 bg-white" }, lang === "zh" ? "取消" : "Cancel"),
          /* @__PURE__ */ React.createElement("button", { type: "button", onClick: startNewSetupFlow, className: "flex-1 min-h-[48px] rounded-2xl bg-sakura-500 text-white text-[13px] font-semibold" }, lang === "zh" ? "確認清除" : "Wipe & continue")
        )
      ),

      step === "limits" && /* @__PURE__ */ React.createElement("div", { className: "space-y-4" },
        backBtn("welcome"),
        /* @__PURE__ */ React.createElement("div", { className: "rounded-[22px] border border-amber-200/80 bg-amber-50/70 p-4 space-y-2.5" },
          /* @__PURE__ */ React.createElement("h3", { className: "text-[15px] font-bold text-amber-950 flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Icon, { name: "AlertCircle", className: "w-5 h-5" }), t.onboardLimits),
          /* @__PURE__ */ React.createElement("ul", { className: "text-[12px] text-amber-950/80 space-y-2 list-disc pl-4 leading-relaxed" },
            /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "僅供個人使用，非專業／醫療／商業用途；非醫療產品，請諮詢醫生。" : "Personal utility only — not for professional, medical, or commercial use. Not a medical product; consult your doctor."),
            /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "不可用於診斷或臨床決策；有需要請尋求專業意見。" : "Not for diagnosis or clinical decisions. Seek professional care when needed."),
            /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "資料主要存於本機；請定期匯出 JSON 備份。" : "Data stays on device; export JSON backups regularly."),
            /* @__PURE__ */ React.createElement("li", null, lang === "zh" ? "設計者（Mr H）不對使用後果承擔責任。" : "Designer (Mr H) is not liable for outcomes from use.")
          )
        ),
        /* @__PURE__ */ React.createElement("div", { className: "flex gap-2.5 pt-1" },
          /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setStep("welcome"), className: "flex-1 min-h-[52px] rounded-2xl border border-slate-200 bg-white text-slate-600 text-[13px] font-semibold" }, lang === "zh" ? "不同意" : "Disagree"),
          primaryBtn(lang === "zh" ? "我了解，繼續" : "I understand", { onClick: () => setStep("wizard_account") })
        )
      ),

      step === "wizard_account" && /* @__PURE__ */ React.createElement("form", { onSubmit: handleAccountSubmit, className: "space-y-4" },
        backBtn("limits"),
        /* @__PURE__ */ React.createElement("div", { className: "rounded-2xl bg-white border border-sakura-100 px-4 py-3 shadow-sm" },
          /* @__PURE__ */ React.createElement("p", { className: "text-[13px] font-semibold text-sakura-800" }, lang === "zh" ? "必填：建立您的帳戶（第一位成員）" : "Required: create your account (first member)"),
          /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 mt-1" }, lang === "zh" ? "建議以「本人」作為主要使用者。" : "Use “Self” as the primary user.")
        ),
        /* @__PURE__ */ React.createElement("div", { className: "rounded-[22px] bg-white border border-sakura-100 p-4 space-y-4 shadow-sm" }, memberFields()),
        primaryBtn(lang === "zh" ? "儲存並繼續" : "Save & continue", { type: "submit" })
      ),

      
      step === "wizard_pin" && /* @__PURE__ */ React.createElement("form", { onSubmit: handlePinSubmit, className: "space-y-4" },
        backBtn("wizard_account"),
        /* @__PURE__ */ React.createElement("div", { className: "rounded-2xl bg-white border border-sakura-100 px-4 py-3 shadow-sm" },
          /* @__PURE__ */ React.createElement("p", { className: "text-[13px] font-semibold text-slate-800" }, lang === "zh" ? "安全 PIN（可選）" : "Security PIN (optional)"),
          /* @__PURE__ */ React.createElement("p", { className: "text-[12px] text-slate-500 mt-1 leading-relaxed" }, lang === "zh" ? "設定 6 位數字 PIN 以保護開啟應用與敏感操作。可略過，稍後在設定啟用。" : "Set a 6-digit PIN to protect app open and sensitive actions. Skip and enable later in Settings.")
        ),
        /* @__PURE__ */ React.createElement("div", { className: "rounded-[22px] bg-white border border-sakura-100 p-5 space-y-3 shadow-sm" },
          /* @__PURE__ */ React.createElement("div", { className: "w-16 h-16 rounded-3xl bg-sakura-100 text-sakura-600 flex items-center justify-center mx-auto mb-1" }, /* @__PURE__ */ React.createElement(Icon, { name: "Lock", className: "w-7 h-7" })),
          /* @__PURE__ */ React.createElement("input", { type: "password", inputMode: "numeric", maxLength: 6, placeholder: "••••••", value: wizPin, onChange: (e) => setWizPin(e.target.value.replace(/\D/g, "").slice(0, 6)), className: fieldCls + " text-center text-lg tracking-[0.4em]" }),
          wizPin ? /* @__PURE__ */ React.createElement("input", { type: "password", inputMode: "numeric", maxLength: 6, placeholder: lang === "zh" ? "再次確認 PIN" : "Confirm PIN", value: wizConfirmPin, onChange: (e) => setWizConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 6)), className: fieldCls + " text-center text-lg tracking-[0.4em]" }) : null,
          wizPinError && /* @__PURE__ */ React.createElement("p", { className: "text-[12px] text-rose-600 font-semibold text-center" }, wizPinError)
        ),
        primaryBtn(lang === "zh" ? (wizPin ? "儲存 PIN 並繼續" : "繼續") : (wizPin ? "Save PIN & continue" : "Continue"), { type: "submit" }),
        /* @__PURE__ */ React.createElement("button", { type: "button", onClick: skipPin, className: "w-full text-[12px] text-slate-500 py-2 underline" }, lang === "zh" ? "略過 PIN 設定" : "Skip PIN setup")
      ),

step === "wizard_member" && /* @__PURE__ */ React.createElement("form", { onSubmit: handleMemberContinue, className: "space-y-4" },
        backBtn("wizard_pin"),
        /* @__PURE__ */ React.createElement("div", { className: "rounded-2xl bg-emerald-50 border border-emerald-100 px-4 py-3" },
          /* @__PURE__ */ React.createElement("p", { className: "text-[13px] font-semibold text-emerald-800" }, lang === "zh" ? "可選：新增其他家庭成員" : "Optional: add other family members"),
          /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 mt-1" }, lang === "zh" ? "可略過，稍後在設定新增。可連續新增多位。" : "Skip anytime. You can add multiple members here.")
        ),
        createdMembers.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2" }, createdMembers.map((m) => /* @__PURE__ */ React.createElement("span", { key: m.id, className: "inline-flex items-center gap-2 bg-white border border-sakura-200 pl-1.5 pr-3 py-1.5 rounded-full text-[12px] font-semibold shadow-sm" }, /* @__PURE__ */ React.createElement("span", { className: `w-8 h-8 rounded-xl ${m.avatarBg} flex items-center justify-center text-base` }, m.avatarEmoji), m.name))),
        /* @__PURE__ */ React.createElement("div", { className: "rounded-[22px] bg-white border border-sakura-100 p-4 space-y-4 shadow-sm" }, memberFields()),
        /* @__PURE__ */ React.createElement("div", { className: "space-y-2.5" },
          wizName.trim() && /* @__PURE__ */ React.createElement("button", { type: "button", onClick: handleAddAnotherMember, className: "w-full min-h-[48px] rounded-2xl border border-sakura-200 bg-white text-sakura-700 text-[13px] font-semibold" }, lang === "zh" ? "＋ 儲存並再新增一位" : "+ Save & add another"),
          primaryBtn(lang === "zh" ? (wizName.trim() ? "儲存並完成" : "完成設定") : (wizName.trim() ? "Save & finish" : "Finish setup"), { type: "submit" }),
          /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setStep("wizard_complete"), className: "w-full text-[12px] text-slate-500 py-2 underline" }, lang === "zh" ? "略過，稍後再新增" : "Skip — add later")
        )
      ),

      step === "wizard_complete" && /* @__PURE__ */ React.createElement("div", { className: "space-y-5 text-center py-4" },
        /* @__PURE__ */ React.createElement("div", { className: "w-20 h-20 rounded-[28px] bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto text-4xl shadow-sm" }, "✓"),
        /* @__PURE__ */ React.createElement("div", null,
          /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-xl tracking-tight" }, lang === "zh" ? "設定完成" : "You're all set"),
          /* @__PURE__ */ React.createElement("p", { className: "text-[13px] text-slate-600 mt-2 leading-relaxed px-2" }, lang === "zh" ? "家庭健康檔案已準備好。可以開始記錄體溫、症狀與用藥。" : "Your family profiles are ready. Start logging vitals, symptoms, and medicines.")
        ),
        /* @__PURE__ */ React.createElement("div", { className: "rounded-[22px] bg-white border border-sakura-100 p-4 text-left space-y-3 shadow-sm" },
          /* @__PURE__ */ React.createElement("p", { className: "text-[12px] font-bold text-sakura-700" }, lang === "zh" ? `已建立 ${createdMembers.length} 位成員` : `${createdMembers.length} member(s) created`),
          /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2" }, createdMembers.map((m) => /* @__PURE__ */ React.createElement("span", { key: m.id, className: "inline-flex items-center gap-2 bg-[#FAF5EB] border border-sakura-100 pl-1.5 pr-3 py-1.5 rounded-full text-[12px] font-semibold" }, /* @__PURE__ */ React.createElement("span", { className: `w-8 h-8 rounded-xl ${m.avatarBg} flex items-center justify-center text-base` }, m.avatarEmoji), m.name))),
          /* @__PURE__ */ React.createElement("p", { className: "text-[11px] text-slate-500 pt-1 border-t border-sakura-50" }, wizPinSaved ? (lang === "zh" ? "🔒 已啟用 6 位 PIN" : "🔒 6-digit PIN enabled") : (lang === "zh" ? "🔓 未設定 PIN" : "🔓 No PIN set"))
        ),
        primaryBtn(lang === "zh" ? "開始使用並觀看導覽" : "Start with tutorial", { onClick: () => finishOnboard(true) }),
        /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => finishOnboard(false), className: "w-full text-[12px] text-slate-500 py-2 underline" }, lang === "zh" ? "略過導覽，進入主頁" : "Skip tutorial — go to dashboard")
      ),

      step === "returning" && /* @__PURE__ */ React.createElement("div", { className: "space-y-3" },
        backBtn("welcome"),
        /* @__PURE__ */ React.createElement("p", { className: "text-[13px] text-slate-600 leading-relaxed" }, lang === "zh" ? "從 JSON 備份還原，或重設應用。" : "Restore from a JSON backup, or reset the app."),
        primaryBtn(t.onboardRecover, { onClick: () => onOpenImport && onOpenImport() }),
        securityPin && /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onClearPin && onClearPin(), className: "w-full min-h-[48px] rounded-2xl bg-white border border-sakura-200 text-slate-700 text-[14px] font-semibold" }, t.onboardForgotPin),
        /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => { onStartFresh && onStartFresh(); finishOnboard(false); }, className: "neo-btn neo-btn-danger w-full min-h-[48px] rounded-2xl text-[14px] font-semibold" }, t.onboardStartFresh)
      )
    )
  ));
}


class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return /* @__PURE__ */ React.createElement("div", { className: "p-8 max-w-sm mx-auto my-12 bg-white border border-sakura-200 rounded-2xl text-center space-y-4 shadow-sm" }, /* @__PURE__ */ React.createElement("div", { className: "w-12 h-12 bg-sakura-100 text-sakura-500 rounded-full flex items-center justify-center mx-auto" }, /* @__PURE__ */ React.createElement(Icon, { name: "AlertTriangle", className: "w-6 h-6" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-slate-900 text-base" }, "Application Notice"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-500 mt-1" }, "An unexpected error occurred. Click reload to refresh smoothly.")), /* @__PURE__ */ React.createElement(
        "button",
        {
          onClick: () => window.location.reload(),
          className: "bg-slate-900 text-white font-semibold text-xs px-4 py-2 rounded-xl"
        },
        "Reload App"
      ));
    }
    return this.props.children;
  }
}
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  /* @__PURE__ */ React.createElement(ErrorBoundary, null, /* @__PURE__ */ React.createElement(App, null))
);
