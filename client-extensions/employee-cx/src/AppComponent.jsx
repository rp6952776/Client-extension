import React, { useState, useEffect, useCallback, useRef } from 'react';
import './styles.css';


// Replace with your actual Liferay Object API object name
const OBJECT_API = '/o/c/employeemanagements';

function getHeaders() {
  return {
    'Content-Type': 'application/json',
    "Authorization": "Basic " + btoa("test@gmail.com:test1"),
  };
}

async function apiGet(url) {
  const res = await fetch(url, { headers: getHeaders(), credentials: "include" });
  if (!res.ok) throw new Error(`GET ${url} failed: ${res.status}`);
  return res.json();
}

async function apiPost(url, body) {
  const res = await fetch(url, {
    method: 'POST', headers: getHeaders(), credentials: "include", body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`POST ${url} failed: ${res.status}`);
  return res.json();
}

async function apiPatch(url, body) {
  const res = await fetch(url, {
    method: 'PATCH', headers: getHeaders(), credentials: "include", body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`PATCH ${url} failed: ${res.status}`);
  return res.json();
}

async function apiDelete(url) {
  const res = await fetch(url, { method: 'DELETE', headers: getHeaders(), credentials: "include" });
  if (!res.ok) throw new Error(`DELETE ${url} failed: ${res.status}`);
}

/* ─────────────────────────────────────────
   SVG ICONS
   ───────────────────────────────────────── */
const Icon = {
  Plus:   () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Search: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  Edit:   () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  Trash:  () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>,
  Back:   () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>,
  Users:  () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>,
  Dash:   () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
  Alert:  () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>,
  Check:  () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
};

/* ─────────────────────────────────────────
   TOAST
   ───────────────────────────────────────── */
function Toast({ msg, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div className={`emp-toast ${type}`}>
      <div className="emp-toast-dot" />
      {msg}
    </div>
  );
}

/* ─────────────────────────────────────────
   DELETE CONFIRM MODAL
   ───────────────────────────────────────── */
function DeleteModal({ name, onConfirm, onCancel, loading }) {
  return (
    <div className="emp-modal-bg">
      <div className="emp-modal">
        <div className="emp-modal-icon"><Icon.Alert /></div>
        <h3>Delete Employee</h3>
        <p>Are you sure you want to delete <strong style={{color:'var(--text)'}}>{name}</strong>? This action cannot be undone.</p>
        <div className="emp-modal-btns">
          <button className="btn-back" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className="emp-btn btn-primary" onClick={onConfirm} disabled={loading}
            style={{background:'linear-gradient(135deg,#f87171,#ef4444)',boxShadow:'0 4px 16px rgba(248,113,113,.3)'}}>
            {loading ? <span className="emp-spinner"/> : <Icon.Trash />}
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   AVATAR helper
   ───────────────────────────────────────── */
function initials(first, last) {
  return ((first?.[0] || '') + (last?.[0] || '')).toUpperCase() || '?';
}

const COLORS = ['#5b6cf9,#4a5be8','#06d6a0,#059669','#f59e0b,#d97706','#f87171,#ef4444','#a78bfa,#7c3aed'];
function avatarGrad(id) {
  return COLORS[Number(id) % COLORS.length];
}

/* ─────────────────────────────────────────
   FORM (shared for Add + Edit)
   ───────────────────────────────────────── */
const EMPTY_FORM = { firstName:'', lastName:'', mobileNumber:'', address:'', email:'' };

function validate(f) {
  const e = {};
  if (!f.firstName.trim())    e.firstName    = 'First name is required';
  if (!f.lastName.trim())     e.lastName     = 'Last name is required';
  if (!f.mobileNumber) e.mobileNumber = 'Mobile number is required';
  if (!f.address.trim())      e.address      = 'Address is required';
  if (!f.email.trim())        e.email        = 'Email is required';
  else if (!/\S+@\S+\.\S+/.test(f.email)) e.email = 'Enter a valid email';
  return e;
}

// ✅ Move Field OUTSIDE
const Field = ({ name, label, type = 'text', full, form, set, errors, firstInputRef }) => (
  <div className={`emp-field${full ? ' full' : ''}`}>
    <label className="emp-label">{label}</label>

    {type === 'textarea'
      ? (
        <textarea
          className={`emp-textarea${errors[name] ? ' error' : ''}`}
          value={form[name]}
          onChange={set(name)}
          placeholder={`Enter ${label.toLowerCase()}`}
          rows={3}
        />
      )
      : (
        <input
          ref={name === "firstName" ? firstInputRef : null}
          className={`emp-input${errors[name] ? ' error' : ''}`}
          type={type}
          value={form[name]}
          onChange={set(name)}
          placeholder={`Enter ${label.toLowerCase()}`}
        />
      )
    }

    {errors[name] && <span className="emp-err">{errors[name]}</span>}
  </div>
);


function EmployeeForm({ initial, onSubmit, onBack, submitting, title, submitLabel }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const firstInputRef = useRef(null);

  useEffect(() => {
    setForm(initial || EMPTY_FORM);
  }, [initial]);

  useEffect(() => {
    firstInputRef.current?.focus();
  }, []);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setErrors({});
    onSubmit(form);
  };

  return (
    <div className="emp-view">
      <div className="emp-header">
        <div className="emp-eyebrow">HR Management</div>
        <h1 className="emp-h1">{title}</h1>
        <p className="emp-sub">
          Fill in the details below to {submitLabel.toLowerCase()} the employee record
        </p>
      </div>

      <div className="emp-form-card">
        <form onSubmit={handleSubmit} noValidate>
          <div className="emp-form-grid">

            <Field
              name="firstName"
              label="First Name"
              form={form}
              set={set}
              errors={errors}
              firstInputRef={firstInputRef}
            />

            <Field
              name="lastName"
              label="Last Name"
              form={form}
              set={set}
              errors={errors}
            />

            <Field
              name="mobileNumber"
              label="Mobile Number"
              type="tel"
              form={form}
              set={set}
              errors={errors}
            />

            <Field
              name="email"
              label="Email"
              type="email"
              form={form}
              set={set}
              errors={errors}
            />

            <Field
              name="address"
              label="Address"
              type="textarea"
              full
              form={form}
              set={set}
              errors={errors}
            />

          </div>

          <div className="emp-form-actions">
            <button type="submit" className="emp-btn btn-primary" disabled={submitting}>
              {submitting ? <span className="emp-spinner"/> : <Icon.Check />}
              {submitting ? 'Saving…' : submitLabel}
            </button>

            <button type="button" className="btn-back" onClick={onBack} disabled={submitting}>
              <Icon.Back /> Back
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   LIST VIEW
   ───────────────────────────────────────── */
const PAGE_SIZE = 5;

function ListView({ employees, loading, onAdd, onEdit, onDelete, onDashboard }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const filtered = employees.filter(e => {
    const q = search.toLowerCase();
    return !q
      || (e.firstName  + ' ' + e.lastName).toLowerCase().includes(q)
      || (e.email      || '').toLowerCase().includes(q)
      || String(e.mobileNumber || '').includes(q)
      || (e.address    || '').toLowerCase().includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage   = Math.min(page, totalPages);
  const paged      = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [search]);

  return (
    <div className="emp-view">
      {/* Header */}
      <div className="emp-header">
        <div className="emp-header-top">
          <div>
            <div className="emp-eyebrow">HR Management</div>
            <h1 className="emp-h1">Employee <span>Directory</span></h1>
            <p className="emp-sub">Manage and update all employee records</p>
          </div>
          <div style={{display:'flex',gap:'10px',alignItems:'center',flexWrap:'wrap'}}>
            <button className="emp-btn btn-ghost" onClick={onDashboard}>
              <Icon.Dash /> Ticket Dashboard
            </button>
            <button className="emp-btn btn-primary" onClick={onAdd}>
              <Icon.Plus /> Add Employee
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="emp-stats">
        <div className="emp-stat">
          <div className="emp-stat-val blue">{employees.length}</div>
          <div className="emp-stat-lbl">Total</div>
        </div>
        <div className="emp-stat">
          <div className="emp-stat-val green">{filtered.length}</div>
          <div className="emp-stat-lbl">Showing</div>
        </div>
        <div className="emp-stat">
          <div className="emp-stat-val amber">{totalPages}</div>
          <div className="emp-stat-lbl">Pages</div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="emp-toolbar">
        <div className="emp-search-wrap">
          <Icon.Search />
          <input className="emp-search" placeholder="Search name, email, mobile…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Table */}
      <div className="emp-table-wrap">
        {loading ? (
          <div className="emp-loading">
            <div className="emp-spinner" />
            Loading employees…
          </div>
        ) : paged.length === 0 ? (
          <div className="emp-empty">
            <div className="emp-empty-icon"><Icon.Users /></div>
            <h3>{search ? 'No results found' : 'No employees yet'}</h3>
            <p>{search ? 'Try a different search term' : 'Click Add Employee to create the first record'}</p>
          </div>
        ) : (
          <>
            <table className="emp-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Address</th>
                  <th>Mobile</th>
                  <th>Email</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((emp) => {
                  const grad = avatarGrad(emp.id);
                  return (
                    <tr key={emp.id}>
                      <td><span className="emp-id">#{emp.id}</span></td>
                      <td>
                        <div className="emp-name-cell">
                          <div className="emp-avatar" style={{background:`linear-gradient(135deg,${grad})`}}>
                            {initials(emp.firstName, emp.lastName)}
                          </div>
                          <div>
                            <div className="emp-name">{emp.firstName} {emp.lastName}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{maxWidth:180,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
                        {emp.address || <span style={{color:'var(--muted)'}}>—</span>}
                      </td>
                      <td><span className="emp-mobile">{emp.mobileNumber || '—'}</span></td>
                      <td><span className="emp-email" style={{color:'var(--muted)'}}>{emp.email || '—'}</span></td>
                      <td>
                        <div className="emp-actions-cell">
                          <button className="btn-edit" onClick={() => onEdit(emp)}>
                            <Icon.Edit /> Edit
                          </button>
                          <button className="btn-del" onClick={() => onDelete(emp)}>
                            <Icon.Trash /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="emp-pagination">
                <span className="emp-page-info">
                  Showing {(safePage-1)*PAGE_SIZE+1}–{Math.min(safePage*PAGE_SIZE, filtered.length)} of {filtered.length}
                </span>
                <div className="emp-page-btns">
                  <button className="emp-page-btn" disabled={safePage===1} onClick={() => setPage(p=>p-1)}>‹</button>
                  {Array.from({length:totalPages},(_,i)=>i+1).map(n=>(
                    <button key={n} className={`emp-page-btn${n===safePage?' active':''}`} onClick={()=>setPage(n)}>{n}</button>
                  ))}
                  <button className="emp-page-btn" disabled={safePage===totalPages} onClick={() => setPage(p=>p+1)}>›</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   ROOT APP
   ───────────────────────────────────────── */
export default function App() {

  const [view, setView]           = useState('list'); // list | add | edit
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]   = useState(false);
  const [toast, setToast]         = useState(null);

  const showToast = (msg, type = 'success') => setToast({ msg, type });

  /* ── Fetch all employees ── */
  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiGet(`${OBJECT_API}?pageSize=200`);
      // Map Liferay Object API response to flat objects
      const items = (data.items || []).map(item => ({
        id:           item.id,
        firstName:    item.firstName    || item.r_firstName    || '',
        lastName:     item.lastName     || item.r_lastName     || '',
        email:        item.email        || item.r_email        || '',
        mobileNumber: item.mobileNumber || item.r_mobileNumber || '',
        address:      item.address      || item.r_address      || '',
      }));
      setEmployees(items);
    } catch (err) {
      console.error('Fetch failed:', err);
      showToast('Failed to load employees', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  /* ── Add employee ── */
  const handleAdd = async (form) => {
    setSubmitting(true);
    try {
      await apiPost(OBJECT_API, form);
      showToast('Employee added successfully');
      setView('list');
      fetchEmployees();
    } catch (err) {
      showToast('Failed to add employee', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Edit employee ── */
  const handleEdit = async (form) => {
    setSubmitting(true);
    try {
      await apiPatch(`${OBJECT_API}/${editTarget.id}`, form);
      showToast('Employee updated successfully');
      setView('list');
      fetchEmployees();
    } catch (err) {
      showToast('Failed to update employee', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Delete employee ── */
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDelete(`${OBJECT_API}/${deleteTarget.id}`);
      showToast('Employee deleted');
      setDeleteTarget(null);
      fetchEmployees();
    } catch (err) {
      showToast('Failed to delete employee', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="emp-app">

      {/* List */}
      {view === 'list' && (
        <ListView
          employees={employees}
          loading={loading}
          onAdd={() => setView('add')}
          onEdit={(emp) => { setEditTarget(emp); setView('edit'); }}
          onDelete={(emp) => setDeleteTarget(emp)}
          onDashboard={() => window.location.href = 'http://localhost:8080/group/guest/cx'}
        />
      )}

      {/* Add */}
      {view === 'add' && (
        <EmployeeForm
          title={<>Add <span style={{color:'var(--accent)'}}>Employee</span></>}
          submitLabel="Add Employee"
          onSubmit={handleAdd}
          onBack={() => setView('list')}
          submitting={submitting}
        />
      )}

      {/* Edit */}
      {view === 'edit' && editTarget && (
        <EmployeeForm
          title={<>Edit <span style={{color:'var(--accent)'}}>Employee</span></>}
          submitLabel="Save Changes"
          initial={editTarget}
          onSubmit={handleEdit}
          onBack={() => setView('list')}
          submitting={submitting}
        />
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <DeleteModal
          name={`${deleteTarget.firstName} ${deleteTarget.lastName}`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}

      {/* Toast */}
      {toast && (
        <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}
