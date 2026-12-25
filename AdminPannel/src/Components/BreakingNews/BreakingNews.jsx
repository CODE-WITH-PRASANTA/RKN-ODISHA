import React, { useEffect, useRef, useState } from "react";
import "./BreakingNews.css";

const BASE_API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const BREAKING_API = `${BASE_API}/breaking-news`;

const DEFAULT_CATEGORIES = [
  "Latest",
  "Trending",
  "Politics",
  "Crime",
  "Sports",
  "Entertainment",
  "Odisha",
  "Local",
  "Anugola",
  "Chhendipada",
  "ରାଶିଫଳ",
  "Devotional",
  "Opinions",
  "World",
  "Media",
  "Tech",
  "Business",
  "Fashion",
  "Gallery",
  "Arts & Entertainments",
  "Entertainments",
  "Food",
  "Economy",
  "Finance",
  "Education",
  "Health",
  "National",
  "Products",
  "Press",
  "Podcasts",
  "Weather",
].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));

const palette = [
  "#e06a12",
  "#0b7fd1",
  "#15934a",
  "#7c22c9",
  "#0c8ec9",
  "#5a8f0b",
  "#8b46c7",
  "#2463d8",
  "#c80f27",
  "#0f766e",
];

const getCategoryColor = (name = "") => {
  const hash = [...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return palette[hash % palette.length];
};

const today = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-CA");
};

const showDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

const byDate = (a, b) => b.date.localeCompare(a.date);

