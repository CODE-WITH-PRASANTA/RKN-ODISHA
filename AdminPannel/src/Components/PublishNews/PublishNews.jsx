import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

import AddNewNews from "../AddNewNews/AddNewNews";
import "./PublishNews.css";

const BASE_API =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const NEWS_API = `${BASE_API}/news`;
const PAGE_SIZE = 10;
const VIEW_KEY = "publishNewsView";

// Set to true to ALWAYS use dummy data (skips the server completely).
// When false, dummy data is used only if the server fails or returns no news.
const FORCE_DUMMY = false;

// Dummy data
const DUMMY_NEWS = [
  {
    id: "demo-1",
    title: "City Council Approves New Metro Line Expansion",
    category: "Politics",
    author: "Ananya Rao",
    status: "Published",
    featured: true,
    views: 1842,
    publishDate: "2026-12-14",
    publishTime: "09:30",
    metaDescription:
      "The council voted 8-3 to approve a 12 km metro expansion connecting the airport to the downtown business district.",
    image: "https://picsum.photos/seed/metro/640/360",
    createdAt: "2026-12-14T09:30:00.000Z"
  },
  {
    id: "demo-2",
    title: "Tech Giants Announce Joint AI Safety Initiative",
    category: "Technology",
    author: "Rahul Verma",
    status: "Published",
    featured: false,
    views: 2310,
    publishDate: "2026-12-13",
    publishTime: "14:10",
    metaDescription:
      "Five leading companies pledge shared testing standards and open reporting for advanced AI systems.",
    image: "https://picsum.photos/seed/aisafety/640/360",
    createdAt: "2026-12-13T14:10:00.000Z"
  },
  {
    id: "demo-3",
    title: "Local Team Clinches Regional Football Championship",
    category: "Sports",
    author: "Sourav Das",
    status: "Published",
    featured: false,
    views: 975,
    publishDate: "2026-12-12",
    publishTime: "21:05",
    metaDescription:
      "A last-minute penalty sealed a dramatic 2-1 win in front of a packed home crowd.",
    image: "https://picsum.photos/seed/football/640/360",
    createdAt: "2026-12-12T21:05:00.000Z"
  },
  {
    id: "demo-4",
    title: "Budget Airline Launches Five New Domestic Routes",
    category: "Business",
    author: "Meera Nair",
    status: "Scheduled",
    featured: false,
    views: 0,
    publishDate: "2026-12-20",
    publishTime: "08:00",
    expiryDate: "2027-01-20",
    metaDescription:
      "New daily flights will connect tier-2 cities starting January, with introductory fares from 1,999.",
    image: "https://picsum.photos/seed/airline/640/360",
    createdAt: "2026-12-11T11:20:00.000Z"
  },
  {
    id: "demo-5",
    title: "Winter Health Guide: Staying Well During Cold Season",
    category: "Health",
    author: "Dr. Kavita Sharma",
    status: "Draft",
    featured: false,
    views: 0,
    publishDate: "",
    publishTime: "",
    metaDescription:
      "Doctors share simple, practical habits that lower the risk of seasonal flu and respiratory infections.",
    image: "",
    createdAt: "2026-12-10T16:45:00.000Z"
  },
  {
    id: "demo-6",
    title: "Film Festival Opens With Record Number of Entries",
    category: "Entertainment",
    author: "Priya Menon",
    status: "Published",
    featured: true,
    views: 1420,
    publishDate: "2026-12-09",
    publishTime: "18:00",
    metaDescription:
      "More than 900 films from 60 countries will be screened over the ten-day festival.",
    image: "https://picsum.photos/seed/film/640/360",
    createdAt: "2026-12-09T18:00:00.000Z"
  },
  {
    id: "demo-7",
    title: "State Announces Free Coaching Scheme for Students",
    category: "Education",
    author: "Ananya Rao",
    status: "Published",
    featured: false,
    views: 688,
    publishDate: "2026-12-08",
    publishTime: "10:15",
    metaDescription:
      "Government schools will offer free evening classes for competitive exams from next month.",
    image: "https://picsum.photos/seed/students/640/360",
    createdAt: "2026-12-08T10:15:00.000Z"
  },
  {
    id: "demo-8",
    title: "Scientists Discover New Deep-Sea Species Off the Coast",
    category: "Science",
    author: "Arjun Patel",
    status: "Draft",
    featured: false,
    views: 0,
    publishDate: "",
    publishTime: "",
    metaDescription:
      "A research expedition has catalogued three previously unknown species living more than 3,000 metres below the surface.",
    image: "https://picsum.photos/seed/deepsea/640/360",
    createdAt: "2026-12-07T13:00:00.000Z"
  },
  {
    id: "demo-9",
    title: "Stock Markets Close at Record High on Strong Earnings",
    category: "Business",
    author: "Meera Nair",
    status: "Published",
    featured: false,
    views: 3105,
    publishDate: "2026-12-06",
    publishTime: "16:30",
    metaDescription:
      "Benchmark indices gained over 1% as banking and IT stocks led the rally.",
    image: "https://picsum.photos/seed/stocks/640/360",
    createdAt: "2026-12-06T16:30:00.000Z"
  },
  {
    id: "demo-10",
    title: "Monsoon Session Highlights: Key Bills Passed",
    category: "Politics",
    author: "Rahul Verma",
    status: "Scheduled",
    featured: false,
    views: 0,
    publishDate: "2026-12-22",
    publishTime: "07:45",
    metaDescription:
      "A quick recap of the major legislation passed in the latest parliamentary session.",
    image: "",
    createdAt: "2026-12-05T09:10:00.000Z"
  },
  {
    id: "demo-11",
    title: "New Smartphone Lineup Focuses on Battery Life and Privacy",
    category: "Technology",
    author: "Sourav Das",
    status: "Published",
    featured: false,
    views: 1260,
    publishDate: "2026-12-04",
    publishTime: "12:00",
    expiryDate: "2027-03-01",
    metaDescription:
      "The new range promises two-day battery life and on-device processing for sensitive data.",
    image: "https://picsum.photos/seed/phone/640/360",
    createdAt: "2026-12-04T12:00:00.000Z"
  },
  {
    id: "demo-12",
    title: "Marathon Registrations Open for Next Spring",
    category: "Sports",
    author: "Priya Menon",
    status: "Draft",
    featured: false,
    views: 0,
    publishDate: "",
    publishTime: "",
    metaDescription:
      "Organisers expect over 20,000 runners across the 5K, 10K and full marathon categories.",
    image: "https://picsum.photos/seed/marathon/640/360",
    createdAt: "2026-12-03T08:30:00.000Z"
  },
  {
    id: "demo-13",
    title: "Heritage Walk Brings Old City Stories to Life",
    category: "Entertainment",
    author: "Kavya Iyer",
    status: "Published",
    featured: false,
    views: 412,
    publishDate: "2026-12-02",
    publishTime: "17:20",
    metaDescription:
      "Guides lead weekend walks through centuries-old lanes, temples and markets.",
    image: "https://picsum.photos/seed/heritage/640/360",
    createdAt: "2026-12-02T17:20:00.000Z"
  },
  {
    id: "demo-14",
    title: "Hospital Opens Dedicated Wing for Child Care",
    category: "Health",
    author: "Dr. Kavita Sharma",
    status: "Published",
    featured: false,
    views: 799,
    publishDate: "2026-12-01",
    publishTime: "11:40",
    metaDescription:
      "The 120-bed pediatric wing includes a neonatal ICU and a free vaccination centre.",
    image: "",
    createdAt: "2026-12-01T11:40:00.000Z"
  }
];

