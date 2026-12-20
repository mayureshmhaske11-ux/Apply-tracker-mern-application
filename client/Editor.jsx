import React, { useEffect, useRef, useState } from "react";
import { stages, validate } from "./shared";

export default function Editor({ item, save, close }) {
  const dialog = useRef(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const problem = validate(data);
    if (problem) return setError(problem);
    setBusy(true);
    try {
      await save(data);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form onSubmit={submit}>
        <h2 id="title">{item._id ? "Edit" : "Add"} application</h2>
        <label>
          Company
          <input
            name="company"
            defaultValue={item.company}
            required
            maxLength={80}
          />
        </label>
        <label>
          Role
          <input
            name="role"
            defaultValue={item.role}
            required
            maxLength={100}
          />
        </label>
        <label>
          Status
          <select name="status" defaultValue={item.status}>
            {stages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Next action date (optional)
          <input type="date" name="nextDate" defaultValue={item.nextDate} />
        </label>
        <label>
          Notes
          <textarea
            name="notes"
            defaultValue={item.notes}
            maxLength={500}
            placeholder="Interview details or follow-up plan"
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <section>
          <button type="button" disabled={busy} onClick={close}>
            Cancel
          </button>
          <button disabled={busy} className="primary">
            {busy ? "Saving…" : "Save application"}
          </button>
        </section>
      </form>
    </dialog>
  );
}
