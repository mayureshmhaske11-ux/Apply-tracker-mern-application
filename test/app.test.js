import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import mongoose from "mongoose";
import { createApp } from "../server/app.js";
import { memoryStore, mongoStore } from "../server/store.js";
import { isDue, sortApplications, validate } from "../client/shared.js";

const sample = {
  company: " Test Co ",
  role: "Developer",
  notes: "",
  status: "Applied",
  nextDate: "2026-12-18",
};
test("sorting preserves ties, undated order and the original recency order", () => {
  const rows = Object.freeze([
    { company: "Beta", nextDate: "" },
    { company: "alpha", nextDate: "2026-12-20" },
    { company: "Zulu", nextDate: "2026-11-30" },
    { company: "Alpha", nextDate: "2026-11-30" },
    { company: "Delta" },
  ].map((row) => Object.freeze(row)));
  const order = (mode) => sortApplications(rows, mode).map((row) => rows.indexOf(row));
  assert.deepEqual(order("companyAsc"), [1, 3, 0, 4, 2]);
  assert.deepEqual(order("companyDesc"), [2, 4, 0, 1, 3]);
  assert.deepEqual(order("earliest"), [2, 3, 1, 0, 4]);
  assert.deepEqual(order("latest"), [1, 2, 3, 0, 4]);
  assert.deepEqual(order("recent"), [0, 1, 2, 3, 4]);
});

test("sorting works on filtered and empty results", () => {
  const earlier = { ...sample, nextDate: "2026-12-10" };
  const rows = [sample, { ...sample, status: "Selected" }, earlier];
  const due = rows.filter((row) => isDue(row, "2026-12-18"));
  assert.deepEqual(sortApplications(due, "earliest"), [earlier, sample]);
  assert.deepEqual(due, [sample, earlier]);
  assert.deepEqual(sortApplications([], "companyAsc"), []);
});

test("dates, required fields and allowed statuses", () => {
  assert.equal(validate(sample), "");
  for (const bad of [
    { company: "  " },
    { role: null },
    { notes: "a".repeat(501) },
    { status: "unknown" },
    { nextDate: "2026-02-29" },
  ])
    assert.ok(validate({ ...sample, ...bad }));
});
test("due includes today and excludes closed applications", () => {
  for (const day of ["2026-12-18", "2026-12-19"]) assert.ok(isDue(sample, day));
  assert.ok(!isDue(sample, "2026-12-17"));
  assert.ok(!isDue({ ...sample, status: "Selected" }, "2026-12-19"));
});
async function workflow(t, store) {
  const server = createApp(store).listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const url = "http://127.0.0.1:" + server.address().port + "/api/applications";
  const call = (method, id = "", body) =>
    fetch(url + id, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  assert.equal((await call("POST", "", {})).status, 400);
  assert.equal((await call("DELETE", "/bad")).status, 400);
  const created = await call("POST", "", sample);
  assert.equal(created.status, 201);
  const row = await created.json();
  assert.equal(row.company, "Test Co");
  const path = "/" + row._id;
  assert.equal(
    (await call("PUT", path, { ...sample, status: "Interview" })).status,
    200,
  );
  const list = await (await call("GET")).json();
  assert.equal(list.items[0].status, "Interview");
  assert.equal((await call("DELETE", path)).status, 204);
  assert.equal((await call("DELETE", path)).status, 404);
  assert.deepEqual((await (await call("GET")).json()).items, []);
}
test("HTTP workflow in demo store", (t) => workflow(t, memoryStore()));
test(
  "MongoDB HTTP workflow",
  { skip: !process.env.TEST_MONGODB_URI },
  async (t) => {
    const dbName =
      "applytrack_test_" + new mongoose.Types.ObjectId().toString();
    await mongoose.connect(process.env.TEST_MONGODB_URI, {
      dbName,
      serverSelectionTimeoutMS: 5000,
    });
    t.after(async () => {
      try {
        await mongoose.connection.dropDatabase();
      } finally {
        await mongoose.disconnect();
      }
    });
    await workflow(t, mongoStore);
  },
);
