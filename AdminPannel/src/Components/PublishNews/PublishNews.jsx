import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import "./PublishNews.css";

const BASE_API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const NEWS_API = `${BASE_API}/news`;

const stripHtml = (html = "") =>
  new DOMParser().parseFromString(html, "text/html").body.textContent?.trim() || "";

const paths = {
  doc: "M6 3h8l4 4v14H6zM9 11h6M9 15h6",
  gear: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  calendar: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2",
  check: "M5 12l5 5 9-10",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M5 21c0-4 3-6 7-6s7 2 7 6",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  comment: "M4 4h16v13H9l-5 4z",
  back: "M20 12H4M10 6l-6 6 6 6",
  send: "M21 3L10 14M21 3l-7 18-4-7-7-4z",
};
const Icon = ({ name }) => (
  <svg className="PublishNews__icon" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>
);

const pad = (n) => String(n).padStart(2, "0");
const showDate = (iso) =>
  iso ? new Date(`${iso}T00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "";
const showTime = (value) => {
  if (!value) return "";
  const [h, m] = value.split(":").map(Number);
  return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
};
const times = Array.from({ length: 48 }, (_, i) => `${pad(Math.floor(i / 2))}:${i % 2 ? "30" : "00"}`);

/* Animated dropdown used by the date and time fields */
const Dropdown = ({ icon, text, placeholder, label, children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const close = () => setOpen(false);

  return (
    <div ref={ref} className="PublishNews__dropdown"
      onKeyDown={(e) => e.key === "Escape" && close()}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && close()}>
      <button type="button" className="PublishNews__trigger" aria-label={label} aria-expanded={open}
        onClick={(e) => { e.currentTarget.focus(); setOpen(!open); }}>
        <span className="PublishNews__triggerIcon"><Icon name={icon} /></span>
        <span className={text ? "" : "PublishNews__placeholder"}>{text || placeholder}</span>
      </button>
      <div className={`PublishNews__menu ${open ? "PublishNews__menu--open" : ""}`} onMouseDown={(e) => e.preventDefault()}>
        {children(close)}
      </div>
    </div>
  );
};

const Calendar = ({ value, min, onPick }) => {
  const [view, setView] = useState(() => {
    const d = value ? new Date(`${value}T00:00`) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const year = view.getFullYear();
  const month = view.getMonth();
  const move = (step) => setView(new Date(year, month + step, 1));

  return (
    <div className="PublishNews__calendar">
      <div className="PublishNews__month">
        <button type="button" aria-label="Previous month" onClick={() => move(-1)}>‹</button>
        <strong>{view.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</strong>
        <button type="button" aria-label="Next month" onClick={() => move(1)}>›</button>
      </div>
      <div className="PublishNews__days">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => <b key={d}>{d}</b>)}
        {Array.from({ length: view.getDay() }, (_, i) => <span key={`gap${i}`} />)}
        {Array.from({ length: new Date(year, month + 1, 0).getDate() }, (_, i) => {
          const iso = `${year}-${pad(month + 1)}-${pad(i + 1)}`;
          return (
            <button key={iso} type="button" disabled={min && iso < min} aria-pressed={iso === value}
              aria-label={showDate(iso)} onClick={() => onPick(iso)}>
              {i + 1}
            </button>
          );
        })}
      </div>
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
    <dialog ref={ref} className={`PublishNews__modal ${closing ? "PublishNews__modal--closing" : ""}`}
      onClose={onClose} onCancel={(e) => { e.preventDefault(); setClosing(true); }}
      onAnimationEnd={() => closing && ref.current.close()}>
      <h3>{title}</h3>
      <p>{text}</p>
      <div>
        {onConfirm && <button type="button" className="PublishNews__btn PublishNews__btn--soft" onClick={() => setClosing(true)}>Cancel</button>}
        <button type="button" className="PublishNews__btn" onClick={() => { onConfirm?.(); setClosing(true); }}>{confirm}</button>
      </div>
    </dialog>
  );
};

const emptyNews = {
  id: "",
  title: "No news selected",
  summary: "Create or select a news article to configure publishing options.",
  category: "News",
  author: "Admin",
  views: 0,
  comments: 0,
  image: "",
  date: new Date().toLocaleDateString("en-CA"),
  time: "12:00",
};

const toViewNews = (n) => ({
  ...n,
  summary: n.metaDescription || stripHtml(n.content).slice(0, 180) || "No summary available.",
  views: n.views ?? 0,
  comments: n.comments ?? 0,
  date: n.publishDate || n.date || new Date().toLocaleDateString("en-CA"),
  time: n.publishTime || "12:00",
});

const PublishNews = ({
  news: propNews,
  onPublish,
  onBack,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const targetId = searchParams.get("id") || location.state?.news?.id || propNews?.id || "";

  const [news, setNews] = useState(() => (propNews ? toViewNews(propNews) : emptyNews));
  const [data, setData] = useState({
    publishDate: new Date().toLocaleDateString("en-CA"),
    publishTime: "12:00",
    expiryDate: "",
    expiryTime: "",
    status: "Published",
    featured: false,
    seoTitle: "",
    metaDescription: "",
  });
  const [changed, setChanged] = useState(false);
  const [error, setError] = useState("");
  const [popup, setPopup] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (values) => { setData((d) => ({ ...d, ...values })); setChanged(true); setError(""); };

  useEffect(() => {
    const applyLoaded = (raw) => {
      if (!raw) return;
      const mapped = toViewNews(raw);
      setNews(mapped);
      setData({
        publishDate: mapped.date,
        publishTime: mapped.time,
        expiryDate: raw.expiryDate || "",
        expiryTime: raw.expiryTime || "",
        status: raw.status && ["Published", "Draft", "Scheduled"].includes(raw.status) ? raw.status : "Published",
        featured: Boolean(raw.featured),
        seoTitle: raw.metaTitle || raw.title || "",
        metaDescription: raw.metaDescription || mapped.summary || "",
      });
      setChanged(false);
    };

    if (location.state?.news) {
      applyLoaded(location.state.news);
      return;
    }
    if (propNews) {
      applyLoaded(propNews);
      return;
    }

    const loadNews = async () => {
      try {
        if (targetId) {
          const res = await fetch(`${NEWS_API}/${targetId}`);
          if (res.ok) applyLoaded(await res.json());
          return;
        }
        const res = await fetch(`${NEWS_API}?status=Published`);
        if (res.ok) {
          const list = await res.json();
          if (list.length) {
            applyLoaded(list[0]);
            return;
          }
        }
        const allRes = await fetch(NEWS_API);
        if (allRes.ok) {
          const all = await allRes.json();
          if (all.length) applyLoaded(all[0]);
        }
      } catch {
        setError("Failed to load news from server.");
      }
    };
    loadNews();
  }, [targetId, location.state, propNews]);

  const handleBack = () => {
    if (typeof onBack === "function") return onBack();
    navigate("/news");
  };

  const validate = () => {
    if (!news.id) return "No news article found in database to publish.";
    const publish = `${data.publishDate}T${data.publishTime}`;
    if (!data.publishDate || !data.publishTime) return "Select the publish date and time.";
    if (data.status === "Scheduled" && new Date(publish) <= new Date()) return "Scheduled news needs a future date and time.";
    if (data.expiryDate && `${data.expiryDate}T${data.expiryTime || "23:59"}` <= publish) return "Expiry must be after the publish date.";
    if (!data.seoTitle.trim()) return "Enter the SEO title.";
    return "";
  };

  const action = { Published: "Publish News Now", Draft: "Save as Draft", Scheduled: "Schedule News" }[data.status];

  const publish = async () => {
    if (!news.id) return;
    setBusy(true);
    try {
      const res = await fetch(`${NEWS_API}/${news.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publishDate: data.publishDate,
          publishTime: data.publishTime,
          expiryDate: data.expiryDate || "",
          expiryTime: data.expiryTime || "",
          status: data.status,
          featured: data.featured,
          metaTitle: data.seoTitle.trim(),
          metaDescription: data.metaDescription.trim(),
        }),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.message || "Could not save the news.");
      setNews(toViewNews(updated));
      await onPublish?.(updated);
      setChanged(false);
      setPopup("done");
    } catch (err) {
      setError(err.message || "Could not save the news. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);
    setPopup("confirm");
  };

  const dateTime = (label, key, min) => (
    <div className="PublishNews__field">
      <b>{label}</b>
      <div className="PublishNews__pair">
        <Dropdown icon="calendar" label={`${label}: date`} placeholder="Select date" text={showDate(data[`${key}Date`])}>
          {(close) => (
            <>
              <Calendar value={data[`${key}Date`]} min={min} onPick={(v) => { set({ [`${key}Date`]: v }); close(); }} />
              {key === "expiry" && (
                <button type="button" className="PublishNews__clear" onClick={() => { set({ expiryDate: "", expiryTime: "" }); close(); }}>Clear</button>
              )}
            </>
          )}
        </Dropdown>
        <Dropdown icon="clock" label={`${label}: time`} placeholder="Select time" text={showTime(data[`${key}Time`])}>
          {(close) => (
            <div className="PublishNews__times">
              {times.map((t) => (
                <button key={t} type="button" aria-pressed={t === data[`${key}Time`]}
                  onClick={() => { set({ [`${key}Time`]: t }); close(); }}>
                  {showTime(t)}
                </button>
              ))}
            </div>
          )}
        </Dropdown>
      </div>
    </div>
  );

  return (
    <form className="PublishNews" onSubmit={submit} noValidate>
      <div className="PublishNews__grid">
        <section className="PublishNews__card">
          <h2 className="PublishNews__head"><span><Icon name="doc" /></span>News Preview</h2>
          <article className="PublishNews__preview">
            <div className="PublishNews__cover">
              {news.image ? <img src={news.image} alt={news.title} /> : <span className="PublishNews__art" aria-hidden="true">AI</span>}
              <span className="PublishNews__category">{news.category}</span>
              <span className="PublishNews__date"><Icon name="calendar" />{showDate(data.publishDate)}</span>
              {data.featured && <span className="PublishNews__featured">★ Featured</span>}
            </div>
            <h1 className="PublishNews__title">{news.title}</h1>
            <p className="PublishNews__summary">{news.summary}</p>
            <div className="PublishNews__meta">
              <span><Icon name="user" />{news.author}</span>
              <span><Icon name="eye" />{news.views} Views</span>
              <span><Icon name="comment" />{news.comments} Comments</span>
            </div>
          </article>
        </section>

        <section className="PublishNews__card">
          <h2 className="PublishNews__head"><span><Icon name="gear" /></span>Publishing Options</h2>
          {dateTime("Publish Date", "publish")}
          {dateTime("Expiry Date (Optional)", "expiry", data.publishDate)}

          <div className="PublishNews__field">
            <b>Status</b>
            <div className="PublishNews__status">
              {[["Published", "check"], ["Draft", "clock"], ["Scheduled", "clock"]].map(([name, icon]) => (
                <button key={name} type="button" aria-pressed={data.status === name} onClick={() => set({ status: name })}>
                  <Icon name={icon} />{name}
                </button>
              ))}
            </div>
          </div>

          <label className="PublishNews__toggle">
            <b>Featured News</b>
            <input type="checkbox" checked={data.featured} onChange={(e) => set({ featured: e.target.checked })} />
            <small>Show this news in featured section</small>
          </label>

          <label className="PublishNews__field">
            <b>SEO Title <small>{data.seoTitle.length}/70</small></b>
            <input maxLength="70" value={data.seoTitle} onChange={(e) => set({ seoTitle: e.target.value })} />
          </label>
          <label className="PublishNews__field">
            <b>Meta Description <small>{data.metaDescription.length}/160</small></b>
            <textarea rows="3" maxLength="160" value={data.metaDescription} onChange={(e) => set({ metaDescription: e.target.value })} />
          </label>
        </section>
      </div>

      {error && <p className="PublishNews__error" role="alert">{error}</p>}

      <div className="PublishNews__bar">
        <button type="button" className="PublishNews__btn PublishNews__btn--soft" onClick={() => (changed ? setPopup("leave") : handleBack())}>
          <Icon name="back" /> Back to News
        </button>
        <button type="submit" className="PublishNews__btn" disabled={busy || !news.id}>
          <Icon name="send" /> {busy ? "Saving..." : action}
        </button>
      </div>

      {popup === "confirm" && (
        <Modal title={`${action}?`} text={`“${news.title}” will be saved as ${data.status}.`} confirm="Confirm"
          onConfirm={publish} onClose={() => setPopup((p) => (p === "confirm" ? null : p))} />
      )}
      {popup === "done" && <Modal title="✓ Success" text="Your news has been saved." confirm="OK" onClose={() => setPopup(null)} />}
      {popup === "leave" && (
        <Modal title="Leave this page?" text="Your changes will be lost." confirm="Leave" onConfirm={handleBack} onClose={() => setPopup(null)} />
      )}
    </form>
  );
};

export default PublishNews;