import { useEffect, useState } from "react";
import {
  Archive, ChevronDown, ChevronLeft, ChevronRight, CircleAlert, CircleHelp, Eye,
  Layers, Pencil, Plus, Save, Search, ShieldCheck, Tags, X,
} from "lucide-react";
import {
  archiveQuestion, createSubject, createTopic, fetchQuestion, fetchQuestions,
  fetchSubjects, fetchTopics, saveQuestion,
} from "../../services/questionBankApi";

const PAGE_SIZE = 10;
const KEYS = ["A", "B", "C", "D"];
const DIFFICULTIES = ["easy", "medium", "hard"];
const EMPTY_FILTERS = { search: "", subjectId: "", topicId: "", difficulty: "", status: "active" };

const capitalize = (value) => value.charAt(0).toUpperCase() + value.slice(1);

// Topics of the chosen subject; reloads when `version` changes.
function useTopics(subjectId, version = 0) {
  const [result, setResult] = useState({ subjectId: "", topics: [] });
  useEffect(() => {
    if (!subjectId) return undefined;
    let active = true;
    fetchTopics(subjectId)
      .then((topics) => active && setResult({ subjectId, topics }))
      .catch(() => active && setResult({ subjectId, topics: [] }));
    return () => { active = false; };
  }, [subjectId, version]);
  return result.subjectId === subjectId ? result.topics : [];
}

function Select({ label, value, onChange, options, disabled }) {
  return (
    <label className="admin-select-filter">
      <span className="sr-only">{label}</span>
      <select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
        {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
      <ChevronDown size={16} />
    </label>
  );
}

function Modal({ title, onClose, children, footer }) {
  return (
    <div className="admin-modal-backdrop" role="presentation">
      <section className="admin-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="admin-modal-header">
          <div><span className="admin-modal-eyebrow">CHAMPION ARENA · ADMIN</span><h2>{title}</h2></div>
          <button type="button" onClick={onClose} aria-label="Close dialog"><X size={21} /></button>
        </div>
        <div className="admin-modal-body">{children}</div>
        <div className="admin-modal-footer">{footer}</div>
      </section>
    </div>
  );
}

function QuestionForm({ question, readOnly, subjects, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    questionText: question?.question_text || "",
    explanation: question?.explanation || "",
    subjectId: question?.subject_id || "",
    topicId: question?.topic_id || "",
    difficulty: question?.difficulty || "medium",
    options: KEYS.map((key) => question?.options.find((o) => o.key === key)?.text || ""),
    correct: question?.options.find((o) => o.isCorrect)?.key || "A",
  }));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const topics = useTopics(form.subjectId);
  const update = (changes) => setForm((current) => ({ ...current, ...changes }));

  const submit = async () => {
    if (!form.questionText.trim() || form.options.some((text) => !text.trim())) {
      setError("Enter the question and all four options.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await saveQuestion(question?.id, {
        questionText: form.questionText,
        explanation: form.explanation.trim() || null,
        subjectId: form.subjectId || null,
        topicId: form.topicId || null,
        difficulty: form.difficulty,
        options: KEYS.map((key, i) => ({ key, text: form.options[i], isCorrect: form.correct === key })),
      });
      onSaved(question ? "Question updated." : "Question added.");
    } catch (requestError) {
      setError(requestError.message);
      setSaving(false);
    }
  };

  const title = readOnly ? "Question Details" : question ? "Edit Question" : "Add Single-Correct MCQ";
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={<>
        <button type="button" className="admin-secondary-button" onClick={onClose}>{readOnly ? "Close" : "Cancel"}</button>
        {!readOnly && <button type="button" className="admin-primary-button" disabled={saving} onClick={submit}><Save size={18} /><span>{saving ? "Saving…" : "Save Question"}</span></button>}
      </>}
    >
      <div className="admin-form-grid">
        <label className="admin-form-field full-width">Question Text
          <textarea rows={3} readOnly={readOnly} value={form.questionText} onChange={(e) => update({ questionText: e.target.value })} />
        </label>
        <label className="admin-form-field">Subject
          <select disabled={readOnly} value={form.subjectId} onChange={(e) => update({ subjectId: e.target.value, topicId: "" })}>
            <option value="">No subject</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label className="admin-form-field">Topic
          <select disabled={readOnly || !form.subjectId} value={form.topicId} onChange={(e) => update({ topicId: e.target.value })}>
            <option value="">No topic</option>
            {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        <label className="admin-form-field">Difficulty
          <select disabled={readOnly} value={form.difficulty} onChange={(e) => update({ difficulty: e.target.value })}>
            {DIFFICULTIES.map((d) => <option key={d} value={d}>{capitalize(d)}</option>)}
          </select>
        </label>
      </div>
      <div className="admin-options-editor">
        <strong>Answer Options <small>Exactly four options · choose one correct answer</small></strong>
        {KEYS.map((key, i) => (
          <label key={key}>
            <input type="radio" name="correct-option" aria-label={`Option ${key} is correct`} disabled={readOnly} checked={form.correct === key} onChange={() => update({ correct: key })} />
            <b>{key}</b>
            <input type="text" readOnly={readOnly} placeholder={`Option ${key}`} value={form.options[i]} onChange={(e) => update({ options: form.options.map((text, j) => (j === i ? e.target.value : text)) })} />
          </label>
        ))}
      </div>
      <label className="admin-form-field full-width">Explanation (optional)
        <textarea rows={2} readOnly={readOnly} value={form.explanation} onChange={(e) => update({ explanation: e.target.value })} />
      </label>
      {error && <p className="admin-form-help" role="alert">{error}</p>}
    </Modal>
  );
}

