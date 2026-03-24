import React, { useState, useEffect, useCallback, useRef } from 'react';
import './styles.css';

/* ─────────────────────────────────────────
   API — update OBJECT_API to your Liferay Object REST path
   ───────────────────────────────────────── */
const OBJECT_API = '/o/c/customermanagements';

function getHeaders(isFormData = false) {
  const headers = {
    Authorization: 'Basic ' + btoa('test@gmail.com:test1'),
  };
  if (!isFormData) headers['Content-Type'] = 'application/json';
  return headers;
}

async function apiGet(url) {
  const res = await fetch(url, { headers: getHeaders(), credentials: 'include' });
  if (!res.ok) throw new Error(`GET ${url} → ${res.status}`);
  return res.json();
}

async function apiPost(url, formData) {
  const res = await fetch(url, { method: 'POST', headers: getHeaders(true), credentials: 'include', body: formData });
  if (!res.ok) throw new Error(`POST ${url} → ${res.status}`);
  return res.json();
}

async function apiPatch(url, body) {
  const res = await fetch(url, {
    method: 'PATCH',
    headers: getHeaders(false),   // Content-Type: application/json
    credentials: 'include',
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`PATCH ${url} → ${res.status}`);
  return res.json();
}

async function apiDelete(url) {
  const res = await fetch(url, { method: 'DELETE', headers: getHeaders(), credentials: 'include' });
  if (!res.ok) throw new Error(`DELETE ${url} → ${res.status}`);
}

/* ─────────────────────────────────────────
   ICONS
   ───────────────────────────────────────── */
const Icon = {
  Plus:   () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Search: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  Edit:   () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  Trash:  () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>,
  Back:   () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>,
  Users:  () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>,
  File:   () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
  Upload: () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3"/></svg>,
  X:      () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  Check:  () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
  Alert:  () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
};

/* ─────────────────────────────────────────
   HELPERS
   ───────────────────────────────────────── */
function initials(first, last) {
  return ((first?.[0] || '') + (last?.[0] || '')).toUpperCase() || '?';
}

const GRADS = [
  'linear-gradient(135deg,#5b6cf9,#4a5be8)',
  'linear-gradient(135deg,#06d6a0,#059669)',
  'linear-gradient(135deg,#f59e0b,#d97706)',
  'linear-gradient(135deg,#f87171,#ef4444)',
  'linear-gradient(135deg,#a78bfa,#7c3aed)',
  'linear-gradient(135deg,#38bdf8,#0284c7)',
];
const avatarGrad = (id) => GRADS[Number(id) % GRADS.length];

function safeString(val) {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'number') return String(val);
  if (typeof val === 'object') return val.name || val.id || val.title || '';
  return '';
}

/* ─────────────────────────────────────────
   TOAST
   ───────────────────────────────────────── */
function Toast({ msg, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div className={`cc-toast ${type}`}>
      <div className="cc-toast-dot" />{msg}
    </div>
  );
}

/* ─────────────────────────────────────────
   DELETE MODAL
   ───────────────────────────────────────── */
