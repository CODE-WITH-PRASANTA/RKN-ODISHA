import React, { useEffect, useRef, useState } from "react";
import "./AllNews.css";

const categories = {
  Festival: ["#e11d3f", "🛕"], Education: ["#0b7fd1", "🎓"], Sports: ["#15934a", "⚽"], Weather: ["#7c22c9", "🌧️"],
  Culture: ["#e06a12", "🎭"], Business: ["#0f8a6c", "📈"], Health: ["#0c8ec9", "🩺"], Environment: ["#5a8f0b", "🌱"],
};
const statuses = ["Published", "Draft", "Scheduled"];

/* 248 sample items (212 published, 24 draft, 12 scheduled). Replace with your API data. */
const seed = [
  ["Rath Yatra 2026: Puri Gears Up for Grand Festival", "Festival", 12500],
  ["Odisha Govt Announces New Education Policy", "Education", 8300],
  ["Odisha Football Team Creates History", "Sports", 7900],
  ["IMD Forecasts More Rain in Odisha This Week", "Weather", 6400],
  ["Konark Dance Festival to Begin Soon", "Culture", 5700],
  ["Odisha’s Economy Shows Strong Growth", "Business", 5100],
  ["Health Department Launches New Scheme", "Health", 4800],
  ["Green Odisha Mission Gets Boost", "Environment", 4200],
];
const sample = Array.from({ length: 248 }, (_, i) => {
  const [title, category, views] = seed[i % 8];
  const status = i > 8 && i % 10 === 0 ? "Draft" : i > 8 && i % 20 === 5 ? "Scheduled" : "Published";
  const day = status === "Scheduled" ? 15 + (i % 14) : 13 - i;
  return {
    id: i + 1, title, category, status, author: "Admin", image: "", content: `${title}. Full story goes here.`,
    views: status === "Published" ? Math.max(120, views - i * 17) : 0,
    date: new Date(Date.UTC(2026, 11, day)).toISOString().slice(0, 10),
  };
});

const today = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-CA");
};
const showDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
const showViews = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : n);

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
};
const Icon = ({ name }) => (
  <svg className="AllNews__icon" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>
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
      const items = [...ref.current.querySelectorAll(".AllNews__option")];
      const from = items.indexOf(document.activeElement);
      const step = e.key === "ArrowDown" ? 1 : -1;
      items[from < 0 ? 0 : (from + step + items.length) % items.length]?.focus();
    }
  };

  return (
    <div ref={ref} className="AllNews__dropdown" onKeyDown={onKeyDown}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button type="button" className="AllNews__trigger" aria-label={label} aria-expanded={open}
        onClick={(e) => { e.currentTarget.focus(); setOpen(!open); }}>
        {icon && <Icon name={icon} />}
        <span>{text}</span>
        <Icon name="chevron" />
      </button>
      <div className={`AllNews__menu ${up ? "AllNews__menu--up" : ""} ${open ? "AllNews__menu--open" : ""}`} tabIndex="-1">
        {children(close)}
      </div>
    </div>
  );
};

const Option = ({ active, onSelect, children }) => (
  <button type="button" className={`AllNews__option ${active ? "AllNews__option--active" : ""}`}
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
    <dialog ref={ref} className={`AllNews__modal ${closing ? "AllNews__modal--closing" : ""}`}
      onClose={onClose}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onMouseDown={(e) => e.target === ref.current && close()}
      onAnimationEnd={(e) => e.animationName === "AllNews-popOut" && ref.current.close()}>
      <div className="AllNews__modalHead">
        <h3>{title}</h3>
        <button type="button" aria-label="Close" onClick={close}><Icon name="close" /></button>
      </div>
      <div className="AllNews__modalBody">{children(close)}</div>
    </dialog>
  );
};

