import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import "./AddNewNews.css";

const BASE_API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const NEWS_API = `${BASE_API}/news`;
const CATEGORIES_API = `${BASE_API}/categories?status=Active`;
const AUTHORS_API = `${BASE_API}/authors`;

const paths = {
  doc: "M6 3h8l4 4v14H6zM9 11h6M9 15h6",
  tag: "M3 3h8l10 10-8 8L3 11zM7.5 7.5h.01",
  calendar: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4 4",
  upload: "M7 18a5 5 0 0 1-.5-10A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9M12 20v-8M9 15l3-3 3 3",
  chevron: "M6 9l6 6 6-6",
  check: "M5 12l5 5 9-10",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2",
  close: "M6 6l12 12M18 6L6 18",
  reset: "M4 12a8 8 0 1 0 3-6.2M4 4v5h5",
  send: "M21 3L10 14M21 3l-7 18-4-7-7-4z",
  quote: "M5 7h5v6l-3 4M14 7h5v6l-3 4",
  bullets: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  numbers: "M10 6h10M10 12h10M10 18h10M4 4h1v5M4 15h2l-2 4h2",
  left: "M4 6h16M4 10h10M4 14h16M4 18h10",
  center: "M4 6h16M7 10h10M4 14h16M7 18h10",
  right: "M4 6h16M10 10h10M4 14h16M10 18h10",
  link: "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1",
  image: "M4 5h16v14H4zM4 17l5-5 4 4 3-3 4 4M15.5 9h.01",
  video: "M3 6h18v12H3zM10 9l5 3-5 3z",
  table: "M4 5h16v14H4zM4 10h16M4 15h16M10 5v14",
  undo: "M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10",
  redo: "M15 7l5 5-5 5M20 12H9a5 5 0 0 0 0 10",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5",
};
const Icon = ({ name }) => (
  <svg className="AddNewNews__icon" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>
);

/* keeps editor formatting and removes anything unsafe */
const clean = (html) => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const allowed = "B STRONG I EM U S STRIKE H2 H3 P DIV SPAN BR BLOCKQUOTE UL OL LI A IMG IFRAME TABLE TBODY TR TH TD".split(" ");
  doc.querySelectorAll("script,style,object,svg,math,template").forEach((el) => el.remove());
  [...doc.body.querySelectorAll("*")].reverse().forEach((el) => {
    if (!allowed.includes(el.tagName)) return el.replaceWith(...el.childNodes);
    const href = el.getAttribute("href") || "";
    const src = el.getAttribute("src") || "";
    const align = el.style.textAlign;
    [...el.attributes].forEach((a) => el.removeAttribute(a.name));
    if (align) el.style.textAlign = align;
    if (el.tagName === "A" && /^https?:\/\//i.test(href)) el.setAttribute("href", href);
    if (el.tagName === "IMG" && /^(https?:\/\/|data:image\/)/i.test(src)) el.setAttribute("src", src);
    if (el.tagName === "IFRAME") {
      if (!src.startsWith("https://www.youtube.com/embed/")) return el.remove();
      el.setAttribute("src", src);
      el.setAttribute("allowfullscreen", "");
    }
  });
  return doc.body.innerHTML;
};

