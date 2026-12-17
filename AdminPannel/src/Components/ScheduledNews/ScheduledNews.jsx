import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ScheduledNews.css";

const BASE_API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const NEWS_API = `${BASE_API}/news`;
const CATEGORIES_API = `${BASE_API}/categories?status=Active`;
const AUTHORS_API = `${BASE_API}/authors`;

const categoryStyles = {
  Culture: ["#e06a12", "🛕"], Education: ["#0b7fd1", "🎓"], Sports: ["#15934a", "⚽"], Development: ["#7c22c9", "🛣️"],
  Health: ["#0c8ec9", "🩺"], Environment: ["#5a8f0b", "🌱"], Religion: ["#8b46c7", "🙏"], Technology: ["#2463d8", "🤖"],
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
const showStamp = (value) =>
  `${showDate(value.slice(0, 10))}, ${new Date(value).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}`;
/* last day (Sunday) of the current week */
const weekEnd = () => today((7 - new Date().getDay()) % 7);
const byDate = (a, b) => a.schedule.localeCompare(b.schedule);
const authorList = ["Admin", "News Desk", "Reporter"];

const paths = {
  view: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  edit: "M4 20l1-5L16 4l4 4L9 19zM14 6l4 4",
  archive: "M4 4h16v4H4zM5 8h14v12H5zM10 12h4",
  delete: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  calendar: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4 4",
  chevron: "M6 9l6 6 6-6",
  plus: "M12 5v14M5 12h14",
  news: "M5 3h14v18H5zM9 8h6M9 12h6M9 16h4",
  check: "M5 12l5 5 9-10",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 3",
  close: "M6 6l12 12M18 6L6 18",
  filter: "M4 5h16l-6 7v6l-4 2v-8z",
};
const Icon = ({ name }) => (
  <svg className="ScheduledNews__icon" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>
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
      const items = [...ref.current.querySelectorAll(".ScheduledNews__option")];
      const from = items.indexOf(document.activeElement);
      const step = e.key === "ArrowDown" ? 1 : -1;
      items[from < 0 ? 0 : (from + step + items.length) % items.length]?.focus();
    }
  };

  return (
    <div ref={ref} className="ScheduledNews__dropdown" onKeyDown={onKeyDown}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button type="button" className="ScheduledNews__trigger" aria-label={label} aria-expanded={open}
        onClick={(e) => { e.currentTarget.focus(); setOpen(!open); }}>
        {icon && <Icon name={icon} />}
        <span>{text}</span>
        <Icon name="chevron" />
      </button>
      <div className={`ScheduledNews__menu ${up ? "ScheduledNews__menu--up" : ""} ${open ? "ScheduledNews__menu--open" : ""}`} tabIndex="-1">
        {children(close)}
      </div>
    </div>
  );
};

const Option = ({ active, onSelect, children }) => (
  <button type="button" className={`ScheduledNews__option ${active ? "ScheduledNews__option--active" : ""}`}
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
    <dialog ref={ref} className={`ScheduledNews__modal ${closing ? "ScheduledNews__modal--closing" : ""}`}
      onClose={onClose}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onMouseDown={(e) => e.target === ref.current && close()}
      onAnimationEnd={(e) => e.animationName === "ScheduledNews-popOut" && ref.current.close()}>
      <div className="ScheduledNews__modalHead">
        <h3>{title}</h3>
        <button type="button" aria-label="Close" onClick={close}><Icon name="close" /></button>
      </div>
      <div className="ScheduledNews__modalBody">{children(close)}</div>
    </dialog>
  );
};

const Thumb = ({ news, categoryList = [] }) => {
  const [tone, emoji] = getCategoryMeta(news.category, categoryList);
  return (
    <span className="ScheduledNews__thumb" style={{ "--tone": tone }}>
      {news.image ? <img src={news.image} alt="" /> : emoji}
    </span>
  );
};

