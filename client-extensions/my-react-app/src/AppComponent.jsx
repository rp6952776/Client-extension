import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import './styles.css';

/* ═══════════════════════════════════════════════════════════════════
   LIFERAY OBJECT HEADLESS API CONFIGURATION
   ─────────────────────────────────────────────────────────────────
   Replace the values below to match your Liferay setup:

   OBJECT_API_NAME  → Your custom object's API name (plural)
                      e.g. "c/tickets" if object label is "Ticket"
                      Found in: Objects → your object → API section

   API_BASE         → Liferay base URL + headless delivery path
                      Default: "" (same origin, uses Liferay's session cookie)

   If your portlet runs cross-origin, set API_BASE to:
                      "https://your-liferay-host.com"

   STATUS FIELD     → The object must have a "status" picklist field
                      with values: Open, In Progress, Resolved, Closed, Pending

   FIELD MAPPING (Liferay Object fields → this app):
     name        → r_name        (Text field)
     department  → r_department  (Picklist or Text)
     email       → r_email       (Text field)
     description → r_description (Long Text field)
     status      → r_status      (Picklist field)

   Rename r_* below to match your actual Liferay field names.
═══════════════════════════════════════════════════════════════════ */

const OBJECT_API_NAME = "ticketmanagements";   // ← change to your object API name
const API_BASE        = "";            // ← change if cross-origin, else leave ""
const API_URL         = `${API_BASE}/o/c/${OBJECT_API_NAME}`;

// Map Liferay field names ↔ app field names
// If your Liferay object fields are named differently, update here:
const toLiferay = (data) => ({
  fullName:     data.name,
  emailAddress: data.email,
  description:  data.description,
  department: {
    key: data.department
  }
});

const fromLiferay = (item) => ({
  id:           String(item.id), // ✅ required for API
  ticketNumber: String(item.ticketNumber ?? item.id),

  name:        item.fullName      ?? "—",
  email:       item.emailAddress  ?? "—",
  department:  item.department?.name  ?? "—",
  description: item.description   ?? "—",
  status:      item.status?.label ?? item.status ?? "Draft",
  createdAt:   item.dateCreated   ?? new Date().toISOString(),
});

// ── Liferay uses Basic Auth in dev; in production the portlet session cookie is used automatically.
// For dev/testing you can pass headers: { Authorization: "Basic " + btoa("user@liferay.com:password") }
const authHeaders = () => ({
  "Content-Type": "application/json",
   //Uncomment for local dev basic auth:
   "Authorization": "Basic " + btoa("test@gmail.com:test1"),
});

/* ── API FUNCTIONS ── */
async function apiFetchTickets() {
  const res = await fetch(`${API_URL}?pageSize=100&sort=dateCreated:desc`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
  const json = await res.json();
  // Liferay wraps results in { items: [...] }
  return (json.items || []).map(fromLiferay);
}

async function apiSubmitTicket(data) {
    console.log("Payload:", JSON.stringify(toLiferay(data), null, 2));
  const res = await fetch(API_URL, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(toLiferay(data)),
  });
  if (!res.ok) throw new Error(`Submit failed: ${res.status}`);
  const item = await res.json();
  return fromLiferay(item);
}

async function fetchDepartments() {
  const res = await fetch(`/o/headless-admin-list-type/v1.0/list-type-definitions/by-external-reference-code/f7d1c1d5-2ceb-770d-5932-330cc19b9595/list-type-entries`, {
    headers: authHeaders(),
    credentials: "include",
  });

  if (!res.ok) throw new Error("Failed to fetch departments");

  const json = await res.json();

  return (json.items || []).map(item => item.name);
}

