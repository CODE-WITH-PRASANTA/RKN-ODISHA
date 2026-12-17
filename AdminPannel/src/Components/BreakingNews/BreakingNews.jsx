import React, { useEffect, useRef, useState } from "react";
import "./BreakingNews.css";

const BASE_API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const BREAKING_API = `${BASE_API}/breaking-news`;
const CATEGORIES_API = `${BASE_API}/categories?status=Active`;

const categoryStyles = {
  Culture: ["#e06a12", "🛕"],
  Education: ["#0b7fd1", "🎓"],
  Sports: ["#15934a", "⚽"],
  Development: ["#7c22c9", "🛣️"],
  Health: ["#0c8ec9", "🩺"],
  Environment: ["#5a8f0b", "🌱"],
  Religion: ["#8b46c7", "🙏"],
  Technology: ["#2463d8", "🤖"],
};

const palette = ["#e06a12", "#0b7fd1", "#15934a", "#7c22c9", "#0c8ec9", "#5a8f0b", "#8b46c7", "#2463d8"];

const getCategoryMeta = (name = "", dynamicList = []) => {
  if (categoryStyles[name]) return categoryStyles[name];
  const found = dynamicList.find((c) => c.name === name);
  const hash = [...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return [palette[hash % palette.length], found?.emoji || "📰"];
};

const today = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-CA");
};
const showDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
const authorList = ["Admin", "News Desk", "Reporter"];
const byDate = (a, b) => b.date.localeCompare(a.date);
const showStamp = (value) =>
  `${showDate(value.slice(0, 10))}, ${new Date(value).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}`;
const pad = (n) => String(n).padStart(2, "0");
const isoOf = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const showViews = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));

const paths = {
  view: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  edit: "M4 20l1-5L16 4l4 4L9 19zM14 6l4 4",
  delete: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  calendar: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4 4",
  chevron: "M6 9l6 6 6-6",
  plus: "M12 5v14M5 12h14",
  news: "M5 3h14v18H5zM9 8h6M9 12h6M9 16h4",
  check: "M5 12l5 5 9-10",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 3",
  close: "M6 6l12 12M18 6L6 18",
  star: "M12 3l2.8 5.8 6.2.8-4.5 4.4 1.1 6.3L12 17.3 6.4 20.3 7.5 14 3 9.6l6.2-.8z",
  growth: "M3 17l6-6 4 4 8-8M15 7h6v6",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  upload: "M7 18a5 5 0 0 1-.5-10A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9M12 20v-8M9 15l3-3 3 3",
  restore: "M4 12a8 8 0 1 0 3-6.2M4 4v5h5",
  filter: "M4 5h16l-6 7v6l-4 2v-8z",
};
const Icon = ({ name }) => (
  <svg className="BreakingNews__icon" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>
);

/* One animated dropdown, used for filters, date range, page size and the form */
const Dropdown = ({ text, label, icon, up, children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const trigger = () => ref.current.querySelector("button");
  const close = () => { setOpen(false); trigger().focus(); };

  const onKeyDown = (e) => {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && e.target.tagName !== "INPUT") {
      e.preventDefault();
      if (!open) return setOpen(true);
      const items = [...ref.current.querySelectorAll(".BreakingNews__option")];
      const from = items.indexOf(document.activeElement);
      const step = e.key === "ArrowDown" ? 1 : -1;
      items[from < 0 ? 0 : (from + step + items.length) % items.length]?.focus();
    }
  };

  return (
    <div ref={ref} className="BreakingNews__dropdown" onKeyDown={onKeyDown}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button type="button" className="BreakingNews__trigger" aria-label={label} aria-expanded={open}
        onClick={(e) => { e.currentTarget.focus(); setOpen(!open); }}>
        {icon && <Icon name={icon} />}
        <span>{text}</span>
        <Icon name="chevron" />
      </button>
      <div className={`BreakingNews__menu ${up ? "BreakingNews__menu--up" : ""} ${open ? "BreakingNews__menu--open" : ""}`} tabIndex="-1">
        {children(close)}
      </div>
    </div>
  );
};

const Option = ({ active, onSelect, children }) => (
  <button type="button" className={`BreakingNews__option ${active ? "BreakingNews__option--active" : ""}`}
    onMouseDown={(e) => e.preventDefault()} onClick={onSelect}>
    {children}
    {active && <Icon name="check" />}
  </button>
);

