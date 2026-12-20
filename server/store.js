import mongoose from "mongoose";
import { stages } from "../client/shared.js";

const schema = new mongoose.Schema(
  {
    company: { type: String, required: true, maxlength: 80 },
    role: { type: String, required: true, maxlength: 100 },
    status: { type: String, enum: stages, required: true },
    nextDate: String,
    notes: { type: String, maxlength: 500 },
  },
  { timestamps: true, versionKey: false },
);

export const Application = mongoose.model("Application", schema);

export const mongoStore = {
  list: () => Application.find().sort({ updatedAt: -1 }).lean(),
  add: (data) => Application.create(data),
  update: (id, data) =>
    Application.findByIdAndUpdate(id, data, { new: true, runValidators: true }),
  remove: (id) => Application.findByIdAndDelete(id),
};

// Explicit demo mode only. Restarting the process clears this collection.
export function memoryStore() {
  const rows = new Map();
  return {
    list: () => Array.from(rows.values()).reverse(),
    add(data) {
      const row = { ...data, _id: new mongoose.Types.ObjectId().toString() };
      rows.set(row._id, row);
      return row;
    },
    update(id, data) {
      if (!rows.delete(id)) return null;
      rows.set(id, { ...data, _id: id });
      return rows.get(id);
    },
    remove: (id) => rows.delete(id),
  };
}
