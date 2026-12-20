import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { isDue, localDay, sortApplications, stages } from "./shared";
import Editor from "./Editor";
import "./style.css";

async function request(method = "GET", id = "", data) {
  const response = await fetch("/api/applications" + (id ? "/" + id : ""), {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (response.status === 204) return;
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [demo, setDemo] = useState(false);
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("");
  const [dueOnly, setDueOnly] = useState(false);
  const [sortMode, setSortMode] = useState("recent");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [today, setToday] = useState(localDay);
  async function load() {
    setError("");
    setLoading(true);
    try {
      const result = await request();
      setItems(result.items);
      setDemo(result.demo);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
    const timer = setInterval(() => setToday(localDay()), 60000);
    return () => clearInterval(timer);
  }, []);
  function reset() {
    setQuery("");
    setStage("");
    setDueOnly(false);
  }
  async function save(data) {
    const id = editing._id;
    const row = await request(id ? "PUT" : "POST", id, data);
    setItems((old) => [row, ...old.filter((x) => x._id !== id)]);
    setEditing(null);
    reset();
    setError("");
  }
  async function remove(item) {
    if (!confirm("Delete the application for " + item.company + "?")) return;
    setBusy(true);
    try {
      await request("DELETE", item._id);
      setItems((old) => old.filter((x) => x._id !== item._id));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const filtered = items.filter(
    (x) =>
      (!stage || x.status === stage) &&
      (!dueOnly || isDue(x, today)) &&
      (x.company + " " + x.role)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const visible = sortApplications(filtered, sortMode);
  const stats = [
    ["Total applications", items.length],
    ["Interviews", items.filter((x) => x.status === "Interview").length],
    ["Selected", items.filter((x) => x.status === "Selected").length],
    ["Actions due", items.filter((x) => isDue(x, today)).length],
  ];
  return (
    <>
      <header>
        <nav>
          <strong>
            <i>✓</i> ApplyTrack
          </strong>
        </nav>
      </header>
      <main>
        <section>
          <div>
            <h1>Job applications</h1>
            <span>Track your progress and plan your next move.</span>
          </div>
          <button
            className="primary"
            disabled={loading || busy}
            onClick={() => setEditing({})}
          >
            ＋ Add application
          </button>
        </section>
        <div className="stats">
          {stats.map(([label, n]) => (
            <article key={label}>
              {label}
              <b>{loading ? "–" : n}</b>
            </article>
          ))}
        </div>
        <div className="panel">
          <div className="filters">
            <input
              type="search"
              aria-label="Search"
              placeholder="Search company or role"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              aria-label="Filter by status"
              value={stage}
              onChange={(e) => setStage(e.target.value)}
            >
              <option value="">All statuses</option>
              {stages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button aria-pressed={dueOnly} onClick={() => setDueOnly(!dueOnly)}>
              Due only
            </button>
            <select
              className="sort"
              aria-label="Sort applications"
              value={sortMode}
              onChange={(event) => setSortMode(event.target.value)}
            >
              <option value="recent">Recently Updated</option>
              <option value="companyAsc">Company Name (A-Z)</option>
              <option value="companyDesc">Company Name (Z-A)</option>
              <option value="earliest">Next Action Date (Earliest First)</option>
              <option value="latest">Next Action Date (Latest First)</option>
            </select>
          </div>
          {error && (
            <p role="alert">
              {error} <button onClick={load}>Reload</button>
            </p>
          )}
          <div className="row heading">
            <span>Company & role</span>
            <span>Status</span>
            <span>Next action</span>
            <span>Manage</span>
          </div>
          {loading ? (
            <p>Loading applications…</p>
          ) : visible.length === 0 && !error ? (
            <p>
              {items.length ? (
                <>
                  No matches. <button onClick={reset}>Clear filters</button>
                </>
              ) : (
                "Add your first application to get started."
              )}
            </p>
          ) : (
            visible.map((item) => (
              <div className="row" key={item._id}>
                <div className="company">
                  <i>{item.company.slice(0, 1).toUpperCase()}</i>
                  <div>
                    <strong>{item.company}</strong>
                    <small>{item.role}</small>
                  </div>
                </div>
                <div>
                  <em className={item.status}>{item.status}</em>
                </div>
                <span className={isDue(item, today) ? "due" : ""}>
                  {["Selected", "Rejected"].includes(item.status)
                    ? "Closed"
                    : item.nextDate === today
                      ? "Today"
                      : item.nextDate
                        ? new Date(item.nextDate + "T12:00").toLocaleDateString(
                            "en-GB",
                            { day: "numeric", month: "short", year: "numeric" },
                          )
                        : "Unscheduled"}
                </span>
                <div>
                  <button disabled={busy} onClick={() => setEditing(item)}>
                    Edit
                  </button>{" "}
                  <button
                    disabled={busy}
                    className="delete"
                    onClick={() => remove(item)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
      {editing && (
        <Editor item={editing} save={save} close={() => setEditing(null)} />
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