const showStamp = (value) =>
  `${showDate(value.slice(0, 10))}, ${new Date(value).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;

const pad = (n) => String(n).padStart(2, "0");
const isoOf = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);

const isValidUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const paths = {
  edit: "M4 20l1-5L16 4l4 4L9 19zM14 6l4 4",
  delete: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4 4",
  chevron: "M6 9l6 6 6-6",
  plus: "M12 5v14M5 12h14",
  news: "M5 3h14v18H5zM9 8h6M9 12h6M9 16h4",
  check: "M5 12l5 5 9-10",
  close: "M6 6l12 12M18 6L6 18",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  restore: "M4 12a8 8 0 1 0 3-6.2M4 4v5h5",
  filter: "M4 5h16l-6 7v6l-4 2v-8z",
  link: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
  external: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3",
};

const Icon = ({ name }) => (
  <svg className="BreakingNews__icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
);

/* Reusable dropdown for filters, date range, page size, and form selects */
const Dropdown = ({ text, label, icon, up, children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const trigger = () => ref.current.querySelector(".BreakingNews__trigger");
  const close = () => {
    setOpen(false);
    trigger()?.focus();
  };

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
    <div
      ref={ref}
      className="BreakingNews__dropdown"
      onKeyDown={onKeyDown}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <button
        type="button"
        className="BreakingNews__trigger"
        aria-label={label}
        aria-expanded={open}
        onClick={(e) => {
          e.currentTarget.focus();
          setOpen(!open);
        }}
      >
        {icon && <Icon name={icon} />}
        <span>{text}</span>
        <Icon name="chevron" />
      </button>
      <div
        className={`BreakingNews__menu ${up ? "BreakingNews__menu--up" : ""} ${
          open ? "BreakingNews__menu--open" : ""
        }`}
        tabIndex="-1"
      >
        {children(close)}
      </div>
    </div>
  );
};

const Option = ({ active, onSelect, children }) => (
  <button
    type="button"
    className={`BreakingNews__option ${active ? "BreakingNews__option--active" : ""}`}
    onMouseDown={(e) => e.preventDefault()}
    onClick={onSelect}
  >
    {children}
    {active && <Icon name="check" />}
  </button>
);

const Select = ({ value, options, onChange, format = (v) => v, label, up }) => (
  <Dropdown text={format(value)} label={label} up={up}>
    {(close) =>
      options.map((o) => (
        <Option
          key={o}
          active={o === value}
          onSelect={() => {
            onChange(o);
            close();
          }}
        >
          {format(o)}
        </Option>
      ))
    }
  </Dropdown>
);

/* Simple Category Dropdown */
const CategoryDropdown = ({ value, options = DEFAULT_CATEGORIES, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const close = () => {
    setOpen(false);
  };

  return (
    <div
      ref={ref}
      className="BreakingNews__dropdown BreakingNews__categoryDropdown"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          e.stopPropagation();
          close();
          ref.current.querySelector(".BreakingNews__trigger")?.focus();
        }
        if ((e.key === "ArrowDown" || e.key === "ArrowUp") && open) {
          e.preventDefault();
          const items = [...ref.current.querySelectorAll(".BreakingNews__option")];
          const from = items.indexOf(document.activeElement);
          const step = e.key === "ArrowDown" ? 1 : -1;
          items[from < 0 ? 0 : (from + step + items.length) % items.length]?.focus();
        }
      }}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <button
        type="button"
        className={`BreakingNews__trigger ${open ? "BreakingNews__trigger--active" : ""}`}
        aria-label="Select Category"
        aria-expanded={open}
        onClick={(e) => {
          e.currentTarget.focus();
          setOpen((prev) => !prev);
        }}
      >
        <span className={value ? "BreakingNews__selectedText" : "BreakingNews__placeholder"}>
          {value || "Select Category"}
        </span>
        <Icon name="chevron" />
      </button>

      <div
        className={`BreakingNews__menu BreakingNews__categoryMenu ${
          open ? "BreakingNews__menu--open" : ""
        }`}
        tabIndex="-1"
      >
        {options.map((cat) => {
          const isSelected = cat === value;
          return (
            <button
              key={cat}
              type="button"
              className={`BreakingNews__option BreakingNews__catOption ${
                isSelected ? "BreakingNews__option--active" : ""
              }`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onChange(cat);
                close();
              }}
            >
              <span>{cat}</span>
              {isSelected && <Icon name="check" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* Popup with smooth open and close */
const Modal = ({ title, onClose, children }) => {
  const ref = useRef(null);
  const [closing, setClosing] = useState(false);
  const close = () => setClosing(true);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className={`BreakingNews__modal ${closing ? "BreakingNews__modal--closing" : ""}`}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onMouseDown={(e) => e.target === ref.current && close()}
      onAnimationEnd={(e) => e.animationName === "BreakingNews-popOut" && ref.current.close()}
    >
      <div className="BreakingNews__modalHead">
        <h3>{title}</h3>
        <button type="button" aria-label="Close" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div className="BreakingNews__modalBody">{children(close)}</div>
    </dialog>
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
          <Option
            key={name}
            active={from === a && to === b}
            onSelect={() => {
              onChange(a, b);
              if (a) setView({ y: +a.slice(0, 4), m: +a.slice(5, 7) - 1 });
              close();
            }}
          >
            {name}
          </Option>
        ))}
      </div>
      <div className="BreakingNews__calendar">
        <div className="BreakingNews__month">
          <button type="button" aria-label="Previous year" onClick={() => move(-12)}>
            «
          </button>
          <button type="button" aria-label="Previous month" onClick={() => move(-1)}>
            ‹
          </button>
          <strong>
            {new Date(Date.UTC(y, m, 1)).toLocaleDateString("en-GB", {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            })}
          </strong>
          <button type="button" aria-label="Next month" onClick={() => move(1)}>
            ›
          </button>
          <button type="button" aria-label="Next year" onClick={() => move(12)}>
            »
          </button>
        </div>
        <div className="BreakingNews__days" onMouseLeave={() => setHover("")}>
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
            <b key={d}>{d}</b>
          ))}
          {Array.from({ length: new Date(Date.UTC(y, m, 1)).getUTCDay() }, (_, i) => (
            <i key={`gap${i}`} />
          ))}
          {Array.from({ length: new Date(Date.UTC(y, m + 1, 0)).getUTCDate() }, (_, i) => {
            const iso = `${y}-${pad(m + 1)}-${pad(i + 1)}`;
            const classes = [
              "BreakingNews__day",
              from && iso > from && iso < end && "BreakingNews__day--between",
              iso === from && "BreakingNews__day--start",
              from && iso === end && "BreakingNews__day--end",
              iso === today() && "BreakingNews__day--today",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <button
                key={iso}
                type="button"
                className={classes}
                aria-label={showDate(iso)}
                aria-pressed={iso === from || iso === to}
                onMouseEnter={() => setHover(iso)}
                onClick={() => pick(iso)}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        <div className="BreakingNews__rangeFooter">
          <span>
            {from ? `${showDate(from)} – ${to ? showDate(to) : "pick end date"}` : "Pick a start date"}
          </span>
          <button type="button" onClick={() => onChange("", "")}>
            Clear
          </button>
          <button type="button" className="BreakingNews__apply" onClick={close}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

const blank = {
  title: "",
  url: "",
  category: "",
  description: "",
  status: "Active",
};

const normalizeInitial = (item) => ({
  ...blank,
  ...item,
  url: item?.url || item?.link || "",
});

/* Used for "Add" and "Edit" in the main panel */
const BreakingForm = ({ initial = blank, categoryOptions = DEFAULT_CATEGORIES, onSave, onCancel }) => {
  const [data, setData] = useState(() => normalizeInitial(initial));
  const [error, setError] = useState("");
  const editing = Boolean(initial.id || initial._id);

  const set = (key, value) => {
    setData((d) => ({ ...d, [key]: value }));
    setError("");
  };

  const reset = () => {
    setData(normalizeInitial(initial));
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    const cleanTitle = data.title.trim();
    const cleanUrl = data.url.trim();
    const cleanDesc = data.description.trim();

    if (!cleanTitle) return setError("Enter the news title.");
    if (cleanUrl && !isValidUrl(cleanUrl)) {
      return setError("Enter a valid URL starting with http:// or https://.");
    }
    if (!data.category) return setError("Select a category.");
    if (!cleanDesc) return setError("Enter a short description.");

    try {
      await onSave({
        ...data,
        title: cleanTitle,
        url: cleanUrl,
        description: cleanDesc,
      });
      setError("");
      if (!editing) reset();
    } catch (err) {
      setError(err.message || "Failed to save breaking news.");
    }
  };

  return (
    <form className="BreakingNews__form" onSubmit={submit} noValidate>
      <label className="BreakingNews__field">
        <span>
          News Title <em>*</em>
        </span>
        <input
          value={data.title}
          placeholder="Enter breaking news title..."
          onChange={(e) => set("title", e.target.value)}
        />
      </label>

      <label className="BreakingNews__field">
        <span>News Title URL</span>
        <div className="BreakingNews__inputIconWrap">
          <Icon name="link" />
          <input
            type="url"
            value={data.url}
            placeholder="https://example.com/news-story"
            onChange={(e) => set("url", e.target.value)}
          />
        </div>
      </label>

      <div className="BreakingNews__field">
        <span>
          Category <em>*</em>
        </span>
        <CategoryDropdown
          value={data.category}
          options={categoryOptions}
          onChange={(catName) => set("category", catName)}
        />
      </div>

      <div className="BreakingNews__field">
        <span>Status</span>
        <Select
          label="Status"
          value={data.status}
          options={["Active", "Inactive"]}
          onChange={(v) => set("status", v)}
        />
      </div>

      <label className="BreakingNews__field BreakingNews__field--wide">
        <span>
          Short Description <em>*</em>
        </span>
        <textarea
          rows="3"
          maxLength="200"
          value={data.description}
          placeholder="Enter short description..."
          onChange={(e) => set("description", e.target.value)}
        />
      </label>

      {error && (
        <p className="BreakingNews__error" role="alert">
          {error}
        </p>
      )}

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
  const [categories] = useState(DEFAULT_CATEGORIES);
  const [filters, setFilters] = useState({ status: "All", from: "", to: "", query: "" });
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [popup, setPopup] = useState(null);
  const [editingNews, setEditingNews] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [toast, setToast] = useState("");
  const formPanelRef = useRef(null);

  useEffect(() => {
    const loadNews = async () => {
      try {
        const newsRes = await fetch(BREAKING_API);
        if (newsRes.ok) {
          const newsData = await newsRes.json();
          setNews(newsData);
          onChange(newsData);
        }
      } catch (err) {
        setToast(err.message || "Failed to load breaking news");
      }
    };
    loadNews();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const getId = (item) => item?.id || item?._id;
  const filter = (changes) => {
    setFilters((f) => ({ ...f, ...changes }));
    setPage(1);
  };
  const commit = (list, message) => {
    setNews(list);
    onChange(list);
    setToast(message);
  };

  const add = async (item) => {
    const date = `${today()}T${new Date().toTimeString().slice(0, 5)}`;
    const payload = {
      title: item.title,
      url: item.url,
      category: item.category,
      description: item.description,
      status: item.status || "Active",
      date,
      author: "Admin",
    };

    const res = await fetch(BREAKING_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || "Failed to create breaking news");
    commit([result, ...news], "Set as breaking news");
    filter({ status: "All", from: "", to: "", query: "" });
  };

  const edit = async (next) => {
    const targetId = getId(next);
    const payload = {
      title: next.title,
      url: next.url,
      category: next.category,
      description: next.description,
      status: next.status || "Active",
    };

    const res = await fetch(`${BREAKING_API}/${targetId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || "Failed to update breaking news");
    const resultId = getId(result) || targetId;
    commit(
      news.map((n) => (getId(n) === resultId ? result : n)),
      "Changes saved"
    );
    setEditingNews(null);
  };

  const remove = async (target) => {
    const targetId = getId(target);
    const res = await fetch(`${BREAKING_API}/${targetId}`, { method: "DELETE" });
    const result = await res.json();
    if (!res.ok) return setToast(result.message || "Failed to delete breaking news");
    commit(
      news.filter((n) => getId(n) !== targetId),
      "News deleted"
    );
    if (getId(editingNews) === targetId) setEditingNews(null);
  };

  const startEdit = (target) => {
    setEditingNews(target);
    formPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleStatus = async (target) => {
    const targetId = getId(target);
    const nextStatus = target.status === "Active" ? "Inactive" : "Active";
    setTogglingId(targetId);
    try {
      const res = await fetch(`${BREAKING_API}/${targetId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to update status");
      const resultId = getId(result) || targetId;
      commit(
        news.map((n) => (getId(n) === resultId ? result : n)),
        `${result.title} is now ${result.status}`
      );
      if (getId(editingNews) === resultId) setEditingNews(result);
    } catch (err) {
      setToast(err.message || "Failed to update status");
    } finally {
      setTogglingId(null);
    }
  };

  const { status, from, to, query } = filters;
  const found = news
    .filter(
      (n) =>
        (status === "All" || n.status === status) &&
        (!from || n.date?.slice(0, 10) >= from) &&
        (!to || n.date?.slice(0, 10) <= to) &&
        `${n.title} ${n.category} ${n.url || ""}`
          .toLowerCase()
          .includes(query.trim().toLowerCase())
    )
    .sort(byDate);

  const pages = Math.max(1, Math.ceil(found.length / perPage));
  const current = Math.min(page, pages);
  const start = (current - 1) * perPage;
  const rows = found.slice(start, start + perPage);
  const first = Math.max(1, Math.min(current - 2, pages - 4));
  const active = status !== "All" || from || to;
  const item = popup?.item;

  const pageButton = (label, target, name) => (
    <button
      key={name}
      type="button"
      aria-label={name}
      className={`BreakingNews__page ${label === current ? "BreakingNews__page--active" : ""}`}
      disabled={label !== current && target === current}
      onClick={() => setPage(target)}
    >
      {label}
    </button>
  );

  return (
    <div className="BreakingNews">
      <section ref={formPanelRef} className="BreakingNews__panel">
        <div className="BreakingNews__head">
          <h2>
            <i>
              <Icon name={editingNews ? "edit" : "plus"} />
            </i>{" "}
            {editingNews ? "Edit Breaking News" : "Add Breaking News"}
          </h2>
        </div>
        <BreakingForm
          key={getId(editingNews) || "new"}
          initial={editingNews || blank}
          categoryOptions={categories}
          onSave={editingNews ? edit : add}
          onCancel={editingNews ? () => setEditingNews(null) : undefined}
        />
      </section>

      <section className="BreakingNews__panel">
        <div className="BreakingNews__head">
          <h2>
            <i>
              <Icon name="news" />
            </i>{" "}
            Breaking News List
          </h2>
          <div className="BreakingNews__tools">
            <label className="BreakingNews__search">
              <Icon name="search" />
              <input
                type="search"
                value={query}
                placeholder="Search breaking news..."
                aria-label="Search breaking news"
                onChange={(e) => filter({ query: e.target.value })}
              />
            </label>
            <div className="BreakingNews__filter">
              <Dropdown label="Filter by status and date" icon="filter" text={active ? "Filtered" : "Filter"}>
                {(close) => (
                  <>
                    <div className="BreakingNews__statusRow">
                      {["All", "Active", "Inactive"].map((s) => (
                        <Option key={s} active={status === s} onSelect={() => filter({ status: s })}>
                          {s}
                        </Option>
                      ))}
                    </div>
                    <RangeCalendar
                      from={from}
                      to={to}
                      close={close}
                      onChange={(a, b) => filter({ from: a, to: b })}
                    />
                  </>
                )}
              </Dropdown>
            </div>
          </div>
        </div>

        <table className="BreakingNews__table">
          <thead>
            <tr>
              {["#", "News Title & URL", "Category", "Author", "Set Date", "Status", "Actions"].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((n, i) => {
              const rowId = getId(n);
              const newsUrl = n.url || n.link || "";
              const catColor = getCategoryColor(n.category);

              return (
                <tr key={rowId}>
                  <td data-label="#">{start + i + 1}</td>
                  <td data-label="News Title & URL" className="BreakingNews__titleCell">
                    <div className="BreakingNews__titleStack">
                      {newsUrl && isValidUrl(newsUrl) ? (
                        <a
                          href={newsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="BreakingNews__titleLink"
                        >
                          <span>{n.title}</span>
                          <Icon name="external" />
                        </a>
                      ) : (
                        <span>{n.title}</span>
                      )}
                      {newsUrl && <span className="BreakingNews__urlSub">{newsUrl}</span>}
                    </div>
                  </td>
                  <td data-label="Category">
                    <span className="BreakingNews__tag" style={{ "--tone": catColor }}>
                      {n.category}
                    </span>
                  </td>
                  <td data-label="Author">{n.author || "Admin"}</td>
                  <td data-label="Set Date">{n.date ? showStamp(n.date) : "—"}</td>
                  <td data-label="Status">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={n.status === "Active"}
                      aria-label={`Toggle ${n.title} status`}
                      disabled={togglingId === rowId}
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
                      <button
                        type="button"
                        title="edit"
                        aria-label={`edit ${n.title}`}
                        className="BreakingNews__action BreakingNews__action--edit"
                        onClick={() => startEdit(n)}
                      >
                        <Icon name="edit" />
                      </button>
                      <button
                        type="button"
                        title="delete"
                        aria-label={`delete ${n.title}`}
                        className="BreakingNews__action BreakingNews__action--delete"
                        onClick={() => setPopup({ type: "delete", item: n })}
                      >
                        <Icon name="delete" />
                      </button>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {!rows.length && (
          <p className="BreakingNews__empty">No breaking news found. Try another search or filter.</p>
        )}

        <div className="BreakingNews__footer">
          <span>
            Showing {found.length ? start + 1 : 0} to {start + rows.length} of {found.length} breaking news
          </span>
          <nav className="BreakingNews__pagination" aria-label="Pagination">
            {pageButton("«", 1, "First page")}
            {pageButton("‹", Math.max(1, current - 1), "Previous page")}
            {Array.from({ length: Math.min(5, pages) }, (_, i) =>
              pageButton(first + i, first + i, `Page ${first + i}`)
            )}
            {pageButton("›", Math.min(pages, current + 1), "Next page")}
            {pageButton("»", pages, "Last page")}
            <Select
              label="Rows per page"
              up
              value={perPage}
              options={[5, 10]}
              format={(v) => `${v} / page`}
              onChange={(v) => {
                setPerPage(v);
                setPage(1);
              }}
            />
          </nav>
        </div>
      </section>

      {popup?.type === "delete" && (
        <Modal onClose={() => setPopup(null)} title="Delete Breaking News">
          {(close) => (
            <div className="BreakingNews__view">
              <p>
                Delete <strong>{item.title}</strong>? This cannot be undone.
              </p>
              <div className="BreakingNews__buttons">
                <button
                  type="button"
                  className="BreakingNews__btn BreakingNews__btn--soft"
                  onClick={close}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="BreakingNews__btn"
                  onClick={async () => {
                    await remove(item);
                    close();
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {toast && (
        <div className="BreakingNews__toast" role="status">
          ✓ {toast}
        </div>
      )}
    </div>
  );
};

export default BreakingNews;