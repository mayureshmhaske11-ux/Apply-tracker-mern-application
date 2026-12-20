export const stages = [
  "Applied",
  "Shortlisted",
  "Interview",
  "Selected",
  "Rejected",
];

export function localDay(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function isDue(item, today) {
  return Boolean(
    item.nextDate &&
    item.nextDate <= today &&
    !["Selected", "Rejected"].includes(item.status),
  );
}

const companyOrder = new Intl.Collator(undefined, { sensitivity: "accent" });

export function sortApplications(rows, mode) {
  if (mode === "companyAsc" || mode === "companyDesc") {
    const direction = mode === "companyAsc" ? 1 : -1;
    return [...rows].sort(
      (a, b) => direction * companyOrder.compare(a.company, b.company),
    );
  }
  if (mode === "earliest" || mode === "latest") {
    const direction = mode === "earliest" ? 1 : -1;
    return [...rows].sort((a, b) => {
      if (!a.nextDate || !b.nextDate)
        return Number(Boolean(b.nextDate)) - Number(Boolean(a.nextDate));
      return direction * a.nextDate.localeCompare(b.nextDate);
    });
  }
  // The stores already return the most recently updated rows first.
  return rows;
}

export function validate(data) {
  if (!data || typeof data !== "object") return "Provide an application.";
  for (const [field, limit] of Object.entries({
    company: 80,
    role: 100,
    notes: 500,
  })) {
    const value = data[field];
    if (
      typeof value !== "string" ||
      value.length > limit ||
      (field !== "notes" && !value.trim())
    )
      return "Check " + field + " (maximum " + limit + " characters).";
  }
  if (!stages.includes(data.status)) return "Choose a valid status.";
  const day = data.nextDate;
  if (day !== "") {
    if (
      typeof day !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
      !Number.isFinite(Date.parse(day)) ||
      new Date(day).toISOString().slice(0, 10) !== day
    )
      return "Choose a valid next action date.";
  }
  return "";
}
