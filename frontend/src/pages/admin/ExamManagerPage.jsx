import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { fetchQuestions, fetchSubjects, request } from "../../services/questionBankApi";
import { fetchAdminStudents } from "../../services/adminStudentsApi";

const toIso = (value) => (value ? new Date(value).toISOString() : null);
const asList = (data) => (Array.isArray(data) ? data : data?.items || []);

export function Modal({ title, onClose, children }) {
  return (
    <div className="admin-modal-backdrop">
      <section className="admin-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="admin-modal-header">
          <h2>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog"><X size={21} /></button>
        </div>
        <div className="admin-modal-body">{children}</div>
      </section>
    </div>
  );
}

function CreateForm({ mode, noun, onClose, onCreated }) {
  const [form, setForm] = useState({ title: "", subjectId: "", accessMode: "public", institutionId: "", minutes: 30, attempts: mode === "practice" ? 5 : 1, release: "immediately", startsAt: "", endsAt: "" });
  const [lists, setLists] = useState({ subjects: [], institutions: [] });
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([fetchSubjects(), request("/admin/institutions")])
      .then(([subjects, institutions]) => setLists({ subjects, institutions: asList(institutions.data) }))
      .catch((e) => setError(e.message));
  }, []);

  const field = (key, label, type = "text") => (
    <label className="admin-form-field">{label}
      <input type={type} min={type === "number" ? 1 : undefined} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );
  const select = (key, label, options) => (
    <label className="admin-form-field">{label}
      <select value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const { data } = await request("/exams", {
        method: "POST",
        body: {
          title: form.title,
          subjectId: form.subjectId || null,
          examMode: mode,
          accessMode: form.accessMode,
          institutionId: form.accessMode === "institution_code" ? form.institutionId || null : null,
          durationSeconds: Math.round(Number(form.minutes) * 60),
          attemptLimit: Number(form.attempts),
          resultReleaseMode: form.release,
          startsAt: toIso(form.startsAt),
          endsAt: toIso(form.endsAt),
          shuffleQuestions: true,
          shuffleOptions: true,
        },
      });
      onCreated(data.id);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <Modal title={`Create ${noun}`} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="admin-form-grid">
          {field("title", "Title (3+ characters)")}
          {select("subjectId", "Subject", [["", "Any subject"], ...lists.subjects.map((s) => [s.id, s.name])])}
          {field("minutes", "Duration (minutes)", "number")}
          {field("attempts", "Attempts allowed", "number")}
          {select("accessMode", "Who can take it", [["public", "Everyone"], ["institution_code", "One institution"], ["assigned", "Selected students"]])}
          {form.accessMode === "institution_code" && select("institutionId", "Institution", [["", "Choose"], ...lists.institutions.map((i) => [i.id, i.name])])}
          {select("release", "Show results", [["immediately", "Immediately"], ["after_exam_end", "After end time"], ["manual", "Manually"]])}
          {field("startsAt", "Starts (optional)", "datetime-local")}
          {field("endsAt", "Ends (optional)", "datetime-local")}
        </div>
        {error && <p className="admin-form-help" role="alert">{error}</p>}
        <button type="submit" className="admin-primary-button">Save draft</button>
      </form>
    </Modal>
  );
}

