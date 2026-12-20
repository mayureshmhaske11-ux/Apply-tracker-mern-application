import express from "express";
import { fileURLToPath } from "node:url";
import { validate } from "../client/shared.js";

function checkBody(req, res, next) {
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });
  const { company, role, status, notes, nextDate } = req.body;
  req.application = {
    company: company.trim(),
    role: role.trim(),
    status,
    notes: notes.trim(),
    nextDate,
  };
  next();
}

export function createApp(store, demo = false) {
  const app = express();
  app.use(express.json({ limit: "12kb" }));
  app.use(
    express.static(fileURLToPath(new URL("../client/dist/", import.meta.url))),
  );
  const path = "/api/applications";
  app.param("id", (req, res, next, id) => {
    if (!/^[a-f0-9]{24}$/.test(id))
      return res.status(400).json({ error: "Invalid application ID." });
    next();
  });
  app.get(path, async (req, res) =>
    res.json({ items: await store.list(), demo }),
  );
  app.post(path, checkBody, async (req, res) =>
    res.status(201).json(await store.add(req.application)),
  );
  app.put(path + "/:id", checkBody, async (req, res, next) => {
    const item = await store.update(req.params.id, req.application);
    if (!item) return next();
    res.json(item);
  });
  app.delete(path + "/:id", async (req, res, next) => {
    if (!(await store.remove(req.params.id))) return next();
    res.sendStatus(204);
  });
  app.use((req, res) => res.status(404).json({ error: "Resource not found." }));
  app.use((err, req, res, next) => {
    if (err.status === 413)
      return res.status(413).json({ error: "Request too large." });
    if (err.status === 400)
      return res.status(400).json({ error: "Invalid JSON." });
    console.error(err.name);
    res
      .status(500)
      .json({ error: "Could not complete the request. Please retry." });
  });
  return app;
}