const Select = ({ value, options, onChange, placeholder, icon, label }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const onKeyDown = (e) => {
    if (e.key === "Escape") setOpen(false);
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    if (!open) return setOpen(true);
    const items = [...ref.current.querySelectorAll("li button")];
    const from = items.indexOf(document.activeElement);
    const step = e.key === "ArrowDown" ? 1 : -1;
    items[from < 0 ? 0 : (from + step + items.length) % items.length].focus();
  };

  return (
    <div ref={ref} className="AddNewNews__select" onKeyDown={onKeyDown}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button type="button" className={`AddNewNews__trigger ${value ? "" : "AddNewNews__trigger--empty"}`}
        aria-label={label} aria-expanded={open} onClick={(e) => { e.currentTarget.focus(); setOpen(!open); }}>
        {icon}
        <span>{value || placeholder}</span>
        <Icon name="chevron" />
      </button>
      <ul className={`AddNewNews__menu ${open ? "AddNewNews__menu--open" : ""}`}>
        {options.map((o) => (
          <li key={o}>
            <button type="button" className={o === value ? "AddNewNews__selected" : ""}
              onMouseDown={(e) => e.preventDefault()} onClick={() => { onChange(o); setOpen(false); }}>
              {o} {o === value && <Icon name="check" />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

const formats = { Normal: "p", "Heading 2": "h2", "Heading 3": "h3" };
const tools = [
  ["bold", "B"], ["italic", "I"], ["underline", "U"], ["strikeThrough", "S"], null,
  ["formatBlock", "quote", "blockquote"], ["insertUnorderedList", "bullets"], ["insertOrderedList", "numbers"], null,
  ["justifyLeft", "left"], ["justifyCenter", "center"], ["justifyRight", "right"], null,
  ["createLink", "link"], ["image", "image"], ["video", "video"], ["table", "table"], null,
  ["undo", "undo"], ["redo", "redo"],
];

const Editor = ({ value, onChange }) => {
  const area = useRef(null);
  const file = useRef(null);
  const range = useRef(null);
  const [format, setFormat] = useState("Normal");
  const [code, setCode] = useState(false);

  useEffect(() => {
    if (!code) area.current.innerHTML = clean(value);
  }, [code]);

  const remember = () => {
    const selection = window.getSelection();
    if (selection.rangeCount && area.current.contains(selection.anchorNode)) range.current = selection.getRangeAt(0).cloneRange();
  };

  const run = (command, arg) => {
    area.current.focus();
    if (range.current) {
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range.current);
    }
    document.execCommand(command, false, arg);
    remember();
    onChange(area.current.innerHTML);
  };

  const tool = (command, arg) => {
    if (command === "image") return file.current.click();
    if (command === "createLink") {
      const url = window.prompt("Link URL", "https://");
      return url && run(command, url);
    }
    if (command === "video") {
      const url = window.prompt("Paste a YouTube link");
      const id = url?.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)?.[1];
      if (url && !id) return window.alert("That is not a valid YouTube link.");
      return id && run("insertHTML", `<iframe src="https://www.youtube.com/embed/${id}" allowfullscreen></iframe><p><br></p>`);
    }
    if (command === "table") return run("insertHTML", `<table><tbody>${"<tr><td><br></td><td><br></td><td><br></td></tr>".repeat(2)}</tbody></table><p><br></p>`);
    run(command, arg);
  };

  const addImage = (e) => {
    const picked = e.target.files[0];
    e.target.value = "";
    if (!picked || picked.size > 5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => run("insertImage", reader.result);
    reader.readAsDataURL(picked);
  };

  return (
    <div className="AddNewNews__editor">
      <div className="AddNewNews__toolbar">
        <Select label="Text style" value={format} options={Object.keys(formats)}
          onChange={(v) => { setFormat(v); if (!code) run("formatBlock", formats[v]); }} />
        {tools.map((t, i) => t ? (
          <button key={t[0]} type="button" title={t[0]} aria-label={t[0]} disabled={code}
            className={`AddNewNews__tool AddNewNews__tool--${t[0]}`}
            onMouseDown={(e) => e.preventDefault()} onClick={() => tool(t[0], t[2])}>
            {paths[t[1]] ? <Icon name={t[1]} /> : t[1]}
          </button>
        ) : <i key={i} className="AddNewNews__divider" />)}
        <button type="button" title="HTML code" aria-label="HTML code" aria-pressed={code}
          className="AddNewNews__tool" onClick={() => setCode(!code)}>
          <Icon name="code" />
        </button>
        <input ref={file} type="file" accept="image/*" hidden onChange={addImage} />
      </div>
      {code ? (
        <textarea className="AddNewNews__content" aria-label="HTML source" value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <div ref={area} className="AddNewNews__content" contentEditable role="textbox" aria-label="News content"
          data-placeholder="Write your news content here..." onKeyUp={remember} onMouseUp={remember} onBlur={remember}
          onInput={(e) => onChange(e.currentTarget.innerHTML)} />
      )}
    </div>
  );
};

const Modal = ({ title, text, confirm, onConfirm, onClose }) => {
  const ref = useRef(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog ref={ref} className={`AddNewNews__modal ${closing ? "AddNewNews__modal--closing" : ""}`}
      onClose={onClose} onCancel={(e) => { e.preventDefault(); setClosing(true); }}
      onAnimationEnd={() => closing && ref.current.close()}>
      <h3>{title}</h3>
      <p>{text}</p>
      <div>
        {onConfirm && <button type="button" className="AddNewNews__btn AddNewNews__btn--soft" onClick={() => setClosing(true)}>Cancel</button>}
        <button type="button" className="AddNewNews__btn" onClick={() => { onConfirm?.(); setClosing(true); }}>{confirm}</button>
      </div>
    </dialog>
  );
};

const Head = ({ icon, children }) => (
  <h2 className="AddNewNews__head"><span><Icon name={icon} /></span>{children}</h2>
);

const blank = () => ({
  title: "", image: "", imageFile: null, content: "", category: "", author: "", tags: "", status: "Published",
  featured: false, publishDate: new Date().toLocaleDateString("en-CA"), publishTime: "12:00",
  expiryDate: "", expiryTime: "", metaTitle: "", metaDescription: "",
});

const AddNewNews = ({ onSubmit }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit") || location.state?.news?.id || "";
  const isEditing = Boolean(editId);

  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [data, setData] = useState(blank);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [popup, setPopup] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (key, value) => { setData((d) => ({ ...d, [key]: value })); setError(""); };
  const bind = (key) => ({ value: data[key], onChange: (e) => set(key, e.target.value) });
  const tags = data.tags.split(",").map((t) => t.trim()).filter(Boolean);

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const [catRes, authRes] = await Promise.all([fetch(CATEGORIES_API), fetch(AUTHORS_API)]);
        if (catRes.ok) {
          const catData = await catRes.json();
          setCategories(catData.filter((c) => c.status === "Active").map((c) => c.name));
        }
        if (authRes.ok) {
          const authData = await authRes.json();
          const activeAuthors = authData.filter((a) => a.status === "Active").map((a) => a.name);
          setAuthors(activeAuthors);
          if (!isEditing && activeAuthors.length) {
            setData((d) => (d.author ? d : { ...d, author: activeAuthors[0] }));
          }
        }
      } catch {
        // leave lists empty if request fails
      }
    };
    loadMeta();
  }, [isEditing]);

  useEffect(() => {
    if (!editId) return;
    const applyNews = (n) => {
      if (!n) return;
      setData({
        title: n.title || "",
        image: n.image || "",
        imageFile: null,
        content: n.content || "",
        category: n.category || "",
        author: n.author || "",
        tags: Array.isArray(n.tags) ? n.tags.join(", ") : (n.tags || ""),
        status: n.status || "Published",
        featured: Boolean(n.featured),
        publishDate: n.publishDate || n.date || new Date().toLocaleDateString("en-CA"),
        publishTime: n.publishTime || "12:00",
        expiryDate: n.expiryDate || "",
        expiryTime: n.expiryTime || "",
        metaTitle: n.metaTitle || "",
        metaDescription: n.metaDescription || "",
      });
      setVersion((v) => v + 1);
    };

    const fromState = location.state?.news;
    if (fromState && String(fromState.id) === String(editId)) {
      applyNews(fromState);
      return;
    }

    fetch(`${NEWS_API}/${editId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(applyNews)
      .catch(() => {});
  }, [editId, location.state]);

  const reset = () => {
    setData({ ...blank(), author: authors[0] || "" });
    setError("");
    setVersion((v) => v + 1);
  };

  const upload = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) return setError("Choose an image up to 5MB.");
    const reader = new FileReader();
    reader.onload = () => {
      setData((d) => ({ ...d, image: reader.result, imageFile: file }));
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const body = new DOMParser().parseFromString(data.content, "text/html").body;
    const publish = `${data.publishDate}T${data.publishTime}`;
    if (!data.title.trim()) return "Enter the news title.";
    if (!isEditing && !data.image && !data.imageFile) return "Add a featured image.";
    if (!body.textContent.trim() && !body.querySelector("img,iframe")) return "Write the news content.";
    if (!data.category) return "Select a category.";
    if (!data.publishDate || !data.publishTime) return "Set the publish date and time.";
    if (data.status === "Scheduled" && new Date(publish) <= new Date()) return "Scheduled news needs a future date and time.";
    if (data.expiryDate && `${data.expiryDate}T${data.expiryTime || "23:59"}` <= publish) return "Expiry must be after the publish date.";
    return "";
  };

  const submit = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);
    setBusy(true);
    try {
      const body = new FormData();
      body.append("title", data.title.trim());
      body.append("content", clean(data.content));
      body.append("category", data.category);
      body.append("author", data.author || authors[0] || "Admin");
      body.append("tags", JSON.stringify(tags));
      body.append("status", data.status);
      body.append("featured", String(Boolean(data.featured)));
      body.append("publishDate", data.publishDate);
      body.append("publishTime", data.publishTime);
      body.append("expiryDate", data.expiryDate || "");
      body.append("expiryTime", data.expiryTime || "");
      body.append("metaTitle", data.metaTitle.trim());
      body.append("metaDescription", data.metaDescription.trim());
      if (data.imageFile) body.append("image", data.imageFile);
      else if (isEditing && !data.image) body.append("image", "");

      const url = isEditing ? `${NEWS_API}/${editId}` : NEWS_API;
      const method = isEditing ? "PUT" : "POST";
      const res = await fetch(url, { method, body });
      const saved = await res.json();
      if (!res.ok) throw new Error(saved.message || "Could not save the news.");

      await onSubmit?.(saved);
      reset();
      navigate("/news");
    } catch (err) {
      setError(err.message || "Could not save the news. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const action = isEditing
    ? "Save Changes"
    : { Published: "Publish News", Draft: "Save Draft", Scheduled: "Schedule News" }[data.status];

  return (
    <form className="AddNewNews" onSubmit={submit} noValidate
      onKeyDown={(e) => e.key === "Enter" && e.target.tagName === "INPUT" && e.preventDefault()}>
      <section className="AddNewNews__card AddNewNews__main">
        <Head icon="doc">Basic Information</Head>
        <label className="AddNewNews__field">
          <b>News Title <em>*</em></b>
          <input className="AddNewNews__input" placeholder="Enter news title..." {...bind("title")} />
        </label>

        <div className="AddNewNews__field">
          <b>Featured Image <em>*</em></b>
          <div className="AddNewNews__media">
            <label className="AddNewNews__drop" onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); upload(e.dataTransfer.files[0]); }}>
              <input type="file" accept="image/*" onChange={(e) => { upload(e.target.files[0]); e.target.value = ""; }} />
              <Icon name="upload" />
              <strong>Drag & drop an image here or click to browse</strong>
              <small>(Recommended size: 1200 × 630px)</small>
            </label>
            {data.image && (
              <figure className="AddNewNews__preview">
                <img src={data.image} alt="Featured preview" />
                <button type="button" aria-label="Remove image" onClick={() => setData((d) => ({ ...d, image: "", imageFile: null }))}><Icon name="close" /></button>
              </figure>
            )}
          </div>
        </div>

        <div className="AddNewNews__field AddNewNews__grow">
          <b>News Content <em>*</em></b>
          <Editor key={version} value={data.content} onChange={(v) => set("content", v)} />
        </div>
      </section>

      <aside className="AddNewNews__side">
        <section className="AddNewNews__card">
          <Head icon="tag">News Settings</Head>
          <div className="AddNewNews__field">
            <b>Category <em>*</em></b>
            <Select label="Category" placeholder={categories.length ? "Select Category" : "No active categories"} value={data.category} options={categories} onChange={(v) => set("category", v)} />
          </div>
          <div className="AddNewNews__field">
            <b>Author</b>
            <Select label="Author" placeholder={authors.length ? "Select Author" : "No active authors"} value={data.author} options={authors} onChange={(v) => set("author", v)}
              icon={<span className="AddNewNews__avatar">{(data.author || "A").charAt(0)}</span>} />
          </div>
          <label className="AddNewNews__field">
            <b>Tags</b>
            <input className="AddNewNews__input" placeholder="Add tags (comma separated)..." {...bind("tags")} />
            {tags.length > 0 && <span className="AddNewNews__chips">{tags.map((t, i) => <i key={i}>#{t}</i>)}</span>}
          </label>
          <div className="AddNewNews__field">
            <b>Status</b>
            <div className="AddNewNews__status">
              {[["Published", "check"], ["Draft", "clock"], ["Scheduled", "clock"]].map(([name, icon]) => (
                <button key={name} type="button" aria-pressed={data.status === name} onClick={() => set("status", name)}>
                  <Icon name={icon} /> {name}
                </button>
              ))}
            </div>
          </div>
          <label className="AddNewNews__toggle">
            <b>Featured News</b>
            <input type="checkbox" checked={data.featured} onChange={(e) => set("featured", e.target.checked)} />
            <small>Show this news in featured section</small>
          </label>
        </section>

        <section className="AddNewNews__card">
          <Head icon="calendar">Publish Options</Head>
          {[["Publish Date", "publish"], ["Expiry Date (Optional)", "expiry"]].map(([label, key]) => (
            <div key={key} className="AddNewNews__dates">
              <b>{label}</b>
              <input className="AddNewNews__input" type="date" aria-label={`${key} date`} {...bind(`${key}Date`)} />
              <input className="AddNewNews__input" type="time" aria-label={`${key} time`} {...bind(`${key}Time`)} />
            </div>
          ))}
        </section>
      </aside>

      <section className="AddNewNews__card AddNewNews__seo">
        <div>
          <Head icon="search">SEO Settings</Head>
          <label className="AddNewNews__field">
            <b>Meta Title <small>{data.metaTitle.length}/60</small></b>
            <input className="AddNewNews__input" maxLength="60" placeholder="Enter meta title..." {...bind("metaTitle")} />
          </label>
        </div>
        <label className="AddNewNews__field">
          <b>Meta Description <small>{data.metaDescription.length}/160</small></b>
          <textarea className="AddNewNews__input" maxLength="160" rows="3" placeholder="Enter meta description..." {...bind("metaDescription")} />
        </label>
      </section>

      <div className="AddNewNews__actions">
        {error && <p role="alert">{error}</p>}
        <button type="button" className="AddNewNews__btn AddNewNews__btn--soft" onClick={() => setPopup("reset")}>
          <Icon name="reset" /> Reset
        </button>
        <button type="submit" className="AddNewNews__btn" disabled={busy}>
          <Icon name="send" /> {busy ? "Saving..." : action}
        </button>
      </div>

      {popup === "reset" && (
        <Modal title="Reset form?" text="Everything you entered will be cleared." confirm="Reset" onConfirm={reset} onClose={() => setPopup(null)} />
      )}
      {popup === "done" && (
        <Modal title="✓ Success" text="Your news has been submitted." confirm="OK" onClose={() => setPopup(null)} />
      )}
    </form>
  );
};

export default AddNewNews;