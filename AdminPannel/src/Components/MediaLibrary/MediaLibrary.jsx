import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  FiUploadCloud,
  FiImage,
  FiSearch,
  FiFilter,
  FiEye,
  FiEdit2,
  FiDownload,
  FiTrash2,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiChevronsLeft,
  FiChevronsRight,
  FiX,
  FiCalendar,
  FiCheck,
  FiCheckCircle,
  FiAlertCircle,
  FiPlus,
  FiLoader,
} from "react-icons/fi";
import "./MediaLibrary.css";

/* ------------------------------------------------------------------ */
/*  Constants & helpers                                                */
/* ------------------------------------------------------------------ */

const BASE_API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const MEDIA_API = `${BASE_API}/media`;
const CATEGORIES_API = `${BASE_API}/categories?status=Active`;

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_PENDING_FILES = 20;

const readAsDataURL = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });

const PER_PAGE_OPTIONS = [
  { value: 5, label: "5 / page" },
  { value: 10, label: "10 / page" },
];

const SIZE_OPTIONS = [
  { value: "all", label: "Any size" },
  { value: "small", label: "Under 500 KB" },
  { value: "medium", label: "500 KB - 1 MB" },
  { value: "large", label: "Over 1 MB" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "largest", label: "Largest size" },
  { value: "smallest", label: "Smallest size" },
  { value: "name", label: "Name A-Z" },
];

const DEFAULT_FILTERS = { from: "", to: "", size: "all", sort: "newest" };

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const pad = (n) => String(n).padStart(2, "0");
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseISO = (s) => {
  const [y, m, d] = String(s || "").slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
};
const formatDate = (iso) => {
  if (!iso) return "";
  const d = parseISO(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
};
const formatSize = (kb) =>
  kb < 1024 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
const slugify = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "media";

function getPageList(current, total) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("gap-left");
  for (let i = start; i <= end; i += 1) pages.push(i);
  if (end < total - 1) pages.push("gap-right");
  pages.push(total);
  return pages;
}

/* Keeps an element mounted long enough to play its exit animation */
function usePresence(open, duration = 260) {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let timer;
    let raf;
    if (open) {
      setMounted(true);
      raf = requestAnimationFrame(() =>
        requestAnimationFrame(() => setShown(true))
      );
    } else {
      setShown(false);
      timer = setTimeout(() => setMounted(false), duration);
    }
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [open, duration]);

  return [mounted, shown];
}

/* ------------------------------------------------------------------ */
/*  MediaLibraryImage - lazy image with skeleton + fallback            */
/* ------------------------------------------------------------------ */

