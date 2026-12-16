import React, { useState } from "react";
import "./AnalysisThree.css";

// Dummy data
const CATEGORIES = [
  { id: 1, name: "Technology", percent: 38.2, image: "https://picsum.photos/seed/tech-desk/80/80" },
  { id: 2, name: "Business", percent: 28.5, image: "https://picsum.photos/seed/business-hand/80/80" },
  { id: 3, name: "Sports", percent: 19.7, image: "https://picsum.photos/seed/sports-ball/80/80" },
  { id: 4, name: "Entertainment", percent: 13.6, image: "https://picsum.photos/seed/cinema-clap/80/80" }
];

const ACTIVITIES = [
  { id: 1, type: "article", title: "New article published", detail: "Tech Trends in 2026", time: "2 hours ago" },
  { id: 2, type: "comment", title: "New comment", detail: "Great article!", time: "3 hours ago" },
  { id: 3, type: "user", title: "New user registered", detail: "Rohit Kumar", time: "4 hours ago" }
];

const PAGES = [
  { id: 1, icon: "home", name: "Home", views: "45,230", bounce: "42.5%" },
  { id: 2, icon: "news", name: "News", views: "32,160", bounce: "47.8%" },
  { id: 3, icon: "grid", name: "Categories", views: "28,750", bounce: "50.1%" },
  { id: 4, icon: "info", name: "About Us", views: "18,920", bounce: "44.3%" }
];

// Icons
const paths = {
  trophy: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a2 2 0 0 0 2 4M16 6h3a2 2 0 0 1-2 4M12 13v4M9 20h6M10 17h4",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  chart: "M6 20V11M12 20V5M18 20v-7",
  arrow: "M5 12h14M13 6l6 6-6 6",
  doc: "M7 3h7l4 4v14H7zM10 12h5M10 16h5",
  chat: "M4 5h16v11H9l-5 4z",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M5 21c0-4 3-6 7-6s7 2 7 6",
  home: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  news: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v5M12 8h.01"
};

const solid = ["home", "news", "grid", "info"];

const Icon = ({ name }) => (
  <svg
    className={`AnalysisThree__icon ${
      solid.includes(name) ? "AnalysisThree__icon--solid" : ""
    }`}
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d={paths[name]} />
  </svg>
);

// Category thumbnail with fallback
const Thumb = ({ item }) => {
  const [failed, setFailed] = useState(false);

  return failed ? (
    <span
      className="AnalysisThree__thumb AnalysisThree__thumb--fallback"
      aria-hidden="true"
    >
      {item.name.charAt(0)}
    </span>
  ) : (
    <img
      className="AnalysisThree__thumb"
      src={item.image}
      alt={item.name}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};

const AnalysisThree = () => {
  return (
    <section className="AnalysisThree" aria-label="Analytics overview">
      <div className="AnalysisThree__grid">

        {/* Top Categories */}
        <article className="AnalysisThree__card">
          <header className="AnalysisThree__head">
            <h3 className="AnalysisThree__title">
              <Icon name="trophy" />
              Top Categories
            </h3>
          </header>

          <ul className="AnalysisThree__list">
            {CATEGORIES.map((item) => (
              <li key={item.id} className="AnalysisThree__category">
                <Thumb item={item} />

                <span className="AnalysisThree__categoryName">
                  {item.name}
                </span>

                <span
                  className="AnalysisThree__bar"
                  role="progressbar"
                  aria-valuenow={item.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${item.name} share`}
                >
                  <span
                    className="AnalysisThree__barFill"
                    style={{ width: `${item.percent}%` }}
                  />
                </span>

                <strong className="AnalysisThree__percent">
                  {item.percent}%
                </strong>
              </li>
            ))}
          </ul>
        </article>

        {/* Recent Activity */}
        <article className="AnalysisThree__card">
          <header className="AnalysisThree__head">
            <h3 className="AnalysisThree__title">
              <Icon name="bolt" />
              Recent Activity
            </h3>

            <button type="button" className="AnalysisThree__viewAll">
              View All
              <Icon name="arrow" />
            </button>
          </header>

          <ul className="AnalysisThree__list">
            {ACTIVITIES.map((item) => (
              <li key={item.id} className="AnalysisThree__activity">
                <span
                  className={`AnalysisThree__avatar AnalysisThree__avatar--${item.type}`}
                >
                  <Icon
                    name={
                      item.type === "article"
                        ? "doc"
                        : item.type === "comment"
                        ? "chat"
                        : "user"
                    }
                  />
                </span>

                <div className="AnalysisThree__activityText">
                  <strong>{item.title}</strong>
                  <span>{item.detail}</span>
                </div>

                <time className="AnalysisThree__time">{item.time}</time>
              </li>
            ))}
          </ul>
        </article>

        {/* Top Pages */}
        <article className="AnalysisThree__card">
          <header className="AnalysisThree__head">
            <h3 className="AnalysisThree__title">
              <Icon name="chart" />
              Top Pages
            </h3>
          </header>

          <div className="AnalysisThree__tableWrap">
            <table className="AnalysisThree__table">
              <thead>
                <tr>
                  <th>Page</th>
                  <th>Views</th>
                  <th>Bounce Rate</th>
                </tr>
              </thead>

              <tbody>
                {PAGES.map((item) => (
                  <tr key={item.id}>
                    <td data-label="Page">
                      <span className="AnalysisThree__page">
                        <span
                          className={`AnalysisThree__pageIcon AnalysisThree__pageIcon--${item.icon}`}
                        >
                          <Icon name={item.icon} />
                        </span>
                        {item.name}
                      </span>
                    </td>
                    <td data-label="Views">{item.views}</td>
                    <td data-label="Bounce Rate">{item.bounce}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

      </div>
    </section>
  );
};

export default AnalysisThree;