function DeleteModal({ name, onConfirm, onCancel, loading }) {
  return (
    <div className="cc-modal-bg">
      <div className="cc-modal">
        <div className="cc-modal-icon"><Icon.Alert /></div>
        <h3>Delete Contact</h3>
        <p>Are you sure you want to delete <strong style={{ color: 'var(--text)' }}>{name}</strong>? This cannot be undone.</p>
        <div className="cc-modal-btns">
          <button className="btn-back" onClick={onCancel} disabled={loading}>Cancel</button>
          <button
            className="cc-btn btn-primary"
            onClick={onConfirm}
            disabled={loading}
            style={{ background: 'linear-gradient(135deg,#f87171,#ef4444)', boxShadow: '0 4px 16px rgba(248,113,113,.3)' }}
          >
            {loading ? <span className="cc-spinner" /> : <Icon.Trash />}
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   FILE UPLOAD ZONE
   ───────────────────────────────────────── */
function FileZone({ value, onChange, existingFile }) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    const file = e.dataTransfer.files[0];
    if (file) onChange(file);
  };

  return (
    <div>
      {existingFile && !value && (
        <div className="cc-current-file">
          <Icon.File />
          <span>Current: {existingFile}</span>
        </div>
      )}
      {value ? (
        <div className="cc-file-chosen">
          <Icon.File />
          <span>{value.name}</span>
          <button type="button" onClick={() => onChange(null)}><Icon.X /></button>
        </div>
      ) : (
        <div
          className={`cc-file-zone${drag ? ' drag' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={handleDrop}
        >
          <Icon.Upload />
          <p>Drop file here or click to browse</p>
          <span>Any file type supported</span>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        style={{ display: 'none' }}
        onChange={(e) => onChange(e.target.files[0] || null)}
      />
    </div>
  );
}

/* ─────────────────────────────────────────
   CONTACT FORM (shared Add + Edit)
   ───────────────────────────────────────── */
const EMPTY = { firstName: '', lastName: '', mobileNumber: '', address: '' };

function validate(f) {
  const e = {};
  if (!f.firstName.trim())    e.firstName    = 'Required';
  if (!f.lastName.trim())     e.lastName     = 'Required';
  if (!f.mobileNumber.trim()) e.mobileNumber = 'Required';
  if (!f.address.trim())      e.address      = 'Required';
  return e;
}

const Field = ({ name, label, type = 'text', full, form, set, errors, firstInputRef }) => (
    <div className={`cc-field${full ? ' full' : ''}`}>
      <label className="cc-label">{label}</label>
      {type === 'textarea'
        ? <textarea
            className={`cc-textarea${errors[name] ? ' error' : ''}`}
            value={form[name]}
            onChange={set(name)}
            placeholder={`Enter ${label.toLowerCase()}`}
            rows={3}
          />
        :  <input
            ref={name === "firstName" ? firstInputRef : null}
            className={`cc-input${errors[name] ? ' error' : ''}`}
            type={type}
            value={form[name]}
            onChange={set(name)}
            placeholder={`Enter ${label.toLowerCase()}`}
          />
      }
      {errors[name] && <span className="cc-err">{errors[name]}</span>}
    </div>
  );

function ContactForm({ initial, existingFile, onSubmit, onBack, submitting, title, submitLabel, isEdit }) {
  const [form, setForm]     = useState(initial || EMPTY);
  const [file, setFile]     = useState(null);
  const [errors, setErrors] = useState({});
  const firstInputRef = useRef(null);

    useEffect(() => {
      setForm(initial || EMPTY);
    }, [initial]);

     useEffect(() => {
       firstInputRef.current?.focus();
     }, []);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    onSubmit(form, file);
  };

  return (
    <div className="cc-view">
      <div className="cc-header-row">
        <div>
          <div className="cc-eyebrow">Customer Management</div>
          <h1 className="cc-h1">{title}</h1>
          <p className="cc-sub">
            {isEdit ? 'Update contact information below' : 'Fill in the details to add a new contact'}
          </p>
        </div>
      </div>

      <div className="cc-form-card">
        <form onSubmit={handleSubmit} noValidate>
          <div className="cc-form-grid">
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
                name="address"
                label="Address"
                type="textarea"
                full
                form={form}
                set={set}
                errors={errors}
              />
            <div className="cc-field full">
              <label className="cc-label">
                Upload File {!isEdit && <span style={{ color: 'var(--danger)' }}>*</span>}
              </label>
              <FileZone value={file} onChange={setFile} existingFile={existingFile} />
            </div>
          </div>
          <div className="cc-form-actions">
            <button type="submit" className="cc-btn btn-primary" disabled={submitting}>
              {submitting ? <span className="cc-spinner" /> : <Icon.Check />}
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

function ListView({ contacts, loading, onAdd, onEdit, onDelete }) {
  const [search, setSearch] = useState('');
  const [page,   setPage]   = useState(1);

  const filtered = contacts.filter(c => {
    const q = search.toLowerCase();
    return !q
      || (c.firstName + ' ' + c.lastName).toLowerCase().includes(q)
      || (c.mobileNumber || '').includes(q)
      || (c.address      || '').toLowerCase().includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage   = Math.min(page, totalPages);
  const paged      = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => setPage(1), [search]);

  return (
    <div className="cc-view">
      <div className="cc-header-row">
        <div>
          <div className="cc-eyebrow">Customer Management</div>
          <h1 className="cc-h1">Contact <span>Directory</span></h1>
          <p className="cc-sub">Manage all customer contact records</p>
        </div>
        <button className="cc-btn btn-primary" onClick={onAdd}>
          <Icon.Plus /> Add Contact
        </button>
      </div>

      {/* Stats */}
      <div className="cc-stats">
        <div className="cc-stat">
          <div className="cc-stat-val blue">{contacts.length}</div>
          <div className="cc-stat-lbl">Total</div>
        </div>
        <div className="cc-stat">
          <div className="cc-stat-val green">{filtered.length}</div>
          <div className="cc-stat-lbl">Showing</div>
        </div>
        <div className="cc-stat">
          <div className="cc-stat-val amber">{contacts.filter(c => c.file).length}</div>
          <div className="cc-stat-lbl">With Files</div>
        </div>
      </div>

      {/* Search */}
      <div className="cc-toolbar">
        <div className="cc-search-wrap">
          <Icon.Search />
          <input
            className="cc-search"
            placeholder="Search name, mobile, address…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="cc-table-wrap">
        {loading ? (
          <div className="cc-loading">
            <div className="cc-spinner" />Loading contacts…
          </div>
        ) : paged.length === 0 ? (
          <div className="cc-empty">
            <div className="cc-empty-icon"><Icon.Users /></div>
            <h3>{search ? 'No results found' : 'No contacts yet'}</h3>
            <p>{search ? 'Try a different search term' : 'Click Add Contact to create the first record'}</p>
          </div>
        ) : (
          <>
            <table className="cc-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Mobile</th>
                  <th>Address</th>
                  <th>File</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map(c => (
                  <tr key={c.id}>
                    <td><span className="cc-id">#{c.id}</span></td>
                    <td>
                      <div className="cc-name-cell">
                        <div className="cc-avatar" style={{ background: avatarGrad(c.id) }}>
                          {initials(c.firstName, c.lastName)}
                        </div>
                        <span className="cc-name">{c.firstName} {c.lastName}</span>
                      </div>
                    </td>
                    <td><span className="cc-mobile">{c.mobileNumber || '—'}</span></td>
                    <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.address || <span style={{ color: 'var(--muted)' }}>—</span>}
                    </td>
                    <td>
                      {c.file
                        ? <span className="cc-file-badge"><Icon.File />{c.file}</span>
                        : <span className="cc-no-file">—</span>
                      }
                    </td>
                    <td>
                      <div className="cc-actions">
                        <button className="btn-edit" onClick={() => onEdit(c)}>
                          <Icon.Edit /> Edit
                        </button>
                        <button className="btn-del" onClick={() => onDelete(c)}>
                          <Icon.Trash /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="cc-pagination">
                <span className="cc-page-info">
                  Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length}
                </span>
                <div className="cc-page-btns">
                  <button className="cc-page-btn" disabled={safePage === 1} onClick={() => setPage(p => p - 1)}>‹</button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                    <button
                      key={n}
                      className={`cc-page-btn${n === safePage ? ' active' : ''}`}
                      onClick={() => setPage(n)}
                    >
                      {n}
                    </button>
                  ))}
                  <button className="cc-page-btn" disabled={safePage === totalPages} onClick={() => setPage(p => p + 1)}>›</button>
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

  const [view,         setView]         = useState('list');
  const [contacts,     setContacts]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [submitting,   setSubmitting]   = useState(false);
  const [editTarget,   setEditTarget]   = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting,     setDeleting]     = useState(false);
  const [toast,        setToast]        = useState(null);

  const showToast = (msg, type = 'success') => setToast({ msg, type });

  /* Fetch */
  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiGet(`${OBJECT_API}?pageSize=200`);
      const items = (data.items || []).map(item => ({
        id:           item.id,
        firstName:    safeString(item.firstName),
        lastName:     safeString(item.lastName),
        mobileNumber: safeString(item.mobileNumber),
        address:      safeString(item.address),
        file:         safeString(item.file ?? item.fileId),
      }));
      setContacts(items);
    } catch (err) {
      console.error(err);
      showToast('Failed to load contacts', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchContacts(); }, [fetchContacts]);

  /* Add */
  const handleAdd = async (form, file) => {
    setSubmitting(true);
    try {
      const fd = new FormData();

      // Append fields as a JSON blob part named "customerManagement"
      // (use your exact Liferay object name here)
      fd.append(
        'customerManagement',
        new Blob([JSON.stringify({
          firstName:    form.firstName,
          lastName:     form.lastName,
          mobileNumber: form.mobileNumber,
          address:      form.address,
        })], { type: 'application/json' })
      );

      // Append file if present
      if (file) {
        fd.append('file', file);
      }

      const res = await fetch(OBJECT_API, {
        method: 'POST',
        headers: { Authorization: 'Basic ' + btoa('test@gmail.com:test1') },
        // ⚠️ DO NOT set Content-Type — browser sets multipart/form-data + boundary automatically
        credentials: 'include',
        body: fd,
      });

      if (!res.ok) throw new Error(`POST → ${res.status}`);

      showToast('Contact added successfully');
      setView('list');
      fetchContacts();
    } catch (err) {
      console.error(err);
      showToast('Failed to add contact', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  /* Edit */
  // ── In your App, update handleEdit ──
  const handleEdit = async (form, file) => {
    setSubmitting(true);
    try {
      // 1. PATCH the JSON fields
      await apiPatch(`${OBJECT_API}/${editTarget.id}`, {
        firstName:    form.firstName,
        lastName:     form.lastName,
        mobileNumber: form.mobileNumber,
        address:      form.address,
      });

      // 2. If a new file was selected, upload it separately
      if (file) {
        const fd = new FormData();
        fd.append('file', file);
        await fetch(`${OBJECT_API}/${editTarget.id}`, {
          method: 'PATCH',
          headers: { Authorization: 'Basic ' + btoa('test@gmail.com:test1') },
          // NO Content-Type header — let browser set multipart boundary
          credentials: 'include',
          body: fd,
        });
      }

      showToast('Contact updated successfully');
      setView('list');
      fetchContacts();
    } catch (err) {
      console.error(err);
      showToast('Failed to update contact', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  /* Delete */
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDelete(`${OBJECT_API}/${deleteTarget.id}`);
      showToast('Contact deleted');
      setDeleteTarget(null);
      fetchContacts();
    } catch (err) {
      console.error(err);
      showToast('Failed to delete contact', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="cc">
      {view === 'list' && (
        <ListView
          contacts={contacts}
          loading={loading}
          onAdd={() => setView('add')}
          onEdit={(c) => { setEditTarget(c); setView('edit'); }}
          onDelete={(c) => setDeleteTarget(c)}
        />
      )}

      {view === 'add' && (
        <ContactForm
          title={<>Add <span style={{ color: 'var(--accent2)' }}>Contact</span></>}
          submitLabel="Add Contact"
          onSubmit={handleAdd}
          onBack={() => setView('list')}
          submitting={submitting}
          isEdit={false}
        />
      )}

      {view === 'edit' && editTarget && (
        <ContactForm
          key={editTarget.id}
          title={<>Edit <span style={{ color: 'var(--accent2)' }}>Contact</span></>}
          submitLabel="Save Changes"
          initial={editTarget}
          existingFile={editTarget.file}
          onSubmit={handleEdit}
          onBack={() => setView('list')}
          submitting={submitting}
          isEdit={true}
        />
      )}

      {deleteTarget && (
        <DeleteModal
          name={`${deleteTarget.firstName} ${deleteTarget.lastName}`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}

      {toast && (
        <Toast
          msg={toast.msg}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}