const Thumb = ({ news }) => (
  <span className="AllNews__thumb" style={{ "--tone": categories[news.category][0] }}>
    {news.image ? <img src={news.image} alt="" /> : categories[news.category][1]}
  </span>
);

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
    if (!data.title.trim() || !data.author.trim() || !data.date) return setError("Title, author and date are required.");
    if (data.status === "Scheduled" && data.date <= today()) return setError("Pick a future date to schedule.");
    onSave({ ...data, title: data.title.trim() });
  };

  return (
    <form className="AllNews__form" onSubmit={submit} noValidate>
      <label className="AllNews__field AllNews__field--wide">
        Title *
        <input value={data.title} placeholder="Enter news title" onChange={(e) => set("title", e.target.value)} />
      </label>
      <div className="AllNews__field">
        Category
        <Select label="Category" value={data.category} options={Object.keys(categories)} onChange={(v) => set("category", v)} />
      </div>
      <div className="AllNews__field">
        Status
        <Select label="Status" value={data.status} options={statuses} onChange={(v) => set("status", v)} />
      </div>
      <label className="AllNews__field">
        Author *
        <input value={data.author} onChange={(e) => set("author", e.target.value)} />
      </label>
      <label className="AllNews__field">
        Publish date *
        <input type="date" value={data.date} onChange={(e) => set("date", e.target.value)} />
      </label>
      <label className="AllNews__field AllNews__field--wide">
        Image (max 2MB)
        <input type="file" accept="image/*" onChange={(e) => upload(e.target.files[0])} />
      </label>
      {data.image && <img className="AllNews__preview" src={data.image} alt="Preview" />}
      <label className="AllNews__field AllNews__field--wide">
        Content
        <textarea rows="4" value={data.content} placeholder="Write the story..." onChange={(e) => set("content", e.target.value)} />
      </label>
      {error && <p className="AllNews__error" role="alert">{error}</p>}
      <div className="AllNews__buttons">
        <button type="button" className="AllNews__btn AllNews__btn--soft" onClick={onCancel}>Cancel</button>
        <button type="submit" className="AllNews__btn">{data.id ? "Save Changes" : "Add News"}</button>
      </div>
    </form>
  );
};

const stats = [
  ["Total News", null, 12, "news", "#ee3346"], ["Published", "Published", 10, "check", "#3672ee"],
  ["Draft", "Draft", 5, "clock", "#f59e0b"], ["Scheduled", "Scheduled", 8, "calendar", "#17a85a"],
];

