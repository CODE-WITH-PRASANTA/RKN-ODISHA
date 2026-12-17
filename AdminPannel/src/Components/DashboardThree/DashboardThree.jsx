import React, { useEffect, useState } from "react";
import "./DashboardThree.css";

/* Sample data: replace with your API data. Add `image: "url"` to show a photo. */
const sampleArticles = [
  { id: 1, title: "Odisha’s Development Journey Continues...", time: "2 hours ago", status: "Published" },
  { id: 2, title: "New Policies for a Better Odisha", time: "4 hours ago", status: "Published" },
  { id: 3, title: "Youth Empowerment in Odisha", time: "5 hours ago", status: "Published" },
  { id: 4, title: "Tourism Growth Along the Puri Coast", time: "8 hours ago", status: "Draft" },
];

const sampleActivities = [
  { id: 1, text: "New article “Odisha’s Development Journey Continues...” published", time: "2 hours ago" },
  { id: 2, text: "Category “Technology” updated", time: "3 hours ago" },
  { id: 3, text: "New user registered: rahul123", time: "4 hours ago" },
  { id: 4, text: "3 images uploaded to Media Library", time: "6 hours ago" },
];

const DashboardThreeHeader = ({ title, icon, expanded, onViewAll }) => (
  <header className="DashboardThree__header">
    <span className="DashboardThree__headerIcon" aria-hidden="true">
      <svg viewBox="0 0 24 24"><path d={icon} /></svg>
    </span>
    <h2 className="DashboardThree__title">{title}</h2>
    <button type="button" className="DashboardThree__viewAll" onClick={onViewAll}>
      {expanded ? "Show less" : "View All →"}
    </button>
  </header>
);

const DashboardThree = ({
  articles = sampleArticles,
  activities = sampleActivities,
  onViewAll,
  onArticleAction = () => {},
}) => {
  const [items, setItems] = useState(articles);
  const [openMenu, setOpenMenu] = useState(null);
  const [expanded, setExpanded] = useState({ articles: false, activity: false });

  useEffect(() => setItems(articles), [articles]);

  /* close the ⋮ menu on outside click or Escape */
  useEffect(() => {
    if (openMenu === null) return;
    const onPointer = (e) => !e.target.closest(".DashboardThree__menuWrap") && setOpenMenu(null);
    const onKey = (e) => e.key === "Escape" && setOpenMenu(null);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [openMenu]);

  const viewAll = (section) =>
    onViewAll ? onViewAll(section) : setExpanded((s) => ({ ...s, [section]: !s[section] }));

  const runAction = (action, article) => {
    setOpenMenu(null);
    if (action === "delete") {
      if (!window.confirm(`Delete “${article.title}”?`)) return;
      setItems((list) => list.filter((a) => a.id !== article.id));
    }
    if (action === "toggle") {
      const status = article.status === "Published" ? "Draft" : "Published";
      setItems((list) => list.map((a) => (a.id === article.id ? { ...a, status } : a)));
    }
    onArticleAction(action, article);
  };

  return (
    <section className="DashboardThree">
      <div className="DashboardThree__grid">
        <article className="DashboardThree__card">
          <DashboardThreeHeader
            title="Recent Articles"
            icon="M6 3h8l4 4v14H6zM9 11h6M9 15h6"
            expanded={expanded.articles}
            onViewAll={() => viewAll("articles")}
          />

          {items.length === 0 && <p className="DashboardThree__empty">No articles yet. Add news to see it here.</p>}

          <ul className="DashboardThree__list">
            {items.slice(0, expanded.articles ? items.length : 3).map((a) => (
              <li key={a.id} className="DashboardThree__article">
                {a.image ? (
                  <img className="DashboardThree__thumb" src={a.image} alt="" loading="lazy" />
                ) : (
                  <span className="DashboardThree__thumb" aria-hidden="true">{a.title.charAt(0)}</span>
                )}

                <div className="DashboardThree__info">
                  <h3 className="DashboardThree__name" title={a.title}>{a.title}</h3>
                  <p className="DashboardThree__meta">{a.status} • {a.time}</p>
                </div>

                <span className={`DashboardThree__badge DashboardThree__badge--${a.status.toLowerCase()}`}>
                  {a.status}
                </span>

                <div className="DashboardThree__menuWrap">
                  <button
                    type="button"
                    className="DashboardThree__more"
                    aria-label={`Options for ${a.title}`}
                    aria-expanded={openMenu === a.id}
                    onClick={() => setOpenMenu(openMenu === a.id ? null : a.id)}
                  >
                    ⋮
                  </button>
                  {openMenu === a.id && (
                    <div className="DashboardThree__menu">
                      <button type="button" onClick={() => runAction("view", a)}>View</button>
                      <button type="button" onClick={() => runAction("edit", a)}>Edit</button>
                      <button type="button" onClick={() => runAction("toggle", a)}>
                        {a.status === "Published" ? "Unpublish" : "Publish"}
                      </button>
                      <button type="button" className="DashboardThree__delete" onClick={() => runAction("delete", a)}>
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </article>

        <article className="DashboardThree__card">
          <DashboardThreeHeader
            title="Latest Activity"
            icon="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2"
            expanded={expanded.activity}
            onViewAll={() => viewAll("activity")}
          />

          {activities.length === 0 && <p className="DashboardThree__empty">No activity yet.</p>}

          <ol className="DashboardThree__timeline">
            {activities.slice(0, expanded.activity ? activities.length : 3).map((item) => (
              <li key={item.id} className="DashboardThree__event">
                <p className="DashboardThree__eventText">{item.text}</p>
                <span className="DashboardThree__meta">{item.time}</span>
              </li>
            ))}
          </ol>
        </article>
      </div>
    </section>
  );
};

export default DashboardThree;