const NewsForm = ({ initial, onSave, onCancel }) => {
  const [data, setData] = useState(initial);
  const [error, setError] = useState("");
  const set = (key, value) => setData((d) => ({ ...d, [key]: value }));

  const upload = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024) return setError("Choose an image up to 2MB.");
    const reader = new FileReader();
    reader.onload = () => { set("image", reader.result); setError(""); };
    reader.readAsDataURL(file);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!data.title.trim()) return setError("Enter the news title.");
    const [date, time] = data.schedule.split("T");
    if (!date || !time || new Date(data.schedule) <= new Date()) return setError("Choose a future date and time.");
    onSave({ ...data, title: data.title.trim() });
  };

  return (
    <form className="ScheduledNews__form" onSubmit={submit} noValidate>
      <label className="ScheduledNews__field ScheduledNews__field--wide">
        Title *
        <input value={data.title} placeholder="Enter news title" onChange={(e) => set("title", e.target.value)} />
      </label>
      <div className="ScheduledNews__field">
        Category
        <Select label="Category" value={data.category} options={Object.keys(categories)} onChange={(v) => set("category", v)} />
      </div>
      <div className="ScheduledNews__field">
        Author
        <Select label="Author" value={data.author} options={authorList} onChange={(v) => set("author", v)} />
      </div>
      {[["Scheduled date *", "date", 0], ["Time *", "time", 1]].map(([label, type, part]) => (
        <label key={type} className="ScheduledNews__field">
          {label}
          <input type={type} min={type === "date" ? today() : undefined} value={data.schedule.split("T")[part] || ""}
            onChange={(e) => {
              const parts = data.schedule.split("T");
              parts[part] = e.target.value;
              set("schedule", parts.join("T"));
            }} />
        </label>
      ))}
      <label className="ScheduledNews__field ScheduledNews__field--wide">
        Image (max 2MB)
        <input type="file" accept="image/*" onChange={(e) => upload(e.target.files[0])} />
      </label>
      {data.image && <img className="ScheduledNews__preview" src={data.image} alt="Preview" />}
      <label className="ScheduledNews__field ScheduledNews__field--wide">
        Content
        <textarea rows="4" value={data.content} placeholder="Write the story..." onChange={(e) => set("content", e.target.value)} />
      </label>
      {error && <p className="ScheduledNews__error" role="alert">{error}</p>}
      <div className="ScheduledNews__buttons">
        <button type="button" className="ScheduledNews__btn ScheduledNews__btn--soft" onClick={onCancel}>Cancel</button>
        <button type="submit" className="ScheduledNews__btn">{data.id ? "Save Changes" : "Schedule News"}</button>
      </div>
    </form>
  );
};

const stats = [
  ["Total Scheduled", () => true, 8, "calendar", "#ee3346"],
  ["This Week", (n) => n.schedule.slice(0, 10) >= today() && n.schedule.slice(0, 10) <= weekEnd(), 12, "clock", "#3672ee"],
  ["Upcoming", (n) => n.schedule.slice(0, 10) >= today() && n.schedule.slice(0, 10) <= today(10), 15, "calendar", "#f59e0b"],
  ["This Month", (n) => n.schedule.startsWith(today().slice(0, 7)), 10, "check", "#17a85a"],
];

