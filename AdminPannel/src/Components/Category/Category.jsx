import React, { useEffect, useRef, useState } from "react";
import "./Category.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/categories";

const blank = { name: "", slug: "", description: "", image: "", status: "Active" };

const slugify = (text) =>
  text.toLowerCase().trim().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");

/* keeps simple formatting, removes scripts and unsafe attributes */
const clean = (html) => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,style,iframe,object,svg,math,template").forEach((el) => el.remove());
  const allowed = ["B", "STRONG", "I", "EM", "U", "UL", "OL", "LI", "P", "DIV", "BR", "A"];
  [...doc.body.querySelectorAll("*")].reverse().forEach((el) => {
    if (!allowed.includes(el.tagName)) return el.replaceWith(...el.childNodes);
    const href = el.getAttribute("href");
    const align = el.style.textAlign;
    [...el.attributes].forEach((a) => el.removeAttribute(a.name));
    if (align) el.style.textAlign = align;
    if (el.tagName === "A" && /^https?:\/\//i.test(href || "")) {
      el.setAttribute("href", href);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noreferrer");
    }
  });
  return doc.body.innerHTML;
};

const plain = (html) =>
  new DOMParser().parseFromString(html.replace(/<(br|\/p|\/div|\/li)[^>]*>/gi, " "), "text/html").body.textContent.trim();

const paths = {
  insertUnorderedList: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  insertOrderedList: "M10 6h10M10 12h10M10 18h10M4 4h1v5M3.500 15h2.500l-2.500 4h2.500",
  justifyLeft: "M4 6h16M4 10h10M4 14h16M4 18h10",
  justifyCenter: "M4 6h16M7 10h10M4 14h16M7 18h10",
  justifyRight: "M4 6h16M10 10h10M4 14h16M10 18h10",
  createLink: "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1",
  removeFormat: "M6 6l12 12M18 6L6 18",
  view: "M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  edit: "M4 20l1-5L16 4l4 4L9 19zM14 6l4 4",
  delete: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  upload: "M7 18a5 5 0 0 1-.500-10A6 6 0 0 1 18 9a4.500 4.500 0 0 1-.500 9M12 20v-8M9 15l3-3 3 3",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4 4",
  filter: "M4 5h16l-6 7v6l-4 2v-8z",
  chevron: "M6 9l6 6 6-6",
  check: "M5 12l5 5 9-10",
  plus: "M12 5v14M5 12h14",
  send: "M21 3L10 14M21 3l-7 18-4-7-7-4z",
  reset: "M4 12a8 8 0 1 0 3-6.200M4 4v5h5",
};

const Icon = ({ name }) => (
  <svg className="Category__icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
);

