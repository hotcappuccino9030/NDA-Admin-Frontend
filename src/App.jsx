import { useEffect, useMemo, useState } from "react";
import { FileText, LayoutDashboard, Image, Users, Settings, Search, Plus, Pencil, Trash2, Save, X, RefreshCw, ChevronRight } from "lucide-react";
import { api } from "./api";

const blank = {
  pageName:"", pageKey:"", logoUrl:"", brandName:"NDA", eyebrowText:"NDA 01 CIRCLE",
  heroImageUrl:"", heroHeadline:"Build on common ground.",
  heroDescription:"A secure place for connections that matter to building, together.",
  backgroundColor:"#071226", headlineColor:"#FFFFFF", descriptionColor:"#FFFFFF",
  formTitle:"Create your account", formSubtitle:"Get started with your NDA account.",
  emailLabel:"Personal email", passwordLabel:"Password", confirmPasswordLabel:"Confirm password",
  newsletterText:"Yes, I'd like NDA Updates.", submitButtonText:"Create account",
  agreementText:"By creating an account, you agree to the", termsLabel:"Terms of Service",
  termsUrl:"/terms", privacyLabel:"Privacy Policy", privacyUrl:"/privacy",
  copyrightText:"© 2026 NDA", supportText:"Get support", supportUrl:"/support", status:"draft"
};

const sections = [
  { title:"Brand & Header", fields:[["logoUrl","Logo URL","text"],["brandName","Brand Name","text"],["eyebrowText","Eyebrow Text","text"]] },
  { title:"Hero Section", fields:[["heroImageUrl","Hero Image URL","text"],["heroHeadline","Hero Headline","text"],["heroDescription","Hero Description","textarea"],["backgroundColor","Background Color","color"],["headlineColor","Headline Color","color"],["descriptionColor","Description Color","color"]] },
  { title:"Registration Form", fields:[["formTitle","Form Title","text"],["formSubtitle","Form Subtitle","text"],["emailLabel","Email Label","text"],["passwordLabel","Password Label","text"],["confirmPasswordLabel","Confirm Password Label","text"],["newsletterText","Newsletter Text","text"],["submitButtonText","Submit Button Text","text"]] },
  { title:"Legal Information", fields:[["agreementText","Agreement Text","textarea"],["termsLabel","Terms Label","text"],["termsUrl","Terms URL","text"],["privacyLabel","Privacy Label","text"],["privacyUrl","Privacy URL","text"]] },
  { title:"Footer", fields:[["copyrightText","Copyright Text","text"],["supportText","Support Text","text"],["supportUrl","Support URL","text"]] }
];

function Field({ field, value, onChange }) {
  const [name, label, type] = field;
  return <div className="field"><label htmlFor={name}>{label}</label>
    {type === "textarea"
      ? <textarea id={name} rows="3" value={value ?? ""} onChange={e => onChange(name,e.target.value)} />
      : <div className="input-line"><input id={name} type={type} value={value ?? ""} onChange={e => onChange(name,e.target.value)} />{type === "color" && <code>{value}</code>}</div>}
    <small>String</small>
  </div>;
}