const ScheduledNews = ({ onChange = () => {}, onPublish = () => {} }) => {
  const navigate = useNavigate();
  const [news, setNews] = useState([]);
  const [activeCategories, setActiveCategories] = useState([]);
  const [authors, setAuthors] = useState(authorList);
  const [filters, setFilters] = useState({ category: "All", author: "All", from: "", to: "", query: "" });
  const [text, setText] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [popup, setPopup] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [newsRes, catRes, authRes] = await Promise.all([
          fetch(`${NEWS_API}?status=Scheduled`),
          fetch(CATEGORIES_API),
          fetch(AUTHORS_API),
        ]);
        if (newsRes.ok) {
          const data = await newsRes.json();
          const normalized = data.map((n) => ({
            ...n,
            schedule: `${n.publishDate || today(1)}T${n.publishTime || "10:00"}`,
          }));
          setNews(normalized);
          onChange(normalized);
        }
        if (catRes.ok) {
          const cats = await catRes.json();
          setActiveCategories(cats.filter((c) => c.status === "Active"));
        }
        if (authRes.ok) {
          const auths = await authRes.json();
          const names = auths.filter((a) => a.status === "Active").map((a) => a.name);
          if (names.length) setAuthors(names);
        }
      } catch {
        setToast("Failed to load scheduled news");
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

  const moveStatus = async (target, nextStatus, reason, message) => {
    try {
      const res = await fetch(`${NEWS_API}/${target.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, reason }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      commit(news.filter((n) => n.id !== target.id), message);
    } catch {
      setToast("Failed to update scheduled news");
    }
  };

  const { category, author, from, to, query } = filters;
  const found = news.filter((n) =>
    (category === "All" || n.category === category) &&
    (author === "All" || n.author === author) &&
    (!from || n.schedule.slice(0, 10) >= from) && (!to || n.schedule.slice(0, 10) <= to) &&
    n.title.toLowerCase().includes(query)
  ).sort(byDate);
  const filtered = category !== "All" || author !== "All" || from || to || query;
  const pages = Math.max(1, Math.ceil(found.length / perPage));
  const current = Math.min(page, pages);
  const start = (current - 1) * perPage;
  const rows = found.slice(start, start + perPage);
  const first = Math.max(1, Math.min(current - 2, pages - 4));

  const pageButton = (label, target, name) => (
    <button key={name} type="button" aria-label={name}
      className={`ScheduledNews__page ${label === current ? "ScheduledNews__page--active" : ""}`}
      disabled={label !== current && target === current} onClick={() => setPage(target)}>
      {label}
    </button>
  );

  const item = popup?.item;
  const blank = { title: "", category: "Culture", author: "Admin", schedule: `${today(1)}T10:00`, image: "", content: "" };
  const dateText = from || to ? `${from ? showDate(from) : "Start"} – ${to ? showDate(to) : "Now"}` : "Select Date Range";
  const all = (name) => (v) => (v === "All" ? name : v);

  return (
    <div className="ScheduledNews">
      <div className="ScheduledNews__stats">
        {stats.map(([label, match, change, icon, color]) => (
          <article key={label} className="ScheduledNews__stat" style={{ "--tone": color }}>
            <span className="ScheduledNews__statIcon"><Icon name={icon} /></span>
            <div>
              <strong>{news.filter(match).length}</strong>
              <p>{label}</p>
              <small>↑ +{change}%</small>
            </div>
            <svg className="ScheduledNews__spark" viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 43C12 40 16 28 26 29S40 32 48 27 60 12 68 15 80 22 86 16 94 4 98 3" />
            </svg>
          </article>
        ))}
      </div>

      <section className="ScheduledNews__panel">
        <div className="ScheduledNews__toolbar">
          <Select label="Category filter" value={category} format={all("All Categories")}
            options={["All", ...new Set([...activeCategories.map((c) => c.name), ...news.map((n) => n.category).filter(Boolean)])]}
            onChange={(v) => filter({ category: v })} />
          <Select label="Author filter" value={author} format={all("All Authors")}
            options={["All", ...new Set([...authors, ...news.map((n) => n.author).filter(Boolean)])]}
            onChange={(v) => filter({ author: v })} />
          <Dropdown label="Date range" icon="calendar" text={dateText}>
            {(close) => (
              <>
                {[["All time", "", ""], ["Next 7 days", today(), today(7)], ["Next 30 days", today(), today(30)]].map(([name, a, b]) => (
                  <Option key={name} active={from === a && to === b} onSelect={() => { filter({ from: a, to: b }); close(); }}>{name}</Option>
                ))}
                <label className="ScheduledNews__date">From <input type="date" value={from} max={to} onChange={(e) => filter({ from: e.target.value })} /></label>
                <label className="ScheduledNews__date">To <input type="date" value={to} min={from} onChange={(e) => filter({ to: e.target.value })} /></label>
              </>
            )}
          </Dropdown>
          <form className="ScheduledNews__searchForm" onSubmit={(e) => { e.preventDefault(); filter({ query: text.trim().toLowerCase() }); }}>
            <label className="ScheduledNews__search">
              <Icon name="search" />
              <input type="search" value={text} placeholder="Search scheduled news..." aria-label="Search scheduled news"
                onChange={(e) => { setText(e.target.value); if (!e.target.value) filter({ query: "" }); }} />
            </label>
            <button type="submit" className="ScheduledNews__btn"><Icon name="filter" /> Filter</button>
            {filtered && (
              <button type="button" className="ScheduledNews__btn ScheduledNews__btn--soft"
                onClick={() => { setText(""); filter({ category: "All", author: "All", from: "", to: "", query: "" }); }}>
                Clear
              </button>
            )}
          </form>
          <button type="button" className="ScheduledNews__btn ScheduledNews__add" onClick={() => setPopup({ type: "add", item: blank })}>
            <Icon name="plus" /> Add News
          </button>
        </div>

        <table className="ScheduledNews__table">
          <thead>
            <tr>{["#", "Image", "Title", "Category", "Author", "Scheduled Date", "Status", "Actions"].map((h) => <th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((n, i) => (
              <tr key={n.id}>
                <td data-label="#">{start + i + 1}</td>
                <td data-label="Image"><Thumb news={n} categoryList={activeCategories} /></td>
                <td data-label="Title" className="ScheduledNews__titleCell">{n.title}</td>
                <td data-label="Category"><span className="ScheduledNews__tag" style={{ "--tone": getCategoryMeta(n.category, activeCategories)[0] }}>{n.category}</span></td>
                <td data-label="Author">{n.author}</td>
                <td data-label="Scheduled Date"><span className="ScheduledNews__inline"><Icon name="calendar" />{showStamp(n.schedule)}</span></td>
                <td data-label="Status"><span className="ScheduledNews__status"><Icon name="clock" />Scheduled</span></td>
                <td data-label="Actions">
                  <span className="ScheduledNews__inline">
                    <button type="button" title="view" aria-label={`view ${n.title}`}
                      className="ScheduledNews__action ScheduledNews__action--view" onClick={() => setPopup({ type: "view", item: n })}>
                      <Icon name="view" />
                    </button>
                    <button type="button" title="edit" aria-label={`edit ${n.title}`}
                      className="ScheduledNews__action ScheduledNews__action--edit" onClick={() => navigate(`/news/add?edit=${n.id}`, { state: { news: n } })}>
                      <Icon name="edit" />
                    </button>
                    <button type="button" title="Archive" aria-label={`archive ${n.title}`}
                      className="ScheduledNews__action ScheduledNews__action--view" onClick={() => moveStatus(n, "Archived", "Archived from Scheduled", "Moved to archive")}>
                      <Icon name="archive" />
                    </button>
                    <button type="button" title="delete" aria-label={`delete ${n.title}`}
                      className="ScheduledNews__action ScheduledNews__action--delete" onClick={() => setPopup({ type: "delete", item: n })}>
                      <Icon name="delete" />
                    </button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="ScheduledNews__empty">No scheduled news found. Try another search or filter.</p>}

        <div className="ScheduledNews__footer">
          <span>Showing {found.length ? start + 1 : 0} to {start + rows.length} of {found.length} scheduled news</span>
          <nav className="ScheduledNews__pagination" aria-label="Pagination">
            {pageButton("«", 1, "First page")}
            {pageButton("‹", Math.max(1, current - 1), "Previous page")}
            {Array.from({ length: Math.min(5, pages) }, (_, i) => pageButton(first + i, first + i, `Page ${first + i}`))}
            {pageButton("›", Math.min(pages, current + 1), "Next page")}
            {pageButton("»", pages, "Last page")}
            <Select label="Rows per page" up value={perPage} options={[10, 20, 50]} format={(v) => `${v} / page`}
              onChange={(v) => { setPerPage(v); setPage(1); }} />
          </nav>
        </div>
      </section>

      {popup && (
        <Modal onClose={() => setPopup(null)}
          title={{ add: "Add News", edit: "Edit Scheduled News", view: "News Preview", delete: "Delete News" }[popup.type]}>
          {(close) => {
            if (popup.type === "view")
              return (
                <div className="ScheduledNews__view">
                  <Thumb news={item} categoryList={activeCategories} />
                  <h4>{item.title}</h4>
                  <p>{item.category} • {item.author} • Goes live {showStamp(item.schedule)}</p>
                  <div dangerouslySetInnerHTML={{ __html: item.content }} />
                  <div className="ScheduledNews__buttons">
                    <button type="button" className="ScheduledNews__btn ScheduledNews__btn--soft" onClick={close}>Close</button>
                    <button type="button" className="ScheduledNews__btn"
                      onClick={async () => { onPublish(item); await moveStatus(item, "Published", "", "News published"); close(); }}>
                      Publish Now
                    </button>
                  </div>
                </div>
              );
            if (popup.type === "delete")
              return (
                <div className="ScheduledNews__view">
                  <p>Move <strong>{item.title}</strong> to Trash?</p>
                  <div className="ScheduledNews__buttons">
                    <button type="button" className="ScheduledNews__btn ScheduledNews__btn--soft" onClick={close}>Cancel</button>
                    <button type="button" className="ScheduledNews__btn"
                      onClick={async () => { await moveStatus(item, "Trash", "Moved to trash from Scheduled", "Moved to trash"); close(); }}>
                      Move to Trash
                    </button>
                  </div>
                </div>
              );
          }}
        </Modal>
      )}

      {toast && <div className="ScheduledNews__toast" role="status">✓ {toast}</div>}
    </div>
  );
};

export default ScheduledNews;