// Helpers
const idOf = (news) => news.id ?? news._id;

const stripHtml = (html = "") =>
  new DOMParser()
    .parseFromString(html, "text/html")
    .body.textContent?.trim() || "";

const summaryOf = (news) =>
  news.metaDescription ||
  stripHtml(news.content).slice(0, 140) ||
  "No summary available.";

const pad = (value) => String(value).padStart(2, "0");

const showDate = (value) => {
  if (!value) return "";

  const date = new Date(`${String(value).slice(0, 10)}T00:00`);

  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      });
};

const showTime = (value) => {
  if (!value) return "";

  const [hours, minutes] = String(value).split(":").map(Number);

  return Number.isNaN(hours)
    ? ""
    : `${pad(hours % 12 || 12)}:${pad(minutes || 0)} ${
        hours < 12 ? "AM" : "PM"
      }`;
};

const dateOf = (news) => news.publishDate || news.date || "";

const stamp = (news) =>
  Date.parse(news.createdAt) ||
  Date.parse(
    `${String(dateOf(news)).slice(0, 10)}T${
      news.publishTime || "00:00"
    }`
  ) ||
  0;

const sortNews = (list) => [...list].sort((a, b) => stamp(b) - stamp(a));

// Icons
const paths = {
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4 4",
  plus: "M12 5v14M5 12h14",
  edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6",
  star: "M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M5 21c0-4 3-6 7-6s7 2 7 6",
  calendar: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2",
  send: "M21 3L10 14M21 3l-7 18-4-7-7-4z",
  check: "M5 12l5 5 9-10",
  close: "M6 6l12 12M18 6L6 18",
  left: "M15 6l-6 6 6 6",
  right: "M9 6l6 6-6 6",
  doc: "M6 3h8l4 4v14H6zM9 11h6M9 15h6"
};