function MediaLibraryImage({ src, alt, className = "", eager = false }) {
  const [status, setStatus] = useState("loading");
  const imgRef = useRef(null);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current?.naturalWidth > 0) {
      setStatus("loaded");
    } else {
      setStatus("loading");
    }
  }, [src]);

  return (
    <div className={`MediaLibrary-img ${className}`}>
      {status !== "error" && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          draggable="false"
          className={status === "loaded" ? "MediaLibrary-img--loaded" : ""}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
        />
      )}
      {status === "loading" && <span className="MediaLibrary-img-skeleton" />}
      {status === "error" && (
        <span className="MediaLibrary-img-fallback">
          <FiImage />
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  MediaLibrarySelect - premium custom dropdown                       */
/* ------------------------------------------------------------------ */

function MediaLibrarySelect({
  value,
  options,
  onChange,
  ariaLabel,
  dropUp = false,
  invalid = false,
}) {
  const [open, setOpen] = useState(false);
  const [focusIdx, setFocusIdx] = useState(0);
  const rootRef = useRef(null);
  const [mounted, shown] = usePresence(open, 180);
  const selected = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    if (!open) return undefined;
    const onOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("touchstart", onOutside);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("touchstart", onOutside);
    };
  }, [open]);

  const openMenu = () => {
    setFocusIdx(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  const choose = (opt) => {
    onChange(opt.value);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (!open) {
      if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusIdx((i) => (i + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusIdx((i) => (i - 1 + options.length) % options.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(options[focusIdx]);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div
      className={`MediaLibrary-select ${open ? "MediaLibrary-select--open" : ""} ${
        invalid ? "MediaLibrary-select--invalid" : ""
      }`}
      ref={rootRef}
    >
      <button
        type="button"
        className="MediaLibrary-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
      >
        <span className="MediaLibrary-select-value">{selected.label}</span>
        <FiChevronDown className="MediaLibrary-select-chevron" />
      </button>

      {mounted && (
        <ul
          role="listbox"
          className={`MediaLibrary-select-menu ${
            dropUp ? "MediaLibrary-select-menu--up" : ""
          } ${shown ? "MediaLibrary-select-menu--show" : ""}`}
        >
          {options.map((opt, idx) => (
            <li
              key={opt.value}
              role="option"
              aria-selected={opt.value === value}
              className={`MediaLibrary-select-option ${
                opt.value === value ? "MediaLibrary-select-option--selected" : ""
              } ${idx === focusIdx ? "MediaLibrary-select-option--focus" : ""}`}
              onMouseEnter={() => setFocusIdx(idx)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(opt)}
            >
              <span>{opt.label}</span>
              {opt.value === value && <FiCheck />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  MediaLibraryCalendar - premium date range picker                   */
/* ------------------------------------------------------------------ */

function MediaLibraryCalendar({ from, to, onChange }) {
  const today = new Date();
  const todayISO = toISO(today);
  const seed = from ? parseISO(from) : today;

  const [view, setView] = useState({ y: seed.getFullYear(), m: seed.getMonth() });
  const [panel, setPanel] = useState("days");
  const [pickerYear, setPickerYear] = useState(seed.getFullYear());
  const [hover, setHover] = useState("");

  const cells = useMemo(() => {
    const offset = new Date(view.y, view.m, 1).getDay();
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(view.y, view.m, 1 - offset + i);
      return { iso: toISO(d), day: d.getDate(), outside: d.getMonth() !== view.m };
    });
  }, [view]);

  const shiftMonth = (delta) =>
    setView((v) => {
      const d = new Date(v.y, v.m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const pick = (iso) => {
    if (!from || (from && to)) onChange({ from: iso, to: "" });
    else if (iso < from) onChange({ from: iso, to: from });
    else onChange({ from, to: iso });
  };

  const rangeEnd = to || (from && hover && hover > from ? hover : "");

  const jumpToToday = () => {
    setView({ y: today.getFullYear(), m: today.getMonth() });
    setPanel("days");
  };

  return (
    <div className="MediaLibrary-calendar">
      <div className="MediaLibrary-calendar-head">
        <button
          type="button"
          className="MediaLibrary-calendar-nav"
          aria-label={panel === "days" ? "Previous month" : "Previous year"}
          onClick={() =>
            panel === "days" ? shiftMonth(-1) : setPickerYear((y) => y - 1)
          }
        >
          <FiChevronLeft />
        </button>
        <button
          type="button"
          className="MediaLibrary-calendar-title"
          onClick={() => {
            setPickerYear(view.y);
            setPanel((p) => (p === "days" ? "months" : "days"));
          }}
          aria-label="Choose month and year"
        >
          {panel === "days" ? `${MONTHS[view.m]} ${view.y}` : pickerYear}
          <FiChevronDown
            className={`MediaLibrary-calendar-caret ${
              panel === "months" ? "MediaLibrary-calendar-caret--up" : ""
            }`}
          />
        </button>
        <button
          type="button"
          className="MediaLibrary-calendar-nav"
          aria-label={panel === "days" ? "Next month" : "Next year"}
          onClick={() =>
            panel === "days" ? shiftMonth(1) : setPickerYear((y) => y + 1)
          }
        >
          <FiChevronRight />
        </button>
      </div>

      {panel === "days" ? (
        <>
          <div className="MediaLibrary-calendar-weekdays">
            {WEEKDAYS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div className="MediaLibrary-calendar-grid" onMouseLeave={() => setHover("")}>
            {cells.map((c) => {
              const isStart = c.iso === from;
              const isEnd = !!from && c.iso === rangeEnd;
              const inRange = !!from && !!rangeEnd && c.iso > from && c.iso < rangeEnd;
              const banded = !!from && !!rangeEnd && rangeEnd !== from;
              const cls = ["MediaLibrary-day"];
              if (c.outside) cls.push("MediaLibrary-day--outside");
              if (c.iso === todayISO) cls.push("MediaLibrary-day--today");
              if (isStart) cls.push("MediaLibrary-day--start");
              if (isEnd) cls.push("MediaLibrary-day--end");
              if (isEnd && !to) cls.push("MediaLibrary-day--ghost");
              if (inRange) cls.push("MediaLibrary-day--range");
              if ((isStart || isEnd) && banded) cls.push("MediaLibrary-day--band");
              return (
                <button
                  key={c.iso}
                  type="button"
                  className={cls.join(" ")}
                  onClick={() => pick(c.iso)}
                  onMouseEnter={() => setHover(c.iso)}
                  aria-label={formatDate(c.iso)}
                  aria-pressed={isStart || isEnd}
                >
                  <span>{c.day}</span>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="MediaLibrary-calendar-months">
          {MONTHS_SHORT.map((mName, idx) => (
            <button
              key={mName}
              type="button"
              className={`MediaLibrary-month ${
                pickerYear === view.y && idx === view.m ? "MediaLibrary-month--active" : ""
              }`}
              onClick={() => {
                setView({ y: pickerYear, m: idx });
                setPanel("days");
              }}
            >
              {mName}
            </button>
          ))}
        </div>
      )}

      <div className="MediaLibrary-calendar-foot">
        <button type="button" className="MediaLibrary-calendar-today" onClick={jumpToToday}>
          Go to today
        </button>
        {from && (
          <button
            type="button"
            className="MediaLibrary-calendar-clear"
            onClick={() => onChange({ from: "", to: "" })}
          >
            Clear dates
          </button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  MediaLibrary - main page                                           */
/* ------------------------------------------------------------------ */

const MediaLibrary = ({ onAddNews }) => {
  /* library state */
  const [items, setItems] = useState([]);
  const [activeCategories, setActiveCategories] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [draft, setDraft] = useState(DEFAULT_FILTERS);
  const [calKey, setCalKey] = useState(0);
  const [filterOpen, setFilterOpen] = useState(false);
  const [perPage, setPerPage] = useState(5);
  const [page, setPage] = useState(1);

  /* upload / edit state */
  const [editingItem, setEditingItem] = useState(null);
  const [uploadName, setUploadName] = useState("");
  const [uploadCategory, setUploadCategory] = useState("All");
  const [uploadDesc, setUploadDesc] = useState("");
  const [pending, setPending] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [categoryError, setCategoryError] = useState(false);
  const uploadCardRef = useRef(null);

  /* modal state */
  const [previewItem, setPreviewItem] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  /* toast state */
  const [toasts, setToasts] = useState([]);

  const fileInputRef = useRef(null);
  const dragCounter = useRef(0);
  const idRef = useRef(1000);
  const toastIdRef = useRef(0);
  const filterRef = useRef(null);
  const libraryRef = useRef(null);
  const itemsRef = useRef(items);
  const pendingRef = useRef(pending);
  itemsRef.current = items;
  pendingRef.current = pending;

  const [previewMounted, previewShown] = usePresence(previewOpen, 300);
  const [deleteMounted, deleteShown] = usePresence(deleteOpen, 260);
  const [filterMounted, filterShown] = usePresence(filterOpen, 220);

  /* ---------------- toasts ---------------- */

  const dismissToast = useCallback((id) => {
    setToasts((t) => t.map((x) => (x.id === id ? { ...x, leaving: true } : x)));
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 260);
  }, []);

  const pushToast = useCallback(
    (type, message) => {
      toastIdRef.current += 1;
      const id = toastIdRef.current;
      setToasts((t) => [...t.slice(-2), { id, type, message, leaving: false }]);
      setTimeout(() => dismissToast(id), 3400);
    },
    [dismissToast]
  );

  /* ---------------- derived data ---------------- */

  const base = useMemo(() => {
    const q = search.trim().toLowerCase();
    const end = filters.to || filters.from;
    return items.filter((it) => {
      if (q && !`${it.name} ${it.category} ${it.description}`.toLowerCase().includes(q))
        return false;
      if (filters.from && (it.date < filters.from || it.date > end)) return false;
      if (filters.size === "small" && it.sizeKB >= 500) return false;
      if (filters.size === "medium" && (it.sizeKB < 500 || it.sizeKB >= 1024)) return false;
      if (filters.size === "large" && it.sizeKB < 1024) return false;
      return true;
    });
  }, [items, search, filters]);

  const categoryOptions = useMemo(
    () => [
      { value: "All", label: "All Categories" },
      ...activeCategories.map((c) => ({ value: c.name, label: c.name })),
    ],
    [activeCategories]
  );

  const tabs = useMemo(() => {
    const names = new Set(activeCategories.map((c) => c.name));
    items.forEach((it) => {
      if (it.category) names.add(it.category);
    });
    return ["All", ...names];
  }, [activeCategories, items]);

  const counts = useMemo(() => {
    const c = { All: base.length };
    tabs.forEach((t) => {
      if (t !== "All") c[t] = 0;
    });
    base.forEach((it) => {
      c[it.category] = (c[it.category] || 0) + 1;
    });
    return c;
  }, [base, tabs]);

  const filtered = useMemo(() => {
    const list = activeTab === "All" ? base : base.filter((i) => i.category === activeTab);
    const sorted = [...list];
    switch (filters.sort) {
      case "oldest":
        sorted.sort((a, b) => a.date.localeCompare(b.date) || String(a.id).localeCompare(String(b.id)));
        break;
      case "largest":
        sorted.sort((a, b) => b.sizeKB - a.sizeKB);
        break;
      case "smallest":
        sorted.sort((a, b) => a.sizeKB - b.sizeKB);
        break;
      case "name":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        sorted.sort((a, b) => b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id)));
    }
    return sorted;
  }, [base, activeTab, filters.sort]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * perPage;
  const pageItems = filtered.slice(startIdx, startIdx + perPage);
  const pageList = getPageList(currentPage, totalPages);

  const activeFilterCount =
    (filters.from ? 1 : 0) +
    (filters.size !== "all" ? 1 : 0) +
    (filters.sort !== "newest" ? 1 : 0);

  /* ---------------- effects ---------------- */

  useEffect(() => {
    const loadData = async () => {
      try {
        const [mediaRes, catRes] = await Promise.all([fetch(MEDIA_API), fetch(CATEGORIES_API)]);
        if (mediaRes.ok) {
          const mediaData = await mediaRes.json();
          setItems(mediaData);
        }
        if (catRes.ok) {
          const catData = await catRes.json();
          setActiveCategories(catData.filter((c) => c.status === "Active"));
        }
      } catch (err) {
        pushToast("error", err.message || "Failed to load media library.");
      }
    };
    loadData();
  }, [pushToast]);

  useEffect(
    () => () => {
      itemsRef.current.forEach((i) => i.local && URL.revokeObjectURL(i.src));
      pendingRef.current.forEach((p) => URL.revokeObjectURL(p.preview));
    },
    []
  );

  useEffect(() => {
    document.body.style.overflow = previewMounted || deleteMounted ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [previewMounted, deleteMounted]);

  useEffect(() => {
    if (!filterOpen) return undefined;
    const onOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) setFilterOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [filterOpen]);

  /* ---------------- preview ---------------- */

  const openPreview = (item) => {
    setPreviewItem(item);
    setPreviewOpen(true);
  };

  const navPreview = useCallback(
    (dir) => {
      if (!previewItem || filtered.length < 2) return;
      const idx = filtered.findIndex((i) => i.id === previewItem.id);
      const next = filtered[(idx + dir + filtered.length) % filtered.length];
      if (next) setPreviewItem(next);
    },
    [filtered, previewItem]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (deleteOpen && !deleting) setDeleteOpen(false);
        else if (previewOpen) setPreviewOpen(false);
        else if (filterOpen) setFilterOpen(false);
      } else if (previewOpen && !deleteOpen) {
        if (e.key === "ArrowLeft") navPreview(-1);
        if (e.key === "ArrowRight") navPreview(1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deleteOpen, deleting, previewOpen, filterOpen, navPreview]);

  /* ---------------- upload ---------------- */

  const addFiles = (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const accepted = [];
    const errors = [];
    files.forEach((f) => {
      if (!ACCEPTED_TYPES.includes(f.type)) {
        errors.push(`${f.name}: only JPG, PNG, WEBP or GIF are allowed`);
      } else if (f.size > MAX_FILE_SIZE) {
        errors.push(`${f.name}: file is larger than 10MB`);
      } else {
        accepted.push({
          id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          file: f,
          preview: URL.createObjectURL(f),
        });
      }
    });
    if (errors.length) {
      pushToast(
        "error",
        errors.length === 1 ? errors[0] : `${errors.length} files skipped (unsupported type or over 10MB)`
      );
    }
    if (accepted.length) {
      setPending((p) => {
        const merged = [...p, ...accepted];
        merged.slice(MAX_PENDING_FILES).forEach((x) => URL.revokeObjectURL(x.preview));
        return merged.slice(0, MAX_PENDING_FILES);
      });
    }
  };

  const removePending = (id) => {
    setPending((p) => {
      const target = p.find((x) => x.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return p.filter((x) => x.id !== id);
    });
  };

  const onDragEnter = (e) => {
    e.preventDefault();
    dragCounter.current += 1;
    setDragActive(true);
  };
  const onDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };
  const onDragLeave = (e) => {
    e.preventDefault();
    dragCounter.current = Math.max(0, dragCounter.current - 1);
    if (dragCounter.current === 0) setDragActive(false);
  };
  const onDrop = (e) => {
    e.preventDefault();
    dragCounter.current = 0;
    setDragActive(false);
    addFiles(e.dataTransfer.files);
  };

  const startEdit = (item) => {
    pending.forEach((p) => URL.revokeObjectURL(p.preview));
    setPending([]);
    setEditingItem(item);
    setUploadName(item.name || "");
    setUploadCategory(item.category || "All");
    setUploadDesc(item.description || "");
    setCategoryError(false);
    uploadCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const cancelEdit = () => {
    pending.forEach((p) => URL.revokeObjectURL(p.preview));
    setPending([]);
    setEditingItem(null);
    setUploadName("");
    setUploadCategory("All");
    setUploadDesc("");
    setCategoryError(false);
  };

  const handleUpload = async () => {
    if (uploading) return;

    if (editingItem) {
      if (uploadCategory === "All") {
        setCategoryError(true);
        pushToast("error", "Select a category before saving.");
        return;
      }
      setUploading(true);
      try {
        const body = new FormData();
        body.append("name", uploadName.trim() || editingItem.name);
        body.append("category", uploadCategory);
        body.append("description", uploadDesc.trim());
        if (pending[0]?.file) body.append("file", pending[0].file);

        const res = await fetch(`${MEDIA_API}/${editingItem.id}`, { method: "PUT", body });
        const updated = await res.json();
        if (!res.ok) throw new Error(updated.message || "Failed to update media.");

        setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)));
        setPreviewItem((p) => (p && p.id === updated.id ? updated : p));
        cancelEdit();
        pushToast("success", "Media updated.");
      } catch (err) {
        pushToast("error", err.message || "Failed to update media.");
      } finally {
        setUploading(false);
      }
      return;
    }

    if (!pending.length) {
      pushToast("error", "Choose at least one image to upload.");
      return;
    }
    if (uploadCategory === "All") {
      setCategoryError(true);
      pushToast("error", "Select a category before uploading.");
      return;
    }
    setUploading(true);
    try {
      const today = toISO(new Date());
      const body = new FormData();
      body.append("category", uploadCategory);
      body.append("description", uploadDesc.trim());
      body.append("date", today);
      pending.forEach((p) => body.append("files", p.file));

      const res = await fetch(MEDIA_API, { method: "POST", body });
      const created = await res.json();
      if (!res.ok) throw new Error(created.message || "Failed to upload media.");

      const savedItems = Array.isArray(created) ? created : [created];
      pending.forEach((p) => URL.revokeObjectURL(p.preview));
      setItems((prev) => [...savedItems, ...prev]);
      setPending([]);
      setUploadDesc("");
      setUploadCategory("All");
      setActiveTab("All");
      setPage(1);
      pushToast("success", `${savedItems.length} file${savedItems.length > 1 ? "s" : ""} uploaded to ${uploadCategory}.`);
    } catch (err) {
      pushToast("error", err.message || "Failed to upload media.");
    } finally {
      setUploading(false);
    }
  };

  /* ---------------- item actions ---------------- */

  const handleDownload = async (item) => {
    const base = slugify(item.name);
    try {
      const res = await fetch(item.src);
      const blob = await res.blob();
      const ext = (blob.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${base}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      pushToast("success", "Download started.");
    } catch (err) {
      const a = document.createElement("a");
      a.href = item.src;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.download = `${base}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      pushToast("success", "Opened the file in a new tab.");
    }
  };

  const askDelete = (item) => {
    setDeleteTarget(item);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(`${MEDIA_API}/${deleteTarget.id}`, { method: "DELETE" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to delete media.");
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      if (deleteTarget.local) URL.revokeObjectURL(deleteTarget.src);
      setDeleteOpen(false);
      setPreviewOpen(false);
      pushToast("success", "Media deleted.");
    } catch (err) {
      pushToast("error", err.message || "Failed to delete media.");
    } finally {
      setDeleting(false);
    }
  };

  const handleAddNews = (item) => {
    if (typeof onAddNews === "function") onAddNews(item);
    else pushToast("success", "Image selected for your news post.");
    setPreviewOpen(false);
  };

  /* ---------------- filters & pagination ---------------- */

  const openFilter = () => {
    setDraft(filters);
    setCalKey((k) => k + 1);
    setFilterOpen(true);
  };

  const applyFilters = () => {
    setFilters(draft);
    setPage(1);
    setFilterOpen(false);
  };

  const resetFilters = () => {
    setDraft(DEFAULT_FILTERS);
    setFilters(DEFAULT_FILTERS);
    setCalKey((k) => k + 1);
    setPage(1);
  };

  const clearAll = () => {
    setSearch("");
    setActiveTab("All");
    resetFilters();
  };

  const presetRange = (key) => {
    const t = new Date();
    const end = toISO(t);
    let start = end;
    if (key === "week") {
      const d = new Date(t);
      d.setDate(d.getDate() - 6);
      start = toISO(d);
    } else if (key === "month30") {
      const d = new Date(t);
      d.setDate(d.getDate() - 29);
      start = toISO(d);
    } else if (key === "thisMonth") {
      start = toISO(new Date(t.getFullYear(), t.getMonth(), 1));
    }
    setDraft((d) => ({ ...d, from: start, to: end }));
    setCalKey((k) => k + 1);
  };

  const goToPage = (p) => {
    const next = Math.min(Math.max(1, p), totalPages);
    setPage(next);
    if (libraryRef.current) {
      libraryRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const showingFrom = total === 0 ? 0 : startIdx + 1;
  const showingTo = Math.min(startIdx + perPage, total);

  /* ---------------- render ---------------- */

  return (
    <div className="MediaLibrary">
      {/* ============ Upload / Edit Media ============ */}
      <section ref={uploadCardRef} className="MediaLibrary-card MediaLibrary-upload" aria-labelledby="MediaLibrary-upload-title">
        <header className="MediaLibrary-card-head">
          {editingItem ? <FiEdit2 className="MediaLibrary-head-icon" /> : <FiUploadCloud className="MediaLibrary-head-icon" />}
          <h2 id="MediaLibrary-upload-title" className="MediaLibrary-card-title">
            {editingItem ? "Edit Media" : "Upload Media"}
          </h2>
        </header>

        <div className="MediaLibrary-upload-body">
          <div className="MediaLibrary-upload-grid">
            <div
              className={`MediaLibrary-dropzone ${dragActive ? "MediaLibrary-dropzone--active" : ""}`}
              role="button"
              tabIndex={0}
              aria-label="Drag and drop files here or click to browse"
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current && fileInputRef.current.click();
                }
              }}
              onDragEnter={onDragEnter}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
            >
              {pending[0]?.preview || editingItem?.src ? (
                <img
                  src={pending[0]?.preview || editingItem?.src}
                  alt={editingItem?.name || "Selected media"}
                  className="MediaLibrary-dropzone-preview"
                />
              ) : (
                <span className="MediaLibrary-dropzone-icon">
                  <FiUploadCloud />
                </span>
              )}
              <div className="MediaLibrary-dropzone-text">
                <strong>
                  {dragActive
                    ? "Drop files to add them"
                    : editingItem
                      ? "Click or drop to replace image"
                      : "Drag & Drop files here"}
                </strong>
                <span>{editingItem ? "keep current image or upload a new one" : "or click to browse"}</span>
                <small>Supports: JPG, PNG, WEBP, GIF (Max: 10MB)</small>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
                className="MediaLibrary-file-input"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>

            <span className="MediaLibrary-divider" aria-hidden="true" />

            <div className="MediaLibrary-field MediaLibrary-field--category">
              {editingItem && (
                <div style={{ marginBottom: 10 }}>
                  <label className="MediaLibrary-label" htmlFor="MediaLibrary-name">Media Name</label>
                  <input
                    id="MediaLibrary-name"
                    type="text"
                    className="MediaLibrary-input"
                    placeholder="Enter media name..."
                    value={uploadName}
                    onChange={(e) => setUploadName(e.target.value)}
                  />
                </div>
              )}
              <label className="MediaLibrary-label">Select Category</label>
              <MediaLibrarySelect
                value={uploadCategory}
                options={categoryOptions}
                ariaLabel="Select category"
                invalid={categoryError}
                onChange={(v) => {
                  setUploadCategory(v);
                  setCategoryError(false);
                }}
              />
            </div>

            <div className="MediaLibrary-field MediaLibrary-field--description">
              <label className="MediaLibrary-label" htmlFor="MediaLibrary-description">
                Description <span>(Optional)</span>
              </label>
              <textarea
                id="MediaLibrary-description"
                className="MediaLibrary-textarea"
                placeholder="Enter image description..."
                rows={3}
                maxLength={300}
                value={uploadDesc}
                onChange={(e) => setUploadDesc(e.target.value)}
              />
            </div>

            <div className="MediaLibrary-upload-actions">
              <button
                type="button"
                className="MediaLibrary-upload-btn"
                onClick={handleUpload}
                disabled={uploading}
              >
                {uploading ? (
                  <FiLoader className="MediaLibrary-spin" />
                ) : editingItem ? (
                  <FiCheck />
                ) : (
                  <FiUploadCloud />
                )}
                <span>{uploading ? (editingItem ? "Saving..." : "Uploading...") : editingItem ? "Save Changes" : "Upload Media"}</span>
              </button>
              {editingItem && (
                <button
                  type="button"
                  className="MediaLibrary-btn MediaLibrary-btn--ghost"
                  onClick={cancelEdit}
                  disabled={uploading}
                >
                  Cancel
                </button>
              )}
            </div>
          </div>

          <div
            className={`MediaLibrary-pending ${pending.length ? "MediaLibrary-pending--open" : ""}`}
            aria-live="polite"
          >
            <div className="MediaLibrary-pending-inner">
              <div className="MediaLibrary-pending-head">
                {pending.length} file{pending.length === 1 ? "" : "s"} ready to upload
              </div>
              <ul className="MediaLibrary-pending-list">
                {pending.map((p) => (
                  <li key={p.id} className="MediaLibrary-pending-item">
                    <img src={p.preview} alt="" />
                    <div className="MediaLibrary-pending-meta">
                      <span title={p.file.name}>{p.file.name}</span>
                      <small>{formatSize(p.file.size / 1024)}</small>
                    </div>
                    <button
                      type="button"
                      className="MediaLibrary-pending-remove"
                      aria-label={`Remove ${p.file.name}`}
                      onClick={() => removePending(p.id)}
                    >
                      <FiX />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ============ Media Library ============ */}
      <section className="MediaLibrary-card MediaLibrary-library" ref={libraryRef}>
        <header className="MediaLibrary-card-head MediaLibrary-card-head--library">
          <div className="MediaLibrary-head-left">
            <span className="MediaLibrary-head-badge">
              <FiImage />
            </span>
            <h2 className="MediaLibrary-card-title">Media Library</h2>
          </div>

          <div className="MediaLibrary-tools">
            <label className="MediaLibrary-search">
              <FiSearch />
              <input
                type="text"
                placeholder="Search media..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                aria-label="Search media"
              />
              {search && (
                <button
                  type="button"
                  className="MediaLibrary-search-clear"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                >
                  <FiX />
                </button>
              )}
            </label>

            <div className="MediaLibrary-filter" ref={filterRef}>
              <button
                type="button"
                className={`MediaLibrary-filter-btn ${filterOpen ? "MediaLibrary-filter-btn--open" : ""}`}
                aria-expanded={filterOpen}
                aria-haspopup="dialog"
                onClick={() => (filterOpen ? setFilterOpen(false) : openFilter())}
              >
                <FiFilter />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <b className="MediaLibrary-filter-count">{activeFilterCount}</b>
                )}
                <FiChevronDown className="MediaLibrary-filter-chevron" />
              </button>

              {filterMounted && (
                <>
                  <div
                    className={`MediaLibrary-popover-backdrop ${
                      filterShown ? "MediaLibrary-popover-backdrop--show" : ""
                    }`}
                    onClick={() => setFilterOpen(false)}
                  />
                  <div
                    className={`MediaLibrary-popover ${filterShown ? "MediaLibrary-popover--show" : ""}`}
                    role="dialog"
                    aria-label="Filter media"
                  >
                    <div className="MediaLibrary-popover-head">
                      <h3>Filter media</h3>
                      <button
                        type="button"
                        className="MediaLibrary-popover-close"
                        aria-label="Close filters"
                        onClick={() => setFilterOpen(false)}
                      >
                        <FiX />
                      </button>
                    </div>

                    <div className="MediaLibrary-popover-body">
                      <div className="MediaLibrary-section">
                        <div className="MediaLibrary-section-title">
                          <FiCalendar /> Upload date
                        </div>
                        <div className="MediaLibrary-range">
                          <div className={`MediaLibrary-range-box ${draft.from ? "MediaLibrary-range-box--set" : ""}`}>
                            <small>From</small>
                            <span>{draft.from ? formatDate(draft.from) : "Select date"}</span>
                          </div>
                          <div className={`MediaLibrary-range-box ${draft.to ? "MediaLibrary-range-box--set" : ""}`}>
                            <small>To</small>
                            <span>{draft.to ? formatDate(draft.to) : draft.from ? "Same day" : "Select date"}</span>
                          </div>
                        </div>
                        <div className="MediaLibrary-presets">
                          <button type="button" onClick={() => presetRange("today")}>Today</button>
                          <button type="button" onClick={() => presetRange("week")}>Last 7 days</button>
                          <button type="button" onClick={() => presetRange("month30")}>Last 30 days</button>
                          <button type="button" onClick={() => presetRange("thisMonth")}>This month</button>
                        </div>
                        <MediaLibraryCalendar
                          key={calKey}
                          from={draft.from}
                          to={draft.to}
                          onChange={({ from, to }) => setDraft((d) => ({ ...d, from, to }))}
                        />
                      </div>

                      <div className="MediaLibrary-section">
                        <div className="MediaLibrary-section-title">File size</div>
                        <div className="MediaLibrary-chips">
                          {SIZE_OPTIONS.map((o) => (
                            <button
                              key={o.value}
                              type="button"
                              className={`MediaLibrary-chip ${
                                draft.size === o.value ? "MediaLibrary-chip--active" : ""
                              }`}
                              onClick={() => setDraft((d) => ({ ...d, size: o.value }))}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="MediaLibrary-section">
                        <div className="MediaLibrary-section-title">Sort by</div>
                        <div className="MediaLibrary-chips">
                          {SORT_OPTIONS.map((o) => (
                            <button
                              key={o.value}
                              type="button"
                              className={`MediaLibrary-chip ${
                                draft.sort === o.value ? "MediaLibrary-chip--active" : ""
                              }`}
                              onClick={() => setDraft((d) => ({ ...d, sort: o.value }))}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="MediaLibrary-popover-foot">
                      <button type="button" className="MediaLibrary-btn MediaLibrary-btn--ghost" onClick={resetFilters}>
                        Reset
                      </button>
                      <button type="button" className="MediaLibrary-btn MediaLibrary-btn--primary" onClick={applyFilters}>
                        Apply filters
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <div className="MediaLibrary-tabs" role="tablist" aria-label="Media categories">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              className={`MediaLibrary-tab ${activeTab === tab ? "MediaLibrary-tab--active" : ""}`}
              onClick={() => {
                setActiveTab(tab);
                setPage(1);
              }}
            >
              {tab} ({counts[tab] || 0})
            </button>
          ))}
        </div>

        {activeFilterCount > 0 && (
          <div className="MediaLibrary-active-filters">
            {filters.from && (
              <span className="MediaLibrary-tag">
                {filters.to && filters.to !== filters.from
                  ? `${formatDate(filters.from)} - ${formatDate(filters.to)}`
                  : formatDate(filters.from)}
                <button
                  type="button"
                  aria-label="Remove date filter"
                  onClick={() => setFilters((f) => ({ ...f, from: "", to: "" }))}
                >
                  <FiX />
                </button>
              </span>
            )}
            {filters.size !== "all" && (
              <span className="MediaLibrary-tag">
                {SIZE_OPTIONS.find((o) => o.value === filters.size).label}
                <button
                  type="button"
                  aria-label="Remove size filter"
                  onClick={() => setFilters((f) => ({ ...f, size: "all" }))}
                >
                  <FiX />
                </button>
              </span>
            )}
            {filters.sort !== "newest" && (
              <span className="MediaLibrary-tag">
                {SORT_OPTIONS.find((o) => o.value === filters.sort).label}
                <button
                  type="button"
                  aria-label="Remove sort"
                  onClick={() => setFilters((f) => ({ ...f, sort: "newest" }))}
                >
                  <FiX />
                </button>
              </span>
            )}
            <button type="button" className="MediaLibrary-tag-clear" onClick={resetFilters}>
              Clear all
            </button>
          </div>
        )}

        {pageItems.length > 0 ? (
          <div className="MediaLibrary-grid">
            {pageItems.map((item, i) => (
              <article
                key={item.id}
                className="MediaLibrary-item"
                style={{ "--i": i }}
              >
                <MediaLibraryImage src={item.src} alt={item.name} />
                <button
                  type="button"
                  className="MediaLibrary-item-open"
                  aria-label={`Preview ${item.name}`}
                  onClick={() => openPreview(item)}
                />
                <span className="MediaLibrary-item-size">{formatSize(item.sizeKB)}</span>
                <div className="MediaLibrary-actions">
                  <button
                    type="button"
                    className="MediaLibrary-action MediaLibrary-action--view"
                    aria-label={`View ${item.name}`}
                    title="View"
                    onClick={() => openPreview(item)}
                  >
                    <FiEye />
                  </button>
                  <button
                    type="button"
                    className="MediaLibrary-action MediaLibrary-action--edit"
                    aria-label={`Edit ${item.name}`}
                    title="Edit"
                    onClick={() => startEdit(item)}
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    type="button"
                    className="MediaLibrary-action MediaLibrary-action--download"
                    aria-label={`Download ${item.name}`}
                    title="Download"
                    onClick={() => handleDownload(item)}
                  >
                    <FiDownload />
                  </button>
                  <button
                    type="button"
                    className="MediaLibrary-action MediaLibrary-action--delete"
                    aria-label={`Delete ${item.name}`}
                    title="Delete"
                    onClick={() => askDelete(item)}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="MediaLibrary-empty">
            <span className="MediaLibrary-empty-icon">
              <FiImage />
            </span>
            <h3>No media found</h3>
            <p>Nothing matches your search or filters. Try a different keyword or clear the filters.</p>
            <button type="button" className="MediaLibrary-btn MediaLibrary-btn--primary" onClick={clearAll}>
              Clear search and filters
            </button>
          </div>
        )}

        <footer className="MediaLibrary-foot">
          <p className="MediaLibrary-summary">
            Showing {showingFrom} to {showingTo} of {total} media files
          </p>

          <nav className="MediaLibrary-pagination" aria-label="Media pagination">
            <button
              type="button"
              className="MediaLibrary-page MediaLibrary-page--nav"
              aria-label="First page"
              disabled={currentPage === 1}
              onClick={() => goToPage(1)}
            >
              <FiChevronsLeft />
            </button>
            <button
              type="button"
              className="MediaLibrary-page MediaLibrary-page--nav"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => goToPage(currentPage - 1)}
            >
              <FiChevronLeft />
            </button>

            {pageList.map((p) =>
              typeof p === "number" ? (
                <button
                  key={p}
                  type="button"
                  className={`MediaLibrary-page ${p === currentPage ? "MediaLibrary-page--active" : ""}`}
                  aria-current={p === currentPage ? "page" : undefined}
                  onClick={() => goToPage(p)}
                >
                  {p}
                </button>
              ) : (
                <span key={p} className="MediaLibrary-page-gap">...</span>
              )
            )}

            <button
              type="button"
              className="MediaLibrary-page MediaLibrary-page--nav"
              aria-label="Next page"
              disabled={currentPage === totalPages}
              onClick={() => goToPage(currentPage + 1)}
            >
              <FiChevronRight />
            </button>
            <button
              type="button"
              className="MediaLibrary-page MediaLibrary-page--nav"
              aria-label="Last page"
              disabled={currentPage === totalPages}
              onClick={() => goToPage(totalPages)}
            >
              <FiChevronsRight />
            </button>
          </nav>

          <div className="MediaLibrary-perpage">
            <MediaLibrarySelect
              value={perPage}
              options={PER_PAGE_OPTIONS}
              ariaLabel="Items per page"
              dropUp
              onChange={(v) => {
                setPerPage(Number(v));
                setPage(1);
              }}
            />
          </div>
        </footer>
      </section>

      {/* ============ Preview modal ============ */}
      {previewMounted && previewItem && createPortal(
        <div
          className={`MediaLibrary-modal ${previewShown ? "MediaLibrary-modal--open" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewItem.name}`}
        >
          <div className="MediaLibrary-modal-backdrop" onClick={() => setPreviewOpen(false)} />
          <div className="MediaLibrary-preview">
            <button
              type="button"
              className="MediaLibrary-preview-close"
              aria-label="Close preview"
              onClick={() => setPreviewOpen(false)}
            >
              <FiX />
            </button>

            <div className="MediaLibrary-preview-stage">
              <MediaLibraryImage
                key={previewItem.id}
                src={previewItem.src}
                alt={previewItem.name}
                className="MediaLibrary-img--contain"
                eager
              />
              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    className="MediaLibrary-preview-nav MediaLibrary-preview-nav--prev"
                    aria-label="Previous image"
                    onClick={() => navPreview(-1)}
                  >
                    <FiChevronLeft />
                  </button>
                  <button
                    type="button"
                    className="MediaLibrary-preview-nav MediaLibrary-preview-nav--next"
                    aria-label="Next image"
                    onClick={() => navPreview(1)}
                  >
                    <FiChevronRight />
                  </button>
                </>
              )}
            </div>

            <aside className="MediaLibrary-preview-info">
              <span className="MediaLibrary-badge">{previewItem.category}</span>
              <h3 className="MediaLibrary-preview-title">{previewItem.name}</h3>
              <dl className="MediaLibrary-meta">
                <div>
                  <dt>File size</dt>
                  <dd>{formatSize(previewItem.sizeKB)}</dd>
                </div>
                <div>
                  <dt>Uploaded</dt>
                  <dd>{formatDate(previewItem.date)}</dd>
                </div>
              </dl>
              <p className="MediaLibrary-preview-desc">
                {previewItem.description || "No description added."}
              </p>

              <div className="MediaLibrary-preview-actions">
                <button
                  type="button"
                  className="MediaLibrary-btn MediaLibrary-btn--primary"
                  onClick={() => handleAddNews(previewItem)}
                >
                  <FiPlus /> Add to News
                </button>
                <button
                  type="button"
                  className="MediaLibrary-btn MediaLibrary-btn--outline"
                  onClick={() => handleDownload(previewItem)}
                >
                  <FiDownload /> Download
                </button>
                <button
                  type="button"
                  className="MediaLibrary-btn MediaLibrary-btn--danger"
                  onClick={() => askDelete(previewItem)}
                >
                  <FiTrash2 /> Delete
                </button>
              </div>
            </aside>
          </div>
        </div>,
        document.body
      )}

      {/* ============ Delete confirm modal ============ */}
      {deleteMounted && deleteTarget && createPortal(
        <div
          className={`MediaLibrary-modal MediaLibrary-modal--top ${
            deleteShown ? "MediaLibrary-modal--open" : ""
          }`}
          role="alertdialog"
          aria-modal="true"
          aria-label="Confirm delete"
        >
          <div
            className="MediaLibrary-modal-backdrop"
            onClick={() => !deleting && setDeleteOpen(false)}
          />
          <div className="MediaLibrary-confirm">
            <span className="MediaLibrary-confirm-icon">
              <FiTrash2 />
            </span>
            <h3>Delete this media?</h3>
            <p>
              This permanently removes the file from your library. This cannot be undone.
            </p>
            <div className="MediaLibrary-confirm-file">
              <MediaLibraryImage src={deleteTarget.src} alt="" />
              <div>
                <strong>{deleteTarget.name}</strong>
                <small>
                  {deleteTarget.category} - {formatSize(deleteTarget.sizeKB)}
                </small>
              </div>
            </div>
            <div className="MediaLibrary-confirm-actions">
              <button
                type="button"
                className="MediaLibrary-btn MediaLibrary-btn--ghost"
                disabled={deleting}
                onClick={() => setDeleteOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="MediaLibrary-btn MediaLibrary-btn--primary"
                disabled={deleting}
                onClick={confirmDelete}
              >
                {deleting ? <FiLoader className="MediaLibrary-spin" /> : <FiTrash2 />}
                {deleting ? "Deleting..." : "Delete media"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ============ Toasts ============ */}
      <div className="MediaLibrary-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`MediaLibrary-toast MediaLibrary-toast--${t.type} ${
              t.leaving ? "MediaLibrary-toast--leaving" : ""
            }`}
            role="status"
          >
            {t.type === "success" ? <FiCheckCircle /> : <FiAlertCircle />}
            <span>{t.message}</span>
            <button type="button" aria-label="Dismiss" onClick={() => dismissToast(t.id)}>
              <FiX />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MediaLibrary;