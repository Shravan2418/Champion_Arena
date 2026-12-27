import { useEffect, useState } from "react";
import { Modal } from "./ExamManagerPage";
import { request } from "../../services/questionBankApi";
import { fetchAdminStudents } from "../../services/adminStudentsApi";

const asList = (data) => (Array.isArray(data) ? data : data?.items || []);
const DETAILS = [["studentIdentifier", "Roll number"], ["department", "Department"], ["courseOrProgram", "Course"], ["academicYear", "Academic year"]];
const BLANK = { studentId: "", institutionId: "", studentIdentifier: "", department: "", courseOrProgram: "", academicYear: "" };

function InstitutionsDialog({ onClose }) {
  const [institutions, setInstitutions] = useState([]);
  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [form, setForm] = useState(BLANK);
  const [message, setMessage] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([request("/admin/institutions?limit=100"), fetchAdminStudents({ limit: 100 })])
      .then(([list, people]) => {
        if (!active) return;
        setInstitutions(asList(list.data));
        setStudents(asList(people));
      })
      .catch((e) => active && setMessage(e.message));
    return () => { active = false; };
  }, [version]);

  const run = async (path, method, body, done) => {
    setMessage("");
    try {
      const { data } = await request(path, { method, body });
      // The server stores only a hash, so a new code can be shown just this once.
      const code = data?.institutionCode;
      setMessage(code ? `Institution code: ${code} — copy it now, it won’t be shown again.` : done);
      setVersion((v) => v + 1);
    } catch (e) {
      setMessage(e.message);
    }
  };

  const membership = `/admin/students/${form.studentId}/institutions/${form.institutionId}`;
  const ready = form.studentId && form.institutionId;
  const choose = (key, label, options) => (
    <label className="admin-form-field">{label}
      <select value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}>
        <option value="">Choose</option>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );

  return (
    <Modal title="Institutions" onClose={onClose}>
      {message && <p className="admin-form-help" role="alert">{message}</p>}
      <label className="admin-form-field">New institution name
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <button type="button" className="admin-primary-button" disabled={name.trim().length < 2} onClick={() => { run("/admin/institutions", "POST", { name, institutionType: "college" }, "Institution created."); setName(""); }}>Create institution</button>
      {institutions.map((i) => (
        <p key={i.id}>{i.name} · {i.active_student_count} students · {i.is_active ? "active" : "inactive"}{" "}
          <button type="button" className="admin-secondary-button" onClick={() => window.confirm("Create a new code? The old code will stop working.") && run(`/admin/institutions/${i.id}/rotate-code`, "POST", undefined, "Code replaced.")}>New code</button>{" "}
          <button type="button" className="admin-secondary-button" onClick={() => run(`/admin/institutions/${i.id}`, "PATCH", { isActive: !i.is_active }, "Institution updated.")}>{i.is_active ? "Deactivate" : "Activate"}</button>
        </p>
      ))}
      <h3>Link a student</h3>
      <div className="admin-form-grid">
        {choose("studentId", "Student", students.map((s) => [s.id || s.studentId, `${s.fullName || s.full_name || s.name} · ${s.email}`]))}
        {choose("institutionId", "Institution", institutions.filter((i) => i.is_active).map((i) => [i.id, i.name]))}
        {DETAILS.map(([key, label]) => (
          <label className="admin-form-field" key={key}>{label}
            <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </label>
        ))}
      </div>
      <button type="button" className="admin-primary-button" disabled={!ready} onClick={() => run(membership, "PUT", Object.fromEntries(DETAILS.map(([key]) => [key, form[key].trim() || null])), "Student linked.")}>Link student</button>{" "}
      <button type="button" className="admin-secondary-button" disabled={!ready} onClick={() => run(membership, "PATCH", { membershipStatus: "inactive" }, "Link removed.")}>Unlink</button>
    </Modal>
  );
}

export default function InstitutionsManager({ onClose }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="admin-toolbar">
        <button type="button" className="admin-primary-button" onClick={() => setOpen(true)}>Manage institutions</button>
      </div>
      {open && <InstitutionsDialog onClose={() => { setOpen(false); onClose(); }} />}
    </>
  );
}
