import mongoose from "mongoose";
import { createApp } from "./app.js";
import { memoryStore, mongoStore } from "./store.js";
import { localDay } from "../client/shared.js";

const demo = process.argv.includes("--demo");
const store = demo ? memoryStore() : mongoStore;
if (demo) {
  const sample = [
    ["Pixel Grove", "UI Developer", "Rejected", null],
    ["Orbit Labs", "React Intern", "Applied", 4],
    ["Finch Studio", "Web Developer", "Selected", null],
    ["Amber Data", "Backend Intern", "Shortlisted", 1],
    ["Northline", "Java Developer", "Applied", 0],
    ["Bluepeak", "Software Engineer Intern", "Interview", 2],
  ];
  for (const [company, role, status, offset] of sample) {
    const nextDate =
      offset === null ? "" : localDay(new Date(Date.now() + offset * 86400000));
    store.add({ company, role, status, nextDate, notes: "" });
  }
} else {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/applytrack",
      { serverSelectionTimeoutMS: 6000 },
    );
  } catch {
    console.error(
      "MongoDB connection failed. Check your local service or MONGODB_URI in .env.",
    );
    process.exit(1);
  }
}
const port = Number(process.env.PORT || 3000);
createApp(store, demo).listen(port, "127.0.0.1", () =>
  console.log("ApplyTrack at http://127.0.0.1:" + port),
);