const Select = ({ value, options, onChange, format = (v) => v, label, up }) => (
  <Dropdown text={format(value)} label={label} up={up}>
    {(close) => options.map((o) => (
      <Option key={o} active={o === value} onSelect={() => { onChange(o); close(); }}>{format(o)}</Option>
    ))}
  </Dropdown>
);

/* Popup with smooth open and close */
const Modal = ({ title, onClose, children }) => {
  const ref = useRef(null);
  const [closing, setClosing] = useState(false);
  const close = () => setClosing(true);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog ref={ref} className={`BreakingNews__modal ${closing ? "BreakingNews__modal--closing" : ""}`}
      onClose={onClose}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onMouseDown={(e) => e.target === ref.current && close()}
      onAnimationEnd={(e) => e.animationName === "BreakingNews-popOut" && ref.current.close()}>
      <div className="BreakingNews__modalHead">
        <h3>{title}</h3>
        <button type="button" aria-label="Close" onClick={close}><Icon name="close" /></button>
      </div>
      <div className="BreakingNews__modalBody">{children(close)}</div>
    </dialog>
  );
};

const Thumb = ({ news, categoryList = [] }) => {
  const [tone, emoji] = getCategoryMeta(news.category, categoryList);
  return (
    <span className="BreakingNews__thumb" style={{ "--tone": tone }}>
      {news.image ? <img src={news.image} alt="" /> : emoji}
    </span>
  );
};

/* Date range calendar with presets and hover preview */
const RangeCalendar = ({ from, to, onChange, close }) => {
  const [view, setView] = useState(() => {
    const d = new Date(from || today());
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() };
  });
  const [hover, setHover] = useState("");
  const { y, m } = view;
  const move = (step) => {
    const d = new Date(Date.UTC(y, m + step, 1));
    setView({ y: d.getUTCFullYear(), m: d.getUTCMonth() });
  };
  const end = to || (from && hover > from ? hover : from);
  const pick = (iso) => {
    if (!from || to) return onChange(iso, "");
    onChange(iso < from ? iso : from, iso < from ? from : iso);
  };
  const [ty, tm] = today().split("-").map(Number);
  const presets = [
    ["All time", "", ""],
    ["Last 7 days", today(-6), today()],
    ["Last 30 days", today(-29), today()],
    ["This month", isoOf(ty, tm - 1, 1), isoOf(ty, tm, 0)],
    ["Last month", isoOf(ty, tm - 2, 1), isoOf(ty, tm - 1, 0)],
  ];

  return (
    <div className="BreakingNews__range" onMouseDown={(e) => e.preventDefault()}>
      <div className="BreakingNews__presets">
        {presets.map(([name, a, b]) => (
          <Option key={name} active={from === a && to === b}
            onSelect={() => { onChange(a, b); if (a) setView({ y: +a.slice(0, 4), m: +a.slice(5, 7) - 1 }); close(); }}>
            {name}
          </Option>
        ))}
      </div>
      <div className="BreakingNews__calendar">
        <div className="BreakingNews__month">
          <button type="button" aria-label="Previous year" onClick={() => move(-12)}>«</button>
          <button type="button" aria-label="Previous month" onClick={() => move(-1)}>‹</button>
          <strong>{new Date(Date.UTC(y, m, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}</strong>
          <button type="button" aria-label="Next month" onClick={() => move(1)}>›</button>
          <button type="button" aria-label="Next year" onClick={() => move(12)}>»</button>
        </div>
        <div className="BreakingNews__days" onMouseLeave={() => setHover("")}>
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => <b key={d}>{d}</b>)}
          {Array.from({ length: new Date(Date.UTC(y, m, 1)).getUTCDay() }, (_, i) => <i key={`gap${i}`} />)}
          {Array.from({ length: new Date(Date.UTC(y, m + 1, 0)).getUTCDate() }, (_, i) => {
            const iso = `${y}-${pad(m + 1)}-${pad(i + 1)}`;
            const classes = [
              "BreakingNews__day",
              from && iso > from && iso < end && "BreakingNews__day--between",
              iso === from && "BreakingNews__day--start",
              from && iso === end && "BreakingNews__day--end",
              iso === today() && "BreakingNews__day--today",
            ].filter(Boolean).join(" ");
            return (
              <button key={iso} type="button" className={classes} aria-label={showDate(iso)}
                aria-pressed={iso === from || iso === to} onMouseEnter={() => setHover(iso)} onClick={() => pick(iso)}>
                {i + 1}
              </button>
            );
          })}
        </div>
        <div className="BreakingNews__rangeFooter">
          <span>{from ? `${showDate(from)} – ${to ? showDate(to) : "pick end date"}` : "Pick a start date"}</span>
          <button type="button" onClick={() => onChange("", "")}>Clear</button>
          <button type="button" className="BreakingNews__apply" onClick={close}>Done</button>
        </div>
      </div>
    </div>
  );
};