const STATUS_CFG = {
  "Draft":    { color:"#94a3b8", bg:"rgba(148,163,184,0.1)", border:"rgba(148,163,184,0.3)", glow:"rgba(148,163,184,0.2)" },
  "Pending":  { color:"#f59e0b", bg:"rgba(245,158,11,0.1)", border:"rgba(245,158,11,0.3)", glow:"rgba(245,158,11,0.2)" },
  "Approved": { color:"#10b981", bg:"rgba(16,185,129,0.1)", border:"rgba(16,185,129,0.3)", glow:"rgba(16,185,129,0.2)" },
  "Rejected": { color:"#ef4444", bg:"rgba(239,68,68,0.1)", border:"rgba(239,68,68,0.3)", glow:"rgba(239,68,68,0.2)" },

  "Open":        { color:"#3b82f6", bg:"rgba(59,130,246,0.1)", border:"rgba(59,130,246,0.3)", glow:"rgba(59,130,246,0.2)" },
    "In Progress": { color:"#6366f1", bg:"rgba(99,102,241,0.1)", border:"rgba(99,102,241,0.3)", glow:"rgba(99,102,241,0.2)" },
    "Resolved":    { color:"#22c55e", bg:"rgba(34,197,94,0.1)", border:"rgba(34,197,94,0.3)", glow:"rgba(34,197,94,0.2)" },
};

const ALL_STATUSES = ["Draft","Pending","Approved","Rejected"];
const PAGE_SIZE = 6;

const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
const timeAgo  = (iso) => {
  const d = Math.floor((Date.now() - new Date(iso)) / 86400000);
  return d === 0 ? "Today" : d === 1 ? "Yesterday" : `${d}d ago`;
};