const AllNews = ({ initialNews = sample, onChange = () => {} }) => {
  const [news, setNews] = useState(initialNews);
  const [filters, setFilters] = useState({ category: "All", status: "All", from: "", to: "", query: "" });
  const [text, setText] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [popup, setPopup] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filter = (changes) => { setFilters((f) => ({ ...f, ...changes })); setPage(1); };
  const commit = (list, message) => { setNews(list); onChange(list); setToast(message); };

  const save = (item) => {
    if (item.id) return commit(news.map((n) => (n.id === item.id ? item : n)), "Changes saved");
    commit([{ ...item, id: Math.max(0, ...news.map((n) => n.id)) + 1 }, ...news], "News added");
    setText("");
    filter({ category: "All", status: "All", from: "", to: "", query: "" });
  };

  const { category, status, from, to, query } = filters;
  const found = news.filter((n) =>
    (category === "All" || n.category === category) &&
    (status === "All" || n.status === status) &&
    (!from || n.date >= from) && (!to || n.date <= to) &&
    `${n.title} ${n.author}`.toLowerCase().includes(query)
  );
  const pages = Math.max(1, Math.ceil(found.length / perPage));
  const current = Math.min(page, pages);
  const start = (current - 1) * perPage;
  const rows = found.slice(start, start + perPage);
  const first = Math.max(1, Math.min(current - 2, pages - 4));

  const pageButton = (label, target, name) => (
    <button key={name} type="button" aria-label={name}
      className={`AllNews__page ${label === current ? "AllNews__page--active" : ""}`}
      disabled={label !== current && target === current} onClick={() => setPage(target)}>
      {label}
    </button>
  );

  const item = popup?.item;
  const blank = { title: "", category: "Festival", status: "Published", author: "Admin", date: today(), image: "", content: "", views: 0 };
  const dateText = from || to ? `${from ? showDate(from) : "Start"} – ${to ? showDate(to) : "Now"}` : "Select Date Range";
  const all = (name) => (v) => (v === "All" ? name : v);

  return (
    <div className="AllNews">
      <div className="AllNews__stats">
        {stats.map(([label, key, change, icon, color]) => (
          <article key={label} className="AllNews__stat" style={{ "--tone": color }}>
            <span className="AllNews__statIcon"><Icon name={icon} /></span>
            <div>
              <strong>{news.filter((n) => !key || n.status === key).length}</strong>
              <p>{label}</p>
              <small>↑ +{change}%</small>
            </div>
            <svg className="AllNews__spark" viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 43C12 40 16 28 26 29S40 32 48 27 60 12 68 15 80 22 86 16 94 4 98 3" />
            </svg>
          </article>
        ))}
      </div>

      <section className="AllNews__panel">
        <div className="AllNews__toolbar">
          <Select label="Category filter" value={category} format={all("All Categories")}
            options={["All", ...Object.keys(categories)]} onChange={(v) => filter({ category: v })} />
          <Select label="Status filter" value={status} format={all("All Status")}
            options={["All", ...statuses]} onChange={(v) => filter({ status: v })} />
          <Dropdown label="Date range" icon="calendar" text={dateText}>
            {(close) => (
              <>
                {[["All time", "", ""], ["Last 7 days", today(-6), today()], ["Last 30 days", today(-29), today()]].map(([name, a, b]) => (
                  <Option key={name} active={from === a && to === b} onSelect={() => { filter({ from: a, to: b }); close(); }}>{name}</Option>
                ))}
                <label className="AllNews__date">From <input type="date" value={from} max={to} onChange={(e) => filter({ from: e.target.value })} /></label>
                <label className="AllNews__date">To <input type="date" value={to} min={from} onChange={(e) => filter({ to: e.target.value })} /></label>
              </>
            )}
          </Dropdown>
          <form className="AllNews__searchForm" onSubmit={(e) => { e.preventDefault(); filter({ query: text.trim().toLowerCase() }); }}>
            <label className="AllNews__search">
              <Icon name="search" />
              <input type="search" value={text} placeholder="Search news..." aria-label="Search news"
                onChange={(e) => { setText(e.target.value); if (!e.target.value) filter({ query: "" }); }} />
            </label>
            <button type="submit" className="AllNews__btn">Search</button>
          </form>
          <button type="button" className="AllNews__btn AllNews__add" onClick={() => setPopup({ type: "add", item: blank })}>
            <Icon name="plus" /> Add News
          </button>
        </div>

        <table className="AllNews__table">
          <thead>
            <tr>{["#", "Image", "Title", "Category", "Author", "Status", "Views", "Published On", "Actions"].map((h) => <th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((n, i) => (
              <tr key={n.id}>
                <td data-label="#">{start + i + 1}</td>
                <td data-label="Image"><Thumb news={n} /></td>
                <td data-label="Title" className="AllNews__titleCell">{n.title}</td>
                <td data-label="Category"><span className="AllNews__tag" style={{ "--tone": categories[n.category][0] }}>{n.category}</span></td>
                <td data-label="Author">{n.author}</td>
                <td data-label="Status"><span className={`AllNews__status AllNews__status--${n.status}`}>● {n.status}</span></td>
                <td data-label="Views"><span className="AllNews__inline"><Icon name="view" />{showViews(n.views)}</span></td>
                <td data-label="Published On"><span className="AllNews__inline"><Icon name="calendar" />{showDate(n.date)}</span></td>
                <td data-label="Actions">
                  <span className="AllNews__inline">
                    {["view", "edit", "delete"].map((type) => (
                      <button key={type} type="button" title={type} aria-label={`${type} ${n.title}`}
                        className={`AllNews__action AllNews__action--${type}`} onClick={() => setPopup({ type, item: n })}>
                        <Icon name={type} />
                      </button>
                    ))}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="AllNews__empty">No news found. Try another search or filter.</p>}

        <div className="AllNews__footer">
          <span>Showing {found.length ? start + 1 : 0} to {start + rows.length} of {found.length} news</span>
          <nav className="AllNews__pagination" aria-label="Pagination">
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
          title={{ add: "Add News", edit: "Edit News", view: "News Details", delete: "Delete News" }[popup.type]}>
          {(close) => {
            if (popup.type === "view")
              return (
                <div className="AllNews__view">
                  <Thumb news={item} />
                  <h4>{item.title}</h4>
                  <p>{item.category} • {item.status} • {item.author} • {showDate(item.date)} • {showViews(item.views)} views</p>
                  <div>{item.content}</div>
                </div>
              );
            if (popup.type === "delete")
              return (
                <div className="AllNews__view">
                  <p>Delete <strong>{item.title}</strong>? This cannot be undone.</p>
                  <div className="AllNews__buttons">
                    <button type="button" className="AllNews__btn AllNews__btn--soft" onClick={close}>Cancel</button>
                    <button type="button" className="AllNews__btn"
                      onClick={() => { commit(news.filter((n) => n.id !== item.id), "News deleted"); close(); }}>
                      Delete
                    </button>
                  </div>
                </div>
              );
            return <NewsForm initial={item} onCancel={close} onSave={(data) => { save(data); close(); }} />;
          }}
        </Modal>
      )}

      {toast && <div className="AllNews__toast" role="status">✓ {toast}</div>}
    </div>
  );
};

export default AllNews;