const blank = { title: "", category: "", description: "", image: "", status: "Active" };

/* Used for "Add" and "Edit" in the main panel */
const BreakingForm = ({ initial = blank, categoryOptions = [], onSave, onCancel }) => {
  const [data, setData] = useState(initial);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const editing = Boolean(initial.id);
  const set = (key, value) => { setData((d) => ({ ...d, [key]: value })); setError(""); };
  const reset = () => { setData(initial); setError(""); setVersion((v) => v + 1); };

  const upload = (file) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024)
      return setError("Use a JPG, PNG or WebP image up to 2MB.");
    const reader = new FileReader();
    reader.onload = () => {
      setData((d) => ({ ...d, image: reader.result, imageFile: file }));
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!data.title.trim()) return setError("Enter the news title.");
    if (!data.category) return setError("Select a category.");
    if (!data.description.trim()) return setError("Enter a short description.");
    if (!editing && !data.image) return setError("Upload a news image.");
    try {
      await onSave({ ...data, title: data.title.trim(), description: data.description.trim() });
      setError("");
      if (!editing) reset();
    } catch (err) {
      setError(err.message || "Failed to save breaking news.");
    }
  };

  return (
    <form className="BreakingNews__form" onSubmit={submit} noValidate>
      <label className="BreakingNews__field">
        <span>News Title <em>*</em></span>
        <input value={data.title} placeholder="Enter breaking news title..." onChange={(e) => set("title", e.target.value)} />
      </label>
      <div className="BreakingNews__field">
        <span>Category <em>*</em></span>
        <Dropdown label="Category" icon="calendar" text={data.category || "Select Category"}>
          {(close) =>
            categoryOptions.length ? (
              categoryOptions.map((c) => (
                <Option key={c.id || c.name} active={c.name === data.category} onSelect={() => { set("category", c.name); close(); }}>
                  {c.name}
                </Option>
              ))
            ) : (
              <Option active={false} onSelect={close}>No active categories</Option>
            )
          }
        </Dropdown>
      </div>
      <label className="BreakingNews__field">
        <span>Short Description <em>*</em></span>
        <textarea rows="3" maxLength="200" value={data.description} placeholder="Enter short description..."
          onChange={(e) => set("description", e.target.value)} />
      </label>
      <div className="BreakingNews__field">
        <span>News Image <em>*</em></span>
        <label className="BreakingNews__upload" onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); upload(e.dataTransfer.files[0]); }}>
          <input key={version} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => upload(e.target.files[0])} />
          {data.image ? <img src={data.image} alt="Selected" /> : <Icon name="upload" />}
          <strong>{data.image ? "Click to change image" : "Click to upload image"}</strong>
          <small>Supports: JPG, PNG, WebP (Max: 2MB)</small>
        </label>
      </div>
      {editing && (
        <div className="BreakingNews__field">
          <span>Status</span>
          <Select label="Status" value={data.status} options={["Active", "Inactive"]} onChange={(v) => set("status", v)} />
        </div>
      )}
      {error && <p className="BreakingNews__error" role="alert">{error}</p>}
      <div className="BreakingNews__buttons BreakingNews__formButtons">
        <button type="submit" className="BreakingNews__btn">
          <Icon name="bolt" /> {editing ? "Save Changes" : "Set as Breaking News"}
        </button>
        <button type="button" className="BreakingNews__btn BreakingNews__btn--soft" onClick={reset}>
          <Icon name="restore" /> Reset Form
        </button>
        {editing && onCancel && (
          <button type="button" className="BreakingNews__btn BreakingNews__btn--soft" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

const BreakingNews = ({ onChange = () => {} }) => {
  const [news, setNews] = useState([]);
  const [activeCategories, setActiveCategories] = useState([]);
  const [filters, setFilters] = useState({ status: "All", from: "", to: "", query: "" });
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [popup, setPopup] = useState(null);
  const [editingNews, setEditingNews] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [toast, setToast] = useState("");
  const formPanelRef = useRef(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [newsRes, catRes] = await Promise.all([fetch(BREAKING_API), fetch(CATEGORIES_API)]);
        if (newsRes.ok) {
          const newsData = await newsRes.json();
          setNews(newsData);
          onChange(newsData);
        }
        if (catRes.ok) {
          const catData = await catRes.json();
          setActiveCategories(catData.filter((c) => c.status === "Active"));
        }
      } catch (err) {
        setToast(err.message || "Failed to load breaking news");
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filter = (changes) => { setFilters((f) => ({ ...f, ...changes })); setPage(1); };
  const commit = (list, message) => { setNews(list); onChange(list); setToast(message); };

  const add = async (item) => {
    const date = `${today()}T${new Date().toTimeString().slice(0, 5)}`;
    const body = new FormData();
    body.append("title", item.title);
    body.append("category", item.category);
    body.append("description", item.description);
    body.append("status", item.status || "Active");
    body.append("date", date);
    body.append("author", "Admin");
    if (item.imageFile) body.append("image", item.imageFile);

    const res = await fetch(BREAKING_API, { method: "POST", body });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || "Failed to create breaking news");
    commit([result, ...news], "Set as breaking news");
    filter({ status: "All", from: "", to: "", query: "" });
  };

  const edit = async (next) => {
    const body = new FormData();
    body.append("title", next.title);
    body.append("category", next.category);
    body.append("description", next.description);
    body.append("status", next.status || "Active");
    if (next.imageFile) body.append("image", next.imageFile);
    else if (!next.image) body.append("image", "");

    const res = await fetch(`${BREAKING_API}/${next.id}`, { method: "PUT", body });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || "Failed to update breaking news");
    commit(news.map((n) => (n.id === result.id ? result : n)), "Changes saved");
    setEditingNews(null);
  };

  const remove = async (target) => {
    const res = await fetch(`${BREAKING_API}/${target.id}`, { method: "DELETE" });
    const result = await res.json();
    if (!res.ok) return setToast(result.message || "Failed to delete breaking news");
    commit(news.filter((n) => n.id !== target.id), "News deleted");
    if (editingNews?.id === target.id) setEditingNews(null);
  };

  const startEdit = (target) => {
    setEditingNews(target);
    formPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleStatus = async (target) => {
    const nextStatus = target.status === "Active" ? "Inactive" : "Active";
    setTogglingId(target.id);
    try {
      const res = await fetch(`${BREAKING_API}/${target.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to update status");
      commit(
        news.map((n) => (n.id === result.id ? result : n)),
        `${result.title} is now ${result.status}`
      );
      if (editingNews?.id === result.id) setEditingNews(result);
    } catch (err) {
      setToast(err.message || "Failed to update status");
    } finally {
      setTogglingId(null);
    }
  };

  const { status, from, to, query } = filters;
  const found = news.filter((n) =>
    (status === "All" || n.status === status) &&
    (!from || n.date.slice(0, 10) >= from) && (!to || n.date.slice(0, 10) <= to) &&
    `${n.title} ${n.category}`.toLowerCase().includes(query.trim().toLowerCase())
  ).sort(byDate);
  const pages = Math.max(1, Math.ceil(found.length / perPage));
  const current = Math.min(page, pages);
  const start = (current - 1) * perPage;
  const rows = found.slice(start, start + perPage);
  const first = Math.max(1, Math.min(current - 2, pages - 4));
  const active = status !== "All" || from || to;
  const item = popup?.item;

  const pageButton = (label, target, name) => (
    <button key={name} type="button" aria-label={name}
      className={`BreakingNews__page ${label === current ? "BreakingNews__page--active" : ""}`}
      disabled={label !== current && target === current} onClick={() => setPage(target)}>
      {label}
    </button>
  );

  return (
    <div className="BreakingNews">
      <section ref={formPanelRef} className="BreakingNews__panel">
        <div className="BreakingNews__head">
          <h2><i><Icon name={editingNews ? "edit" : "plus"} /></i> {editingNews ? "Edit Breaking News" : "Add Breaking News"}</h2>
        </div>
        <BreakingForm
          key={editingNews?.id || "new"}
          initial={editingNews || blank}
          categoryOptions={activeCategories}
          onSave={editingNews ? edit : add}
          onCancel={editingNews ? () => setEditingNews(null) : undefined}
        />
      </section>

      <section className="BreakingNews__panel">
        <div className="BreakingNews__head">
          <h2><i><Icon name="news" /></i> Breaking News List</h2>
          <div className="BreakingNews__tools">
            <label className="BreakingNews__search">
              <Icon name="search" />
              <input type="search" value={query} placeholder="Search breaking news..." aria-label="Search breaking news"
                onChange={(e) => filter({ query: e.target.value })} />
            </label>
            <div className="BreakingNews__filter">
              <Dropdown label="Filter by status and date" icon="filter" text={active ? "Filtered" : "Filter"}>
                {(close) => (
                  <>
                    <div className="BreakingNews__statusRow">
                      {["All", "Active", "Inactive"].map((s) => (
                        <Option key={s} active={status === s} onSelect={() => filter({ status: s })}>{s}</Option>
                      ))}
                    </div>
                    <RangeCalendar from={from} to={to} close={close} onChange={(a, b) => filter({ from: a, to: b })} />
                  </>
                )}
              </Dropdown>
            </div>
          </div>
        </div>

        <table className="BreakingNews__table">
          <thead>
            <tr>{["#", "Image", "Title", "Category", "Author", "Set Date", "Status", "Actions"].map((h) => <th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((n, i) => (
              <tr key={n.id}>
                <td data-label="#">{start + i + 1}</td>
                <td data-label="Image"><Thumb news={n} categoryList={activeCategories} /></td>
                <td data-label="Title" className="BreakingNews__titleCell">{n.title}</td>
                <td data-label="Category"><span className="BreakingNews__tag" style={{ "--tone": getCategoryMeta(n.category, activeCategories)[0] }}>{n.category}</span></td>
                <td data-label="Author">{n.author}</td>
                <td data-label="Set Date">{showStamp(n.date)}</td>
                <td data-label="Status">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={n.status === "Active"}
                    aria-label={`Toggle ${n.title} status`}
                    disabled={togglingId === n.id}
                    className={`BreakingNews__toggle BreakingNews__toggle--${n.status}`}
                    onClick={() => toggleStatus(n)}
                  >
                    <span className="BreakingNews__toggleTrack" aria-hidden="true">
                      <span className="BreakingNews__toggleThumb" />
                    </span>
                    <span>{n.status}</span>
                  </button>
                </td>
                <td data-label="Actions">
                  <span className="BreakingNews__inline">
                    <button type="button" title="edit" aria-label={`edit ${n.title}`}
                      className="BreakingNews__action BreakingNews__action--edit" onClick={() => startEdit(n)}>
                      <Icon name="edit" />
                    </button>
                    <button type="button" title="delete" aria-label={`delete ${n.title}`}
                      className="BreakingNews__action BreakingNews__action--delete" onClick={() => setPopup({ type: "delete", item: n })}>
                      <Icon name="delete" />
                    </button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="BreakingNews__empty">No breaking news found. Try another search or filter.</p>}

        <div className="BreakingNews__footer">
          <span>Showing {found.length ? start + 1 : 0} to {start + rows.length} of {found.length} breaking news</span>
          <nav className="BreakingNews__pagination" aria-label="Pagination">
            {pageButton("«", 1, "First page")}
            {pageButton("‹", Math.max(1, current - 1), "Previous page")}
            {Array.from({ length: Math.min(5, pages) }, (_, i) => pageButton(first + i, first + i, `Page ${first + i}`))}
            {pageButton("›", Math.min(pages, current + 1), "Next page")}
            {pageButton("»", pages, "Last page")}
            <Select label="Rows per page" up value={perPage} options={[5, 10]} format={(v) => `${v} / page`}
              onChange={(v) => { setPerPage(v); setPage(1); }} />
          </nav>
        </div>
      </section>

      {popup?.type === "delete" && (
        <Modal onClose={() => setPopup(null)} title="Delete Breaking News">
          {(close) => (
            <div className="BreakingNews__view">
              <p>Delete <strong>{item.title}</strong>? This cannot be undone.</p>
              <div className="BreakingNews__buttons">
                <button type="button" className="BreakingNews__btn BreakingNews__btn--soft" onClick={close}>
                  Cancel
                </button>
                <button type="button" className="BreakingNews__btn"
                  onClick={async () => { await remove(item); close(); }}>
                  Delete
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {toast && <div className="BreakingNews__toast" role="status">✓ {toast}</div>}
    </div>
  );
};

export default BreakingNews;