import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import "./AddNewNews.css";

const BASE_API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const NEWS_API = `${BASE_API}/news`;
const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || "https://pub-ca88a684069d4094b5da71b608770188.r2.dev").replace(/\/+$/, "");

const MAX_IMAGES = 10;
const MAX_TAGS = 15;
const MAX_FILE = 5 * 1024 * 1024;

/* Categories shown in the frontend Navbar (top bar + directory dropdown) */
const sortAlpha = (list = []) =>
  [...list].sort((a, b) => String(a).localeCompare(String(b), "en", { sensitivity: "base" }));

const SITE_CATEGORIES = sortAlpha([
  "Latest", "Trending", "Politics", "Crime", "Sports", "Entertainment",
  "Odisha", "Local", "Anugola", "Chhendipada", "ରାଶିଫଳ", "Devotional",
  "Opinions", "World", "Media", "Tech", "Business",
  "Fashion", "Gallery", "Arts & Entertainments", "Food", "Economy", "Finance",
  "Education", "Health", "National", "Products", "Press", "Podcasts", "Weather",
]);
const mergeUnique = (...lists) => {
  const seen = new Set();
  return lists.flat().filter((name) => {
    const key = String(name || "").trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const assetUrl = (p) => {
  if (!p) return "";
  const s = String(p).trim();
  if (/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//i.test(s)) {
    return s.replace(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//i, `${R2_PUBLIC_URL}/uploads/`);
  }
  return /^(https?:|data:|blob:)/i.test(s) ? s : `${R2_PUBLIC_URL}/${s.replace(/^\/+/, "")}`;
};
const youtubeId = (url = "") => url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)?.[1] || "";
const newVideo = () => ({ key: uid(), url: "", title: "", description: "" });
const readFile = (file) => new Promise((resolve) => {
  const reader = new FileReader();
  reader.onload = () => resolve({ key: uid(), src: reader.result, file });
  reader.readAsDataURL(file);
});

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
  youtube: "M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM10 9.5v5l4.5-2.5z",
  play: "M8 5v14l11-7z",
  plus: "M12 5v14M5 12h14",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v6M12 7.5h.01",
  star: "M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z",
};
const Icon = ({ name }) => (
  <svg className="AddNewNews__icon" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>
);

const Avatar = ({ name, image }) => (image
  ? <img className="AddNewNews__avatar" src={image} alt="" />
  : <span className="AddNewNews__avatar">{(name || "A").charAt(0).toUpperCase()}</span>);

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

/* options can be plain strings, or { label, image, avatar } for people */
const Select = ({ value, options, onChange, placeholder, icon, label }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const items = options.map((o) => (typeof o === "string" ? { label: o } : o));

  const onKeyDown = (e) => {
    if (e.key === "Escape") setOpen(false);
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    if (!open) return setOpen(true);
    const buttons = [...ref.current.querySelectorAll("li button")];
    if (!buttons.length) return;
    const from = buttons.indexOf(document.activeElement);
    const step = e.key === "ArrowDown" ? 1 : -1;
    buttons[from < 0 ? 0 : (from + step + buttons.length) % buttons.length].focus();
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
        {items.map((o) => (
          <li key={o.label}>
            <button type="button" className={o.label === value ? "AddNewNews__selected" : ""}
              onMouseDown={(e) => e.preventDefault()} onClick={() => { onChange(o.label); setOpen(false); }}>
              {o.avatar && <Avatar name={o.label} image={o.image} />}
              <span>{o.label}</span>
              {o.label === value && <Icon name="check" />}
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
      const id = youtubeId(url || "");
      if (url && !id) return window.alert("That is not a valid YouTube link.");
      return id && run("insertHTML", `<iframe src="https://www.youtube.com/embed/${id}" allowfullscreen></iframe><p><br></p>`);
    }
    if (command === "table") return run("insertHTML", `<table><tbody>${"<tr><td><br></td><td><br></td><td><br></td></tr>".repeat(2)}</tbody></table><p><br></p>`);
    run(command, arg);
  };

  const addImage = (e) => {
    const picked = e.target.files[0];
    e.target.value = "";
    if (!picked || picked.size > MAX_FILE) return;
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

/* compact rich text editor used for video descriptions */
const miniTools = [
  ["bold", "B", "Bold"], ["italic", "I", "Italic"], ["underline", "U", "Underline"], null,
  ["insertUnorderedList", "bullets", "Bulleted list"], ["insertOrderedList", "numbers", "Numbered list"], null,
  ["createLink", "link", "Link"], ["removeFormat", "close", "Clear formatting"],
];

const MiniEditor = ({ value, onChange, placeholder, label }) => {
  const area = useRef(null);

  useEffect(() => {
    area.current.innerHTML = clean(value || "");
  }, []);

  const run = (command) => {
    area.current.focus();
    let arg;
    if (command === "createLink") {
      arg = window.prompt("Link URL", "https://");
      if (!arg) return;
    }
    document.execCommand(command, false, arg);
    onChange(area.current.innerHTML);
  };

  const paste = (e) => {
    e.preventDefault();
    document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
  };

  return (
    <div className="AddNewNews__editor AddNewNews__editor--mini">
      <div className="AddNewNews__toolbar">
        {miniTools.map((t, i) => t ? (
          <button key={t[0]} type="button" title={t[2]} aria-label={t[2]}
            className={`AddNewNews__tool AddNewNews__tool--${t[0]}`}
            onMouseDown={(e) => e.preventDefault()} onClick={() => run(t[0])}>
            {paths[t[1]] ? <Icon name={t[1]} /> : t[1]}
          </button>
        ) : <i key={i} className="AddNewNews__divider" />)}
      </div>
      <div ref={area} className="AddNewNews__content AddNewNews__content--mini" contentEditable role="textbox"
        aria-label={label} data-placeholder={placeholder} onPaste={paste}
        onInput={(e) => onChange(e.currentTarget.innerHTML)} />
    </div>
  );
};

/* YouTube Video Manager: several videos, each with title, rich description and live preview */
const VideoManager = ({ videos, onChange }) => {
  const update = (key, field, value) => onChange(videos.map((v) => (v.key === key ? { ...v, [field]: value } : v)));
  const remove = (key) => {
    const rest = videos.filter((v) => v.key !== key);
    onChange(rest.length ? rest : [newVideo()]);
  };
  const filled = videos.filter((v) => youtubeId(v.url)).length;

  return (
    <div className="AddNewNews__yt">
      <header className="AddNewNews__yt-head">
        <span className="AddNewNews__yt-badge"><Icon name="youtube" /></span>
        <div>
          <h3>YouTube Video Manager</h3>
          <p>Add one or more videos to show with this article.</p>
        </div>
        <em className="AddNewNews__pill">{filled ? `${filled} added` : "Multiple videos"}</em>
      </header>

      {videos.map((v, i) => {
        const id = youtubeId(v.url);
        const invalid = v.url.trim() && !id;
        return (
          <article key={v.key} className="AddNewNews__yt-item">
            <div className="AddNewNews__yt-bar">
              <strong>Video {i + 1}</strong>
              <button type="button" aria-label={`Remove video ${i + 1}`} onClick={() => remove(v.key)}><Icon name="trash" /></button>
            </div>

            <label className="AddNewNews__field">
              <b>YouTube Video URL</b>
              <input className={`AddNewNews__input ${invalid ? "AddNewNews__input--bad" : ""}`} placeholder="https://www.youtube.com/watch?v=VIDEO_ID"
                value={v.url} onChange={(e) => update(v.key, "url", e.target.value)} />
              {invalid && <small className="AddNewNews__hint AddNewNews__hint--bad">This is not a valid YouTube link.</small>}
            </label>

            <label className="AddNewNews__field">
              <b>Video Title</b>
              <input className="AddNewNews__input" placeholder="Enter video title" value={v.title} onChange={(e) => update(v.key, "title", e.target.value)} />
            </label>

            <div className="AddNewNews__field">
              <b>Video Description</b>
              <MiniEditor label={`Video ${i + 1} description`} placeholder="Write video description..." value={v.description} onChange={(html) => update(v.key, "description", html)} />
            </div>

            <div className={`AddNewNews__yt-preview ${id ? "AddNewNews__yt-preview--live" : ""}`}>
              {id ? (
                <iframe src={`https://www.youtube.com/embed/${id}`} title={v.title || `Video ${i + 1} preview`} loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
              ) : (
                <>
                  <span><Icon name="play" /></span>
                  <strong>YouTube Video Preview</strong>
                  <small>The embedded video appears here after you add a valid URL.</small>
                </>
              )}
            </div>
          </article>
        );
      })}

      <button type="button" className="AddNewNews__yt-add" onClick={() => onChange([...videos, newVideo()])}>
        <Icon name="plus" /> Add Another Video
      </button>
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
  title: "", images: [], content: "", category: "", author: "", authorImage: "", authorImageFile: null, authorDesignation: "",
  tags: [], status: "Published",
  hotNews: false, publishDate: new Date().toLocaleDateString("en-CA"), publishTime: "12:00",
  expiryDate: "", expiryTime: "", metaTitle: "", metaDescription: "", videos: [newVideo()],
});

const parseVideos = (raw) => {
  let list = raw;
  if (typeof raw === "string") {
    try { list = JSON.parse(raw); } catch { list = []; }
  }
  const items = Array.isArray(list) ? list.map((v) => ({ ...newVideo(), url: v.url || "", title: v.title || "", description: v.description || "" })) : [];
  return items.length ? items : [newVideo()];
};

const parseTags = (raw) => {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === "string") {
    try { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed.map(String); } catch { /* plain text */ }
    return raw.split(",").map((t) => t.trim()).filter(Boolean);
  }
  return [];
};

const parseImages = (n) => {
  const gallery = Array.isArray(n.gallery) ? n.gallery : Array.isArray(n.images) ? n.images : [];
  return mergeUnique([n.image, ...gallery]).map((src) => ({ key: uid(), src: assetUrl(src), file: null }));
};

/* Works as a page, or inside a popup: pass onClose (and optionally news to edit) */
const AddNewNews = ({ onSubmit, onClose, news: popupNews }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const editId = popupNews
    ? String(popupNews.id ?? popupNews._id ?? "")
    : searchParams.get("edit") || location.state?.news?.id || "";
  const isEditing = Boolean(editId);

  const [categories, setCategories] = useState(SITE_CATEGORIES);
  const [data, setData] = useState(blank);
  const [tagInput, setTagInput] = useState("");
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [popup, setPopup] = useState(null);
  const [busy, setBusy] = useState(false);
  const tagField = useRef(null);
  const set = (key, value) => { setData((d) => ({ ...d, [key]: value })); setError(""); };
  const bind = (key) => ({ value: data[key], onChange: (e) => set(key, e.target.value) });

  useEffect(() => {
    if (!editId) return;
    const applyNews = (n) => {
      if (!n) return;
      setData({
        title: n.title || "",
        images: parseImages(n),
        content: n.content || "",
        category: n.category || "",
        author: n.author || "",
        authorImage: assetUrl(n.authorImage || n.author_image || n.authorPhoto),
        authorImageFile: null,
        authorDesignation: n.authorDesignation || n.designation || "",
        tags: parseTags(n.tags),
        status: n.status || "Published",
        hotNews: Boolean(n.hotNews),
        publishDate: n.publishDate || n.date || new Date().toLocaleDateString("en-CA"),
        publishTime: n.publishTime || "12:00",
        expiryDate: n.expiryDate || "",
        expiryTime: n.expiryTime || "",
        metaTitle: n.metaTitle || "",
        metaDescription: n.metaDescription || "",
        videos: parseVideos(n.videos),
      });
      if (n.category) setCategories((list) => sortAlpha(mergeUnique(list, [n.category])));
      setVersion((v) => v + 1);
    };

    const fromState = popupNews || location.state?.news;
    if (fromState && String(fromState.id ?? fromState._id) === String(editId)) {
      applyNews(fromState);
      return;
    }

    fetch(`${NEWS_API}/${editId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(applyNews)
      .catch(() => {});
  }, [editId, location.state, popupNews]);

  const reset = () => {
    setData(blank());
    setTagInput("");
    setError("");
    setVersion((v) => v + 1);
  };

  /* ---------- images ---------- */
  const addImages = async (fileList) => {
    const files = [...(fileList || [])];
    if (!files.length) return;
    const valid = files.filter((f) => f.type.startsWith("image/") && f.size <= MAX_FILE);
    const room = MAX_IMAGES - data.images.length;
    if (valid.length < files.length) setError("Some files were skipped. Use images up to 5MB.");
    else if (files.length > room) setError(`You can add up to ${MAX_IMAGES} images.`);
    else setError("");
    if (room <= 0 || !valid.length) return;
    const added = await Promise.all(valid.slice(0, room).map(readFile));
    setData((d) => ({ ...d, images: [...d.images, ...added].slice(0, MAX_IMAGES) }));
  };
  const removeImage = (key) => set("images", data.images.filter((i) => i.key !== key));
  const makeCover = (key) => {
    const picked = data.images.find((i) => i.key === key);
    set("images", [picked, ...data.images.filter((i) => i.key !== key)]);
  };

  /* ---------- author photo ---------- */
  const pickAuthorImage = async (fileList) => {
    const file = fileList?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > MAX_FILE) return setError("Choose an author image up to 5MB.");
    const { src } = await readFile(file);
    setData((d) => ({ ...d, authorImage: src, authorImageFile: file }));
    setError("");
  };

  /* ---------- tags ---------- */
  const addTags = (raw) => {
    const incoming = raw.split(",").map((t) => t.trim().replace(/^#+/, "")).filter(Boolean);
    setTagInput("");
    if (!incoming.length) return;
    setData((d) => {
      const seen = new Set(d.tags.map((t) => t.toLowerCase()));
      const next = [...d.tags];
      incoming.forEach((t) => {
        if (next.length < MAX_TAGS && !seen.has(t.toLowerCase())) { seen.add(t.toLowerCase()); next.push(t); }
      });
      return { ...d, tags: next };
    });
    setError("");
  };
  const removeTag = (index) => set("tags", data.tags.filter((_, i) => i !== index));
  const onTagKey = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTags(tagInput);
    } else if (e.key === "Backspace" && !tagInput && data.tags.length) {
      removeTag(data.tags.length - 1);
    }
  };

  const isScheduled = data.status === "Scheduled";
  const isPublished = data.status === "Published";
  const isDraft = data.status === "Draft";

  const validate = () => {
    const body = new DOMParser().parseFromString(data.content, "text/html").body;
    const publishAt = isScheduled ? new Date(`${data.publishDate}T${data.publishTime}`) : new Date();
    if (!data.title.trim()) return "Enter the news title.";
    if (!isEditing && !data.images.length) return "Add at least one featured image.";
    if (!body.textContent.trim() && !body.querySelector("img,iframe")) return "Write the news content.";
    if (!data.category) return "Select a category.";
    if (data.videos.some((v) => v.url.trim() && !youtubeId(v.url))) return "One of the YouTube links is not valid.";
    if (isScheduled) {
      if (!data.publishDate || !data.publishTime) return "Set the publish date and time.";
      if (publishAt <= new Date()) return "Scheduled news needs a future date and time.";
    }
    if (!isDraft && data.expiryDate && new Date(`${data.expiryDate}T${data.expiryTime || "23:59"}`) <= publishAt) {
      return "Expiry must be after the publish date.";
    }
    return "";
  };

  const submit = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);
    setBusy(true);
    try {
      const now = new Date();
      const today = now.toLocaleDateString("en-CA");
      const nowTime = now.toTimeString().slice(0, 5);

      /* include a tag that was typed but not confirmed with Enter */
      const pending = tagInput.split(",").map((t) => t.trim().replace(/^#+/, "")).filter(Boolean);
      const finalTags = mergeUnique(data.tags, pending).slice(0, MAX_TAGS);

      const videos = data.videos
        .filter((v) => youtubeId(v.url))
        .map((v) => {
          const description = clean(v.description || "");
          const hasText = new DOMParser().parseFromString(description, "text/html").body.textContent.trim();
          return { id: youtubeId(v.url), url: v.url.trim(), title: v.title.trim(), description: hasText ? description : "" };
        });

      const body = new FormData();
      body.append("title", data.title.trim());
      body.append("content", clean(data.content));
      body.append("category", data.category);
      body.append("author", data.author.trim() || "Admin");
      body.append("authorDesignation", data.authorDesignation.trim());
      if (data.authorImageFile) body.append("authorImage", data.authorImageFile);
      else if (isEditing && !data.authorImage) body.append("authorImage", "");
      body.append("tags", JSON.stringify(finalTags));
      body.append("status", data.status);
      body.append("hotNews", String(Boolean(data.hotNews)));
      /* Scheduled keeps the chosen date; Published goes live now; Draft has no dates */
      body.append("publishDate", isScheduled ? data.publishDate : isPublished ? (isEditing ? data.publishDate : today) : "");
      body.append("publishTime", isScheduled ? data.publishTime : isPublished ? (isEditing ? data.publishTime : nowTime) : "");
      body.append("expiryDate", isDraft ? "" : data.expiryDate || "");
      body.append("expiryTime", isDraft ? "" : data.expiryTime || "");
      body.append("metaTitle", data.metaTitle.trim());
      body.append("metaDescription", data.metaDescription.trim());
      body.append("videos", JSON.stringify(videos));

      /* first image is the cover ("image"); the rest go in "gallery" */
      const [cover, ...rest] = data.images;
      if (cover?.file) body.append("image", cover.file);
      else if (cover) body.append("existingImage", cover.src);
      else if (isEditing) body.append("image", "");
      rest.filter((i) => i.file).forEach((i) => body.append("gallery", i.file));
      body.append("existingGallery", JSON.stringify(rest.filter((i) => !i.file).map((i) => i.src)));

      const url = isEditing ? `${NEWS_API}/${editId}` : NEWS_API;
      const method = isEditing ? "PUT" : "POST";
      const res = await fetch(url, { method, body });
      const saved = await res.json();
      if (!res.ok) throw new Error(saved.message || "Could not save the news.");

      await onSubmit?.(saved);
      if (onClose) return onClose();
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
          <b>Featured Images <em>*</em> <small>{data.images.length}/{MAX_IMAGES}</small></b>
          <div className="AddNewNews__media">
            <label className="AddNewNews__drop" onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); addImages(e.dataTransfer.files); }}>
              <input type="file" accept="image/*" multiple onChange={(e) => { addImages(e.target.files); e.target.value = ""; }} />
              <Icon name="upload" />
              <strong>Drag & drop images here or click to browse</strong>
              <small>Add up to {MAX_IMAGES} images, 5MB each (Recommended size: 1200 × 630px)</small>
            </label>

            {data.images.length > 0 && (
              <ul className="AddNewNews__gallery">
                {data.images.map((img, i) => (
                  <li key={img.key} className={i === 0 ? "AddNewNews__thumb AddNewNews__thumb--cover" : "AddNewNews__thumb"}>
                    <img src={img.src} alt={`Featured image ${i + 1}`} />
                    {i === 0 && <span className="AddNewNews__cover-tag"><Icon name="star" /> Cover</span>}
                    {i > 0 && (
                      <button type="button" className="AddNewNews__thumb-cover" onClick={() => makeCover(img.key)}>Set as cover</button>
                    )}
                    <button type="button" className="AddNewNews__thumb-remove" aria-label={`Remove image ${i + 1}`} onClick={() => removeImage(img.key)}>
                      <Icon name="close" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="AddNewNews__field AddNewNews__grow">
          <b>News Content <em>*</em></b>
          <Editor key={version} value={data.content} onChange={(v) => set("content", v)} />
        </div>

        <VideoManager key={`yt-${version}`} videos={data.videos} onChange={(v) => set("videos", v)} />
      </section>

      <aside className="AddNewNews__side">
        <section className="AddNewNews__card">
          <Head icon="tag">News Settings</Head>
          <div className="AddNewNews__field">
            <b>Category <em>*</em></b>
            <Select label="Category" placeholder="Select Category" value={data.category} options={categories} onChange={(v) => set("category", v)} />
          </div>
          <div className="AddNewNews__field">
            <b>Author</b>
            <div className="AddNewNews__author">
              <div className="AddNewNews__author-pic">
                <label className={`AddNewNews__author-photo ${data.authorImage ? "AddNewNews__author-photo--filled" : ""}`} title="Upload author image">
                  <input type="file" accept="image/*" aria-label="Author image" onChange={(e) => { pickAuthorImage(e.target.files); e.target.value = ""; }} />
                  {data.authorImage ? <img src={data.authorImage} alt="Author" /> : <Icon name="upload" />}
                </label>
                {data.authorImage ? (
                  <button type="button" onClick={() => setData((d) => ({ ...d, authorImage: "", authorImageFile: null }))}>Remove</button>
                ) : (
                  <small>Upload photo</small>
                )}
              </div>
              <div className="AddNewNews__author-fields">
                <label>
                  <small>Author Name</small>
                  <input className="AddNewNews__input" placeholder="Enter author name" {...bind("author")} />
                </label>
                <label>
                  <small>Designation</small>
                  <input className="AddNewNews__input" placeholder="e.g. Senior Reporter" {...bind("authorDesignation")} />
                </label>
              </div>
            </div>
          </div>

          <div className="AddNewNews__field">
            <b>Tags <small>{data.tags.length}/{MAX_TAGS}</small></b>
            <div className="AddNewNews__tagbox" onClick={() => tagField.current?.focus()}>
              {data.tags.map((t, i) => (
                <span key={`${t}-${i}`} className="AddNewNews__tag">
                  #{t}
                  <button type="button" aria-label={`Remove tag ${t}`} onClick={(e) => { e.stopPropagation(); removeTag(i); }}><Icon name="close" /></button>
                </span>
              ))}
              <input ref={tagField} aria-label="Add tag" value={tagInput} disabled={data.tags.length >= MAX_TAGS}
                placeholder={data.tags.length ? "Add another..." : "Type a tag and press Enter"}
                onChange={(e) => (e.target.value.includes(",") ? addTags(e.target.value) : setTagInput(e.target.value))}
                onKeyDown={onTagKey} onBlur={() => tagInput.trim() && addTags(tagInput)} />
            </div>
            <small className="AddNewNews__hint">Press Enter or comma to add a tag. Backspace removes the last one.</small>
          </div>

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
            <b>Hot News</b>
            <input type="checkbox" checked={data.hotNews} onChange={(e) => set("hotNews", e.target.checked)} />
            <small>Show this news in Hot Now section</small>
          </label>
        </section>

        <section className="AddNewNews__card">
          <Head icon="calendar">Publish Options</Head>

          {isDraft && (
            <p className="AddNewNews__note">
              <Icon name="info" />
              <span>Drafts are saved privately. Choose Published or Scheduled when you are ready to go live.</span>
            </p>
          )}

          {isPublished && (
            <p className="AddNewNews__note AddNewNews__note--live">
              <Icon name="check" />
              <span>This news goes live as soon as you click Publish News.</span>
            </p>
          )}

          {isScheduled && (
            <div className="AddNewNews__dates AddNewNews__dates--enter">
              <b>Publish Date</b>
              <input className="AddNewNews__input" type="date" aria-label="Publish date" min={new Date().toLocaleDateString("en-CA")} {...bind("publishDate")} />
              <input className="AddNewNews__input" type="time" aria-label="Publish time" {...bind("publishTime")} />
              {data.publishDate && data.publishTime && (
                <small className="AddNewNews__hint">
                  Goes live on {new Date(`${data.publishDate}T${data.publishTime}`).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </small>
              )}
            </div>
          )}

          {!isDraft && (
            <div className="AddNewNews__dates AddNewNews__dates--enter">
              <b>Expiry Date (Optional)</b>
              <input className="AddNewNews__input" type="date" aria-label="Expiry date" {...bind("expiryDate")} />
              <input className="AddNewNews__input" type="time" aria-label="Expiry time" {...bind("expiryTime")} />
            </div>
          )}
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
        {onClose && (
          <button type="button" className="AddNewNews__btn AddNewNews__btn--soft" onClick={onClose}>Cancel</button>
        )}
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