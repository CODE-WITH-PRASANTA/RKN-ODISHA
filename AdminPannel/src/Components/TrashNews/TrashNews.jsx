import React, { useEffect, useRef, useState } from "react";
import "./TrashNews.css";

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
const byDate = (a, b) => b.deleted.localeCompare(a.deleted);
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
  restore: "M4 12a8 8 0 1 0 3-6.2M4 4v5h5",
  filter: "M4 5h16l-6 7v6l-4 2v-8z",
};
const Icon = ({ name }) => (
  <svg className="TrashNews__icon" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>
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
      const items = [...ref.current.querySelectorAll(".TrashNews__option")];
      const from = items.indexOf(document.activeElement);
      const step = e.key === "ArrowDown" ? 1 : -1;
      items[from < 0 ? 0 : (from + step + items.length) % items.length]?.focus();
    }
  };

  return (
    <div ref={ref} className="TrashNews__dropdown" onKeyDown={onKeyDown}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button type="button" className="TrashNews__trigger" aria-label={label} aria-expanded={open}
        onClick={(e) => { e.currentTarget.focus(); setOpen(!open); }}>
        {icon && <Icon name={icon} />}
        <span>{text}</span>
        <Icon name="chevron" />
      </button>
      <div className={`TrashNews__menu ${up ? "TrashNews__menu--up" : ""} ${open ? "TrashNews__menu--open" : ""}`} tabIndex="-1">
        {children(close)}
      </div>
    </div>
  );
};

const Option = ({ active, onSelect, children }) => (
  <button type="button" className={`TrashNews__option ${active ? "TrashNews__option--active" : ""}`}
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
    <dialog ref={ref} className={`TrashNews__modal ${closing ? "TrashNews__modal--closing" : ""}`}
      onClose={onClose}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onMouseDown={(e) => e.target === ref.current && close()}
      onAnimationEnd={(e) => e.animationName === "TrashNews-popOut" && ref.current.close()}>
      <div className="TrashNews__modalHead">
        <h3>{title}</h3>
        <button type="button" aria-label="Close" onClick={close}><Icon name="close" /></button>
      </div>
      <div className="TrashNews__modalBody">{children(close)}</div>
    </dialog>
  );
};

const Thumb = ({ news, categoryList = [] }) => {
  const [tone, emoji] = getCategoryMeta(news.category, categoryList);
  return (
    <span className="TrashNews__thumb" style={{ "--tone": tone }}>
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
    <div className="TrashNews__range" onMouseDown={(e) => e.preventDefault()}>
      <div className="TrashNews__presets">
        {presets.map(([name, a, b]) => (
          <Option key={name} active={from === a && to === b}
            onSelect={() => { onChange(a, b); if (a) setView({ y: +a.slice(0, 4), m: +a.slice(5, 7) - 1 }); close(); }}>
            {name}
          </Option>
        ))}
      </div>
      <div className="TrashNews__calendar">
        <div className="TrashNews__month">
          <button type="button" aria-label="Previous year" onClick={() => move(-12)}>«</button>
          <button type="button" aria-label="Previous month" onClick={() => move(-1)}>‹</button>
          <strong>{new Date(Date.UTC(y, m, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}</strong>
          <button type="button" aria-label="Next month" onClick={() => move(1)}>›</button>
          <button type="button" aria-label="Next year" onClick={() => move(12)}>»</button>
        </div>
        <div className="TrashNews__days" onMouseLeave={() => setHover("")}>
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => <b key={d}>{d}</b>)}
          {Array.from({ length: new Date(Date.UTC(y, m, 1)).getUTCDay() }, (_, i) => <i key={`gap${i}`} />)}
          {Array.from({ length: new Date(Date.UTC(y, m + 1, 0)).getUTCDate() }, (_, i) => {
            const iso = `${y}-${pad(m + 1)}-${pad(i + 1)}`;
            const classes = [
              "TrashNews__day",
              from && iso > from && iso < end && "TrashNews__day--between",
              iso === from && "TrashNews__day--start",
              from && iso === end && "TrashNews__day--end",
              iso === today() && "TrashNews__day--today",
            ].filter(Boolean).join(" ");
            return (
              <button key={iso} type="button" className={classes} aria-label={showDate(iso)}
                aria-pressed={iso === from || iso === to} onMouseEnter={() => setHover(iso)} onClick={() => pick(iso)}>
                {i + 1}
              </button>
            );
          })}
        </div>
        <div className="TrashNews__rangeFooter">
          <span>{from ? `${showDate(from)} – ${to ? showDate(to) : "pick end date"}` : "Pick a start date"}</span>
          <button type="button" onClick={() => onChange("", "")}>Clear</button>
          <button type="button" className="TrashNews__apply" onClick={close}>Done</button>
        </div>
      </div>
    </div>
  );
};

const stats = [
  ["Deleted News", (list) => list.length, 2, "delete", "#ee3346"],
  ["This Month", (list) => list.filter((n) => n.deleted.startsWith(today().slice(0, 7))).length, 1, "calendar", "#3672ee"],
  ["Total Views", (list) => showViews(list.reduce((sum, n) => sum + (n.views || 0), 0)), 12, "view", "#f59e0b"],
  ["Can be Restored", (list) => list.length, 0, "restore", "#17a85a"],
];