/* ══ STATUS CELL ══ */
function StatusCell({ ticket, onUpdate }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);
  const cfg = STATUS_CFG[ticket.status] || STATUS_CFG["Open"];

  useEffect(() => {
    if (!open) return;
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const pick = async s => {
    setOpen(false);
    if (s === ticket.status) return;
    setBusy(true);
    await onUpdate(ticket.id, s);
    setBusy(false);
  };

  return (
    <div className="stw" ref={ref}>
      {busy && (
        <div style={{position:"absolute",inset:0,background:"rgba(8,8,18,.8)",borderRadius:999,zIndex:1,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <div className="lsp" style={{width:12,height:12}} />
        </div>
      )}
      <div className="stb" onClick={e=>{e.stopPropagation();setOpen(o=>!o);}}
        style={{background:cfg.bg,borderColor:cfg.border,color:cfg.color,boxShadow:`0 0 14px ${cfg.glow}`}}>
        <span className="std" style={{background:cfg.color,boxShadow:`0 0 6px ${cfg.color}`}}/>
        {ticket.status}<span className="stch">▾</span>
      </div>
      {open && (
        <div className="std-drop" onClick={e=>e.stopPropagation()}>
          {ALL_STATUSES.map(s => {
            const c = STATUS_CFG[s];
            return (
              <div key={s} className={`sto${s===ticket.status?" cur":""}`} style={{color:c.color}} onClick={()=>pick(s)}>
                <span className="sto-d" style={{background:c.color,boxShadow:`0 0 6px ${c.color}`}}/>{s}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ══ DETAIL MODAL ══ */
function Modal({ ticket, onClose }) {
  const cfg = STATUS_CFG[ticket.status] || STATUS_CFG["Open"];
  useEffect(() => {
    const h = e => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div className="mveil" onClick={onClose}>
      <div className="mbox" onClick={e=>e.stopPropagation()}>
        <div className="minn">
          <div className="mhd">
            <div>
              <span className="tid">#{ticket.id}</span>
              <div style={{fontSize:20,fontWeight:800,color:"#f0f2ff",marginTop:12,letterSpacing:"-.03em"}}>{ticket.name}</div>
            </div>
            <button className="mx" onClick={onClose}>✕</button>
          </div>
          {[
            {k:"Department", v:ticket.department},
            {k:"Email",      v:<span style={{fontFamily:"var(--fm)",fontSize:13}}>{ticket.email}</span>},
            {k:"Submitted",  v:`${fmtDate(ticket.createdAt)} · ${timeAgo(ticket.createdAt)}`},
            {k:"Status",     v:<span style={{color:cfg.color,fontWeight:700}}>{ticket.status}</span>},
            {k:"Description",v:ticket.description},
          ].map(r => (
            <div className="mr" key={r.k}><div className="mk">{r.k}</div><div className="mv">{r.v}</div></div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ══ FORM PAGE ══ */
const INIT = { description:"", name:"", department:"", email:"" };

function validate(f) {
  const e = {};
  if (!f.name.trim())        e.name        = "Full name is required";
  if (!f.department)         e.department  = "Please select a department";
  if (!f.email.trim())       e.email       = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Invalid email address";
  if (!f.description.trim()) e.description = "Description is required";
  else if (f.description.trim().length < 10) e.description = "Minimum 10 characters";
  return e;
}

function FormPage({ onSuccess }) {
  const [fields, setFields]   = useState(INIT);
  const [errors, setErrors]   = useState({});
  const [touched, setTouched] = useState({});
  const [busy, setBusy]       = useState(false);
  const [apiErr, setApiErr]   = useState("");

const [departments, setDepartments] = useState([]);

   useEffect(() => {
      fetchDepartments()
        .then(setDepartments)
        .catch(() => setDepartments([]));
    }, []);
  const change = e => {
    const { name, value } = e.target;
    setFields(f => ({...f,[name]:value}));
    setApiErr("");
    if (touched[name]) {
      const errs = validate({...fields,[name]:value});
      setErrors(p => ({...p,[name]:errs[name]}));
    }
  };
  const blur = e => {
    const { name } = e.target;
    setTouched(t => ({...t,[name]:true}));
    setErrors(p => ({...p,[name]:validate(fields)[name]}));
  };
  const reset = () => { setFields(INIT); setErrors({}); setTouched({}); setApiErr(""); };

  const submit = async () => {
    const all = Object.fromEntries(Object.keys(INIT).map(k=>[k,true]));
    setTouched(all);
    const errs = validate(fields);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setApiErr("");
    try {
      const ticket = await apiSubmitTicket(fields);
      onSuccess(ticket);
    } catch (err) {
      setApiErr("Failed to submit ticket. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const fld = name => ({
    name, value:fields[name], onChange:change, onBlur:blur,
    className:`fi${errors[name]&&touched[name]?" e":""}`,
  });

  return (
    <div className="page pin fp">
      <div className="fp-hero">
        <div className="fp-tag"><div className="fp-tag-dot">✦</div><span className="fp-tag-txt">Support Portal</span></div>
        <h1 className="fp-title">Submit a <span className="hi">Ticket</span></h1>
        <p className="fp-sub">Describe your issue clearly and our team will resolve it fast. Every detail helps us help you better.</p>
      </div>

      <div className="fp-card">
        <div className="fp-body">
          <div className="fp-sh">
            <div className="fp-sn">01</div>
            <div className="fp-sl">Your Information</div>
            <div className="fp-sline"/>
          </div>

          {apiErr && (
            <div className="fp-err-banner">
              <span>⚠</span> {apiErr}
            </div>
          )}

          <div className="g2">
            {/* Name */}
            <div className="fld">
              <label className="fld-lbl">Full Name <span className="fld-req">*</span></label>
              <div className="fld-w">
                <span className="fld-ico">👤</span>
                <input type="text" placeholder="John Doe" {...fld("name")} />
              </div>
              {errors.name && touched.name && <span className="fld-err">⚠ {errors.name}</span>}
            </div>

            {/* Department */}
            <div className="fld">
              <label className="fld-lbl">Department <span className="fld-req">*</span></label>
              <div className="fld-w">
                <select className={`fi fi-sel${errors.department&&touched.department?" e":""}`}
                  name="department" value={fields.department} onChange={change} onBlur={blur}>
                  <option value="">Select Department…</option>
                  {departments.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              {errors.department && touched.department && <span className="fld-err">⚠ {errors.department}</span>}
            </div>

            {/* Email */}
            <div className="fld s2">
              <label className="fld-lbl">Email Address <span className="fld-req">*</span></label>
              <div className="fld-w">
                <span className="fld-ico">✉</span>
                <input type="email" placeholder="you@company.com" {...fld("email")} />
              </div>
              {errors.email && touched.email && <span className="fld-err">⚠ {errors.email}</span>}
            </div>

            {/* Description */}
            <div className="fld s2">
              <label className="fld-lbl">Ticket Description <span className="fld-req">*</span></label>
              <div className="fld-w">
                <span className="fld-ico top">📝</span>
                <textarea className={`fi fi-ta${errors.description&&touched.description?" e":""}`}
                  style={{paddingLeft:42}} maxLength={500}
                  placeholder="Describe the issue in detail — what happened, when it started, and steps to reproduce…"
                  name="description" value={fields.description} onChange={change} onBlur={blur} />
              </div>
              <div className="cbar">
                <div className="ctrack"><div className="cfill" style={{width:`${(fields.description.length/500)*100}%`}}/></div>
                <span className="cnum">{fields.description.length}/500</span>
              </div>
              {errors.description && touched.description && <span className="fld-err">⚠ {errors.description}</span>}
            </div>
          </div>

          <div className="fp-div"/>
          <div className="btn-row">
            <button className="btn btn-can" onClick={reset}>✕ Cancel</button>
            <button className="btn btn-rst" onClick={reset}>↺ Reset</button>
            <button className="btn btn-sub" onClick={submit} disabled={busy}>
              {busy ? <><span className="sp"/>Submitting…</> : <>→ Submit Ticket</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══ SUCCESS PAGE ══ */
function SuccessPage({ ticket, onViewList, onNewTicket }) {
  // Auto-redirect after 6 seconds
  useEffect(() => {
    const t = setTimeout(onViewList, 6000);
    return () => clearTimeout(t);
  }, [onViewList]);

  return (
    <div className="suc-page">
      <div className="suc-card">
        <div className="suc-inner">
          <div className="suc-orb">✓</div>
          <div className="suc-h">Ticket Submitted!</div>
          <p className="suc-p">
            Your request has been logged in our system. Our team will review it and respond shortly.
            Redirecting to dashboard in a few seconds…
          </p>
          <div className="suc-meta">
            {ticket.id && (
              <div className="suc-row">
                <span className="suc-rk">Ticket ID</span>
                <span className="suc-id">#{ticket.ticketNumber}</span>
              </div>
            )}
            <div className="suc-row">
              <span className="suc-rk">Submitted By</span>
              <span className="suc-rv">{ticket.name}</span>
            </div>
            <div className="suc-row">
              <span className="suc-rk">Department</span>
              <span className="suc-rv">{ticket.department}</span>
            </div>
            <div className="suc-row">
              <span className="suc-rk">Status</span>
              <span className="suc-rv" style={{color:STATUS_CFG["Open"].color,fontWeight:600}}>● Open</span>
            </div>
          </div>
          <div className="suc-actions">
            <button className="btn-new-t" onClick={onNewTicket}>＋ New Ticket</button>
            <button className="btn-view" onClick={onViewList}>→ View Dashboard</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══ LIST PAGE ══ */
function ListPage({ refresh, onNewTicket }) {
  const [tickets, setTickets]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [apiErr, setApiErr]     = useState("");
  const [updating, setUpdating] = useState(false);
  const [search, setSearch]     = useState("");
  const [filter, setFilter]     = useState("All");
  const [sortF, setSortF]       = useState("createdAt");
  const [sortD, setSortD]       = useState("desc");
  const [page, setPage]         = useState(1);
  const [toast, setToast]       = useState(null);
  const [modal, setModal]       = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setApiErr("");
    try {
      const data = await apiFetchTickets();
      setTickets(data);
    } catch {
      setApiErr("Could not load tickets from Liferay. Check your API configuration.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load, refresh]);

  const showToast = (msg, isErr=false) => {
    setToast({msg, isErr});
    setTimeout(() => setToast(null), 3000);
  };

  const updateStatus = async (id, status) => {
    setUpdating(true);
    try {
      await apiUpdateStatus(id, status);
      setTickets(ts => ts.map(t => t.id===id ? {...t,status} : t));
      showToast(`Status updated → ${status}`);
    } catch {
      showToast("Failed to update status.", true);
    } finally {
      setUpdating(false);
    }
  };

  const sortBy = f => {
    if (sortF===f) setSortD(d=>d==="asc"?"desc":"asc");
    else { setSortF(f); setSortD("asc"); }
    setPage(1);
  };

  const filtered = useMemo(() => {
    let list = [...tickets];
    if (filter !== "All") list = list.filter(t => t.status===filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        t.id.toLowerCase().includes(q) || t.name.toLowerCase().includes(q) ||
        t.department.toLowerCase().includes(q) || t.email.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    }
    list.sort((a,b) => {
      let va=a[sortF], vb=b[sortF];
      if (sortF==="createdAt") { va=new Date(va); vb=new Date(vb); }
      else { va=String(va).toLowerCase(); vb=String(vb).toLowerCase(); }
      return va<vb?(sortD==="asc"?-1:1):va>vb?(sortD==="asc"?1:-1):0;
    });
    return list;
  }, [tickets, filter, search, sortF, sortD]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged      = filtered.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE);

  const stats = useMemo(() => ({
    total:      tickets.length,
    open:       tickets.filter(t=>t.status==="Open").length,
    inprogress: tickets.filter(t=>t.status==="In Progress").length,
    resolved:   tickets.filter(t=>t.status==="Resolved").length,
    pending:    tickets.filter(t=>t.status==="Pending").length,
  }), [tickets]);

  const Th = ({field,label,className}) => (
    <th className={`${sortF===field?"s":""} ${className||""}`} onClick={()=>sortBy(field)}>
      {label}<span className="sar">{sortF===field?(sortD==="asc"?"↑":"↓"):"↕"}</span>
    </th>
  );

  const SROW = [
    {num:stats.total,      lbl:"Total",   color:"#a78bfa", gc:"rgba(167,139,250,0.15)"},
    {num:stats.open,       lbl:"Open",    color:STATUS_CFG["Open"].color,        gc:STATUS_CFG["Open"].glow},
    {num:stats.inprogress, lbl:"Active",  color:STATUS_CFG["In Progress"].color, gc:STATUS_CFG["In Progress"].glow},
    {num:stats.resolved,   lbl:"Resolved",color:STATUS_CFG["Resolved"].color,    gc:STATUS_CFG["Resolved"].glow},
    {num:stats.pending,    lbl:"Pending", color:STATUS_CFG["Pending"].color,     gc:STATUS_CFG["Pending"].glow},
  ];

  return (
    <div className="page pin lp">
      {updating && <div className="pbar"/>}

      {/* Header */}
      <div className="lp-hero">
        <div className="lp-hl">
          <div className="eyebrow"><span className="eb"/>Support Dashboard</div>
          <h1 className="lp-title">Ticket <em>Management</em></h1>
          <p className="lp-sub">Monitor, filter and update all submitted tickets in real-time via Liferay Objects API.</p>
        </div>
        <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:12}}>
          <button className="lp-new-btn" onClick={onNewTicket}>＋ New Ticket</button>
          <div className="stat-row">
            {SROW.map(s => (
              <div className="stat-card" key={s.lbl} style={{"--gc":s.gc}}>
                <div className="stat-n" style={{color:s.color,textShadow:`0 0 20px ${s.gc}`}}>{s.num}</div>
                <div className="stat-l">{s.lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* API Error */}
      {apiErr && (
        <div className="err-banner">
          <span>⚠</span> {apiErr}
          <button className="retry-btn" onClick={load}>↺ Retry</button>
        </div>
      )}

      {/* Toolbar */}
      <div className="toolbar">
        <div className="sw">
          <span className="si">🔍</span>
          <input className="srch" placeholder="Search tickets, names, departments…"
            value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/>
        </div>
        <div className="pills">
          {["All",...ALL_STATUSES].map(s => (
            <button key={s} className={`pill${filter===s?" on":""}`} onClick={()=>{setFilter(s);setPage(1);}}>{s}</button>
          ))}
        </div>
        <select className="srt" value={sortF} onChange={e=>{setSortF(e.target.value);setPage(1);}}>
          <option value="createdAt">Sort: Date</option>
          <option value="name">Sort: Name</option>
          <option value="status">Sort: Status</option>
          <option value="department">Sort: Dept</option>
        </select>
      </div>

      {/* Table */}
      <div className="tbl-shell">
        {loading ? (
          <div className="ctr"><div className="lsp"/>Loading from Liferay…</div>
        ) : paged.length===0 ? (
          <div className="ctr" style={{flexDirection:"column"}}>
            <div className="emp-ic">{apiErr?"⚠":"🎫"}</div>
            <div className="emp-msg">{apiErr?"Connection error":"No tickets found"}</div>
            <div className="emp-sub">{!apiErr && filter!=="All" ? `No ${filter} tickets` : !apiErr ? "Submit your first ticket to get started" : ""}</div>
          </div>
        ) : (
          <table className="dtbl">
            <thead>
              <tr>
                <Th field="ticketNumber"   label="Ticket Number"/>
                <Th field="name"       label="Submitted By"/>
                <Th field="department" label="Department" className="h-sm"/>
                <th className="h-md">Description</th>
                <Th field="createdAt"  label="Date" className="h-sm"/>
                <Th field="status"     label="Status"/>
              </tr>
            </thead>
            <tbody>
              {paged.map((t,i) => (
                <tr key={t.id} style={{animationDelay:`${i*0.04}s`}}>
                  <td><span className="t-num">{t.ticketNumber}</span></td>
                  <td>
                    <div className="sub-nm">{t.name}</div>
                    <div className="sub-em">{t.email}</div>
                  </td>
                  <td className="h-sm"><span className="dept">{t.department}</span></td>
                  <td className="h-md">
                    <div className="desc-t" title={t.description} onClick={()=>setModal(t)}>{t.description}</div>
                  </td>
                  <td className="h-sm">
                    <div className="dt-m">{fmtDate(t.createdAt)}</div>
                    <div className="dt-a">{timeAgo(t.createdAt)}</div>
                  </td>
                  <td><StatusCell ticket={t} onUpdate={updateStatus}/></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {!loading && filtered.length>0 && (
        <div className="pag">
          <span>Showing {Math.min((page-1)*PAGE_SIZE+1,filtered.length)}–{Math.min(page*PAGE_SIZE,filtered.length)} of {filtered.length} ticket{filtered.length!==1?"s":""}</span>
          <div className="pag-btns">
            <button className="pag-btn" onClick={()=>setPage(1)} disabled={page===1}>«</button>
            <button className="pag-btn" onClick={()=>setPage(p=>p-1)} disabled={page===1}>‹</button>
            {Array.from({length:totalPages},(_,i)=>i+1).map(p=>(
              <button key={p} className={`pag-btn${page===p?" on":""}`} onClick={()=>setPage(p)}>{p}</button>
            ))}
            <button className="pag-btn" onClick={()=>setPage(p=>p+1)} disabled={page===totalPages}>›</button>
            <button className="pag-btn" onClick={()=>setPage(totalPages)} disabled={page===totalPages}>»</button>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast">
          <span className={toast.isErr?"tok-err":"tok"}>✓</span>{toast.msg}
        </div>
      )}
      {modal && <Modal ticket={modal} onClose={()=>setModal(null)}/>}
    </div>
  );
}

/* ══ ROOT APP ══ */
// Views: "list" | "form" | "success"
export default function App() {
  const [view, setView]         = useState("list");   // ← starts on listing page
  const [refresh, setRefresh]   = useState(0);
  const [lastTicket, setLastTicket] = useState(null);

  const goList   = useCallback(() => { setView("list"); setRefresh(r=>r+1); }, []);
  const goForm   = useCallback(() => setView("form"), []);
  const onSuccess = useCallback((ticket) => {
    setLastTicket(ticket);
    setView("success");
  }, []);

  return (
    <>
      <div className="root">
        <div className="mesh"/><div className="mesh2"/><div className="grid-bg"/>

        {/* NAV */}
        <nav className="nav">
          <div className="nav-logo">
            <div className="nav-lm">T#</div>
            <span className="nav-ln">Ticket<b>Flow</b></span>
          </div>
          <button className={`nav-tab${view==="list"?" act":""}`} onClick={goList}>
            ◧ Dashboard
          </button>
          <button className={`nav-tab${view==="form"?" act":""}`} onClick={goForm}>
            ＋ New Ticket
          </button>
        </nav>

        {/* VIEWS */}
        {view==="list"    && <ListPage    key={refresh} refresh={refresh} onNewTicket={goForm}/>}
        {view==="form"    && <FormPage    key="form"    onSuccess={onSuccess}/>}
        {view==="success" && <SuccessPage key="success" ticket={lastTicket} onViewList={goList} onNewTicket={goForm}/>}
      </div>
    </>
  );
}