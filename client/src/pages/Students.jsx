import { useEffect, useState } from 'react';
import { Upload, Download, Printer } from 'lucide-react';
import ResourcePage from '../components/ResourcePage.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Button from '../components/ui/Button.jsx';
import { csvToObjects, STUDENT_TEMPLATE } from '../utils/csv.js';
import Modal from '../components/ui/Modal.jsx';
import Badge from '../components/ui/Badge.jsx';
import Loader from '../components/ui/Loader.jsx';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { fmtDate, fmtMoney, cap } from '../utils/format.js';

const statusType = { active: 'success', inactive: 'danger', graduated: 'info' };

const fields = [
  { name: 'admissionNo', label: 'Admission No', placeholder: 'Auto-generated if empty' },
  { name: 'name', label: 'Full Name', required: true },
  { name: 'fatherName', label: "Father's Name" },
  { name: 'email', label: 'Email (used for student login)', type: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel' },
  { name: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female', 'Other'].map((v) => ({ value: v, label: v })) },
  { name: 'dob', label: 'Date of Birth', type: 'date' },
  { name: 'admissionDate', label: 'Admission Date', type: 'date' },
  { name: 'course', label: 'Course', type: 'select', optionsFrom: { endpoint: '/courses', label: (o) => `${o.name} (${o.code})` } },
  { name: 'classSection', label: 'Class / Section', type: 'select', optionsFrom: { endpoint: '/classes' } },
  { name: 'status', label: 'Status', type: 'select', default: 'active', options: ['active', 'inactive', 'graduated'].map((v) => ({ value: v, label: cap(v) })) },
  { name: 'address', label: 'Address', type: 'textarea', full: true },
  { name: 'photo', label: 'Photo', type: 'image', full: true },
];

const columns = [
  { key: 'admissionNo', label: 'Admission No' },
  { key: 'name', label: 'Name', render: (r) => <div className="name-cell"><Avatar name={r.name} src={r.photo} /><div><strong>{r.name}</strong><div className="muted small">{r.email || ''}</div></div></div> },
  { key: 'course', label: 'Course', render: (r) => r.course?.name || '—' },
  { key: 'classSection', label: 'Class', render: (r) => r.classSection?.name || '—' },
  { key: 'phone', label: 'Phone', render: (r) => r.phone || '—' },
  { key: 'status', label: 'Status', render: (r) => <Badge type={statusType[r.status]}>{cap(r.status)}</Badge> },
];

const filters = [
  { name: 'course', label: 'All courses', optionsFrom: { endpoint: '/courses' } },
  { name: 'classSection', label: 'All classes', optionsFrom: { endpoint: '/classes' } },
  { name: 'status', label: 'All statuses', options: ['active', 'inactive', 'graduated'].map((v) => ({ value: v, label: cap(v) })) },
];

function ProfileModal({ id, onClose, isAdmin }) {
  const [p, setP] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get(`/students/${id}/profile`).then(setP).catch((e) => setError(e.message)); }, [id]);

  return (
    <Modal title="Student Profile" onClose={onClose} wide>
      {error && <div className="alert alert-error">{error}</div>}
      {!p && !error && <Loader />}
      {p && (
        <div className="print-area">
          <h2 className="print-title">Student Profile</h2>
          <div className="profile-head">
            <Avatar name={p.student.name} src={p.student.photo} size={64} />
            <div>
              <h2>{p.student.name}</h2>
              <p className="muted">{p.student.admissionNo} · {p.student.course?.name || 'No course'} · {p.student.classSection?.name || 'No class'}</p>
            </div>
          </div>
          <div className="detail-grid">
            <div><small>Father's Name</small><p>{p.student.fatherName || '—'}</p></div>
            <div><small>Email</small><p>{p.student.email || '—'}</p></div>
            <div><small>Phone</small><p>{p.student.phone || '—'}</p></div>
            <div><small>Gender</small><p>{p.student.gender || '—'}</p></div>
            <div><small>Date of Birth</small><p>{fmtDate(p.student.dob)}</p></div>
            <div><small>Admission Date</small><p>{fmtDate(p.student.admissionDate)}</p></div>
            <div className="span-2"><small>Address</small><p>{p.student.address || '—'}</p></div>
          </div>
          <div className="mini-stats">
            <div><strong>{p.attendance.percentage === null ? '—' : `${p.attendance.percentage}%`}</strong><small>Attendance</small></div>
            <div><strong>{p.academic.gpa ?? '—'}</strong><small>GPA</small></div>
            <div><strong>{p.academic.averagePercentage === null ? '—' : `${p.academic.averagePercentage}%`}</strong><small>Avg. marks</small></div>
            {isAdmin && p.fees && <div><strong>{fmtMoney(p.fees.balance)}</strong><small>Fee balance</small></div>}
          </div>
          <div className="form-actions no-print"><Button variant="outline" icon={Printer} onClick={() => window.print()}>Print profile</Button></div>
        </div>
      )}
    </Modal>
  );
}

