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