const Icon = ({ name }) => (
  <svg
    className="PublishNews__icon"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d={paths[name] || paths.doc} />
  </svg>
);

// Confirmation modal
const Modal = ({
  title,
  text,
  confirm,
  onConfirm,
  onClose
}) => {
  const ref = useRef(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className={`PublishNews__modal ${
        closing ? "PublishNews__modal--closing" : ""
      }`}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        setClosing(true);
      }}
      onAnimationEnd={() => {
        if (closing && ref.current?.open) {
          ref.current.close();
        }
      }}
    >
      <h3>{title}</h3>
      <p>{text}</p>

      <div>
        <button
          type="button"
          className="PublishNews__btn PublishNews__btn--soft"
          onClick={() => setClosing(true)}
        >
          Cancel
        </button>

        <button
          type="button"
          className="PublishNews__btn"
          onClick={() => {
            onConfirm?.();
            setClosing(true);
          }}
        >
          {confirm}
        </button>
      </div>
    </dialog>
  );
};

// Add/Edit news popup
const Sheet = ({ title, onClose, children }) => {
  const ref = useRef(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const close = () => setClosing(true);

  return (
    <dialog
      ref={ref}
      className={`PublishNews__sheet ${
        closing ? "PublishNews__sheet--closing" : ""
      }`}
      aria-label={title}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onAnimationEnd={(event) => {
        if (
          event.target === ref.current &&
          closing &&
          ref.current?.open
        ) {
          ref.current.close();
        }
      }}
    >
      <header className="PublishNews__sheetHead">
        <h2>
          <span>
            <Icon name="doc" />
          </span>
          {title}
        </h2>

        <button
          type="button"
          aria-label="Close"
          onClick={close}
        >
          <Icon name="close" />
        </button>
      </header>

      <div className="PublishNews__sheetBody">
        {children(close)}
      </div>
    </dialog>
  );
};

// Status badge
const Badge = ({ status }) => (
  <span
    className={`PublishNews__badge PublishNews__badge--${String(
      status || "Draft"
    ).toLowerCase()}`}
  >
    {status || "Draft"}
  </span>
);

// News thumbnail (falls back to a letter if the image is missing or fails)
const Thumb = ({ news }) => {
  const [failed, setFailed] = useState(false);

  return news.image && !failed ? (
    <img
      src={news.image}
      alt={news.title || "News"}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  ) : (
    <span className="PublishNews__ph" aria-hidden="true">
      {(news.title || "N").charAt(0).toUpperCase()}
    </span>
  );
};

// News action buttons
const Actions = ({
  news,
  disabled,
  onEdit,
  onFeature,
  onStatus,
  onDelete
}) => {
  const live = news.status === "Published";

  return (
    <div className="PublishNews__actions">
      <button
        type="button"
        title="Edit"
        aria-label={`Edit ${news.title}`}
        onClick={() => onEdit(news)}
      >
        <Icon name="edit" />
      </button>

      <button
        type="button"
        title={news.featured ? "Remove from featured" : "Mark as featured"}
        aria-label="Toggle featured"
        aria-pressed={Boolean(news.featured)}
        disabled={disabled}
        onClick={() => onFeature(news)}
      >
        <Icon name="star" />
      </button>

      <button
        type="button"
        title={live ? "Move to draft" : "Publish now"}
        aria-label={live ? "Move to draft" : "Publish now"}
        disabled={disabled}
        onClick={() =>
          onStatus([idOf(news)], live ? "Draft" : "Published")
        }
      >
        <Icon name={live ? "clock" : "send"} />
      </button>

      <button
        type="button"
        className="PublishNews__danger"
        title="Delete"
        aria-label={`Delete ${news.title}`}
        disabled={disabled}
        onClick={() => onDelete([idOf(news)])}
      >
        <Icon name="trash" />
      </button>
    </div>
  );
};

// Main component
const PublishNews = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [demo, setDemo] = useState(false);

  const [view, setView] = useState(() => {
    try {
      return localStorage.getItem(VIEW_KEY) === "list"
        ? "list"
        : "grid";
    } catch {
      return "grid";
    }
  });

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [sheet, setSheet] = useState(null);

  // Change grid/list view
  const changeView = (next) => {
    setView(next);

    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      // Storage unavailable
    }
  };

  // Fetch news (falls back to dummy data)
  const load = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setLoadError("");
    }

    const useDummy = () => {
      setItems((current) =>
        silent && current.length ? current : sortNews(DUMMY_NEWS)
      );
      setDemo(true);
    };

    // Skip the server entirely when forcing dummy data
    if (FORCE_DUMMY) {
      if (!silent) useDummy();
      if (!silent) setLoading(false);
      return;
    }

    try {
      const res = await fetch(NEWS_API);

      if (!res.ok) {
        throw new Error("Failed to load news.");
      }

      const json = await res.json();
      const list = Array.isArray(json) ? json : json.news || [];

      if (list.length === 0) {
        useDummy();
      } else {
        setItems(sortNews(list));
        setDemo(false);
      }
    } catch {
      // Server unavailable: show dummy data instead of an error
      useDummy();
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Notification timeout
  useEffect(() => {
    if (!notice) return undefined;

    const timer = setTimeout(() => setNotice(null), 3200);

    return () => clearTimeout(timer);
  }, [notice]);

  // Open Add/Edit popup
  const goAdd = () => setSheet({ news: null });

  const goEdit = (news) => setSheet({ news });

  // Handle saved news
  const handleSaved = (saved) => {
    const record = saved?.news || saved?.data || saved;
    const id = record && idOf(record);
    const wasEditing = Boolean(sheet?.news);

    if (id !== undefined && id !== null) {
      setItems((list) =>
        list.some((news) => idOf(news) === id)
          ? list.map((news) =>
              idOf(news) === id ? record : news
            )
          : [record, ...list]
      );
    }

    setQuery("");
    setStatus("All");
    setCategory("All");
    setPage(1);

    setNotice({
      type: "ok",
      text: wasEditing
        ? "Article updated."
        : "Article added to the list."
    });

    // In demo mode there is no server to reload from
    if (!demo) load(true);
  };

  // Filtering counts
  const counts = useMemo(
    () => ({
      All: items.length,
      Published: items.filter(
        (news) => news.status === "Published"
      ).length,
      Draft: items.filter(
        (news) => news.status === "Draft"
      ).length,
      Scheduled: items.filter(
        (news) => news.status === "Scheduled"
      ).length
    }),
    [items]
  );

  const categories = useMemo(
    () =>
      [
        ...new Set(
          items.map((news) => news.category).filter(Boolean)
        )
      ].sort(),
    [items]
  );

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();

    return items.filter((news) => {
      const matchesStatus =
        status === "All" || news.status === status;

      const matchesCategory =
        category === "All" || news.category === category;

      const matchesSearch =
        !search ||
        [news.title, news.author, news.category].some(
          (value) =>
            String(value || "")
              .toLowerCase()
              .includes(search)
        );

      return matchesStatus && matchesCategory && matchesSearch;
    });
  }, [items, query, status, category]);

  // Pagination
  const pages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  );

  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const shown = filtered.slice(start, start + PAGE_SIZE);

  const shownIds = shown.map(idOf);

  const allShownSelected =
    shownIds.length > 0 &&
    shownIds.every((id) => selected.includes(id));

  const filtering =
    query || status !== "All" || category !== "All";

  const clearFilters = () => {
    setQuery("");
    setStatus("All");
    setCategory("All");
    setPage(1);
  };

  const toggleOne = (id) => {
    setSelected((currentSelection) =>
      currentSelection.includes(id)
        ? currentSelection.filter((value) => value !== id)
        : [...currentSelection, id]
    );
  };

  const toggleAll = () => {
    setSelected((currentSelection) =>
      allShownSelected
        ? currentSelection.filter(
            (id) => !shownIds.includes(id)
          )
        : [...new Set([...currentSelection, ...shownIds])]
    );
  };

  // Update news (on the server, or locally in demo mode)
  const update = async (ids, makeBody, message) => {
    setBusy(true);

    try {
      let updated;

      if (demo) {
        updated = ids
          .map((id) => {
            const news = items.find(
              (item) => idOf(item) === id
            );

            return news ? { ...news, ...makeBody(news) } : null;
          })
          .filter(Boolean);
      } else {
        updated = await Promise.all(
          ids.map(async (id) => {
            const news = items.find(
              (item) => idOf(item) === id
            );

            const res = await fetch(`${NEWS_API}/${id}`, {
              method: "PUT",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify(makeBody(news))
            });

            const json = await res.json();

            if (!res.ok) {
              throw new Error(
                json.message || "Could not update the news."
              );
            }

            return json.news || json.data || json;
          })
        );
      }

      setItems((list) =>
        list.map(
          (news) =>
            updated.find(
              (item) => idOf(item) === idOf(news)
            ) || news
        )
      );

      setNotice({
        type: "ok",
        text: message
      });
    } catch (error) {
      setNotice({
        type: "error",
        text: error.message || "Could not update the news."
      });
    } finally {
      setBusy(false);
    }
  };

  // Publish or unpublish
  const setStatusFor = (ids, next) => {
    const now = new Date();

    update(
      ids,
      (news) =>
        next === "Published"
          ? {
              status: next,
              publishDate:
                dateOf(news) ||
                now.toLocaleDateString("en-CA"),
              publishTime:
                news?.publishTime ||
                now.toTimeString().slice(0, 5)
            }
          : { status: next },
      ids.length > 1
        ? `${ids.length} articles moved to ${next}.`
        : `Article moved to ${next}.`
    );
  };

  // Toggle featured
  const toggleFeatured = (news) =>
    update(
      [idOf(news)],
      () => ({
        featured: !news.featured
      }),
      news.featured
        ? "Removed from featured."
        : "Marked as featured."
    );

  // Delete news
  const remove = async (ids) => {
    setBusy(true);

    try {
      if (!demo) {
        await Promise.all(
          ids.map(async (id) => {
            const res = await fetch(`${NEWS_API}/${id}`, {
              method: "DELETE"
            });

            if (!res.ok) {
              throw new Error("Could not delete the news.");
            }
          })
        );
      }

      setItems((list) =>
        list.filter((news) => !ids.includes(idOf(news)))
      );

      setSelected((currentSelection) =>
        currentSelection.filter(
          (id) => !ids.includes(id)
        )
      );

      setNotice({
        type: "ok",
        text:
          ids.length > 1
            ? `${ids.length} articles deleted.`
            : "Article deleted."
      });
    } catch (error) {
      setNotice({
        type: "error",
        text: error.message || "Could not delete the news."
      });
    } finally {
      setBusy(false);
      setConfirmDelete(null);
    }
  };

  const resetDemo = () => {
    setItems(sortNews(DUMMY_NEWS));
    setSelected([]);
    clearFilters();
    setNotice({ type: "ok", text: "Dummy data restored." });
  };

  const rowProps = {
    disabled: busy,
    onEdit: goEdit,
    onFeature: toggleFeatured,
    onStatus: setStatusFor,
    onDelete: setConfirmDelete
  };

  // Render
  return (
    <div className="PublishNews">

      {/* Header */}
      <header className="PublishNews__top">
        <div>
          <h1>Manage News</h1>
          <p>
            {loading
              ? "Loading articles..."
              : `${items.length} ${
                  items.length === 1 ? "article" : "articles"
                } in total`}
          </p>
        </div>

        <div className="PublishNews__topRight">
          <div
            className="PublishNews__toggle"
            role="group"
            aria-label="Change view"
          >
            <button
              type="button"
              aria-pressed={view === "grid"}
              onClick={() => changeView("grid")}
            >
              <Icon name="grid" />
              <span>Grid</span>
            </button>

            <button
              type="button"
              aria-pressed={view === "list"}
              onClick={() => changeView("list")}
            >
              <Icon name="list" />
              <span>List</span>
            </button>
          </div>

          <button
            type="button"
            className="PublishNews__btn"
            onClick={goAdd}
          >
            <Icon name="plus" />
            <span>Add News</span>
          </button>
        </div>
      </header>

      {/* Demo mode banner */}
      {demo && !loading && (
        <div className="PublishNews__demo" role="note">
          <span>
            Showing <strong>dummy data</strong>. Changes are kept
            in the browser only and are not saved to the server.
          </span>

          <button type="button" onClick={resetDemo}>
            Reset demo data
          </button>
        </div>
      )}

      {/* Filters */}
      <section className="PublishNews__panel">

        <div
          className="PublishNews__tabs"
          role="tablist"
          aria-label="Filter by status"
        >
          {["All", "Published", "Draft", "Scheduled"].map(
            (name) => (
              <button
                key={name}
                type="button"
                role="tab"
                aria-selected={status === name}
                onClick={() => {
                  setStatus(name);
                  setPage(1);
                }}
              >
                {name}
                <em>{counts[name]}</em>
              </button>
            )
          )}
        </div>

        <div className="PublishNews__filters">

          <label className="PublishNews__search">
            <Icon name="search" />

            <input
              type="search"
              placeholder="Search by title, author or category..."
              aria-label="Search news"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </label>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
          >
            <option value="All">All categories</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

        </div>
      </section>

      {/* Bulk actions */}
      {selected.length > 0 && (
        <div
          className="PublishNews__bulk"
          role="region"
          aria-label="Bulk actions"
        >
          <strong>{selected.length} selected</strong>

          <button
            type="button"
            disabled={busy}
            onClick={() =>
              setStatusFor(selected, "Published")
            }
          >
            <Icon name="send" />
            Publish
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() =>
              setStatusFor(selected, "Draft")
            }
          >
            <Icon name="clock" />
            Move to draft
          </button>

          <button
            type="button"
            className="PublishNews__danger"
            disabled={busy}
            onClick={() => setConfirmDelete(selected)}
          >
            <Icon name="trash" />
            Delete
          </button>

          <button
            type="button"
            className="PublishNews__bulkClear"
            onClick={() => setSelected([])}
          >
            <Icon name="close" />
            Clear
          </button>
        </div>
      )}

      {/* Notifications */}
      {notice && (
        <p
          className={`PublishNews__notice PublishNews__notice--${notice.type}`}
          role="status"
        >
          {notice.text}
        </p>
      )}

      {/* Loading */}
      {loading ? (
        <div className="PublishNews__state">
          <span
            className="PublishNews__spinner"
            aria-hidden="true"
          />
          <p>Loading news...</p>
        </div>

      ) : loadError ? (

        <div className="PublishNews__state">
          <p>{loadError}</p>

          <button
            type="button"
            className="PublishNews__btn"
            onClick={() => load()}
          >
            Try again
          </button>
        </div>

      ) : filtered.length === 0 ? (

        /* Empty state */
        <div className="PublishNews__state">
          <span className="PublishNews__stateIcon">
            <Icon name="doc" />
          </span>

          <h2>
            {filtering
              ? "No news matches your filters"
              : "No news yet"}
          </h2>

          <p>
            {filtering
              ? "Try a different search or clear the filters."
              : "Articles you post will show up here."}
          </p>

          {filtering ? (
            <button
              type="button"
              className="PublishNews__btn PublishNews__btn--soft"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          ) : (
            <button
              type="button"
              className="PublishNews__btn"
              onClick={goAdd}
            >
              <Icon name="plus" />
              Add News
            </button>
          )}
        </div>

      ) : view === "grid" ? (

        /* Grid view */
        <ul className="PublishNews__grid">
          {shown.map((news) => {
            const id = idOf(news);
            const picked = selected.includes(id);

            return (
              <li
                key={id}
                className={`PublishNews__card ${
                  picked ? "PublishNews__card--picked" : ""
                }`}
              >
                <div className="PublishNews__cover">

                  <Thumb news={news} />

                  <input
                    type="checkbox"
                    className="PublishNews__check"
                    aria-label={`Select ${news.title}`}
                    checked={picked}
                    onChange={() => toggleOne(id)}
                  />

                  {news.category && (
                    <span className="PublishNews__category">
                      {news.category}
                    </span>
                  )}

                  {news.featured && (
                    <span className="PublishNews__featured">
                      <Icon name="star" />
                      Featured
                    </span>
                  )}
                </div>

                <div className="PublishNews__body">

                  <div className="PublishNews__row">
                    <Badge status={news.status} />
                    <small>{showDate(dateOf(news))}</small>
                  </div>

                  <h3 className="PublishNews__title">
                    {news.title}
                  </h3>

                  <p className="PublishNews__summary">
                    {summaryOf(news)}
                  </p>

                  <div className="PublishNews__meta">
                    <span>
                      <Icon name="user" />
                      {news.author || "Admin"}
                    </span>

                    <span>
                      <Icon name="eye" />
                      {news.views ?? 0}
                    </span>
                  </div>

                </div>

                <Actions news={news} {...rowProps} />
              </li>
            );
          })}
        </ul>

      ) : (

        /* List / Table view */
        <div className="PublishNews__tableWrap">
          <table className="PublishNews__table">

            <thead>
              <tr>
                <th className="PublishNews__cellCheck">
                  <input
                    type="checkbox"
                    aria-label="Select all on this page"
                    checked={allShownSelected}
                    onChange={toggleAll}
                  />
                </th>

                <th>News</th>
                <th>Category</th>
                <th>Status</th>
                <th>Publish date</th>
                <th>Views</th>
                <th className="PublishNews__cellActions">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {shown.map((news) => {
                const id = idOf(news);
                const picked = selected.includes(id);

                return (
                  <tr
                    key={id}
                    className={
                      picked
                        ? "PublishNews__rowPicked"
                        : ""
                    }
                  >
                    <td className="PublishNews__cellCheck">
                      <input
                        type="checkbox"
                        aria-label={`Select ${news.title}`}
                        checked={picked}
                        onChange={() => toggleOne(id)}
                      />
                    </td>

                    <td>
                      <div className="PublishNews__item">

                        <span className="PublishNews__thumb">
                          <Thumb news={news} />
                        </span>

                        <div>
                          <strong>
                            {news.title}

                            {news.featured && (
                              <span
                                className="PublishNews__star"
                                title="Featured"
                              >
                                <Icon name="star" />
                              </span>
                            )}
                          </strong>

                          <small>
                            By {news.author || "Admin"}
                          </small>
                        </div>

                      </div>
                    </td>

                    <td>{news.category || "-"}</td>

                    <td>
                      <Badge status={news.status} />
                    </td>

                    <td>
                      {showDate(dateOf(news)) || "-"}

                      {news.status === "Scheduled" &&
                        news.publishTime && (
                          <small className="PublishNews__sub">
                            {showTime(news.publishTime)}
                          </small>
                        )}

                      {news.expiryDate && (
                        <small className="PublishNews__sub">
                          Expires {showDate(news.expiryDate)}
                        </small>
                      )}
                    </td>

                    <td>{news.views ?? 0}</td>

                    <td className="PublishNews__cellActions">
                      <Actions
                        news={news}
                        {...rowProps}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>

          </table>
        </div>
      )}

      {/* Pagination */}
      {!loading && !loadError && filtered.length > 0 && (
        <footer className="PublishNews__pager">

          <span>
            Showing {start + 1}-
            {Math.min(start + PAGE_SIZE, filtered.length)}
            {" "}of {filtered.length}
          </span>

          <div>
            <button
              type="button"
              aria-label="Previous page"
              disabled={current <= 1}
              onClick={() => setPage(current - 1)}
            >
              <Icon name="left" />
            </button>

            <strong>
              Page {current} of {pages}
            </strong>

            <button
              type="button"
              aria-label="Next page"
              disabled={current >= pages}
              onClick={() => setPage(current + 1)}
            >
              <Icon name="right" />
            </button>
          </div>

        </footer>
      )}

      {/* Add / Edit News Sheet */}
      {sheet && (
        <Sheet
          title={sheet.news ? "Edit News" : "Add News"}
          onClose={() => setSheet(null)}
        >
          {(close) => (
            <AddNewNews
              news={sheet.news}
              onSubmit={handleSaved}
              onClose={close}
            />
          )}
        </Sheet>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <Modal
          title={
            confirmDelete.length > 1
              ? `Delete ${confirmDelete.length} articles?`
              : "Delete this article?"
          }
          text="This cannot be undone."
          confirm="Delete"
          onConfirm={() => remove(confirmDelete)}
          onClose={() => setConfirmDelete(null)}
        />
      )}

    </div>
  );
};

export default PublishNews;