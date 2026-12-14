import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./FeaturedNews.css";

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
const authorList = ["Admin", "News Desk", "Reporter"];
const byDate = (a, b) => b.featured.localeCompare(a.featured);
const showViews = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));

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
  star: "M12 3l2.8 5.8 6.2.8-4.5 4.4 1.1 6.3L12 17.3 6.4 20.3 7.5 14 3 9.6l6.2-.8z",
  growth: "M3 17l6-6 4 4 8-8M15 7h6v6",
  filter: "M4 5h16l-6 7v6l-4 2v-8z",
};
const Icon = ({ name }) => (
  <svg className="FeaturedNews__icon" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>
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
      const items = [...ref.current.querySelectorAll(".FeaturedNews__option")];
      const from = items.indexOf(document.activeElement);
      const step = e.key === "ArrowDown" ? 1 : -1;
      items[from < 0 ? 0 : (from + step + items.length) % items.length]?.focus();
    }
  };

  return (
    <div ref={ref} className="FeaturedNews__dropdown" onKeyDown={onKeyDown}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button type="button" className="FeaturedNews__trigger" aria-label={label} aria-expanded={open}
        onClick={(e) => { e.currentTarget.focus(); setOpen(!open); }}>
        {icon && <Icon name={icon} />}
        <span>{text}</span>
        <Icon name="chevron" />
      </button>
      <div className={`FeaturedNews__menu ${up ? "FeaturedNews__menu--up" : ""} ${open ? "FeaturedNews__menu--open" : ""}`} tabIndex="-1">
        {children(close)}
      </div>
    </div>
  );
};

const Option = ({ active, onSelect, children }) => (
  <button type="button" className={`FeaturedNews__option ${active ? "FeaturedNews__option--active" : ""}`}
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
    <dialog ref={ref} className={`FeaturedNews__modal ${closing ? "FeaturedNews__modal--closing" : ""}`}
      onClose={onClose}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onMouseDown={(e) => e.target === ref.current && close()}
      onAnimationEnd={(e) => e.animationName === "FeaturedNews-popOut" && ref.current.close()}>
      <div className="FeaturedNews__modalHead">
        <h3>{title}</h3>
        <button type="button" aria-label="Close" onClick={close}><Icon name="close" /></button>
      </div>
      <div className="FeaturedNews__modalBody">{children(close)}</div>
    </dialog>
  );
};

const Thumb = ({ news, categoryList = [] }) => {
  const [tone, emoji] = getCategoryMeta(news.category, categoryList);
  return (
    <span className="FeaturedNews__thumb" style={{ "--tone": tone }}>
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
    if (!data.featured) return setError("Choose the featured date.");
    onSave({ ...data, title: data.title.trim() });
  };

  return (
    <form className="FeaturedNews__form" onSubmit={submit} noValidate>
      <label className="FeaturedNews__field FeaturedNews__field--wide">
        Title *
        <input value={data.title} placeholder="Enter news title" onChange={(e) => set("title", e.target.value)} />
      </label>
      <div className="FeaturedNews__field">
        Category
        <Select label="Category" value={data.category} options={Object.keys(categories)} onChange={(v) => set("category", v)} />
      </div>
      <div className="FeaturedNews__field">
        Author
        <Select label="Author" value={data.author} options={authorList} onChange={(v) => set("author", v)} />
      </div>
      <label className="FeaturedNews__field FeaturedNews__field--wide">
        Featured date *
        <input type="date" value={data.featured} onChange={(e) => set("featured", e.target.value)} />
      </label>
      <label className="FeaturedNews__field FeaturedNews__field--wide">
        Image (max 2MB)
        <input type="file" accept="image/*" onChange={(e) => upload(e.target.files[0])} />
      </label>
      {data.image && <img className="FeaturedNews__preview" src={data.image} alt="Preview" />}
      <label className="FeaturedNews__field FeaturedNews__field--wide">
        Content
        <textarea rows="4" value={data.content} placeholder="Write the story..." onChange={(e) => set("content", e.target.value)} />
      </label>
      {error && <p className="FeaturedNews__error" role="alert">{error}</p>}
      <div className="FeaturedNews__buttons">
        <button type="button" className="FeaturedNews__btn FeaturedNews__btn--soft" onClick={onCancel}>Cancel</button>
        <button type="submit" className="FeaturedNews__btn">{data.id ? "Save Changes" : "Add News"}</button>
      </div>
    </form>
  );
};