function SubjectsDialog({ subjects, onClose, onChanged }) {
  const [subjectName, setSubjectName] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [topicName, setTopicName] = useState("");
  const [version, setVersion] = useState(0);
  const [message, setMessage] = useState("");
  const topics = useTopics(subjectId, version);

  const run = async (action, done) => {
    setMessage("");
    try {
      await action();
      done();
      onChanged();
    } catch (requestError) {
      setMessage(requestError.message);
    }
  };

  const addSubject = () => {
    const name = subjectName.trim();
    if (subjects.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
      setMessage("That subject already exists.");
      return;
    }
    run(() => createSubject(name), () => setSubjectName(""));
  };

  return (
    <Modal title="Subjects & Topics" onClose={onClose} footer={<button type="button" className="admin-secondary-button" onClick={onClose}>Close</button>}>
      <div className="admin-form-grid">
        <label className="admin-form-field">New subject
          <input value={subjectName} placeholder="e.g. DBMS" onChange={(e) => setSubjectName(e.target.value)} />
        </label>
        <button type="button" className="admin-primary-button" disabled={subjectName.trim().length < 2} onClick={addSubject}><Plus size={18} /><span>Add Subject</span></button>
        <label className="admin-form-field full-width">Subject for the new topic
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="">Choose a subject</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.question_count} questions)</option>)}
          </select>
        </label>
        <label className="admin-form-field">New topic
          <input value={topicName} placeholder="e.g. Normalization" onChange={(e) => setTopicName(e.target.value)} />
        </label>
        <button type="button" className="admin-primary-button" disabled={!subjectId || topicName.trim().length < 2} onClick={() => run(() => createTopic(subjectId, topicName), () => { setTopicName(""); setVersion((v) => v + 1); })}><Plus size={18} /><span>Add Topic</span></button>
      </div>
      {subjectId && <p className="admin-form-help">Topics: {topics.map((t) => t.name).join(", ") || "none yet"}</p>}
      {message && <p className="admin-form-help" role="alert">{message}</p>}
    </Modal>
  );
}

