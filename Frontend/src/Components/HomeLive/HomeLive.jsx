import React, { useState, useRef, useEffect } from 'react';
import './HomeLive.css';

import poster1 from '../../assets/newsletter.webp';
import poster2 from '../../assets/post-2.webp';
import poster3 from '../../assets/post-3.webp';

/* =========================================================
   Clean Self-Contained SVG Icons
   ========================================================= */

const CommentIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const PlayMiniIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="currentColor"
  >
    <polygon points="6 4 20 12 6 20 6 4" />
  </svg>
);

const VolumeOnIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
);

const VolumeOffIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="23" y1="9" x2="17" y2="15" />
    <line x1="17" y1="9" x2="23" y2="15" />
  </svg>
);

const HomeLive = () => {
  const liveStreams = [
    {
      id: 1,
      title: 'Balancing Work and Wellness: Tech Solutions...',
      author: 'Sarah Eddrissi',
      avatar: poster1,
      time: '1h ago',
      comments: 0,
      poster: poster1,
      videoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    },
    {
      id: 2,
      title: 'Business Agility the Digital Age: Leveraging AI and...',
      author: 'David Peterson',
      avatar: poster2,
      time: '3h ago',
      comments: 14,
      poster: poster2,
      videoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    },
    {
      id: 3,
      title: 'The Art of Baking: From Classic Bread to Artisan...',
      author: 'Nisi Nyung',
      avatar: poster3,
      time: '9d ago',
      comments: 112,
      poster: poster3,
      videoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    },
    {
      id: 4,
      title: 'AI-Powered Financial Planning: How Algorithms...',
      author: 'Anna Luis',
      avatar: poster1,
      time: '12d ago',
      comments: 27,
      poster: poster1,
      videoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    },
    {
      id: 5,
      title: 'Odisha Digital Desk: Smart Urban & Civic Updates',
      author: 'RKN Bureau',
      avatar: poster2,
      time: '15d ago',
      comments: 42,
      poster: poster2,
      videoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    },
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const mainVideoRef = useRef(null);
  const thumbVideoRefs = useRef([]);

  const currentStream = liveStreams[activeIndex];

  useEffect(() => {
    if (mainVideoRef.current) {
      mainVideoRef.current.load();
      mainVideoRef.current.play().catch(() => {});
    }

    // Ensure all right-side playlist videos keep running smoothly
    thumbVideoRefs.current.forEach((vid) => {
      if (vid) {
        vid.muted = true;
        vid.play().catch(() => {});
      }
    });
  }, [activeIndex]);

  const handleSelectStream = (index) => {
    setActiveIndex(index);
  };

  const handlePrevStream = () => {
    setActiveIndex((prev) =>
      prev === 0 ? liveStreams.length - 1 : prev - 1
    );
  };

  const handleNextStream = () => {
    setActiveIndex((prev) => (prev + 1) % liveStreams.length);
  };

  const toggleMute = () => {
    setIsMuted((prev) => !prev);
  };

  return (
    <section className="HomeLive" aria-label="Live Now Video Broadcasts">
      <div className="HomeLive-container">
        <div className="HomeLive-header">
          <span className="HomeLive-pulse-dot" aria-hidden="true" />
          <h2 className="HomeLive-heading">LIVE NOW</h2>
        </div>

        <div className="HomeLive-grid">
          {/* ================= LEFT: MAIN RUNNING VIDEO STAGE ================= */}
          <div className="HomeLive-stage-wrap">
            <div className="HomeLive-stage">
              <video
                ref={mainVideoRef}
                key={currentStream.id}
                src={currentStream.videoUrl}
                poster={currentStream.poster}
                className="HomeLive-video"
                autoPlay
                loop
                muted={isMuted}
                playsInline
                controls
              />

              <div className="HomeLive-scrim" />

              <button
                type="button"
                className="HomeLive-mute-btn"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              >
                {isMuted ? <VolumeOffIcon /> : <VolumeOnIcon />}
                <span>{isMuted ? 'Muted' : 'Sound On'}</span>
              </button>

              <div className="HomeLive-overlay">
                <h3 className="HomeLive-title">{currentStream.title}</h3>

                <div className="HomeLive-meta-row">
                  <div className="HomeLive-meta-left">
                    <div className="HomeLive-author">
                      <img
                        src={currentStream.avatar}
                        alt={currentStream.author}
                        className="HomeLive-avatar"
                      />
                      <span>{currentStream.author}</span>
                    </div>
                    <span className="HomeLive-time">{currentStream.time}</span>
                    <span className="HomeLive-comments">
                      <CommentIcon />
                      <span>{currentStream.comments}</span>
                    </span>
                  </div>

                  <div
                    className="HomeLive-dots"
                    role="tablist"
                    aria-label="Select live broadcast"
                  >
                    {liveStreams.map((stream, idx) => (
                      <button
                        key={stream.id}
                        type="button"
                        className={`HomeLive-dot ${
                          idx === activeIndex ? 'is-active' : ''
                        }`}
                        onClick={() => handleSelectStream(idx)}
                        aria-label={`Play ${stream.title}`}
                        aria-selected={idx === activeIndex}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ================= RIGHT: SIMPLE RUNNING VIDEO PLAYLIST ================= */}
          <aside className="HomeLive-playlist" aria-label="Live broadcast queue">
            <button
              type="button"
              className="HomeLive-nav-btn HomeLive-prev-btn"
              onClick={handlePrevStream}
            >
              Prev
            </button>

            <div className="HomeLive-list">
              {liveStreams.map((stream, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={stream.id}
                    type="button"
                    className={`HomeLive-item ${isSelected ? 'is-active' : ''}`}
                    onClick={() => handleSelectStream(idx)}
                  >
                    <div className="HomeLive-thumb-stage">
                      <video
                        ref={(el) => {
                          thumbVideoRefs.current[idx] = el;
                        }}
                        src={stream.videoUrl}
                        poster={stream.poster}
                        className="HomeLive-thumb-video"
                        autoPlay
                        loop
                        muted
                        playsInline
                      />
                      <span className="HomeLive-play-badge" aria-hidden="true">
                        <PlayMiniIcon />
                      </span>
                    </div>

                    <div className="HomeLive-item-info">
                      <h4 className="HomeLive-item-title">{stream.title}</h4>
                      <span className="HomeLive-item-sub">
                        {isSelected ? 'Now Playing' : stream.time}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="HomeLive-nav-btn HomeLive-next-btn"
              onClick={handleNextStream}
            >
              Next
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default HomeLive;