const stats = [
  ["Total Featured", (list) => list.length, 8, "star", "#ee3346"],
  ["This Month", (list) => list.filter((n) => n.featured.startsWith(today().slice(0, 7))).length, 15, "calendar", "#3672ee"],
  ["Total Views", (list) => showViews(list.reduce((sum, n) => sum + (n.views || 0), 0)), 12, "view", "#f59e0b"],
  ["Growth", (list, growth) => `${growth}%`, 8, "growth", "#17a85a"],
];

const FeaturedNews = ({ onChange = () => {}, onUnfeature = () => {}, growth = 8 }) => {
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
          fetch(`${NEWS_API}?featured=true`),
          fetch(CATEGORIES_API),
          fetch(AUTHORS_API),
        ]);
        if (newsRes.ok) {
          const data = await newsRes.json();
          const normalized = data.map((n) => ({
            ...n,
            featured: n.publishDate || (n.createdAt ? n.createdAt.slice(0, 10) : today()),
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
        setToast("Failed to load featured news");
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
      setToast("Failed to update featured news");
    }
  };

  const unfeature = async (target) => {
    try {
      const res = await fetch(`${NEWS_API}/${target.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: false }),
      });
      if (!res.ok) throw new Error("Failed to unfeature");
      onUnfeature(target);
      commit(news.filter((n) => n.id !== target.id), "Removed from Featured");
    } catch {
      setToast("Failed to remove from featured");
    }
  };

  const { category, author, from, to, query } = filters;
  const found = news.filter((n) =>
    (category === "All" || n.category === category) &&
    (author === "All" || n.author === author) &&
    (!from || n.featured >= from) && (!to || n.featured <= to) &&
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
      className={`FeaturedNews__page ${label === current ? "FeaturedNews__page--active" : ""}`}
      disabled={label !== current && target === current} onClick={() => setPage(target)}>
      {label}
    </button>
  );

  const item = popup?.item;
  const blank = { title: "", category: "Culture", author: "Admin", featured: today(), image: "", content: "", views: 0 };
  const dateText = from || to ? `${from ? showDate(from) : "Start"} – ${to ? showDate(to) : "Now"}` : "Select Date Range";
  const all = (name) => (v) => (v === "All" ? name : v);

  return (
    <div className="FeaturedNews">
      <div className="FeaturedNews__stats">
        {stats.map(([label, match, change, icon, color]) => (
          <article key={label} className="FeaturedNews__stat" style={{ "--tone": color }}>
            <span className="FeaturedNews__statIcon"><Icon name={icon} /></span>
            <div>
              <strong>{match(news, growth)}</strong>
              <p>{label}</p>
              <small>↑ +{change}%</small>
            </div>
            <svg className="FeaturedNews__spark" viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 43C12 40 16 28 26 29S40 32 48 27 60 12 68 15 80 22 86 16 94 4 98 3" />
            </svg>
          </article>
        ))}
      </div>

      <section className="FeaturedNews__panel">
        <div className="FeaturedNews__toolbar">
          <Select label="Category filter" value={category} format={all("All Categories")}
            options={["All", ...new Set([...activeCategories.map((c) => c.name), ...news.map((n) => n.category).filter(Boolean)])]}
            onChange={(v) => filter({ category: v })} />
          <Select label="Author filter" value={author} format={all("All Authors")}
            options={["All", ...new Set([...authors, ...news.map((n) => n.author).filter(Boolean)])]}
            onChange={(v) => filter({ author: v })} />
          <Dropdown label="Date range" icon="calendar" text={dateText}>
            {(close) => (
              <>
                {[["All time", "", ""], ["Last 7 days", today(-6), today()], ["Last 30 days", today(-29), today()]].map(([name, a, b]) => (
                  <Option key={name} active={from === a && to === b} onSelect={() => { filter({ from: a, to: b }); close(); }}>{name}</Option>
                ))}
                <label className="FeaturedNews__date">From <input type="date" value={from} max={to} onChange={(e) => filter({ from: e.target.value })} /></label>
                <label className="FeaturedNews__date">To <input type="date" value={to} min={from} onChange={(e) => filter({ to: e.target.value })} /></label>
              </>
            )}
          </Dropdown>
          <form className="FeaturedNews__searchForm" onSubmit={(e) => { e.preventDefault(); filter({ query: text.trim().toLowerCase() }); }}>
            <label className="FeaturedNews__search">
              <Icon name="search" />
              <input type="search" value={text} placeholder="Search featured news..." aria-label="Search featured news"
                onChange={(e) => { setText(e.target.value); if (!e.target.value) filter({ query: "" }); }} />
            </label>
            <button type="submit" className="FeaturedNews__btn"><Icon name="filter" /> Filter</button>
            {filtered && (
              <button type="button" className="FeaturedNews__btn FeaturedNews__btn--soft"
                onClick={() => { setText(""); filter({ category: "All", author: "All", from: "", to: "", query: "" }); }}>
                Clear
              </button>
            )}
          </form>
          <button type="button" className="FeaturedNews__btn FeaturedNews__add" onClick={() => setPopup({ type: "add", item: blank })}>
            <Icon name="plus" /> Add News
          </button>
        </div>

        <table className="FeaturedNews__table">
          <thead>
            <tr>{["#", "Image", "Title", "Category", "Author", "Featured Date", "Status", "Actions"].map((h) => <th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((n, i) => (
              <tr key={n.id}>
                <td data-label="#">{start + i + 1}</td>
                <td data-label="Image"><Thumb news={n} categoryList={activeCategories} /></td>
                <td data-label="Title" className="FeaturedNews__titleCell">{n.title}</td>
                <td data-label="Category"><span className="FeaturedNews__tag" style={{ "--tone": getCategoryMeta(n.category, activeCategories)[0] }}>{n.category}</span></td>
                <td data-label="Author">{n.author}</td>
                <td data-label="Featured Date"><span className="FeaturedNews__inline"><Icon name="calendar" />{showDate(n.featured)}</span></td>
                <td data-label="Status"><span className="FeaturedNews__status">● Featured</span></td>
                <td data-label="Actions">
                  <span className="FeaturedNews__inline">
                    <button type="button" title="view" aria-label={`view ${n.title}`}
                      className="FeaturedNews__action FeaturedNews__action--view" onClick={() => setPopup({ type: "view", item: n })}>
                      <Icon name="view" />
                    </button>
                    <button type="button" title="edit" aria-label={`edit ${n.title}`}
                      className="FeaturedNews__action FeaturedNews__action--edit" onClick={() => navigate(`/news/add?edit=${n.id}`, { state: { news: n } })}>
                      <Icon name="edit" />
                    </button>
                    <button type="button" title="Archive" aria-label={`archive ${n.title}`}
                      className="FeaturedNews__action FeaturedNews__action--view" onClick={() => moveStatus(n, "Archived", "Archived from Featured", "Moved to archive")}>
                      <Icon name="archive" />
                    </button>
                    <button type="button" title="delete" aria-label={`delete ${n.title}`}
                      className="FeaturedNews__action FeaturedNews__action--delete" onClick={() => setPopup({ type: "delete", item: n })}>
                      <Icon name="delete" />
                    </button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="FeaturedNews__empty">No featured news found. Try another search or filter.</p>}

        <div className="FeaturedNews__footer">
          <span>Showing {found.length ? start + 1 : 0} to {start + rows.length} of {found.length} featured news</span>
          <nav className="FeaturedNews__pagination" aria-label="Pagination">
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
          title={{ add: "Add News", edit: "Edit Featured News", view: "News Preview", delete: "Delete News" }[popup.type]}>
          {(close) => {
            if (popup.type === "view")
              return (
                <div className="FeaturedNews__view">
                  <Thumb news={item} categoryList={activeCategories} />
                  <h4>{item.title}</h4>
                  <p>{item.category} • {item.author} • Featured {showDate(item.featured)} • {showViews(item.views || 0)} views</p>
                  <div dangerouslySetInnerHTML={{ __html: item.content }} />
                  <div className="FeaturedNews__buttons">
                    <button type="button" className="FeaturedNews__btn FeaturedNews__btn--soft" onClick={close}>Close</button>
                    <button type="button" className="FeaturedNews__btn"
                      onClick={async () => { await unfeature(item); close(); }}>
                      Remove from Featured
                    </button>
                  </div>
                </div>
              );
            if (popup.type === "delete")
              return (
                <div className="FeaturedNews__view">
                  <p>Move <strong>{item.title}</strong> to Trash?</p>
                  <div className="FeaturedNews__buttons">
                    <button type="button" className="FeaturedNews__btn FeaturedNews__btn--soft" onClick={close}>Cancel</button>
                    <button type="button" className="FeaturedNews__btn"
                      onClick={async () => { await moveStatus(item, "Trash", "Moved to trash from Featured", "Moved to trash"); close(); }}>
                      Move to Trash
                    </button>
                  </div>
                </div>
              );
          }}
        </Modal>
      )}

      {toast && <div className="FeaturedNews__toast" role="status">✓ {toast}</div>}
    </div>
  );
};

export default FeaturedNews;