export default function QuestionBankPage({ hero, showToast }) {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState({ key: "", items: [], total: 0, totalPages: 1, error: "" });
  const [subjects, setSubjects] = useState([]);
  const [counts, setCounts] = useState(["–", "–", "–", "–"]);
  const [dialog, setDialog] = useState(null);
  const topics = useTopics(filters.subjectId, version);
  const requestKey = JSON.stringify([filters, page, version]);
  const loading = result.key !== requestKey;

  useEffect(() => {
    let active = true;
    // The short delay avoids one request per typed letter.
    const timer = window.setTimeout(() => {
      fetchQuestions({ ...filters, page, limit: PAGE_SIZE })
        .then(({ data, pagination }) => active && setResult({ key: requestKey, items: data, total: pagination.total, totalPages: Math.max(1, pagination.totalPages), error: "" }))
        .catch((error) => active && setResult({ key: requestKey, items: [], total: 0, totalPages: 1, error: error.message }));
    }, 250);
    return () => { active = false; window.clearTimeout(timer); };
  }, [filters, page, requestKey]);

  useEffect(() => {
    let active = true;
    fetchSubjects().then((data) => active && setSubjects(data)).catch(() => {});
    Promise.all(["", ...DIFFICULTIES].map((difficulty) => fetchQuestions({ difficulty, limit: 1 })))
      .then((all) => active && setCounts(all.map((r) => r.pagination.total.toLocaleString("en-IN"))))
      .catch(() => {});
    return () => { active = false; };
  }, [version]);

  const filterBy = (changes) => { setFilters((current) => ({ ...current, ...changes })); setPage(1); };
  const reload = () => setVersion((v) => v + 1);
  const subjectName = (id) => subjects.find((s) => s.id === id)?.name || "—";

  const open = async (type, row) => {
    try {
      setDialog({ type, question: await fetchQuestion(row.id) });
    } catch (error) {
      showToast(error.message);
    }
  };

  const archive = async () => {
    try {
      await archiveQuestion(dialog.question.id);
      showToast("Question archived.");
      setPage(1);
      reload();
    } catch (error) {
      showToast(error.message);
    }
    setDialog(null);
  };

  const stats = [["Active Questions", "purple"], ["Easy", "green"], ["Medium", "gold"], ["Hard", "red"]];

  return (
    <div className="admin-page-stack">
      {hero}
      <section className="admin-stat-grid count-4">
        {stats.map(([title, tone], i) => (
          <article className="admin-stat-card" key={title}>
            <div className={`admin-stat-icon ${tone}`}><Layers size={30} /></div>
            <div className="admin-stat-copy"><strong>{counts[i]}</strong><span>{title}</span></div>
          </article>
        ))}
      </section>
      <div className="admin-toolbar">
        <label className="admin-search-field"><Search size={18} /><input value={filters.search} placeholder="Search question text..." onChange={(e) => filterBy({ search: e.target.value })} /></label>
        <Select label="Subject" value={filters.subjectId} onChange={(subjectId) => filterBy({ subjectId, topicId: "" })} options={[["", "All Subjects"], ...subjects.map((s) => [s.id, s.name])]} />
        <Select label="Topic" value={filters.topicId} disabled={!filters.subjectId} onChange={(topicId) => filterBy({ topicId })} options={[["", "All Topics"], ...topics.map((t) => [t.id, t.name])]} />
        <Select label="Difficulty" value={filters.difficulty} onChange={(difficulty) => filterBy({ difficulty })} options={[["", "All Difficulty"], ...DIFFICULTIES.map((d) => [d, capitalize(d)])]} />
        <Select label="Status" value={filters.status} onChange={(status) => filterBy({ status })} options={[["active", "Active"], ["archived", "Archived"], ["all", "All Status"]]} />
        <button type="button" className="admin-primary-button" onClick={() => setDialog({ type: "edit" })}><Plus size={18} /><span>Add Question</span></button>
        <button type="button" className="admin-secondary-button" onClick={() => setDialog({ type: "subjects" })}><Tags size={17} /><span>Subjects & Topics</span></button>
      </div>
      <section className="admin-panel admin-table-panel">
        <div className="admin-panel-heading"><div className="admin-panel-title"><CircleHelp size={21} /><h2>Question Catalogue</h2></div></div>
        <div className="admin-table-wrap">
          <table className="admin-data-table">
            <thead><tr><th>Question (Preview)</th><th>Subject</th><th>Difficulty</th><th>Status</th><th className="actions-head">Actions</th></tr></thead>
            <tbody>
              {!loading && result.items.map((row) => (
                <tr key={row.id}>
                  <td><span className="admin-question-preview">{row.question_text}</span></td>
                  <td><span className="admin-subject-chip">{subjectName(row.subject_id)}</span></td>
                  <td><span className={`admin-difficulty ${row.difficulty}`}>{capitalize(row.difficulty)}</span></td>
                  <td><span className={`admin-status ${row.is_active ? "green" : "muted"}`}><i />{row.is_active ? "Active" : "Archived"}</span></td>
                  <td>
                    <div className="admin-row-actions">
                      <button type="button" title="View" aria-label="View" onClick={() => open("view", row)}><Eye size={17} /></button>
                      {row.is_active && <button type="button" title="Edit" aria-label="Edit" onClick={() => open("edit", row)}><Pencil size={17} /></button>}
                      {row.is_active && <button type="button" title="Archive" aria-label="Archive" onClick={() => setDialog({ type: "archive", question: row })}><Archive size={17} /></button>}
                    </div>
                  </td>
                </tr>
              ))}
              {(loading || !result.items.length) && (
                <tr><td colSpan={5} className="admin-empty-cell">
                  <CircleAlert size={22} />
                  <strong>{loading ? "Loading questions…" : result.error || "No questions found"}</strong>
                  {!loading && !result.error && <span>Add a question or change the filters.</span>}
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="admin-pagination">
          <span>{result.total} matching questions</span>
          <div>
            <button type="button" aria-label="Previous page" disabled={loading || page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft size={17} /></button>
            <b>{page}</b><span className="admin-page-of">/ {result.totalPages}</span>
            <button type="button" aria-label="Next page" disabled={loading || page >= result.totalPages} onClick={() => setPage(page + 1)}><ChevronRight size={17} /></button>
          </div>
        </div>
      </section>
      <div className="admin-mcq-rule"><ShieldCheck size={18} /><span>Every question is a single-correct MCQ with exactly four options.</span></div>

      {(dialog?.type === "edit" || dialog?.type === "view") && (
        <QuestionForm question={dialog.question} readOnly={dialog.type === "view"} subjects={subjects} onClose={() => setDialog(null)} onSaved={(text) => { setDialog(null); showToast(text); reload(); }} />
      )}
      {dialog?.type === "subjects" && <SubjectsDialog subjects={subjects} onClose={() => setDialog(null)} onChanged={reload} />}
      {dialog?.type === "archive" && (
        <Modal title="Archive question?" onClose={() => setDialog(null)} footer={<>
          <button type="button" className="admin-secondary-button" onClick={() => setDialog(null)}>Cancel</button>
          <button type="button" className="admin-primary-button" onClick={archive}><Archive size={18} /><span>Archive</span></button>
        </>}>
          <p>{dialog.question.question_text}</p>
          <p className="admin-form-help">Archived questions can’t be added to new exams.</p>
        </Modal>
      )}
    </div>
  );
}
