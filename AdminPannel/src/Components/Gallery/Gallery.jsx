import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./Gallery.css";

const BASE_API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const GALLERY_API = `${BASE_API}/gallery`;
const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || "https://pub-ca88a684069d4094b5da71b608770188.r2.dev").replace(/\/+$/, "");

const PAGE_SIZE = 4;
const MAX_SIZE = 10 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const STATUSES = ["All", "Active", "Inactive"];
const GALLERY_CATEGORIES = [
  "Latest", "Trending", "Politics", "Crime", "Sports", "Entertainment",
  "Odisha", "Local", "Anugola", "Chhendipada", "ରାଶିଫଳ", "Devotional",
  "Opinions", "World", "Media", "Tech", "Business",
  "Fashion", "Gallery", "Arts & Entertainments", "Food", "Economy", "Finance",
  "Education", "Health", "National", "Products", "Press", "Podcasts", "Weather",
]
  .sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }))
  .map((name) => ({ value: name, label: name }));

const assetUrl = (p) => {
  if (!p) return "";
  const s = String(p).trim();
  if (/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//i.test(s)) {
    return s.replace(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//i, `${R2_PUBLIC_URL}/uploads/`);
  }
  return /^(https?:|data:|blob:)/i.test(s) ? s : `${R2_PUBLIC_URL}/${s.replace(/^\/+/, "")}`;
};

const mapGalleryRow = (item) => ({
  id: item._id || item.id,
  title: item.title || "",
  description: item.description || "",
  category: item.category || "others",
  image: assetUrl(item.image),
  addedAt: item.createdAt || item.addedAt || new Date().toISOString(),
  status: item.status || "Active",
});

// Helpers
const showDate = (value) => {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric"
      });
};

const showTime = (value) => {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit"
      });
};

const checkFile = (file) => {
  if (!TYPES.includes(file.type)) {
    return "Only JPG, PNG, WEBP or GIF images are allowed.";
  }

  if (file.size > MAX_SIZE) {
    return "Image is too large. Maximum size is 10MB.";
  }

  return "";
};

const readFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(file);
  });

// Icons
const paths = {
  plus: "M12 5v14M5 12h14",
  send: "M21 3L10 14M21 3l-7 18-4-7-7-4z",
  refresh: "M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4",
  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4 4",
  filter: "M3 5h18l-7 8v6l-4-2v-4z",
  chevron: "M6 9l6 6 6-6",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6",
  close: "M6 6l12 12M18 6L6 18",
  check: "M5 12l5 5 9-10",
  alert: "M12 4l9 16H3zM12 10v4M12 17h.01",
  left: "M15 6l-6 6 6 6",
  right: "M9 6l6 6-6 6"
};

const Icon = ({ name }) => (
  <svg className="Gallery__icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={paths[name] || paths.image} />
  </svg>
);

const UploadArt = () => (
  <svg className="Gallery__uploadArt" viewBox="0 0 64 64" aria-hidden="true">
    <path
      d="M18 46a12 12 0 0 1-1.5-23.9A16 16 0 0 1 47.5 26 10.5 10.5 0 0 1 46 46z"
      fill="#d90e29"
    />
    <path
      d="M32 40V27M26 32l6-6 6 6"
      fill="none"
      stroke="#fff"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Image with fallback
const Pic = ({ src, alt, className }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return src && !failed ? (
    <img
      className={className}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  ) : (
    <span className={`Gallery__noPic ${className || ""}`} aria-label="No image">
      <Icon name="image" />
    </span>
  );
};

// Status badge
const Badge = ({ status }) => (
  <span
    className={`Gallery__badge Gallery__badge--${String(status).toLowerCase()}`}
  >
    {status}
  </span>
);

// Drag & drop upload box
const Dropzone = ({ onFile, compact }) => {
  const inputRef = useRef(null);
  const [over, setOver] = useState(false);

  const take = (files) => {
    const file = files && files[0];
    if (file) onFile(file);
  };

  const browse = () => inputRef.current?.click();

  return (
    <div
      className={`Gallery__drop ${over ? "Gallery__drop--over" : ""} ${
        compact ? "Gallery__drop--compact" : ""
      }`}
      role="button"
      tabIndex={0}
      aria-label="Upload an image. Drag and drop, or press Enter to browse."
      onClick={browse}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          browse();
        }
      }}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        take(event.dataTransfer.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={TYPES.join(",")}
        hidden
        onClick={(event) => event.stopPropagation()}
        onChange={(event) => {
          take(event.target.files);
          event.target.value = "";
        }}
      />

      <UploadArt />
      <strong>Drag &amp; Drop files here</strong>
      <span>or click to browse</span>
      <small>Supports: JPG, PNG, WEBP, GIF (Max: 10MB)</small>
    </div>
  );
};