const TrashNews = ({ onChange = () => {}, onRestore = () => {}, onDelete = () => {} }) => {
  const [news, setNews] = useState([]);
  const [activeCategories, setActiveCategories] = useState([]);
  const [authors, setAuthors] = useState(authorList);
  const [filters, setFilters] = useState({ category: "All", author: "All", from: "", to: "", query: "" });
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [popup, setPopup] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [newsRes, catRes, authRes] = await Promise.all([
          fetch(`${NEWS_API}?status=Trash`),
          fetch(CATEGORIES_API),
          fetch(AUTHORS_API),
        ]);
        if (newsRes.ok) {
          const data = await newsRes.json();
          const normalized = data.map((n) => ({
            ...n,
            deleted: n.deletedAt || (n.updatedAt ? n.updatedAt.slice(0, 16) : `${today()}T12:00`),
            reason: n.reason || "Moved to trash",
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
        setToast("Failed to load trash");
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const destroy = async (items) => {
    const ids = items.map((n) => n.id);
    try {
      await Promise.all(ids.map((id) => fetch(`${NEWS_API}/${id}`, { method: "DELETE" })));
      onDelete(items);
      commit(news.filter((n) => !ids.includes(n.id)), `${items.length} news deleted permanently`);
      setSelected((list) => list.filter((id) => !ids.includes(id)));
    } catch {
      setToast("Failed to delete news permanently");
    }
  };

  const filter = (changes) => { setFilters((f) => ({ ...f, ...changes })); setPage(1); setSelected([]); };
  const commit = (list, message) => { setNews(list); onChange(list); setToast(message); };

  const [selected, setSelected] = useState([]);
  const toggle = (id) => setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  const restore = async (items) => {
    const ids = items.map((n) => n.id);
    try {
      await Promise.all(
        ids.map((id) =>
          fetch(`${NEWS_API}/${id}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "Draft" }),
          })
        )
      );
      onRestore(items);
      commit(news.filter((n) => !ids.includes(n.id)), `${items.length} news restored`);
      setSelected((list) => list.filter((id) => !ids.includes(id)));
    } catch {
      setToast("Failed to restore news");
    }
  };

  const { category, author, from, to, query } = filters;
  const found = news.filter((n) =>
    (category === "All" || n.category === category) &&
    (author === "All" || n.author === author) &&
    (!from || n.deleted.slice(0, 10) >= from) && (!to || n.deleted.slice(0, 10) <= to) &&
    n.title.toLowerCase().includes(query.trim())
  ).sort(byDate);
  const filtered = category !== "All" || author !== "All" || from || to || query;
  const pages = Math.max(1, Math.ceil(found.length / perPage));
  const current = Math.min(page, pages);
  const start = (current - 1) * perPage;
  const rows = found.slice(start, start + perPage);
  const first = Math.max(1, Math.min(current - 2, pages - 4));

  const pageButton = (label, target, name) => (
    <button key={name} type="button" aria-label={name}
      className={`TrashNews__page ${label === current ? "TrashNews__page--active" : ""}`}
      disabled={label !== current && target === current} onClick={() => setPage(target)}>
      {label}
    </button>
  );

  const items = popup?.items;
  const item = items?.[0];
  const pageSelected = rows.length > 0 && rows.every((n) => selected.includes(n.id));
  const selectPage = () => {
    const ids = rows.map((n) => n.id);
    setSelected((list) => (pageSelected ? list.filter((id) => !ids.includes(id)) : [...new Set([...list, ...ids])]));
  };
  const dateText = from || to ? `${from ? showDate(from) : "Start"} – ${to ? showDate(to) : "Now"}` : "Select Date Range";
  const all = (name) => (v) => (v === "All" ? name : v);

  return (
    <div className="TrashNews">
      <div className="TrashNews__stats">
        {stats.map(([label, match, change, icon, color]) => (
          <article key={label} className="TrashNews__stat" style={{ "--tone": color }}>
            <span className="TrashNews__statIcon"><Icon name={icon} /></span>
            <div>
              <strong>{match(news)}</strong>
              <p>{label}</p>
              <small>↑ +{change}%</small>
            </div>
            <svg className="TrashNews__spark" viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 43C12 40 16 28 26 29S40 32 48 27 60 12 68 15 80 22 86 16 94 4 98 3" />
            </svg>
          </article>
        ))}
      </div>

      <section className="TrashNews__panel">
        <div className="TrashNews__toolbar">
          <Select label="Category filter" value={category} format={all("All Categories")}
            options={["All", ...new Set([...activeCategories.map((c) => c.name), ...news.map((n) => n.category).filter(Boolean)])]}
            onChange={(v) => filter({ category: v })} />
          <Select label="Author filter" value={author} format={all("All Authors")}
            options={["All", ...new Set([...authors, ...news.map((n) => n.author).filter(Boolean)])]}
            onChange={(v) => filter({ author: v })} />
          <Dropdown label="Date range" icon="calendar" text={dateText}>
            {(close) => <RangeCalendar from={from} to={to} close={close} onChange={(a, b) => filter({ from: a, to: b })} />}
          </Dropdown>
          <label className="TrashNews__search TrashNews__search--end">
            <Icon name="search" />
            <input type="search" value={filters.query} placeholder="Search in trash..." aria-label="Search in trash"
              onChange={(e) => filter({ query: e.target.value.toLowerCase() })} />
          </label>
          {filtered && (
            <button type="button" className="TrashNews__btn TrashNews__btn--soft"
              onClick={() => filter({ category: "All", author: "All", from: "", to: "", query: "" })}>
              Clear
            </button>
          )}
          <button type="button" className="TrashNews__btn" disabled={!selected.length}
            onClick={() => setPopup({ type: "restore", items: news.filter((n) => selected.includes(n.id)) })}>
            <Icon name="restore" /> Restore Selected{selected.length > 0 && ` (${selected.length})`}
          </button>
          <button type="button" className="TrashNews__btn TrashNews__danger" disabled={!selected.length}
            onClick={() => setPopup({ type: "delete", items: news.filter((n) => selected.includes(n.id)) })}>
            <Icon name="delete" /> Delete Permanently
          </button>
        </div>

        <table className="TrashNews__table">
          <thead>
            <tr>
              <th>
                <label className="TrashNews__check">
                  <input type="checkbox" checked={pageSelected} onChange={selectPage} aria-label="Select all on this page" />
                </label>
              </th>
              {["#", "Image", "Title", "Category", "Author", "Deleted On", "Reason", "Actions"].map((h) => <th key={h}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((n, i) => (
              <tr key={n.id} className={selected.includes(n.id) ? "TrashNews__row--selected" : ""}>
                <td data-label="Select">
                  <label className="TrashNews__check">
                    <input type="checkbox" checked={selected.includes(n.id)} onChange={() => toggle(n.id)} aria-label={`Select ${n.title}`} />
                  </label>
                </td>
                <td data-label="#">{start + i + 1}</td>
                <td data-label="Image"><Thumb news={n} categoryList={activeCategories} /></td>
                <td data-label="Title" className="TrashNews__titleCell">{n.title}</td>
                <td data-label="Category"><span className="TrashNews__tag" style={{ "--tone": getCategoryMeta(n.category, activeCategories)[0] }}>{n.category}</span></td>
                <td data-label="Author">{n.author}</td>
                <td data-label="Deleted On">{showStamp(n.deleted)}</td>
                <td data-label="Reason">{n.reason}</td>
                <td data-label="Actions">
                  <span className="TrashNews__inline">
                    {["view", "restore"].map((type) => (
                      <button key={type} type="button" title={type} aria-label={`${type} ${n.title}`}
                        className={`TrashNews__action TrashNews__action--${type}`} onClick={() => setPopup({ type, items: [n] })}>
                        <Icon name={type} />
                      </button>
                    ))}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="TrashNews__empty">Trash is empty or nothing matches your filters. Try another search or filter.</p>}

        <div className="TrashNews__footer">
          <span>Showing {found.length ? start + 1 : 0} to {start + rows.length} of {found.length} trashed news</span>
          <nav className="TrashNews__pagination" aria-label="Pagination">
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
          title={{ view: "News Preview", restore: "Restore News", delete: "Delete Permanently" }[popup.type]}>
          {(close) => (
            <div className="TrashNews__view">
              {popup.type === "view" ? (
                <>
                  <Thumb news={item} categoryList={activeCategories} />
                  <h4>{item.title}</h4>
                  <p>{item.category} • {item.author} • Deleted {showStamp(item.deleted)} • {showViews(item.views || 0)} views</p>
                  <p><strong>Reason:</strong> {item.reason}</p>
                  <div dangerouslySetInnerHTML={{ __html: item.content }} />
                </>
              ) : (
                <p>
                  {popup.type === "restore" ? "Restore " : "Permanently delete "}
                  <strong>{items.length === 1 ? item.title : `${items.length} selected news`}</strong>
                  {popup.type === "restore" ? " from the trash?" : "? This cannot be undone."}
                </p>
              )}
              <div className="TrashNews__buttons">
                <button type="button" className="TrashNews__btn TrashNews__btn--soft" onClick={close}>Cancel</button>
                {popup.type !== "delete" && (
                  <button type="button" className="TrashNews__btn" onClick={() => { restore(items); close(); }}>
                    <Icon name="restore" /> Restore
                  </button>
                )}
                {popup.type !== "restore" && (
                  <button type="button" className="TrashNews__btn TrashNews__danger" onClick={() => { destroy(items); close(); }}>
                    <Icon name="delete" /> Delete Forever
                  </button>
                )}
              </div>
            </div>
          )}
        </Modal>
      )}

      {toast && <div className="TrashNews__toast" role="status">✓ {toast}</div>}
    </div>
  );
};

export default TrashNews;