export default function App() {
  const [pages,setPages] = useState([]);
  const [selectedId,setSelectedId] = useState("");
  const [form,setForm] = useState(blank);
  const [editing,setEditing] = useState(false);
  const [creating,setCreating] = useState(false);
  const [newPage,setNewPage] = useState({pageName:"",pageKey:""});
  const [search,setSearch] = useState("");
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState("");
  const [message,setMessage] = useState("");

  async function load(preferredId) {
    setLoading(true); setError("");
    try {
      const data = await api.list(); setPages(data);
      const id = preferredId || selectedId || data[0]?._id || "";
      const current = data.find(p => p._id === id);
      setSelectedId(current?._id || ""); setForm(current ? {...blank,...current} : blank);
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(""); }, []);
  const selected = pages.find(p => p._id === selectedId);
  const filtered = useMemo(() => pages.filter(p => `${p.pageName} ${p.pageKey}`.toLowerCase().includes(search.toLowerCase())),[pages,search]);
  const change = (key,value) => setForm(old => ({...old,[key]:value}));

  async function save() {
    setSaving(true); setError(""); setMessage("");
    try { const updated = await api.update(selectedId,form); setForm({...blank,...updated}); setEditing(false); await load(selectedId); setMessage("Changes saved to MongoDB."); }
    catch(e) { setError(e.message); } finally { setSaving(false); }
  }
  async function create(e) {
    e.preventDefault(); setSaving(true); setError("");
    try { const created = await api.create({...blank,...newPage,pageName:newPage.pageName.trim(),pageKey:newPage.pageKey.trim().toLowerCase()}); setCreating(false); setNewPage({pageName:"",pageKey:""}); await load(created._id); setMessage("Page created."); }
    catch(e) { setError(e.message); } finally { setSaving(false); }
  }
  async function remove() {
    if (!selected || !window.confirm(`Delete ${selected.pageName}? This cannot be undone.`)) return;
    try { await api.remove(selectedId); setEditing(false); setMessage("Page deleted."); await load(""); }
    catch(e) { setError(e.message); }
  }
  function select(p) { setSelectedId(p._id); setForm({...blank,...p}); setEditing(false); setMessage(""); }

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><b>N</b> NDA CMS</div><small className="nav-label">WORKSPACE</small>
      <div className="nav"><div><LayoutDashboard/>Dashboard</div><div className="active"><FileText/>Page Contents</div><div><Image/>Media Library</div><div><Users/>Administrators</div><div><Settings/>Settings</div></div>
      <div className="admin"><span>A</span><div><b>Administrator</b><small>CMS Manager</small></div></div>
    </aside>
    <main className="main">
      <header className="topbar">Workspace <ChevronRight size={14}/> Page Contents <span>● Admin account</span></header>
      <div className="content">
        <div className="heading"><div><small>CONTENT MANAGEMENT</small><h1>Page Details</h1><p>Manage the text, links and visual materials on your website.</p></div><button className="primary" onClick={()=>setCreating(true)}><Plus/> Add page</button></div>
        <div className="stats">
          <div><small>Total pages</small><b>{pages.length}</b></div>
          <div><small>Published</small><b>{pages.filter(p=>p.status==="published").length}</b></div>
          <div><small>Drafts</small><b>{pages.filter(p=>p.status==="draft").length}</b></div>
        </div>
        {error && <div className="alert error">{error}</div>}{message && <div className="alert success">{message}</div>}
        <div className="layout">
          <section className="panel list">
            <div className="panel-title"><div><b>Pages</b><small>Select a page to manage its details.</small></div><button className="icon" onClick={()=>load()} title="Refresh"><RefreshCw/></button></div>
            <div className="search"><Search/><input placeholder="Search pages..." value={search} onChange={e=>setSearch(e.target.value)}/></div>
            {loading ? <p className="empty">Loading...</p> : filtered.length===0 ? <p className="empty">No pages yet. Add your first page.</p> : filtered.map(p=><button key={p._id} onClick={()=>select(p)} className={`page ${p._id===selectedId?"chosen":""}`}><FileText/><span><b>{p.pageName}</b><small>/{p.pageKey}</small></span><i className={p.status}/></button>)}
          </section>
          <section className="panel details">
            {!selected ? <div className="empty-detail"><FileText/><h2>No page selected</h2><p>Select a page or create a new one.</p></div> : <>
              <div className="detail-head"><div><div className="title"><h2>{selected.pageName}</h2><span className={`badge ${selected.status}`}>{selected.status}</span></div><p>Page key: <code>{selected.pageKey}</code> · Updated {selected.updatedAt?new Date(selected.updatedAt).toLocaleString():"—"}</p></div>
                <div className="actions">{!editing ? <button className="primary" onClick={()=>setEditing(true)}><Pencil/> Edit details</button> : <><button className="secondary" onClick={()=>{setForm({...blank,...selected});setEditing(false)}}><X/> Cancel</button><button className="primary" disabled={saving} onClick={save}><Save/> {saving?"Saving...":"Save changes"}</button></>}<button className="delete" onClick={remove}><Trash2/></button></div>
              </div>
              <div className="table-caption"><b>PAGE CONTENT</b><span>24 editable fields</span></div>
              {sections.map((section,i)=><div className="section" key={section.title}><div className="section-head"><strong>{String(i+1).padStart(2,"0")}</strong><b>{section.title}</b></div><div className="table-scroll"><table><thead><tr><th>FIELD NAME</th><th>FIELD VALUE</th><th>DATA TYPE</th></tr></thead><tbody>{section.fields.map(f=><tr key={f[0]}><td><code>{f[0]}</code><b>{f[1]}</b></td><td>{editing?<Field field={f} value={form[f[0]]} onChange={change}/>:<span className="value">{form[f[0]] || <em>Not set</em>}{f[2]==="color"&&form[f[0]]&&<i className="swatch" style={{background:form[f[0]}}/>}</span>}</td><td><span className="type">String</span></td></tr>)}</tbody></table></div></div>)}
              <div className="status-row"><div><b>Publishing status</b><small>Choose whether this page is a draft or published.</small></div>{editing?<select value={form.status} onChange={e=>change("status",e.target.value)}><option value="draft">Draft</option><option value="published">Published</option></select>:<span className={`badge ${form.status}`}>{form.status}</span>}</div>
              {editing&&<div className="save-bottom"><button className="secondary" onClick={()=>{setForm({...blank,...selected});setEditing(false)}}>Cancel</button><button className="primary" disabled={saving} onClick={save}><Save/>{saving?"Saving...":"Save all changes"}</button></div>}
            </>}
          </section>
        </div>
      </div>
    </main>
    {creating&&<div className="overlay"><form className="modal" onSubmit={create}><div className="modal-head"><div><h2>Create a page</h2><p>Add a new content record to your CMS.</p></div><button type="button" className="icon" onClick={()=>setCreating(false)}><X/></button></div><label>Page name<input required placeholder="Registration Page" value={newPage.pageName} onChange={e=>setNewPage({...newPage,pageName:e.target.value})}/></label><label>Page key<input required pattern="[a-zA-Z0-9-]+" placeholder="signup" value={newPage.pageKey} onChange={e=>setNewPage({...newPage,pageKey:e.target.value})}/><small>Unique key using letters, numbers and hyphens.</small></label><div className="modal-actions"><button type="button" className="secondary" onClick={()=>setCreating(false)}>Cancel</button><button className="primary" disabled={saving}>{saving?"Creating...":"Create page"}</button></div></form></div>}
  </div>;
}
