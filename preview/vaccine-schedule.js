/**
 * FamCare vaccine due dates from DOB (simplified HK childhood schedule skeleton).
 * Status: due | overdue | done — always pair with icon+label in UI.
 */
(function (global) {
  "use strict";

  /** months after DOB → schedule items (simplified educational template, not official advice) */
  const SCHEDULE_TEMPLATE = [
    { id: "bcg", months: 0, zh: "卡介苗 (BCG)", en: "BCG" },
    { id: "hepb_1", months: 0, zh: "乙型肝炎 (第1劑)", en: "Hepatitis B (1st)" },
    { id: "hepb_2", months: 1, zh: "乙型肝炎 (第2劑)", en: "Hepatitis B (2nd)" },
    { id: "dtap_1", months: 2, zh: "白喉破傷風百日咳 (第1劑)", en: "DTaP (1st)" },
    { id: "dtap_2", months: 4, zh: "白喉破傷風百日咳 (第2劑)", en: "DTaP (2nd)" },
    { id: "dtap_3", months: 6, zh: "白喉破傷風百日咳 (第3劑)", en: "DTaP (3rd)" },
    { id: "mmr_1", months: 12, zh: "麻疹腮腺炎德國麻疹 (第1劑)", en: "MMR (1st)" },
    { id: "var_1", months: 12, zh: "水痘 (第1劑)", en: "Varicella (1st)" },
    { id: "mmr_2", months: 18, zh: "麻疹腮腺炎德國麻疹 (第2劑)", en: "MMR (2nd)" }
  ];

  function parseDob(dob) {
    if (!dob) return null;
    const s = String(dob).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    const [y, m, d] = s.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    if (isNaN(dt.getTime())) return null;
    return dt;
  }

  function addMonths(date, months) {
    const d = new Date(date.getTime());
    d.setMonth(d.getMonth() + months);
    return d;
  }

  function ymd(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  /**
   * @param {string} dob YYYY-MM-DD
   * @param {Array<{id,vaccineId,date,status}>} recorded vaccines from store
   * @param {Date} [now]
   */
  function buildSchedule(dob, recorded, now) {
    const birth = parseDob(dob);
    if (!birth) return [];
    const today = startOfDay(now || new Date());
    const byKey = {};
    (recorded || []).forEach((r) => {
      if (!r) return;
      const key = r.scheduleId || r.vaccineId || r.id;
      if (key) byKey[key] = r;
    });

    return SCHEDULE_TEMPLATE.map((item) => {
      const dueDate = addMonths(birth, item.months);
      const dueStr = ymd(dueDate);
      const rec = byKey[item.id];
      let status = "due";
      if (rec && (rec.status === "done" || rec.date || rec.givenAt)) {
        status = "done";
      } else if (startOfDay(dueDate) < today) {
        status = "overdue";
      } else {
        status = "due";
      }
      return {
        id: item.id,
        nameZh: item.zh,
        nameEn: item.en,
        dueDate: dueStr,
        status,
        recordedAt: rec && (rec.date || rec.givenAt) || null
      };
    });
  }

  function statusMeta(status, lang) {
    const zh = lang === "zh";
    if (status === "done") {
      return { status, label: zh ? "已完成" : "Done", icon: "CheckCircle2", badgeClass: "is-done" };
    }
    if (status === "overdue") {
      return { status, label: zh ? "已過期" : "Overdue", icon: "AlertTriangle", badgeClass: "is-overdue" };
    }
    return { status, label: zh ? "到期" : "Due", icon: "Clock", badgeClass: "is-due-now" };
  }

  global.FamCareVaccine = {
    SCHEDULE_TEMPLATE,
    buildSchedule,
    statusMeta,
    parseDob
  };
})(typeof window !== "undefined" ? window : globalThis);