// Popup dialog
const Dialog = ({ title, icon, tone, onClose, children }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      className={`Gallery__dialog ${tone ? `Gallery__dialog--${tone}` : ""}`}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) close();
      }}
    >
      <header className="Gallery__dialogHead">
        <h3>
          <span>
            <Icon name={icon} />
          </span>
          {title}
        </h3>

        <button type="button" aria-label="Close" onClick={close}>
          <Icon name="close" />
        </button>
      </header>

      {children(close)}
    </dialog>
  );
};

// Edit form inside the popup
const EditForm = ({ item, onSave, close }) => {
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description);
  const [category, setCategory] = useState(item.category || "Gallery");
  const [status, setStatus] = useState(item.status);
  const [image, setImage] = useState(item.image);
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState("");

  const pick = async (file) => {
    const problem = checkFile(file);

    if (problem) {
      setError(problem);
      return;
    }

    try {
      setImage(await readFile(file));
      setImageFile(file);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  const submit = (event) => {
    event.preventDefault();

    if (!title.trim()) {
      setError("Gallery name is required.");
      return;
    }

    onSave({
      ...item,
      title: title.trim(),
      description: description.trim(),
      category,
      status,
      image,
      imageFile,
    });

    close();
  };

  return (
    <form className="Gallery__dialogForm" onSubmit={submit} noValidate>
      <div className="Gallery__dialogBody">
        <div className="Gallery__editPic">
          <Pic src={image} alt={title} />
        </div>

        <Dropzone compact onFile={pick} />

        <label className="Gallery__field">
          <span>
            Gallery Name <em>*</em>
          </span>
          <input
            type="text"
            value={title}
            maxLength={80}
            placeholder="Enter gallery title..."
            onChange={(event) => {
              setTitle(event.target.value);
              setError("");
            }}
          />
        </label>

        <label className="Gallery__field">
          <span>Description (Optional)</span>
          <textarea
            rows={3}
            value={description}
            maxLength={300}
            placeholder="Enter description..."
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>

        <label className="Gallery__field">
          <span>Category</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {GALLERY_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>

        <label className="Gallery__field">
          <span>Status</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </label>

        {error && (
          <p className="Gallery__error" role="alert">
            <Icon name="alert" />
            {error}
          </p>
        )}
      </div>

      <footer className="Gallery__dialogFoot">
        <button
          type="button"
          className="Gallery__btn Gallery__btn--ghost"
          onClick={close}
        >
          Cancel
        </button>

        <button type="submit" className="Gallery__btn">
          <Icon name="check" />
          Save Changes
        </button>
      </footer>
    </form>
  );
};

// Main component
const Gallery = () => {
  const [items, setItems] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Gallery");
  const [image, setImage] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [fileName, setFileName] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const loadGallery = async () => {
    try {
      const res = await fetch(GALLERY_API);
      const json = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(json?.data)) {
        setItems(json.data.map(mapGalleryRow));
      }
    } catch {
      // ignore initial fetch error
    }
  };

  useEffect(() => {
    loadGallery();
  }, []);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);

  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState(null);

  const filterRef = useRef(null);

  // Close filter menu on outside click / Escape
  useEffect(() => {
    if (!filterOpen) return undefined;

    const onDown = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setFilterOpen(false);
      }
    };

    const onKey = (event) => {
      if (event.key === "Escape") setFilterOpen(false);
    };

    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [filterOpen]);

  // Toast timeout
  useEffect(() => {
    if (!notice) return undefined;

    const timer = setTimeout(() => setNotice(null), 3200);

    return () => clearTimeout(timer);
  }, [notice]);

  const toast = (text, type = "ok") => setNotice({ text, type });

  // Upload form
  const pickFile = async (file) => {
    const problem = checkFile(file);

    if (problem) {
      setErrors((prev) => ({ ...prev, image: problem }));
      return;
    }

    try {
      setImage(await readFile(file));
      setImageFile(file);
      setFileName(file.name);
      setErrors((prev) => ({ ...prev, image: "" }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, image: err.message }));
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory("Gallery");
    setImage("");
    setImageFile(null);
    setFileName("");
    setErrors({});
  };

  const save = async (event) => {
    event.preventDefault();

    const next = {};

    if (!title.trim()) next.title = "Gallery name is required.";
    if (!imageFile && !image) next.image = "Please choose an image to upload.";

    setErrors(next);

    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("category", category);
      formData.append("status", "Active");
      if (imageFile) {
        formData.append("image", imageFile);
      } else {
        formData.append("image", image);
      }

      const res = await fetch(GALLERY_API, {
        method: "POST",
        body: formData,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.data) {
        throw new Error(json?.message || "Failed to save gallery image.");
      }

      setItems((list) => [mapGalleryRow(json.data), ...list]);
      resetForm();
      setQuery("");
      setStatus("All");
      setPage(1);
      toast("Gallery image saved successfully.");
    } catch (err) {
      toast(err.message || "Failed to save gallery image.", "err");
    } finally {
      setSaving(false);
    }
  };

  // Table data
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();

    return items.filter((item) => {
      const matchesStatus = status === "All" || item.status === status;

      const matchesSearch =
        !search ||
        item.title.toLowerCase().includes(search) ||
        item.description.toLowerCase().includes(search);

      return matchesStatus && matchesSearch;
    });
  }, [items, query, status]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const shown = filtered.slice(start, start + PAGE_SIZE);

  // Actions
  const updateItem = async (updated) => {
    try {
      const formData = new FormData();
      formData.append("title", updated.title);
      formData.append("description", updated.description || "");
      formData.append("category", updated.category || "others");
      formData.append("status", updated.status || "Active");
      if (updated.imageFile) {
        formData.append("image", updated.imageFile);
      }

      const res = await fetch(`${GALLERY_API}/${updated.id}`, {
        method: "PUT",
        body: formData,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.data) {
        throw new Error(json?.message || "Failed to update gallery image.");
      }

      const saved = mapGalleryRow(json.data);
      setItems((list) =>
        list.map((item) => (item.id === saved.id ? saved : item))
      );
      toast("Gallery image updated.");
    } catch (err) {
      toast(err.message || "Failed to update gallery image.", "err");
    }
  };

  const removeItem = async () => {
    if (!deleting) return;

    try {
      const res = await fetch(`${GALLERY_API}/${deleting.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete gallery image.");
      setItems((list) => list.filter((item) => item.id !== deleting.id));
      toast("Gallery image deleted.");
    } catch (err) {
      toast(err.message || "Failed to delete gallery image.", "err");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="Gallery">

      {/* Add Gallery Image */}
      <section className="Gallery__card">
        <header className="Gallery__head">
          <h2 className="Gallery__title">
            <span className="Gallery__titleIcon">
              <Icon name="plus" />
            </span>
            Add Gallery Image
          </h2>
        </header>

        <form className="Gallery__form" onSubmit={save} noValidate>

          <div className="Gallery__dropCol">
            <Dropzone onFile={pickFile} />

            {fileName && (
              <p className="Gallery__fileName" title={fileName}>
                <Icon name="check" />
                {fileName}
              </p>
            )}

            {errors.image && (
              <p className="Gallery__error" role="alert">
                <Icon name="alert" />
                {errors.image}
              </p>
            )}
          </div>

          <div className="Gallery__fields">
            <label className="Gallery__field">
              <span>
                Gallery Name <em>*</em>
              </span>
              <input
                type="text"
                value={title}
                maxLength={80}
                placeholder="Enter gallery title..."
                aria-invalid={Boolean(errors.title)}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setErrors((prev) => ({ ...prev, title: "" }));
                }}
              />
              {errors.title && (
                <p className="Gallery__error" role="alert">
                  <Icon name="alert" />
                  {errors.title}
                </p>
              )}
            </label>

            <label className="Gallery__field">
              <span>Category</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {GALLERY_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="Gallery__field">
              <span>Description (Optional)</span>
              <textarea
                rows={4}
                value={description}
                maxLength={300}
                placeholder="Enter description..."
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
          </div>

          <div className="Gallery__preview">
            <h3>Image Preview</h3>

            <div className="Gallery__previewBox">
              {image ? (
                <img src={image} alt="Selected upload preview" />
              ) : (
                <div className="Gallery__previewEmpty">
                  <Icon name="image" />
                  <span>No image selected</span>
                </div>
              )}
            </div>
          </div>

          <div className="Gallery__formActions">
            <button type="submit" className="Gallery__btn" disabled={saving}>
              <Icon name="send" />
              {saving ? "Saving..." : "Save Gallery Image"}
            </button>

            <button
              type="button"
              className="Gallery__btn Gallery__btn--ghost"
              onClick={resetForm}
            >
              <Icon name="refresh" />
              Reset
            </button>
          </div>

        </form>
      </section>

      {/* Manage Gallery Images */}
      <section className="Gallery__card">
        <header className="Gallery__head Gallery__head--manage">
          <h2 className="Gallery__title">
            <span className="Gallery__titleIcon">
              <Icon name="image" />
            </span>
            Manage Gallery Images
          </h2>

          <div className="Gallery__tools">
            <label className="Gallery__search">
              <Icon name="search" />
              <input
                type="search"
                placeholder="Search gallery..."
                aria-label="Search gallery"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
              />
            </label>

            <div className="Gallery__filterWrap" ref={filterRef}>
              <button
                type="button"
                className="Gallery__filterBtn"
                aria-haspopup="listbox"
                aria-expanded={filterOpen}
                onClick={() => setFilterOpen((open) => !open)}
              >
                <Icon name="filter" />
                {status === "All" ? "Filter" : status}
                <Icon name="chevron" />
              </button>

              {filterOpen && (
                <ul className="Gallery__menu" role="listbox">
                  {STATUSES.map((name) => (
                    <li key={name}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={status === name}
                        onClick={() => {
                          setStatus(name);
                          setPage(1);
                          setFilterOpen(false);
                        }}
                      >
                        {name === "All" ? "All status" : name}
                        {status === name && <Icon name="check" />}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <span className="Gallery__total">
              Total Images: {items.length}
            </span>
          </div>
        </header>

        <div className="Gallery__tableWrap">
          <table className="Gallery__table">
            <thead>
              <tr>
                <th className="Gallery__cNo">#</th>
                <th className="Gallery__cImg">Image</th>
                <th className="Gallery__cTitle">Gallery Title</th>
                <th className="Gallery__cDesc">Description</th>
                <th className="Gallery__cDate">Added On</th>
                <th className="Gallery__cStatus">Status</th>
                <th className="Gallery__cAct">Actions</th>
              </tr>
            </thead>

            <tbody>
              {shown.length === 0 ? (
                <tr className="Gallery__emptyRow">
                  <td colSpan={7}>
                    <div className="Gallery__empty">
                      <Icon name="image" />
                      <strong>
                        {items.length === 0
                          ? "No gallery images yet"
                          : "No images match your search"}
                      </strong>
                      <span>
                        {items.length === 0
                          ? "Upload your first image using the form above."
                          : "Try a different search or filter."}
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                shown.map((item, index) => (
                  <tr key={item.id}>
                    <td className="Gallery__cNo" data-label="#">
                      {start + index + 1}
                    </td>

                    <td className="Gallery__cImg" data-label="Image">
                      <Pic
                        className="Gallery__thumb"
                        src={item.image}
                        alt={item.title}
                      />
                    </td>

                    <td className="Gallery__cTitle" data-label="Title">
                      {item.title}
                    </td>

                    <td className="Gallery__cDesc" data-label="Description">
                      <span className="Gallery__clamp">
                        {item.description || "-"}
                      </span>
                    </td>

                    <td className="Gallery__cDate" data-label="Added On">
                      <span>{showDate(item.addedAt)}</span>
                      <small>{showTime(item.addedAt)}</small>
                    </td>

                    <td className="Gallery__cStatus" data-label="Status">
                      <Badge status={item.status} />
                    </td>

                    <td className="Gallery__cAct" data-label="Actions">
                      <div className="Gallery__actions">
                        <button
                          type="button"
                          className="Gallery__act Gallery__act--view"
                          title="View"
                          aria-label={`View ${item.title}`}
                          onClick={() => setViewing(item)}
                        >
                          <Icon name="eye" />
                        </button>

                        <button
                          type="button"
                          className="Gallery__act Gallery__act--edit"
                          title="Edit"
                          aria-label={`Edit ${item.title}`}
                          onClick={() => setEditing(item)}
                        >
                          <Icon name="edit" />
                        </button>

                        <button
                          type="button"
                          className="Gallery__act Gallery__act--delete"
                          title="Delete"
                          aria-label={`Delete ${item.title}`}
                          onClick={() => setDeleting(item)}
                        >
                          <Icon name="trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <footer className="Gallery__pager">
          <span>
            {filtered.length === 0
              ? "Showing 0 to 0 of 0 entries"
              : `Showing ${start + 1} to ${Math.min(
                  start + PAGE_SIZE,
                  filtered.length
                )} of ${filtered.length} entries`}
          </span>

          <nav className="Gallery__pages" aria-label="Pagination">
            <button
              type="button"
              disabled={current <= 1}
              onClick={() => setPage(current - 1)}
            >
              <Icon name="left" />
              <span>Previous</span>
            </button>

            {Array.from({ length: pages }, (_, i) => i + 1).map((number) => (
              <button
                key={number}
                type="button"
                className="Gallery__pageNo"
                aria-current={number === current ? "page" : undefined}
                onClick={() => setPage(number)}
              >
                {number}
              </button>
            ))}

            <button
              type="button"
              disabled={current >= pages}
              onClick={() => setPage(current + 1)}
            >
              <span>Next</span>
              <Icon name="right" />
            </button>
          </nav>
        </footer>
      </section>

      {/* View popup */}
      {viewing && (
        <Dialog
          title="Gallery Image"
          icon="eye"
          onClose={() => setViewing(null)}
        >
          {(close) => (
            <>
              <div className="Gallery__dialogBody">
                <div className="Gallery__viewPic">
                  <Pic src={viewing.image} alt={viewing.title} />
                </div>

                <h4 className="Gallery__viewTitle">{viewing.title}</h4>

                <p className="Gallery__viewText">
                  {viewing.description || "No description provided."}
                </p>

                <dl className="Gallery__viewMeta">
                  <div>
                    <dt>Added On</dt>
                    <dd>
                      {showDate(viewing.addedAt)}, {showTime(viewing.addedAt)}
                    </dd>
                  </div>

                  <div>
                    <dt>Status</dt>
                    <dd>
                      <Badge status={viewing.status} />
                    </dd>
                  </div>
                </dl>
              </div>

              <footer className="Gallery__dialogFoot">
                <button
                  type="button"
                  className="Gallery__btn Gallery__btn--ghost"
                  onClick={close}
                >
                  Close
                </button>

                <button
                  type="button"
                  className="Gallery__btn"
                  onClick={() => {
                    const target = viewing;
                    close();
                    setEditing(target);
                  }}
                >
                  <Icon name="edit" />
                  Edit
                </button>
              </footer>
            </>
          )}
        </Dialog>
      )}

      {/* Edit popup */}
      {editing && (
        <Dialog
          title="Edit Gallery Image"
          icon="edit"
          onClose={() => setEditing(null)}
        >
          {(close) => (
            <EditForm item={editing} onSave={updateItem} close={close} />
          )}
        </Dialog>
      )}

      {/* Delete popup */}
      {deleting && (
        <Dialog
          title="Delete Image"
          icon="trash"
          tone="danger"
          onClose={() => setDeleting(null)}
        >
          {(close) => (
            <>
              <div className="Gallery__dialogBody Gallery__confirm">
                <div className="Gallery__confirmPic">
                  <Pic src={deleting.image} alt={deleting.title} />
                </div>

                <h4>Delete &ldquo;{deleting.title}&rdquo;?</h4>
                <p>This image will be removed permanently. This cannot be undone.</p>
              </div>

              <footer className="Gallery__dialogFoot">
                <button
                  type="button"
                  className="Gallery__btn Gallery__btn--ghost"
                  onClick={close}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="Gallery__btn"
                  onClick={() => {
                    removeItem();
                    close();
                  }}
                >
                  <Icon name="trash" />
                  Delete
                </button>
              </footer>
            </>
          )}
        </Dialog>
      )}

      {/* Toast (rendered outside so it stays fixed on screen) */}
      {notice &&
        createPortal(
          <p
            className={`Gallery__toast Gallery__toast--${notice.type}`}
            role="status"
          >
            <Icon name={notice.type === "ok" ? "check" : "alert"} />
            {notice.text}
          </p>,
          document.body
        )}

    </div>
  );
};

export default Gallery;