function ImportModal({ onClose, onDone }) {
  const notify = useToast();
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const pick = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setResult(null); setError('');
    const parsed = csvToObjects(await file.text());
    if (!parsed.length) { setRows([]); setError('No student rows found. The first row must contain the column names (see the template).'); return; }
    if (parsed.length > 1000) { setRows([]); setError('Please import at most 1000 students at a time.'); return; }
    setFileName(file.name); setRows(parsed);
  };

  const downloadTemplate = () => {
    const url = URL.createObjectURL(new Blob([STUDENT_TEMPLATE], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'students-template.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const run = async () => {
    setBusy(true); setError('');
    try {
      const r = await api.post('/students/import', { rows });
      setResult(r);
      if (r.created) { notify(`${r.created} student(s) imported`); onDone(); }
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <Modal title="Import students from CSV" onClose={onClose} wide>
      <p className="muted">Fill the template in Excel or Google Sheets, save it as <strong>CSV</strong>, and upload it here. Admission numbers are created automatically. Use <em>courseCode</em> and <em>className</em> exactly as they appear in the system.</p>
      <div className="toolbar">
        <Button variant="outline" icon={Download} onClick={downloadTemplate}>Download template</Button>
        <input type="file" accept=".csv,text/csv" onChange={pick} />
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {rows.length > 0 && !result && (
        <>
          <div className="alert alert-info">{rows.length} student(s) found in <strong>{fileName}</strong>.</div>
          <div className="form-actions"><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={run} disabled={busy}>{busy ? 'Importing...' : `Import ${rows.length} students`}</Button></div>
        </>
      )}
      {result && (
        <>
          <div className="alert alert-info">Imported <strong>{result.created}</strong>, skipped <strong>{result.skipped}</strong>.</div>
          {result.errors.length > 0 && (
            <ul className="import-errors">
              {result.errors.map((er, i) => <li key={i}>Row {er.row}: {er.message}</li>)}
            </ul>
          )}
          <div className="form-actions"><Button onClick={onClose}>Done</Button></div>
        </>
      )}
    </Modal>
  );
}

export default function Students() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const [profileId, setProfileId] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const [refresh, setRefresh] = useState(0);

  return (
    <>
      <ResourcePage
        key={refresh}
        printTitle="Students List"
        title="Students"
        subtitle="Student registration, profiles and records"
        endpoint="/students"
        noun="student"
        addLabel="Add Student"
        searchPlaceholder="Search name, admission no, phone..."
        columns={columns}
        fields={fields}
        filters={filters}
        canCreate={isAdmin}
        canEdit={isAdmin}
        canDelete={isAdmin}
        headerActions={isAdmin && <Button variant="outline" icon={Upload} onClick={() => setImportOpen(true)}>Import CSV</Button>}
        rowActions={[{ label: 'Profile', onClick: (row) => setProfileId(row._id) }]}
      />
      {importOpen && <ImportModal onClose={() => setImportOpen(false)} onDone={() => setRefresh((k) => k + 1)} />}
      {profileId && <ProfileModal id={profileId} isAdmin={isAdmin} onClose={() => setProfileId(null)} />}
    </>
  );
}