/* Premium dropdown that replaces the browser <select> */
const CategorySelect = ({ value, options, onChange, label, icon, variant = "light", up = false }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const selected = options.find((o) => o.value === value);

  const onKeyDown = (e) => {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      ref.current.querySelector("button").focus();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return setOpen(true);
      const items = [...ref.current.querySelectorAll('[role="option"]')];
      const step = e.key === "ArrowDown" ? 1 : -1;
      const from = items.indexOf(document.activeElement);
      items[from < 0 ? 0 : (from + step + items.length) % items.length].focus();
    }
  };

  return (
    <div ref={ref} className={`Category__select Category__select--${variant}`} onKeyDown={onKeyDown}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button type="button" className="Category__trigger" aria-label={label} aria-haspopup="listbox" aria-expanded={open}
        onClick={(e) => { e.currentTarget.focus(); setOpen(!open); }}>
        {icon && <Icon name={icon} />}
        <span>{selected?.label}</span>
        <Icon name="chevron" />
      </button>
      {open && (
        <ul className={`Category__menu ${up ? "Category__menu--up" : ""}`} role="listbox" aria-label={label}>
          {options.map((o) => (
            <li key={o.value}>
              <button type="button" role="option" aria-selected={o.value === value}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => { onChange(o.value); setOpen(false); ref.current.querySelector("button").focus(); }}>
                <span>{o.label}</span>
                {o.value === value && <Icon name="check" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const tools = [
  ["B", "bold", "Bold"], ["I", "italic", "Italic"], ["U", "underline", "Underline"],
  ["", "insertUnorderedList", "Bullet list"], ["", "insertOrderedList", "Numbered list"],
  ["", "justifyLeft", "Align left"], ["", "justifyCenter", "Align center"], ["", "justifyRight", "Align right"],
  ["", "createLink", "Add link"], ["", "removeFormat", "Clear formatting"],
];

const CategoryEditor = ({ initial, onChange }) => {
  const ref = useRef(null);

  useEffect(() => {
    ref.current.innerHTML = clean(initial);
  }, []);

  const run = (command) => {
    let value;
    if (command === "createLink") {
      value = window.prompt("Link URL", "https://");
      if (!value) return;
    }
    ref.current.focus();
    document.execCommand(command, false, value);
    onChange(ref.current.innerHTML);
  };

  return (
    <div className="Category__editor">
      <div className="Category__toolbar">
        {tools.map(([icon, command, label]) => (
          <button key={command} type="button" title={label} aria-label={label}
            className={`Category__tool Category__tool--${command}`}
            onMouseDown={(e) => e.preventDefault()} onClick={() => run(command)}>
            {icon || <Icon name={command} />}
          </button>
        ))}
      </div>
      <div ref={ref} className="Category__textarea" contentEditable role="textbox" aria-label="Description"
        data-placeholder="Enter category description..." onInput={(e) => onChange(e.currentTarget.innerHTML)} />
    </div>
  );
};

/* Used for both "Add" and "Edit" in the main form */
const CategoryForm = ({ initial = blank, categories, onSubmit, editing, onCancel }) => {
  const [data, setData] = useState(initial);
  const [touchedSlug, setTouchedSlug] = useState(Boolean(editing));
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const set = (changes) => setData((d) => ({ ...d, ...changes }));

  const reset = () => {
    setData(initial);
    setTouchedSlug(Boolean(editing));
    setError("");
    setVersion((v) => v + 1);
  };

  const upload = (file) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setError("Use a JPG, PNG or WebP image.");
    if (file.size > 2 * 1024 * 1024) return setError("Image must be 2MB or smaller.");
    const reader = new FileReader();
    reader.onload = () => {
      set({ image: reader.result, imageFile: file });
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    const name = data.name.trim();
    const slug = slugify(data.slug || name);
    if (!name || !slug) return setError("Enter a category name and slug.");
    if (categories.some((c) => c.slug === slug && c.id !== data.id)) return setError("This slug already exists.");
    try {
      await onSubmit({ ...data, name, slug, description: clean(data.description) });
      setError("");
      if (!editing) reset();
    } catch (err) {
      setError(err.message || "Failed to save category.");
    }
  };

  return (
    <form className="Category__form" onSubmit={submit} noValidate>
      <label className="Category__field">
        <span>Category Name <em>*</em></span>
        <input value={data.name} placeholder="Enter category name"
          onChange={(e) => set({ name: e.target.value, ...(!touchedSlug && { slug: slugify(e.target.value) }) })} />
      </label>
      <label className="Category__field">
        <span>Slug <em>*</em></span>
        <input value={data.slug} placeholder="auto-generate"
          onChange={(e) => {
            setTouchedSlug(e.target.value !== "");
            set({ slug: e.target.value });
          }} />
      </label>
      <div className="Category__field">
        <span>Description</span>
        <CategoryEditor key={version} initial={data.description} onChange={(description) => set({ description })} />
      </div>
      <div className="Category__field">
        <span>Category Image</span>
        <label className="Category__upload" onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            upload(e.dataTransfer.files[0]);
          }}>
          <input key={version} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => upload(e.target.files[0])} />
          {data.image ? <img src={data.image} alt="Selected category" /> : <b><Icon name="upload" /></b>}
          <strong>{data.image ? "Click to change image" : "Click to upload image"}</strong>
          <small>Supports: JPG, PNG, WebP (Max: 2MB)</small>
        </label>
      </div>
      {editing && (
        <div className="Category__field">
          <span>Status</span>
          <CategorySelect label="Status" up value={data.status} onChange={(status) => set({ status })}
            options={["Active", "Inactive"].map((v) => ({ value: v, label: v }))} />
        </div>
      )}
      {error && <p className="Category__error" role="alert">{error}</p>}
      <div className="Category__buttons">
        <button type="submit" className="Category__btn Category__btn--primary">
          {editing ? "Save Changes" : <><Icon name="send" /> Add Category</>}
        </button>
        <button type="button" className="Category__btn" onClick={reset}><Icon name="reset" /> Reset Form</button>
        {editing && onCancel && (
          <button type="button" className="Category__btn" onClick={onCancel}>Cancel</button>
        )}
      </div>
    </form>
  );
};

const CategoryModal = ({ title, onClose, children }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog ref={ref} className="Category__modal" onClose={onClose}
      onMouseDown={(e) => e.target === ref.current && onClose()}>
      <div className="Category__head">
        <h3>{title}</h3>
        <button type="button" className="Category__close" aria-label="Close" onClick={onClose}>✕</button>
      </div>
      <div className="Category__modalBody">{children}</div>
    </dialog>
  );
};

const Thumb = ({ item }) => (
  <span className="Category__thumb">{item.image ? <img src={item.image} alt="" /> : item.emoji || "🗂️"}</span>
);

const Category = ({ onChange = () => {} }) => {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [popup, setPopup] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [toast, setToast] = useState("");
  const formCardRef = useRef(null);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error("Failed to load categories");
        const data = await res.json();
        setCategories(data);
        onChange(data);
      } catch (err) {
        setToast(err.message || "Failed to load categories");
      }
    };
    loadCategories();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const save = (list, message) => {
    setCategories(list);
    onChange(list);
    setToast(message);
    setPopup(null);
  };

  const add = async (item) => {
    const body = new FormData();
    body.append("name", item.name);
    body.append("slug", item.slug);
    body.append("description", item.description || "");
    body.append("status", item.status || "Active");
    if (item.imageFile) body.append("image", item.imageFile);

    const res = await fetch(API_URL, { method: "POST", body });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || "Failed to add category");
    const list = [...categories, result];
    save(list, `${result.name} added`);
    setSearch("");
    setFilter("All");
    setPage(Math.ceil(list.length / perPage));
  };

  const edit = async (next) => {
    const body = new FormData();
    body.append("name", next.name);
    body.append("slug", next.slug);
    body.append("description", next.description || "");
    body.append("status", next.status || "Active");
    if (next.imageFile) body.append("image", next.imageFile);
    else if (!next.image) body.append("image", "");

    const res = await fetch(`${API_URL}/${next.id}`, { method: "PUT", body });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || "Failed to update category");
    save(categories.map((c) => (c.id === result.id ? result : c)), "Changes saved");
    setEditingCategory(null);
  };

  const remove = async (target) => {
    const res = await fetch(`${API_URL}/${target.id}`, { method: "DELETE" });
    const result = await res.json();
    if (!res.ok) return setToast(result.message || "Failed to delete category");
    save(categories.filter((c) => c.id !== target.id), `${target.name} deleted`);
    if (editingCategory?.id === target.id) setEditingCategory(null);
  };

  const startEdit = (category) => {
    setEditingCategory(category);
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleStatus = async (category) => {
    const nextStatus = category.status === "Active" ? "Inactive" : "Active";
    setTogglingId(category.id);
    try {
      const res = await fetch(`${API_URL}/${category.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to update status");
      save(
        categories.map((c) => (c.id === result.id ? result : c)),
        `${result.name} is now ${result.status}`
      );
      if (editingCategory?.id === result.id) setEditingCategory(result);
    } catch (err) {
      setToast(err.message || "Failed to update status");
    } finally {
      setTogglingId(null);
    }
  };

  const query = search.trim().toLowerCase();
  const found = categories.filter(
    (c) =>
      (filter === "All" || c.status === filter) &&
      `${c.name} ${c.slug} ${plain(c.description)}`.toLowerCase().includes(query)
  );
  const pages = Math.max(1, Math.ceil(found.length / perPage));
  const current = Math.min(page, pages);
  const start = (current - 1) * perPage;
  const rows = found.slice(start, start + perPage);
  const first = Math.max(1, Math.min(current - 2, pages - 4));
  const numbers = Array.from({ length: Math.min(5, pages) }, (_, i) => first + i);

  const pageButton = (label, target, name) => (
    <button key={name} type="button" aria-label={name}
      className={`Category__page ${label === current ? "Category__page--active" : ""}`}
      disabled={label !== current && target === current} onClick={() => setPage(target)}>
      {label}
    </button>
  );

  const item = popup?.item;

  return (
    <div className="Category">
      <section ref={formCardRef} className="Category__card">
        <div className="Category__head">
          <h2>
            <i className="Category__plus"><Icon name={editingCategory ? "edit" : "plus"} /></i>
            {editingCategory ? " Edit Category" : " Add New Category"}
          </h2>
        </div>
        <CategoryForm
          key={editingCategory?.id || "new"}
          editing={Boolean(editingCategory)}
          initial={editingCategory || blank}
          categories={categories}
          onSubmit={editingCategory ? edit : add}
          onCancel={editingCategory ? () => setEditingCategory(null) : undefined}
        />
      </section>

      <section className="Category__card">
        <div className="Category__head">
          <h2>Categories List</h2>
          <div className="Category__tools">
            <label className="Category__searchBox">
              <Icon name="search" />
              <input type="search" className="Category__search" placeholder="Search categories..." aria-label="Search categories"
                value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            </label>
            <CategorySelect label="Filter by status" icon="filter" variant="head" value={filter}
              onChange={(v) => { setFilter(v); setPage(1); }}
              options={["All", "Active", "Inactive"].map((v) => ({
                value: v,
                label: `${v === "All" ? "All status" : v} (${categories.filter((c) => v === "All" || c.status === v).length})`,
              }))} />
          </div>
        </div>

        <table className="Category__table">
          <thead>
            <tr>
              {["#", "Image", "Category Name", "Slug", "Description", "Status", "Total News", "Actions"].map((h) => <th key={h}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((c, i) => (
              <tr key={c.id}>
                <td data-label="#">{start + i + 1}</td>
                <td data-label="Image"><Thumb item={c} /></td>
                <td data-label="Name"><strong>{c.name}</strong></td>
                <td data-label="Slug">{c.slug}</td>
                <td data-label="Description"><span className="Category__desc">{plain(c.description) || "—"}</span></td>
                <td data-label="Status">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={c.status === "Active"}
                    aria-label={`Toggle ${c.name} status`}
                    disabled={togglingId === c.id}
                    className={`Category__toggle Category__toggle--${c.status}`}
                    onClick={() => toggleStatus(c)}
                  >
                    <span className="Category__toggleTrack" aria-hidden="true">
                      <span className="Category__toggleThumb" />
                    </span>
                    <span className="Category__toggleText">{c.status}</span>
                  </button>
                </td>
                <td data-label="Total News">{c.total}</td>
                <td data-label="Actions">
                  <span className="Category__actions">
                    {["view", "edit", "delete"].map((type) => (
                      <button key={type} type="button" title={type} aria-label={`${type} ${c.name}`}
                        className={`Category__action Category__action--${type}`}
                        onClick={() => (type === "edit" ? startEdit(c) : setPopup({ type, item: c }))}>
                        <Icon name={type} />
                      </button>
                    ))}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="Category__empty">No categories found. Try another search or filter.</p>}

        <div className="Category__footer">
          <span>Showing {found.length ? start + 1 : 0} to {start + rows.length} of {found.length} categories</span>
          <nav className="Category__pagination" aria-label="Pagination">
            {pageButton("«", 1, "First page")}
            {pageButton("‹", Math.max(1, current - 1), "Previous page")}
            {numbers.map((n) => pageButton(n, n, `Page ${n}`))}
            {pageButton("›", Math.min(pages, current + 1), "Next page")}
            {pageButton("»", pages, "Last page")}
            <CategorySelect label="Rows per page" up value={perPage}
              onChange={(n) => { setPerPage(n); setPage(1); }}
              options={[5, 10, 20].map((n) => ({ value: n, label: `${n} / page` }))} />
          </nav>
        </div>
      </section>

      {popup?.type === "view" && (
        <CategoryModal title="Category Details" onClose={() => setPopup(null)}>
          <div className="Category__view">
            <Thumb item={item} />
            <h4>{item.name}</h4>
            <p>/{item.slug} • {item.status} • {item.total} news</p>
            <div dangerouslySetInnerHTML={{ __html: clean(item.description) }} />
          </div>
        </CategoryModal>
      )}

      {popup?.type === "delete" && (
        <CategoryModal title="Delete Category" onClose={() => setPopup(null)}>
          <p className="Category__confirm">Delete <strong>{item.name}</strong>? This cannot be undone.</p>
          <div className="Category__buttons">
            <button type="button" className="Category__btn Category__btn--primary" onClick={() => remove(item)}>
              Delete Category
            </button>
            <button type="button" className="Category__btn" onClick={() => setPopup(null)}>Cancel</button>
          </div>
        </CategoryModal>
      )}

      {toast && <div className="Category__toast" role="status">✓ {toast}</div>}
    </div>
  );
};

export default Category;