function ManageExam({ examId, onClose, onChanged }) {
  const [exam, setExam] = useState(null);
  const [bank, setBank] = useState([]);
  const [students, setStudents] = useState([]);
  const [picked, setPicked] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    request(`/exams/${examId}`)
      .then(async ({ data }) => {
        const questions = await fetchQuestions({ subjectId: data.subject_id, search, limit: 50 });
        const people = data.access_mode === "assigned" ? asList(await fetchAdminStudents({ limit: 100 })) : [];
        if (!active) return;
        setExam(data);
        setBank(questions.data);
        setStudents(people);
      })
      .catch((e) => active && setMessage(e.message));
    return () => { active = false; };
  }, [examId, search, version]);

  const act = async (path, method = "POST", body) => {
    setMessage("");
    try {
      await request(`/exams/${examId}${path}`, { method, body });
      setVersion((v) => v + 1);
      onChanged();
    } catch (e) {
      setMessage(e.message);
    }
  };

  if (!exam) return <Modal title="Loading…" onClose={onClose}><p>{message}</p></Modal>;
  const draft = exam.status === "draft";
  const attached = new Set(exam.questions.map((q) => q.question_id));

  return (
    <Modal title={`${exam.title} (${exam.status})`} onClose={onClose}>
      {message && <p className="admin-form-help" role="alert">{message}</p>}
      <h3>Questions ({exam.questions.length})</h3>
      {exam.questions.map((q) => (
        <p key={q.exam_question_id}>{q.question_text}{" "}
          {draft && <button type="button" className="admin-secondary-button" onClick={() => act(`/questions/${q.exam_question_id}`, "DELETE")}>Remove</button>}
        </p>
      ))}
      {draft && <>
        <h3>Add from question bank</h3>
        <label className="admin-search-field"><input value={search} placeholder="Search questions..." onChange={(e) => setSearch(e.target.value)} /></label>
        {bank.filter((q) => !attached.has(q.id)).map((q) => (
          <p key={q.id}>{q.question_text}{" "}
            <button type="button" className="admin-secondary-button" onClick={() => act("/questions/bank", "POST", { questionId: q.id })}>Add</button>
          </p>
        ))}
      </>}
      {exam.access_mode === "assigned" && <>
        <h3>Assigned students ({exam.assignments.length})</h3>
        <p className="admin-form-help">{exam.assignments.map((a) => a.full_name).join(", ") || "None yet"}</p>
        {exam.status !== "archived" && <>
          <select multiple size={6} value={picked} onChange={(e) => setPicked([...e.target.selectedOptions].map((o) => o.value))}>
            {students.map((s) => <option key={s.id || s.studentId} value={s.id || s.studentId}>{s.fullName || s.full_name || s.name} · {s.email}</option>)}
          </select>
          <button type="button" className="admin-secondary-button" disabled={!picked.length} onClick={() => act("/assignments", "POST", { studentIds: picked })}>Assign selected</button>
        </>}
      </>}
      <div className="admin-modal-footer">
        {draft && <button type="button" className="admin-primary-button" onClick={() => act("/publish")}>Publish</button>}
        {exam.status !== "archived" && <button type="button" className="admin-secondary-button" onClick={() => window.confirm("Archive this? Students will no longer see it.") && act("/archive")}>Archive</button>}
      </div>
    </Modal>
  );
}

export default function ExamManagerPage({ mode, hero }) {
  const noun = mode === "practice" ? "Quiz" : "Exam";
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState({ items: [], totalPages: 1, note: "Loading…" });
  const [dialog, setDialog] = useState(null);

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams({ examMode: mode, page, limit: 10, ...(search.trim() && { search: search.trim() }) });
    request(`/exams?${query}`)
      .then(({ data, pagination }) => active && setResult({ items: asList(data), totalPages: Math.max(1, pagination.totalPages), note: "Nothing here yet" }))
      .catch((e) => active && setResult({ items: [], totalPages: 1, note: e.message }));
    return () => { active = false; };
  }, [mode, search, page, version]);

  const reload = () => setVersion((v) => v + 1);

  return (
    <div className="admin-page-stack">
      {hero}
      <div className="admin-toolbar">
        <label className="admin-search-field"><input value={search} placeholder="Search by title..." onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></label>
        <button type="button" className="admin-primary-button" onClick={() => setDialog({ create: true })}>Create {noun}</button>
      </div>
      <section className="admin-panel admin-table-panel">
        <div className="admin-table-wrap">
          <table className="admin-data-table">
            <thead><tr><th>Title</th><th>Subject</th><th>Duration</th><th>Questions</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {result.items.map((exam) => (
                <tr key={exam.id}>
                  <td>{exam.title}</td>
                  <td>{exam.subject_name || "Any"}</td>
                  <td>{Math.round(exam.duration_seconds / 60)} min</td>
                  <td>{exam.question_count}</td>
                  <td><span className={`admin-status ${exam.status === "published" ? "green" : "muted"}`}><i />{exam.status}</span></td>
                  <td><button type="button" className="admin-secondary-button" onClick={() => setDialog({ id: exam.id })}>Manage</button></td>
                </tr>
              ))}
              {!result.items.length && <tr><td colSpan={6} className="admin-empty-cell">{result.note}</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="admin-pagination">
          <span>Page {page} of {result.totalPages}</span>
          <div>
            <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>‹</button>
            <button type="button" disabled={page >= result.totalPages} onClick={() => setPage(page + 1)}>›</button>
          </div>
        </div>
      </section>
      {dialog?.create && <CreateForm mode={mode} noun={noun} onClose={() => setDialog(null)} onCreated={(id) => { setDialog({ id }); reload(); }} />}
      {dialog?.id && <ManageExam examId={dialog.id} onClose={() => setDialog(null)} onChanged={reload} />}
    </div>
  );
}
