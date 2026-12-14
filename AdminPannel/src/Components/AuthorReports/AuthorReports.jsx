import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  FiPlus,
  FiList,
  FiUser,
  FiMail,
  FiPhone,
  FiFileText,
  FiBriefcase,
  FiSend,
  FiRefreshCw,
  FiSearch,
  FiFilter,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiChevronsLeft,
  FiChevronsRight,
  FiEye,
  FiEdit2,
  FiTrash2,
  FiCheck,
  FiX,
  FiUploadCloud,
  FiCalendar,
  FiCheckCircle,
  FiAlertCircle,
  FiLoader,
  FiSave,
  FiUsers,
} from "react-icons/fi";
import "./AuthorReports.css";

/* ------------------------------------------------------------------ */
/*  Constants & helpers                                                */
/* ------------------------------------------------------------------ */

const DESIGNATIONS = [
  "Chief Editor",
  "News Editor",
  "Sub Editor",
  "Senior Journalist",
  "Reporter",
  "Correspondent",
  "Field Reporter",
  "Photo Journalist",
  "Video Journalist",
];

const DESIGNATION_OPTIONS = [
  { value: "", label: "Select designation" },
  ...DESIGNATIONS.map((d) => ({ value: d, label: d })),
];

const PER_PAGE_OPTIONS = [
  { value: 5, label: "5 / page" },
  { value: 10, label: "10 / page" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];

const SORT_OPTIONS = [
  { value: "oldest", label: "Oldest first" },
  { value: "newest", label: "Newest first" },
  { value: "az", label: "Name A-Z" },
  { value: "za", label: "Name Z-A" },
];

const DEFAULT_FILTERS = {
  from: "",
  to: "",
  status: "all",
  designation: "all",
  sort: "oldest",
};

const EMPTY_FORM = {
  name: "",
  designation: "",
  email: "",
  phone: "",
  bio: "",
  photo: null,
  status: "Active",
};

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PHOTO_MAX = 2 * 1024 * 1024; // 2 MB
const BIO_MAX = 300;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const formatDate = (iso) => {
  if (!iso) return "";
  const d = parseISO(iso);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
};
const formatBytes = (b) =>
  b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`;
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

/*  Demo data - replace with your API response  */
const INITIAL_AUTHORS = [
  {
    id: 1,
    name: "Ravi Kumar",
    designation: "Senior Journalist",
    email: "ravi@rknodisha.in",
    phone: "9876543210",
    bio: "Covers state politics and governance with over a decade of newsroom experience.",
    photo: "https://i.pravatar.cc/160?img=12",
    photoLocal: false,
    status: "Active",
    joined: "2026-08-12",
  },
  {
    id: 2,
    name: "Priya Sharma",
    designation: "News Editor",
    email: "priya@rknodisha.in",
    phone: "8765432109",
    bio: "Leads the daily news desk and edits breaking stories for web and print.",
    photo: "https://i.pravatar.cc/160?img=47",
    photoLocal: false,
    status: "Active",
    joined: "2026-09-03",
  },
  {
    id: 3,
    name: "Amit Das",
    designation: "Reporter",
    email: "amit@rknodisha.in",
    phone: "7654321098",
    bio: "City reporter focused on civic issues, transport and local business.",
    photo: "https://i.pravatar.cc/160?img=15",
    photoLocal: false,
    status: "Active",
    joined: "2026-09-21",
  },
  {
    id: 4,
    name: "Sneha Patel",
    designation: "Correspondent",
    email: "sneha@rknodisha.in",
    phone: "6543210987",
    bio: "Correspondent reporting on education, culture and women-led initiatives.",
    photo: "https://i.pravatar.cc/160?img=45",
    photoLocal: false,
    status: "Active",
    joined: "2026-10-14",
  },
  {
    id: 5,
    name: "Deepak Mishra",
    designation: "Field Reporter",
    email: "deepak@rknodisha.in",
    phone: "5432109876",
    bio: "Field reporter covering rural Odisha, agriculture and disaster response.",
    photo: "https://i.pravatar.cc/160?img=33",
    photoLocal: false,
    status: "Active",
    joined: "2026-11-05",
  },
];

function validate(values, authors, excludeId) {
  const e = {};
  if (values.name.trim().length < 2) e.name = "Enter the author's full name.";
  if (!values.designation) e.designation = "Select a designation.";
  const email = values.email.trim().toLowerCase();
  if (!EMAIL_RE.test(email)) e.email = "Enter a valid email address.";
  else if (authors.some((a) => a.id !== excludeId && a.email.toLowerCase() === email))
    e.email = "This email is already used by another author.";
  if (!/^\d{10}$/.test(values.phone)) e.phone = "Enter a 10-digit phone number.";
  if (values.bio.trim().length < 10) e.bio = "Write at least 10 characters about the author.";
  return e;
}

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
/*  AuthorReportsAvatar                                                */
/* ------------------------------------------------------------------ */

function AuthorReportsAvatar({ src, name, size = "md" }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
  const hue = (name.split("").reduce((a, c) => a + c.charCodeAt(0), 0) * 7) % 40;

  return (
    <span
      className={`AuthorReports-avatar AuthorReports-avatar--${size}`}
      style={{ "--hue": 340 + hue }}
    >
      {src && !failed ? (
        <img src={src} alt={name} loading="lazy" draggable="false" onError={() => setFailed(true)} />
      ) : (
        <b>{initials || "?"}</b>
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  AuthorReportsSelect - premium custom dropdown                      */
/* ------------------------------------------------------------------ */

function AuthorReportsSelect({
  value,
  options,
  onChange,
  ariaLabel,
  icon,
  dropUp = false,
  invalid = false,
  placeholderValue = "",
}) {
  const [open, setOpen] = useState(false);
  const [focusIdx, setFocusIdx] = useState(0);
  const rootRef = useRef(null);
  const [mounted, shown] = usePresence(open, 180);
  const selected = options.find((o) => o.value === value) || options[0];
  const isPlaceholder = value === placeholderValue && placeholderValue === "";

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
      e.stopPropagation();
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
      className={`AuthorReports-select ${open ? "AuthorReports-select--open" : ""} ${
        invalid ? "AuthorReports-select--invalid" : ""
      }`}
      ref={rootRef}
    >
      <button
        type="button"
        className={`AuthorReports-select-trigger ${
          isPlaceholder ? "AuthorReports-select-trigger--placeholder" : ""
        }`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
      >
        {icon && <span className="AuthorReports-select-icon">{icon}</span>}
        <span className="AuthorReports-select-value">{selected.label}</span>
        <FiChevronDown className="AuthorReports-select-chevron" />
      </button>

      {mounted && (
        <ul
          role="listbox"
          className={`AuthorReports-select-menu ${
            dropUp ? "AuthorReports-select-menu--up" : ""
          } ${shown ? "AuthorReports-select-menu--show" : ""}`}
        >
          {options.map((opt, idx) => (
            <li
              key={String(opt.value) || "placeholder"}
              role="option"
              aria-selected={opt.value === value}
              className={`AuthorReports-select-option ${
                opt.value === value ? "AuthorReports-select-option--selected" : ""
              } ${idx === focusIdx ? "AuthorReports-select-option--focus" : ""}`}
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
/*  AuthorReportsCalendar - premium date range picker                  */
/* ------------------------------------------------------------------ */

function AuthorReportsCalendar({ from, to, onChange }) {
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

  return (
    <div className="AuthorReports-calendar">
      <div className="AuthorReports-calendar-head">
        <button
          type="button"
          className="AuthorReports-calendar-nav"
          aria-label={panel === "days" ? "Previous month" : "Previous year"}
          onClick={() => (panel === "days" ? shiftMonth(-1) : setPickerYear((y) => y - 1))}
        >
          <FiChevronLeft />
        </button>
        <button
          type="button"
          className="AuthorReports-calendar-title"
          aria-label="Choose month and year"
          onClick={() => {
            setPickerYear(view.y);
            setPanel((p) => (p === "days" ? "months" : "days"));
          }}
        >
          {panel === "days" ? `${MONTHS[view.m]} ${view.y}` : pickerYear}
          <FiChevronDown
            className={`AuthorReports-calendar-caret ${
              panel === "months" ? "AuthorReports-calendar-caret--up" : ""
            }`}
          />
        </button>
        <button
          type="button"
          className="AuthorReports-calendar-nav"
          aria-label={panel === "days" ? "Next month" : "Next year"}
          onClick={() => (panel === "days" ? shiftMonth(1) : setPickerYear((y) => y + 1))}
        >
          <FiChevronRight />
        </button>
      </div>

      {panel === "days" ? (
        <>
          <div className="AuthorReports-calendar-weekdays">
            {WEEKDAYS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div className="AuthorReports-calendar-grid" onMouseLeave={() => setHover("")}>
            {cells.map((c) => {
              const isStart = c.iso === from;
              const isEnd = !!from && c.iso === rangeEnd;
              const inRange = !!from && !!rangeEnd && c.iso > from && c.iso < rangeEnd;
              const banded = !!from && !!rangeEnd && rangeEnd !== from;
              const cls = ["AuthorReports-day"];
              if (c.outside) cls.push("AuthorReports-day--outside");
              if (c.iso === todayISO) cls.push("AuthorReports-day--today");
              if (isStart) cls.push("AuthorReports-day--start");
              if (isEnd) cls.push("AuthorReports-day--end");
              if (isEnd && !to) cls.push("AuthorReports-day--ghost");
              if (inRange) cls.push("AuthorReports-day--range");
              if ((isStart || isEnd) && banded) cls.push("AuthorReports-day--band");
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
        <div className="AuthorReports-calendar-months">
          {MONTHS_SHORT.map((mName, idx) => (
            <button
              key={mName}
              type="button"
              className={`AuthorReports-month ${
                pickerYear === view.y && idx === view.m ? "AuthorReports-month--active" : ""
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

      <div className="AuthorReports-calendar-foot">
        <button
          type="button"
          className="AuthorReports-calendar-today"
          onClick={() => {
            setView({ y: today.getFullYear(), m: today.getMonth() });
            setPanel("days");
          }}
        >
          Go to today
        </button>
        {from && (
          <button
            type="button"
            className="AuthorReports-calendar-clear"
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
/*  AuthorReportsPhoto - profile photo uploader                        */
/* ------------------------------------------------------------------ */

function AuthorReportsPhoto({ id, photo, error, onFile, onRemove }) {
  const inputRef = useRef(null);
  const dragCounter = useRef(0);
  const [dragActive, setDragActive] = useState(false);

  const browse = () => inputRef.current && inputRef.current.click();

  return (
    <div className="AuthorReports-photo-wrap">
      <div
        className={`AuthorReports-photo ${dragActive ? "AuthorReports-photo--drag" : ""} ${
          photo ? "AuthorReports-photo--filled" : ""
        } ${error ? "AuthorReports-photo--error" : ""}`}
        role="button"
        tabIndex={0}
        aria-label="Upload profile photo"
        onClick={browse}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            browse();
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          dragCounter.current += 1;
          setDragActive(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          dragCounter.current = Math.max(0, dragCounter.current - 1);
          if (dragCounter.current === 0) setDragActive(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          dragCounter.current = 0;
          setDragActive(false);
          onFile(e.dataTransfer.files && e.dataTransfer.files[0]);
        }}
      >
        {photo ? (
          <div className="AuthorReports-photo-preview">
            <img src={photo.src} alt="Selected profile" />
            <div className="AuthorReports-photo-meta">
              <strong title={photo.name}>{photo.name}</strong>
              <small>{photo.size ? formatBytes(photo.size) : "Click to change photo"}</small>
            </div>
            <button
              type="button"
              className="AuthorReports-photo-remove"
              aria-label="Remove photo"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
            >
              <FiX />
            </button>
          </div>
        ) : (
          <>
            <FiUploadCloud className="AuthorReports-photo-icon" />
            <strong>{dragActive ? "Drop photo here" : "Click to upload photo"}</strong>
            <small>Supports: JPG, PNG, WEBP (Max: 2MB)</small>
          </>
        )}
        <input
          id={id}
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="AuthorReports-file-input"
          onChange={(e) => {
            onFile(e.target.files && e.target.files[0]);
            e.target.value = "";
          }}
        />
      </div>
      {error && (
        <p className="AuthorReports-error">
          <FiAlertCircle /> {error}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  AuthorReportsFields - shared by the add form and the edit popup    */
/* ------------------------------------------------------------------ */

function AuthorReportsField({ label, required, htmlFor, error, children, hint }) {
  return (
    <div className="AuthorReports-field">
      <div className="AuthorReports-label-row">
        <label className="AuthorReports-label" htmlFor={htmlFor}>
          {label} {required && <b aria-hidden="true">*</b>}
        </label>
        {hint}
      </div>
      {children}
      {error && (
        <p className="AuthorReports-error" role="alert">
          <FiAlertCircle /> {error}
        </p>
      )}
    </div>
  );
}

function AuthorReportsFields({ idPrefix, values, errors, onChange, onPhotoFile, onPhotoRemove }) {
  return (
    <div className="AuthorReports-fields">
      <AuthorReportsField label="Name" required htmlFor={`${idPrefix}-name`} error={errors.name}>
        <div className={`AuthorReports-input ${errors.name ? "AuthorReports-input--error" : ""}`}>
          <FiUser />
          <input
            id={`${idPrefix}-name`}
            type="text"
            placeholder="Enter name..."
            autoComplete="off"
            maxLength={60}
            value={values.name}
            onChange={(e) => onChange("name", e.target.value)}
            aria-invalid={!!errors.name}
          />
        </div>
      </AuthorReportsField>

      <AuthorReportsField label="Designation" required htmlFor={`${idPrefix}-designation`} error={errors.designation}>
        <AuthorReportsSelect
          value={values.designation}
          options={DESIGNATION_OPTIONS}
          ariaLabel="Select designation"
          icon={<FiBriefcase />}
          invalid={!!errors.designation}
          onChange={(v) => onChange("designation", v)}
        />
      </AuthorReportsField>

      <AuthorReportsField label="Email Address" required htmlFor={`${idPrefix}-email`} error={errors.email}>
        <div className={`AuthorReports-input ${errors.email ? "AuthorReports-input--error" : ""}`}>
          <FiMail />
          <input
            id={`${idPrefix}-email`}
            type="email"
            placeholder="Enter email address..."
            autoComplete="off"
            maxLength={80}
            value={values.email}
            onChange={(e) => onChange("email", e.target.value)}
            aria-invalid={!!errors.email}
          />
        </div>
      </AuthorReportsField>

      <AuthorReportsField label="Phone Number" required htmlFor={`${idPrefix}-phone`} error={errors.phone}>
        <div className={`AuthorReports-input ${errors.phone ? "AuthorReports-input--error" : ""}`}>
          <FiPhone />
          <input
            id={`${idPrefix}-phone`}
            type="tel"
            inputMode="numeric"
            placeholder="Enter phone number..."
            autoComplete="off"
            maxLength={10}
            value={values.phone}
            onChange={(e) => onChange("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
            aria-invalid={!!errors.phone}
          />
        </div>
      </AuthorReportsField>

      <AuthorReportsField
        label="Bio / About"
        required
        htmlFor={`${idPrefix}-bio`}
        error={errors.bio}
        hint={
          <span className="AuthorReports-count">
            {values.bio.length}/{BIO_MAX}
          </span>
        }
      >
        <div className={`AuthorReports-input AuthorReports-input--area ${errors.bio ? "AuthorReports-input--error" : ""}`}>
          <FiFileText />
          <textarea
            id={`${idPrefix}-bio`}
            rows={3}
            placeholder="Write short bio about this author..."
            maxLength={BIO_MAX}
            value={values.bio}
            onChange={(e) => onChange("bio", e.target.value)}
            aria-invalid={!!errors.bio}
          />
        </div>
      </AuthorReportsField>

      <AuthorReportsField label="Profile Photo" htmlFor={`${idPrefix}-photo`}>
        <AuthorReportsPhoto
          id={`${idPrefix}-photo`}
          photo={values.photo}
          error={errors.photo}
          onFile={onPhotoFile}
          onRemove={onPhotoRemove}
        />
      </AuthorReportsField>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  AuthorReports - main page                                          */
/* ------------------------------------------------------------------ */

const AuthorReports = () => {
  const [authors, setAuthors] = useState(INITIAL_AUTHORS);

  /* add form */
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  /* list */
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [draft, setDraft] = useState(DEFAULT_FILTERS);
  const [calKey, setCalKey] = useState(0);
  const [filterOpen, setFilterOpen] = useState(false);
  const [perPage, setPerPage] = useState(5);
  const [page, setPage] = useState(1);
  const [highlightId, setHighlightId] = useState(null);

  /* popups */
  const [viewTarget, setViewTarget] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [editErrors, setEditErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [toasts, setToasts] = useState([]);

  const idRef = useRef(100);
  const toastIdRef = useRef(0);
  const filterRef = useRef(null);
  const listRef = useRef(null);
  const authorsRef = useRef(authors);
  const formRef = useRef(form);
  const editFormRef = useRef(editForm);
  authorsRef.current = authors;
  formRef.current = form;
  editFormRef.current = editForm;

  const [viewMounted, viewShown] = usePresence(viewOpen, 300);
  const [editMounted, editShown] = usePresence(editOpen, 300);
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const end = filters.to || filters.from;
    const list = authors.filter((a) => {
      if (
        q &&
        !`${a.name} ${a.designation} ${a.email} ${a.phone} ${a.status}`.toLowerCase().includes(q)
      )
        return false;
      if (filters.status !== "all" && a.status !== filters.status) return false;
      if (filters.designation !== "all" && a.designation !== filters.designation) return false;
      if (filters.from && (a.joined < filters.from || a.joined > end)) return false;
      return true;
    });
    switch (filters.sort) {
      case "newest":
        list.sort((a, b) => b.id - a.id);
        break;
      case "az":
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "za":
        list.sort((a, b) => b.name.localeCompare(a.name));
        break;
      default:
        list.sort((a, b) => a.id - b.id);
    }
    return list;
  }, [authors, search, filters]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * perPage;
  const pageItems = filtered.slice(startIdx, startIdx + perPage);
  const pageList = getPageList(currentPage, totalPages);
  const showingFrom = total === 0 ? 0 : startIdx + 1;
  const showingTo = Math.min(startIdx + perPage, total);

  const activeFilterCount =
    (filters.from ? 1 : 0) +
    (filters.status !== "all" ? 1 : 0) +
    (filters.designation !== "all" ? 1 : 0) +
    (filters.sort !== "oldest" ? 1 : 0);

  /* ---------------- effects ---------------- */

  useEffect(
    () => () => {
      authorsRef.current.forEach((a) => a.photoLocal && URL.revokeObjectURL(a.photo));
      [formRef.current, editFormRef.current].forEach((f) => {
        if (f.photo && f.photo.fresh) URL.revokeObjectURL(f.photo.src);
      });
    },
    []
  );

  useEffect(() => {
    document.body.style.overflow = viewMounted || editMounted || deleteMounted ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [viewMounted, editMounted, deleteMounted]);

  useEffect(() => {
    if (!filterOpen) return undefined;
    const onOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) setFilterOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [filterOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (deleteOpen && !deleting) setDeleteOpen(false);
      else if (editOpen && !saving) closeEdit();
      else if (viewOpen) setViewOpen(false);
      else if (filterOpen) setFilterOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deleteOpen, deleting, editOpen, saving, viewOpen, filterOpen]);

  /* ---------------- photo helpers ---------------- */

  const applyPhoto = (file, current, setValues, setErrs) => {
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) {
      setErrs((e) => ({ ...e, photo: "Photo must be a JPG, PNG or WEBP image." }));
      return;
    }
    if (file.size > PHOTO_MAX) {
      setErrs((e) => ({ ...e, photo: "Photo must be 2MB or smaller." }));
      return;
    }
    if (current.photo && current.photo.fresh) URL.revokeObjectURL(current.photo.src);
    setValues({
      ...current,
      photo: {
        src: URL.createObjectURL(file),
        local: true,
        fresh: true,
        name: file.name,
        size: file.size,
      },
    });
    setErrs((e) => {
      const { photo, ...rest } = e;
      return rest;
    });
  };

  const dropPhoto = (current, setValues, setErrs) => {
    if (current.photo && current.photo.fresh) URL.revokeObjectURL(current.photo.src);
    setValues({ ...current, photo: null });
    setErrs((e) => {
      const { photo, ...rest } = e;
      return rest;
    });
  };

  /* ---------------- add author ---------------- */

  const changeForm = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => {
      if (!e[field]) return e;
      const { [field]: removed, ...rest } = e;
      return rest;
    });
  };

  const resetForm = () => {
    if (form.photo && form.photo.fresh) URL.revokeObjectURL(form.photo.src);
    setForm(EMPTY_FORM);
    setErrors({});
  };

  const handleAdd = async () => {
    if (submitting) return;
    const errs = validate(form, authors, null);
    setErrors(errs);
    if (Object.keys(errs).length) {
      pushToast("error", "Please fix the highlighted fields.");
      return;
    }
    setSubmitting(true);
    /* TODO: replace this delay with your create-author API call */
    await delay(800);

    idRef.current += 1;
    const author = {
      id: idRef.current,
      name: form.name.trim(),
      designation: form.designation,
      email: form.email.trim().toLowerCase(),
      phone: form.phone,
      bio: form.bio.trim(),
      photo: form.photo ? form.photo.src : "",
      photoLocal: !!(form.photo && form.photo.local),
      status: "Active",
      joined: toISO(new Date()),
    };

    setAuthors((prev) => [...prev, author]);
    setForm(EMPTY_FORM);
    setErrors({});
    setSearch("");
    setFilters(DEFAULT_FILTERS);
    setPage(Math.ceil((authors.length + 1) / perPage));
    setHighlightId(author.id);
    setTimeout(() => setHighlightId(null), 3200);
    setSubmitting(false);
    pushToast("success", `${author.name} was added as ${author.designation}.`);
    setTimeout(() => {
      if (listRef.current) listRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  };

  /* ---------------- status toggle ---------------- */

  const toggleStatus = (author) => {
    const next = author.status === "Active" ? "Inactive" : "Active";
    setAuthors((prev) => prev.map((a) => (a.id === author.id ? { ...a, status: next } : a)));
    setViewTarget((v) => (v && v.id === author.id ? { ...v, status: next } : v));
    pushToast("success", `${author.name} is now ${next}.`);
  };

  /* ---------------- view / edit / delete ---------------- */

  const openView = (author) => {
    setViewTarget(author);
    setViewOpen(true);
  };

  const openEdit = (author) => {
    setEditTarget(author);
    setEditForm({
      name: author.name,
      designation: author.designation,
      email: author.email,
      phone: author.phone,
      bio: author.bio,
      status: author.status,
      photo: author.photo
        ? { src: author.photo, local: author.photoLocal, fresh: false, name: "Current photo", size: 0 }
        : null,
    });
    setEditErrors({});
    setViewOpen(false);
    setEditOpen(true);
  };

  const closeEdit = () => {
    const f = editFormRef.current;
    if (f.photo && f.photo.fresh) URL.revokeObjectURL(f.photo.src);
    setEditOpen(false);
  };

  const changeEdit = (field, value) => {
    setEditForm((f) => ({ ...f, [field]: value }));
    setEditErrors((e) => {
      if (!e[field]) return e;
      const { [field]: removed, ...rest } = e;
      return rest;
    });
  };

  const handleSave = async () => {
    if (saving || !editTarget) return;
    const errs = validate(editForm, authors, editTarget.id);
    setEditErrors(errs);
    if (Object.keys(errs).length) {
      pushToast("error", "Please fix the highlighted fields.");
      return;
    }
    setSaving(true);
    /* TODO: replace this delay with your update-author API call */
    await delay(700);

    const newPhoto = editForm.photo ? editForm.photo.src : "";
    if (editTarget.photoLocal && editTarget.photo && editTarget.photo !== newPhoto) {
      URL.revokeObjectURL(editTarget.photo);
    }
    const updated = {
      ...editTarget,
      name: editForm.name.trim(),
      designation: editForm.designation,
      email: editForm.email.trim().toLowerCase(),
      phone: editForm.phone,
      bio: editForm.bio.trim(),
      status: editForm.status,
      photo: newPhoto,
      photoLocal: !!(editForm.photo && editForm.photo.local),
    };
    setAuthors((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    setEditForm((f) => (f.photo ? { ...f, photo: { ...f.photo, fresh: false } } : f));
    setSaving(false);
    setEditOpen(false);
    setHighlightId(updated.id);
    setTimeout(() => setHighlightId(null), 2600);
    pushToast("success", `${updated.name}'s profile was updated.`);
  };

  const askDelete = (author) => {
    setDeleteTarget(author);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    /* TODO: replace this delay with your delete-author API call */
    await delay(550);
    setAuthors((prev) => prev.filter((a) => a.id !== deleteTarget.id));
    if (deleteTarget.photoLocal && deleteTarget.photo) URL.revokeObjectURL(deleteTarget.photo);
    setDeleting(false);
    setDeleteOpen(false);
    setViewOpen(false);
    pushToast("success", `${deleteTarget.name} was removed.`);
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
    resetFilters();
  };

  const presetRange = (key) => {
    const t = new Date();
    const end = toISO(t);
    let start = end;
    if (key === "month30") {
      const d = new Date(t);
      d.setDate(d.getDate() - 29);
      start = toISO(d);
    } else if (key === "month90") {
      const d = new Date(t);
      d.setDate(d.getDate() - 89);
      start = toISO(d);
    } else if (key === "thisMonth") {
      start = toISO(new Date(t.getFullYear(), t.getMonth(), 1));
    }
    setDraft((d) => ({ ...d, from: start, to: end }));
    setCalKey((k) => k + 1);
  };

  const goToPage = (p) => setPage(Math.min(Math.max(1, p), totalPages));

  /* ---------------- render ---------------- */

  return (
    <div className="AuthorReports">
      {/* ============ Add Author / Reporter ============ */}
      <section className="AuthorReports-card AuthorReports-add" aria-labelledby="AuthorReports-add-title">
        <header className="AuthorReports-card-head">
          <span className="AuthorReports-head-square">
            <FiPlus />
          </span>
          <h2 id="AuthorReports-add-title" className="AuthorReports-card-title">
            Add Author / Reporter
          </h2>
        </header>

        <div className="AuthorReports-add-body">
          <AuthorReportsFields
            idPrefix="AuthorReports-add"
            values={form}
            errors={errors}
            onChange={changeForm}
            onPhotoFile={(file) => applyPhoto(file, form, setForm, setErrors)}
            onPhotoRemove={() => dropPhoto(form, setForm, setErrors)}
          />

          <div className="AuthorReports-form-actions">
            <button
              type="button"
              className="AuthorReports-btn AuthorReports-btn--primary AuthorReports-btn--lg"
              onClick={handleAdd}
              disabled={submitting}
            >
              {submitting ? <FiLoader className="AuthorReports-spin" /> : <FiSend />}
              {submitting ? "Adding..." : "Add Author / Reporter"}
            </button>
            <button
              type="button"
              className="AuthorReports-btn AuthorReports-btn--soft AuthorReports-btn--lg"
              onClick={resetForm}
              disabled={submitting}
            >
              <FiRefreshCw /> Reset Form
            </button>
          </div>
        </div>
      </section>

      {/* ============ Authors & Reporters List ============ */}
      <section className="AuthorReports-card AuthorReports-list" ref={listRef}>
        <header className="AuthorReports-card-head AuthorReports-card-head--list">
          <div className="AuthorReports-head-left">
            <span className="AuthorReports-head-square">
              <FiList />
            </span>
            <h2 className="AuthorReports-card-title">Authors &amp; Reporters List</h2>
          </div>

          <div className="AuthorReports-tools">
            <label className="AuthorReports-search">
              <FiSearch />
              <input
                type="text"
                placeholder="Search authors..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                aria-label="Search authors"
              />
              {search && (
                <button
                  type="button"
                  className="AuthorReports-search-clear"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                >
                  <FiX />
                </button>
              )}
            </label>

            <div className="AuthorReports-filter" ref={filterRef}>
              <button
                type="button"
                className={`AuthorReports-filter-btn ${filterOpen ? "AuthorReports-filter-btn--open" : ""}`}
                aria-expanded={filterOpen}
                aria-haspopup="dialog"
                onClick={() => (filterOpen ? setFilterOpen(false) : openFilter())}
              >
                <FiFilter />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <b className="AuthorReports-filter-count">{activeFilterCount}</b>
                )}
                <FiChevronDown className="AuthorReports-filter-chevron" />
              </button>

              {filterMounted && (
                <>
                  <div
                    className={`AuthorReports-popover-backdrop ${
                      filterShown ? "AuthorReports-popover-backdrop--show" : ""
                    }`}
                    onClick={() => setFilterOpen(false)}
                  />
                  <div
                    className={`AuthorReports-popover ${filterShown ? "AuthorReports-popover--show" : ""}`}
                    role="dialog"
                    aria-label="Filter authors"
                  >
                    <div className="AuthorReports-popover-head">
                      <h3>Filter authors</h3>
                      <button
                        type="button"
                        className="AuthorReports-popover-close"
                        aria-label="Close filters"
                        onClick={() => setFilterOpen(false)}
                      >
                        <FiX />
                      </button>
                    </div>

                    <div className="AuthorReports-popover-body">
                      <div className="AuthorReports-section">
                        <div className="AuthorReports-section-title">Status</div>
                        <div className="AuthorReports-chips">
                          {STATUS_OPTIONS.map((o) => (
                            <button
                              key={o.value}
                              type="button"
                              className={`AuthorReports-chip ${
                                draft.status === o.value ? "AuthorReports-chip--active" : ""
                              }`}
                              onClick={() => setDraft((d) => ({ ...d, status: o.value }))}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="AuthorReports-section">
                        <div className="AuthorReports-section-title">Designation</div>
                        <div className="AuthorReports-chips">
                          {["all", ...DESIGNATIONS].map((d) => (
                            <button
                              key={d}
                              type="button"
                              className={`AuthorReports-chip ${
                                draft.designation === d ? "AuthorReports-chip--active" : ""
                              }`}
                              onClick={() => setDraft((x) => ({ ...x, designation: d }))}
                            >
                              {d === "all" ? "All" : d}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="AuthorReports-section">
                        <div className="AuthorReports-section-title">
                          <FiCalendar /> Joined date
                        </div>
                        <div className="AuthorReports-range">
                          <div className={`AuthorReports-range-box ${draft.from ? "AuthorReports-range-box--set" : ""}`}>
                            <small>From</small>
                            <span>{draft.from ? formatDate(draft.from) : "Select date"}</span>
                          </div>
                          <div className={`AuthorReports-range-box ${draft.to ? "AuthorReports-range-box--set" : ""}`}>
                            <small>To</small>
                            <span>
                              {draft.to ? formatDate(draft.to) : draft.from ? "Same day" : "Select date"}
                            </span>
                          </div>
                        </div>
                        <div className="AuthorReports-presets">
                          <button type="button" onClick={() => presetRange("today")}>Today</button>
                          <button type="button" onClick={() => presetRange("thisMonth")}>This month</button>
                          <button type="button" onClick={() => presetRange("month30")}>Last 30 days</button>
                          <button type="button" onClick={() => presetRange("month90")}>Last 90 days</button>
                        </div>
                        <AuthorReportsCalendar
                          key={calKey}
                          from={draft.from}
                          to={draft.to}
                          onChange={({ from, to }) => setDraft((d) => ({ ...d, from, to }))}
                        />
                      </div>

                      <div className="AuthorReports-section">
                        <div className="AuthorReports-section-title">Sort by</div>
                        <div className="AuthorReports-chips">
                          {SORT_OPTIONS.map((o) => (
                            <button
                              key={o.value}
                              type="button"
                              className={`AuthorReports-chip ${
                                draft.sort === o.value ? "AuthorReports-chip--active" : ""
                              }`}
                              onClick={() => setDraft((d) => ({ ...d, sort: o.value }))}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="AuthorReports-popover-foot">
                      <button type="button" className="AuthorReports-btn AuthorReports-btn--ghost" onClick={resetFilters}>
                        Reset
                      </button>
                      <button type="button" className="AuthorReports-btn AuthorReports-btn--primary" onClick={applyFilters}>
                        Apply filters
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {activeFilterCount > 0 && (
          <div className="AuthorReports-active-filters">
            {filters.status !== "all" && (
              <span className="AuthorReports-tag">
                {filters.status}
                <button type="button" aria-label="Remove status filter" onClick={() => setFilters((f) => ({ ...f, status: "all" }))}>
                  <FiX />
                </button>
              </span>
            )}
            {filters.designation !== "all" && (
              <span className="AuthorReports-tag">
                {filters.designation}
                <button type="button" aria-label="Remove designation filter" onClick={() => setFilters((f) => ({ ...f, designation: "all" }))}>
                  <FiX />
                </button>
              </span>
            )}
            {filters.from && (
              <span className="AuthorReports-tag">
                {filters.to && filters.to !== filters.from
                  ? `${formatDate(filters.from)} - ${formatDate(filters.to)}`
                  : formatDate(filters.from)}
                <button type="button" aria-label="Remove date filter" onClick={() => setFilters((f) => ({ ...f, from: "", to: "" }))}>
                  <FiX />
                </button>
              </span>
            )}
            {filters.sort !== "oldest" && (
              <span className="AuthorReports-tag">
                {SORT_OPTIONS.find((o) => o.value === filters.sort).label}
                <button type="button" aria-label="Remove sort" onClick={() => setFilters((f) => ({ ...f, sort: "oldest" }))}>
                  <FiX />
                </button>
              </span>
            )}
            <button type="button" className="AuthorReports-tag-clear" onClick={resetFilters}>
              Clear all
            </button>
          </div>
        )}

        {pageItems.length > 0 ? (
          <div className="AuthorReports-table-wrap">
            <table className="AuthorReports-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Photo</th>
                  <th>Name</th>
                  <th>Designation</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th className="AuthorReports-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((a, i) => (
                  <tr
                    key={a.id}
                    className={`AuthorReports-row ${highlightId === a.id ? "AuthorReports-row--new" : ""}`}
                    style={{ "--i": i }}
                  >
                    <td data-label="#" className="AuthorReports-cell AuthorReports-cell--index">
                      {startIdx + i + 1}
                    </td>
                    <td data-label="Photo" className="AuthorReports-cell AuthorReports-cell--photo">
                      <AuthorReportsAvatar src={a.photo} name={a.name} />
                    </td>
                    <td data-label="Name" className="AuthorReports-cell AuthorReports-cell--name">
                      <span>{a.name}</span>
                    </td>
                    <td data-label="Designation" className="AuthorReports-cell">
                      <span>{a.designation}</span>
                    </td>
                    <td data-label="Email" className="AuthorReports-cell AuthorReports-cell--email">
                      <span>{a.email}</span>
                    </td>
                    <td data-label="Phone" className="AuthorReports-cell">
                      <span>{a.phone}</span>
                    </td>
                    <td data-label="Status" className="AuthorReports-cell">
                      <button
                        type="button"
                        className={`AuthorReports-status AuthorReports-status--${a.status.toLowerCase()}`}
                        onClick={() => toggleStatus(a)}
                        aria-label={`${a.name} is ${a.status}. Click to change status`}
                        title="Click to change status"
                      >
                        {a.status === "Active" ? <FiCheck /> : <FiX />}
                        {a.status}
                      </button>
                    </td>
                    <td data-label="Actions" className="AuthorReports-cell AuthorReports-cell--actions">
                      <div className="AuthorReports-actions">
                        <button
                          type="button"
                          className="AuthorReports-action AuthorReports-action--view"
                          aria-label={`View ${a.name}`}
                          title="View"
                          onClick={() => openView(a)}
                        >
                          <FiEye />
                        </button>
                        <button
                          type="button"
                          className="AuthorReports-action AuthorReports-action--edit"
                          aria-label={`Edit ${a.name}`}
                          title="Edit"
                          onClick={() => openEdit(a)}
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          type="button"
                          className="AuthorReports-action AuthorReports-action--delete"
                          aria-label={`Delete ${a.name}`}
                          title="Delete"
                          onClick={() => askDelete(a)}
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="AuthorReports-empty">
            <span className="AuthorReports-empty-icon">
              <FiUsers />
            </span>
            <h3>{authors.length === 0 ? "No authors yet" : "No authors found"}</h3>
            <p>
              {authors.length === 0
                ? "Add your first author or reporter using the form above."
                : "Nothing matches your search or filters. Try a different keyword or clear the filters."}
            </p>
            {authors.length > 0 && (
              <button type="button" className="AuthorReports-btn AuthorReports-btn--primary" onClick={clearAll}>
                Clear search and filters
              </button>
            )}
          </div>
        )}

        <footer className="AuthorReports-foot">
          <p className="AuthorReports-summary">
            Showing {showingFrom} to {showingTo} of {total} author{total === 1 ? "" : "s"}
          </p>

          <nav className="AuthorReports-pagination" aria-label="Authors pagination">
            <button type="button" className="AuthorReports-page" aria-label="First page" disabled={currentPage === 1} onClick={() => goToPage(1)}>
              <FiChevronsLeft />
            </button>
            <button type="button" className="AuthorReports-page" aria-label="Previous page" disabled={currentPage === 1} onClick={() => goToPage(currentPage - 1)}>
              <FiChevronLeft />
            </button>
            {pageList.map((p) =>
              typeof p === "number" ? (
                <button
                  key={p}
                  type="button"
                  className={`AuthorReports-page ${p === currentPage ? "AuthorReports-page--active" : ""}`}
                  aria-current={p === currentPage ? "page" : undefined}
                  onClick={() => goToPage(p)}
                >
                  {p}
                </button>
              ) : (
                <span key={p} className="AuthorReports-page-gap">...</span>
              )
            )}
            <button type="button" className="AuthorReports-page" aria-label="Next page" disabled={currentPage === totalPages} onClick={() => goToPage(currentPage + 1)}>
              <FiChevronRight />
            </button>
            <button type="button" className="AuthorReports-page" aria-label="Last page" disabled={currentPage === totalPages} onClick={() => goToPage(totalPages)}>
              <FiChevronsRight />
            </button>
          </nav>

          <div className="AuthorReports-perpage">
            <AuthorReportsSelect
              value={perPage}
              options={PER_PAGE_OPTIONS}
              ariaLabel="Authors per page"
              dropUp
              onChange={(v) => {
                setPerPage(Number(v));
                setPage(1);
              }}
            />
          </div>
        </footer>
      </section>

      {/* ============ View popup ============ */}
      {viewMounted && viewTarget && (
        <div
          className={`AuthorReports-modal ${viewShown ? "AuthorReports-modal--open" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={`${viewTarget.name} profile`}
        >
          <div className="AuthorReports-modal-backdrop" onClick={() => setViewOpen(false)} />
          <div className="AuthorReports-profile">
            <button type="button" className="AuthorReports-modal-close" aria-label="Close" onClick={() => setViewOpen(false)}>
              <FiX />
            </button>

            <div className="AuthorReports-profile-top">
              <AuthorReportsAvatar src={viewTarget.photo} name={viewTarget.name} size="xl" />
              <h3 className="AuthorReports-profile-name">{viewTarget.name}</h3>
              <div className="AuthorReports-profile-tags">
                <span className="AuthorReports-badge">{viewTarget.designation}</span>
                <span className={`AuthorReports-status AuthorReports-status--${viewTarget.status.toLowerCase()} AuthorReports-status--static`}>
                  {viewTarget.status === "Active" ? <FiCheck /> : <FiX />}
                  {viewTarget.status}
                </span>
              </div>
            </div>

            <dl className="AuthorReports-details">
              <div>
                <dt><FiMail /> Email</dt>
                <dd><a href={`mailto:${viewTarget.email}`}>{viewTarget.email}</a></dd>
              </div>
              <div>
                <dt><FiPhone /> Phone</dt>
                <dd><a href={`tel:${viewTarget.phone}`}>{viewTarget.phone}</a></dd>
              </div>
              <div>
                <dt><FiCalendar /> Joined</dt>
                <dd>{formatDate(viewTarget.joined)}</dd>
              </div>
            </dl>

            <div className="AuthorReports-bio">
              <h4>About</h4>
              <p>{viewTarget.bio}</p>
            </div>

            <div className="AuthorReports-profile-actions">
              <button type="button" className="AuthorReports-btn AuthorReports-btn--primary" onClick={() => openEdit(viewTarget)}>
                <FiEdit2 /> Edit profile
              </button>
              <button type="button" className="AuthorReports-btn AuthorReports-btn--danger" onClick={() => askDelete(viewTarget)}>
                <FiTrash2 /> Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ Edit popup ============ */}
      {editMounted && editTarget && (
        <div
          className={`AuthorReports-modal ${editShown ? "AuthorReports-modal--open" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={`Edit ${editTarget.name}`}
        >
          <div className="AuthorReports-modal-backdrop" onClick={() => !saving && closeEdit()} />
          <div className="AuthorReports-editor">
            <header className="AuthorReports-editor-head">
              <span className="AuthorReports-head-square">
                <FiEdit2 />
              </span>
              <h3>Edit Author / Reporter</h3>
              <button
                type="button"
                className="AuthorReports-editor-close"
                aria-label="Close"
                onClick={() => !saving && closeEdit()}
              >
                <FiX />
              </button>
            </header>

            <div className="AuthorReports-editor-body">
              <AuthorReportsFields
                idPrefix="AuthorReports-edit"
                values={editForm}
                errors={editErrors}
                onChange={changeEdit}
                onPhotoFile={(file) => applyPhoto(file, editForm, setEditForm, setEditErrors)}
                onPhotoRemove={() => dropPhoto(editForm, setEditForm, setEditErrors)}
              />

              <div className="AuthorReports-statusbox">
                <span className="AuthorReports-label">Status</span>
                <div className="AuthorReports-segment" role="radiogroup" aria-label="Status">
                  {["Active", "Inactive"].map((s) => (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={editForm.status === s}
                      className={`AuthorReports-segment-btn ${
                        editForm.status === s ? "AuthorReports-segment-btn--active" : ""
                      }`}
                      onClick={() => changeEdit("status", s)}
                    >
                      {s === "Active" ? <FiCheck /> : <FiX />} {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <footer className="AuthorReports-editor-foot">
              <button type="button" className="AuthorReports-btn AuthorReports-btn--ghost" disabled={saving} onClick={closeEdit}>
                Cancel
              </button>
              <button type="button" className="AuthorReports-btn AuthorReports-btn--primary" disabled={saving} onClick={handleSave}>
                {saving ? <FiLoader className="AuthorReports-spin" /> : <FiSave />}
                {saving ? "Saving..." : "Save changes"}
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* ============ Delete confirm popup ============ */}
      {deleteMounted && deleteTarget && (
        <div
          className={`AuthorReports-modal AuthorReports-modal--top ${deleteShown ? "AuthorReports-modal--open" : ""}`}
          role="alertdialog"
          aria-modal="true"
          aria-label="Confirm delete"
        >
          <div className="AuthorReports-modal-backdrop" onClick={() => !deleting && setDeleteOpen(false)} />
          <div className="AuthorReports-confirm">
            <span className="AuthorReports-confirm-icon">
              <FiTrash2 />
            </span>
            <h3>Delete this author?</h3>
            <p>This removes the profile from your newsroom list. This cannot be undone.</p>
            <div className="AuthorReports-confirm-file">
              <AuthorReportsAvatar src={deleteTarget.photo} name={deleteTarget.name} />
              <div>
                <strong>{deleteTarget.name}</strong>
                <small>{deleteTarget.designation}</small>
              </div>
            </div>
            <div className="AuthorReports-confirm-actions">
              <button type="button" className="AuthorReports-btn AuthorReports-btn--ghost" disabled={deleting} onClick={() => setDeleteOpen(false)}>
                Cancel
              </button>
              <button type="button" className="AuthorReports-btn AuthorReports-btn--primary" disabled={deleting} onClick={confirmDelete}>
                {deleting ? <FiLoader className="AuthorReports-spin" /> : <FiTrash2 />}
                {deleting ? "Deleting..." : "Delete author"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ Toasts ============ */}
      <div className="AuthorReports-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`AuthorReports-toast AuthorReports-toast--${t.type} ${
              t.leaving ? "AuthorReports-toast--leaving" : ""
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

export default AuthorReports;