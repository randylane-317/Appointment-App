"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, ArrowRight, Scissors } from "lucide-react";
import { useRouter } from "next/navigation";

const ROTATING_WORDS = ["salons.", "barbershops.", "studios.", "spas.", "artists."];

export function HomeHero() {
  const [wordIndex, setWordIndex] = useState(0);
  const [fading, setFading] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const interval = setInterval(() => {
      setFading(true);
      setTimeout(() => {
        setWordIndex((i) => (i + 1) % ROTATING_WORDS.length);
        setFading(false);
      }, 400);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    else router.push("/search");
  };

  return (
    <section className="hero-section relative overflow-hidden">
      {/* Grain overlay */}
      <div className="grain-overlay" aria-hidden />

      {/* Geometric accent blob */}
      <div className="hero-blob" aria-hidden />
      <div className="hero-blob-2" aria-hidden />

      <div className="hero-inner">
        {/* Left — typography */}
        <div className="hero-copy">
          <div className="eyebrow-tag">
            <span className="eyebrow-dot" />
            Book instantly · No waitlists
          </div>

          <h1 className="hero-headline">
            <span className="hero-line-1">Your next</span>
            <span className="hero-line-2">great appointment</span>
            <span className="hero-line-3">
              at the best{" "}
              <span
                className="rotating-word"
                style={{ opacity: fading ? 0 : 1 }}
              >
                {ROTATING_WORDS[wordIndex]}
              </span>
            </span>
          </h1>

          <p className="hero-subtext">
            Real-time availability. Instant confirmation.
            No phone calls needed.
          </p>

          {/* Search */}
          <form onSubmit={handleSearch} className="hero-search">
            <div className="search-icon-wrap">
              <Search size={18} />
            </div>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, city, or service…"
              className="search-input"
            />
            <button type="submit" className="search-btn">
              <span>Search</span>
              <ArrowRight size={15} />
            </button>
          </form>

          {/* Stats strip */}
          <div className="hero-stats">
            {[
              ["500+", "businesses"],
              ["12k+", "bookings made"],
              ["4.9", "avg rating"],
            ].map(([num, label]) => (
              <div key={label} className="stat-item">
                <span className="stat-num">{num}</span>
                <span className="stat-label">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right — decorative card stack */}
        <div className="hero-visual" aria-hidden>
          <div className="card-stack">
            <div className="stack-card stack-card-back">
              <div className="stack-card-inner">
                <div className="stack-dot" />
                <span className="stack-time">11:30</span>
                <span className="stack-name">Marcus B.</span>
              </div>
            </div>
            <div className="stack-card stack-card-mid">
              <div className="stack-card-inner">
                <div className="stack-dot confirmed" />
                <span className="stack-time">2:00</span>
                <span className="stack-name">Jordan W.</span>
              </div>
            </div>
            <div className="stack-card stack-card-front">
              <div className="stack-card-img">
                <Scissors className="size-10 text-[#b8a898]" />
              </div>
              <div className="stack-card-body">
                <p className="stack-card-title">Classic Cut & Style</p>
                <p className="stack-card-sub">Today · 3:30 PM</p>
                <div className="stack-card-badge">Confirmed</div>
              </div>
            </div>
          </div>

          {/* Floating accent text */}
          <div className="floating-label">
            Book in under 60 seconds
          </div>
        </div>
      </div>

      <style suppressHydrationWarning>{`
        .hero-section {
          background: #FAF6F1;
          min-height: 88vh;
          display: flex;
          align-items: center;
          padding: 80px 0 60px;
          position: relative;
        }

        .grain-overlay {
          position: absolute;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E");
          pointer-events: none;
          opacity: 0.4;
          z-index: 0;
        }

        .hero-blob {
          position: absolute;
          width: 600px;
          height: 600px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(212,121,42,0.12) 0%, transparent 70%);
          top: -100px;
          right: -100px;
          pointer-events: none;
          z-index: 0;
        }

        .hero-blob-2 {
          position: absolute;
          width: 400px;
          height: 400px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(142,158,136,0.1) 0%, transparent 70%);
          bottom: -50px;
          left: 20%;
          pointer-events: none;
          z-index: 0;
        }

        .hero-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 32px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 64px;
          align-items: center;
          position: relative;
          z-index: 1;
          width: 100%;
        }

        .hero-copy {
          animation: heroFadeUp 0.8s ease both;
        }

        .eyebrow-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #7a6a5a;
          background: rgba(28,20,16,0.06);
          border: 1px solid rgba(28,20,16,0.08);
          border-radius: 100px;
          padding: 6px 14px;
          margin-bottom: 28px;
        }

        .eyebrow-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #D4792A;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.3); }
        }

        .hero-headline {
          font-family: var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif;
          font-weight: 600;
          color: #1C1410;
          line-height: 1.05;
          margin: 0 0 24px;
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .hero-line-1 {
          font-size: clamp(48px, 5vw, 72px);
          font-style: italic;
          font-weight: 400;
          color: #5a4a3a;
          animation: heroFadeUp 0.8s 0.1s ease both;
          opacity: 0;
        }

        .hero-line-2 {
          font-size: clamp(52px, 5.5vw, 80px);
          font-weight: 700;
          color: #1C1410;
          animation: heroFadeUp 0.8s 0.2s ease both;
          opacity: 0;
        }

        .hero-line-3 {
          font-size: clamp(42px, 4.5vw, 64px);
          font-weight: 400;
          font-style: italic;
          color: #5a4a3a;
          animation: heroFadeUp 0.8s 0.3s ease both;
          opacity: 0;
          display: flex;
          align-items: baseline;
          flex-wrap: wrap;
          gap: 0 10px;
        }

        .rotating-word {
          color: #D4792A;
          font-weight: 700;
          font-style: italic;
          transition: opacity 0.4s ease;
          display: inline-block;
          min-width: 220px;
        }

        .hero-subtext {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 16px;
          color: #8a7a6a;
          line-height: 1.6;
          margin: 0 0 32px;
          animation: heroFadeUp 0.8s 0.4s ease both;
          opacity: 0;
        }

        .hero-search {
          display: flex;
          align-items: center;
          background: #fff;
          border: 1.5px solid rgba(28,20,16,0.12);
          border-radius: 16px;
          padding: 6px 6px 6px 16px;
          gap: 12px;
          box-shadow: 0 4px 24px rgba(28,20,16,0.07), 0 1px 4px rgba(28,20,16,0.04);
          transition: box-shadow 0.2s, border-color 0.2s;
          animation: heroFadeUp 0.8s 0.5s ease both;
          opacity: 0;
          max-width: 520px;
        }

        .hero-search:focus-within {
          border-color: #D4792A;
          box-shadow: 0 4px 24px rgba(212,121,42,0.12), 0 0 0 4px rgba(212,121,42,0.08);
        }

        .search-icon-wrap {
          color: #B8A898;
          flex-shrink: 0;
          display: flex;
          align-items: center;
        }

        .search-input {
          flex: 1;
          border: none;
          outline: none;
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 15px;
          color: #1C1410;
          background: transparent;
          padding: 6px 0;
        }

        .search-input::placeholder {
          color: #B8A898;
        }

        .search-btn {
          display: flex;
          align-items: center;
          gap: 7px;
          background: #1C1410;
          color: #FAF6F1;
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 14px;
          font-weight: 500;
          padding: 11px 20px;
          border-radius: 11px;
          border: none;
          cursor: pointer;
          transition: background 0.2s, transform 0.15s;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .search-btn:hover {
          background: #D4792A;
          transform: translateY(-1px);
        }

        .hero-stats {
          display: flex;
          gap: 32px;
          margin-top: 32px;
          animation: heroFadeUp 0.8s 0.6s ease both;
          opacity: 0;
        }

        .stat-item {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .stat-num {
          font-family: var(--font-cormorant, 'Cormorant Garamond'), serif;
          font-size: 26px;
          font-weight: 700;
          color: #1C1410;
          line-height: 1;
        }

        .stat-label {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 11px;
          font-weight: 500;
          color: #9a8a7a;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        /* --- Card Stack Visual --- */
        .hero-visual {
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
          animation: heroFadeUp 0.9s 0.3s ease both;
          opacity: 0;
        }

        .card-stack {
          position: relative;
          width: 280px;
          height: 320px;
        }

        .stack-card {
          position: absolute;
          border-radius: 20px;
          background: white;
          box-shadow: 0 8px 40px rgba(28,20,16,0.12), 0 2px 8px rgba(28,20,16,0.06);
        }

        .stack-card-back {
          width: 240px;
          height: 80px;
          top: 20px;
          left: 50%;
          transform: translateX(-50%) rotate(-6deg);
          background: #f0ede8;
          display: flex;
          align-items: center;
          padding: 0 20px;
          z-index: 1;
        }

        .stack-card-mid {
          width: 255px;
          height: 80px;
          top: 40px;
          left: 50%;
          transform: translateX(-50%) rotate(-2deg);
          background: #fdf9f4;
          display: flex;
          align-items: center;
          padding: 0 20px;
          z-index: 2;
        }

        .stack-card-front {
          width: 280px;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          background: white;
          border-radius: 24px;
          overflow: hidden;
          z-index: 3;
          animation: cardFloat 4s ease-in-out infinite;
        }

        @keyframes cardFloat {
          0%, 100% { transform: translateX(-50%) translateY(0px); }
          50% { transform: translateX(-50%) translateY(-8px); }
        }

        .stack-card-inner {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .stack-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #D4B896;
          flex-shrink: 0;
        }

        .stack-dot.confirmed {
          background: #6BAE8A;
        }

        .stack-time {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #5a4a3a;
          flex-shrink: 0;
          width: 38px;
        }

        .stack-name {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 13px;
          color: #8a7a6a;
        }

        .stack-card-img {
          height: 140px;
          background: linear-gradient(135deg, #2a1f1a 0%, #4a3328 50%, #1C1410 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 52px;
        }

        .stack-card-body {
          padding: 18px 20px 20px;
        }

        .stack-card-title {
          font-family: var(--font-cormorant, 'Cormorant Garamond'), serif;
          font-size: 18px;
          font-weight: 700;
          color: #1C1410;
          margin: 0 0 4px;
        }

        .stack-card-sub {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 13px;
          color: #9a8a7a;
          margin: 0 0 12px;
        }

        .stack-card-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: #EBF5EE;
          color: #3a8a5a;
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 11px;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 100px;
          letter-spacing: 0.03em;
        }

        .floating-label {
          position: absolute;
          top: 0;
          right: -20px;
          background: #1C1410;
          color: #FAF6F1;
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 11px;
          font-weight: 500;
          padding: 8px 14px;
          border-radius: 100px;
          letter-spacing: 0.04em;
          white-space: nowrap;
          animation: floatLabel 3s ease-in-out infinite;
        }

        @keyframes floatLabel {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        @keyframes heroFadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 900px) {
          .hero-inner {
            grid-template-columns: 1fr;
            gap: 48px;
            text-align: center;
          }
          .hero-visual {
            order: -1;
            height: 280px;
          }
          .card-stack {
            transform: scale(0.85);
          }
          .floating-label {
            right: 0;
          }
          .hero-stats {
            justify-content: center;
          }
          .hero-search {
            max-width: 100%;
          }
          .hero-line-3 {
            justify-content: center;
          }
          .rotating-word {
            min-width: unset;
          }
          .eyebrow-tag {
            margin: 0 auto 28px;
          }
          .hero-headline {
            align-items: center;
          }
        }

        @media (max-width: 480px) {
          .hero-section {
            padding: 40px 0 60px;
            min-height: auto;
          }
          .search-btn span {
            display: none;
          }
          .hero-stats {
            gap: 20px;
          }
        }
      `}</style>
    </section>
  );
}
