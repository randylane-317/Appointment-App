"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, Globe, Clock, Scissors, Palette, Sparkles, Leaf, Gem, Star, AtSign } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { StarRating } from "@/components/ui/star-rating";
import { formatPrice, formatDuration, formatDate, formatTime, getCategoryLabel, DAY_NAMES } from "@/lib/utils";
import type { Business, Service, Staff, BusinessHours } from "@/types";

const CATEGORY_ICON: Record<string, React.ReactNode> = {
  barbershop: <Scissors className="size-7 text-[#b8a898]" />,
  tattoo: <Palette className="size-7 text-[#b8a898]" />,
  salon: <Sparkles className="size-7 text-[#b8a898]" />,
  spa: <Leaf className="size-7 text-[#b8a898]" />,
  nail_salon: <Gem className="size-7 text-[#b8a898]" />,
};

interface Props {
  business: Business;
  services: Service[];
  staff: Staff[];
  hours: BusinessHours[];
  reviews: any[];
  photos: any[];
}

export function BusinessProfile({ business: b, services, staff, hours, reviews }: Props) {
  const todayIndex = new Date().getDay();
  const todayHours = hours.find((h) => h.day_of_week === todayIndex);

  return (
    <div className="bp-root">
      {/* ─── Cover ────────────────────────────────────────────── */}
      <div className="bp-cover">
        {b.cover_image_url ? (
          <Image src={b.cover_image_url} alt={b.name} fill className="object-cover" priority />
        ) : (
          <div className="bp-cover-fallback" />
        )}
        <div className="bp-cover-overlay" />

        {/* top-left meta */}
        <div className="bp-cover-meta">
          <span className="bp-cover-category">{getCategoryLabel(b.category)}</span>
          {b.average_rating != null && (
            <span className="bp-cover-rating">
              <Star className="inline size-3.5 fill-[#D4792A] text-[#D4792A] mr-1" />
              {b.average_rating.toFixed(1)}
              {b.total_reviews > 0 && <span className="bp-cover-reviews"> ({b.total_reviews})</span>}
            </span>
          )}
        </div>

        {/* business name bleeds out of cover */}
        <h1 className="bp-cover-name">{b.name}</h1>
      </div>

      {/* ─── Info bar ─────────────────────────────────────────── */}
      <div className="bp-info-bar">
        <div className="bp-info-inner">
          <div className="bp-logo-wrap">
            {b.logo_url ? (
              <Image src={b.logo_url} alt={b.name} fill className="object-cover" />
            ) : (
              <span className="bp-logo-emoji">{CATEGORY_ICON[b.category] ?? <Scissors className="size-7 text-[#b8a898]" />}</span>
            )}
          </div>

          <div className="bp-info-text">
            {b.city && (
              <span className="bp-info-location">
                <MapPin size={13} />
                {b.address ? `${b.address}, ` : ""}{b.city}{b.state ? `, ${b.state}` : ""}
              </span>
            )}
            {todayHours && (
              <span className="bp-info-hours">
                <Clock size={13} />
                {todayHours.is_closed
                  ? "Closed today"
                  : `Open ${formatTime(todayHours.open_time!)} – ${formatTime(todayHours.close_time!)}`}
              </span>
            )}
          </div>

          <Link href={`/booking/${b.id}`} className="bp-book-btn bp-book-btn-top">
            Book appointment
          </Link>
        </div>
      </div>

      {/* ─── Main content + sidebar ───────────────────────────── */}
      <div className="bp-layout">
        {/* LEFT COLUMN */}
        <main className="bp-main">
          {/* About */}
          {b.description && (
            <section className="bp-section">
              <h2 className="bp-section-heading">About</h2>
              <p className="bp-about-text">{b.description}</p>
            </section>
          )}

          {/* Services */}
          {services.length > 0 && (
            <section className="bp-section">
              <h2 className="bp-section-heading">Services</h2>
              <ul className="bp-services-list">
                {services.map((s) => (
                  <li key={s.id} className="bp-service-row">
                    <div className="bp-service-left">
                      <span className="bp-service-name">{s.name}</span>
                      {s.description && <span className="bp-service-desc">{s.description}</span>}
                      <span className="bp-service-duration">{formatDuration(s.duration)}</span>
                    </div>
                    <div className="bp-service-right">
                      <span className="bp-service-price">{formatPrice(s.price)}</span>
                      <Link href={`/booking/${b.id}?service=${s.id}`} className="bp-service-book">
                        Book
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Team */}
          {staff.length > 0 && (
            <section className="bp-section bp-team-section">
              <h2 className="bp-section-heading">Our team</h2>
              <div className="bp-team-scroll">
                {staff.map((member) => (
                  <Link key={member.id} href={`/booking/${b.id}?staff=${member.id}`} className="bp-team-card">
                    <div className="bp-team-avatar-wrap">
                      <Avatar src={member.avatar_url} name={member.name} size="lg" />
                    </div>
                    <span className="bp-team-name">{member.name}</span>
                    {member.title && <span className="bp-team-title">{member.title}</span>}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Reviews */}
          <section className="bp-section">
            <h2 className="bp-section-heading">
              Reviews{b.total_reviews > 0 ? ` — ${b.total_reviews}` : ""}
            </h2>
            {reviews.length > 0 ? (
              <div className="bp-reviews-list">
                {reviews.map((review) => (
                  <div key={review.id} className="bp-review">
                    <div className="bp-review-header">
                      <Avatar
                        src={review.client?.avatar_url}
                        name={review.client?.full_name || "User"}
                        size="sm"
                      />
                      <div className="bp-review-meta">
                        <span className="bp-reviewer-name">
                          {review.client?.full_name || "Anonymous"}
                        </span>
                        <span className="bp-review-date">{formatDate(review.created_at)}</span>
                      </div>
                      <div className="bp-review-stars">
                        <StarRating rating={review.rating} size="xs" />
                      </div>
                    </div>
                    {review.comment && (
                      <div className="bp-review-body">
                        <span className="bp-review-quote">&ldquo;</span>
                        <p className="bp-review-text">{review.comment}</p>
                      </div>
                    )}
                    {review.staff && (
                      <p className="bp-review-staff">Saw {review.staff.name}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="bp-no-reviews">No reviews yet — be the first to book!</p>
            )}
          </section>
        </main>

        {/* SIDEBAR */}
        <aside className="bp-sidebar">
          <div className="bp-sidebar-sticky">
            {/* Hours */}
            {hours.length > 0 && (
              <div className="bp-sidebar-card bp-hours-card">
                <h3 className="bp-sidebar-title">
                  <Clock size={15} />
                  Hours
                </h3>
                <ul className="bp-hours-list">
                  {hours.map((h) => {
                    const isToday = h.day_of_week === todayIndex;
                    return (
                      <li key={h.id} className={`bp-hours-row${isToday ? " bp-hours-today" : ""}`}>
                        <span className="bp-hours-day">{DAY_NAMES[h.day_of_week]}</span>
                        <span className="bp-hours-time">
                          {h.is_closed
                            ? "Closed"
                            : `${formatTime(h.open_time!)} – ${formatTime(h.close_time!)}`}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* Contact */}
            {(b.phone || b.website || b.instagram) && (
              <div className="bp-sidebar-card bp-contact-card">
                <h3 className="bp-sidebar-title">Contact</h3>
                <div className="bp-contact-list">
                  {b.phone && (
                    <a href={`tel:${b.phone}`} className="bp-contact-row">
                      <Phone size={14} />
                      {b.phone}
                    </a>
                  )}
                  {b.website && (
                    <a href={b.website} target="_blank" rel="noopener noreferrer" className="bp-contact-row">
                      <Globe size={14} />
                      {b.website.replace(/^https?:\/\//, "")}
                    </a>
                  )}
                  {b.instagram && (
                    <a
                      href={`https://instagram.com/${b.instagram}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bp-contact-row"
                    >
                      <AtSign size={14} />
                      @{b.instagram}
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* CTA */}
            <Link href={`/booking/${b.id}`} className="bp-book-btn bp-book-btn-sidebar">
              Book an appointment
            </Link>
            {b.requires_deposit && (
              <p className="bp-deposit-note">
                {b.deposit_percentage}% deposit required at booking
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile floating CTA */}
      <div className="bp-mobile-cta">
        <Link href={`/booking/${b.id}`} className="bp-book-btn bp-book-btn-mobile">
          Book an appointment
        </Link>
        {b.requires_deposit && (
          <p className="bp-mobile-deposit">{b.deposit_percentage}% deposit</p>
        )}
      </div>

      <style suppressHydrationWarning>{`
        /* ─── Root ─────────────────────────────────────────── */
        .bp-root {
          min-height: 100vh;
          background: #F8F5F0;
          padding-bottom: 100px;
        }

        /* ─── Cover ─────────────────────────────────────────── */
        .bp-cover {
          position: relative;
          height: 52vh;
          min-height: 280px;
          max-height: 480px;
          width: 100%;
          overflow: visible;
        }

        .bp-cover-fallback {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, #2a1f1a 0%, #3d2a1f 40%, #1C1410 100%);
        }

        .bp-cover-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to bottom,
            rgba(28,20,16,0.15) 0%,
            rgba(28,20,16,0.25) 40%,
            rgba(28,20,16,0.82) 100%
          );
        }

        .bp-cover-meta {
          position: absolute;
          top: 20px;
          left: 28px;
          display: flex;
          align-items: center;
          gap: 12px;
          z-index: 2;
        }

        .bp-cover-category {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.7);
          background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.2);
          padding: 4px 12px;
          border-radius: 100px;
          backdrop-filter: blur(8px);
        }

        .bp-cover-rating {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #D4792A;
        }

        .bp-cover-reviews {
          font-weight: 400;
          color: rgba(255,255,255,0.6);
        }

        /* Business name: overlaps cover bottom, sits in content */
        .bp-cover-name {
          position: absolute;
          bottom: -0.18em;
          left: 0;
          right: 0;
          padding: 0 28px;
          max-width: 1280px;
          margin: 0 auto;
          font-family: var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif;
          font-size: clamp(52px, 7vw, 100px);
          font-weight: 700;
          font-style: italic;
          line-height: 1;
          color: #fff;
          z-index: 3;
          pointer-events: none;
          text-shadow: 0 4px 32px rgba(0,0,0,0.5);
          /* Name bleeds into white content area below */
          -webkit-text-stroke: 0px;
        }

        /* ─── Info bar ──────────────────────────────────────── */
        .bp-info-bar {
          background: #fff;
          border-bottom: 1px solid rgba(28,20,16,0.08);
          position: relative;
          z-index: 4;
        }

        .bp-info-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 28px;
          display: flex;
          align-items: center;
          gap: 20px;
          /* Push down to make room for name bleed + logo */
          padding-top: 72px;
          padding-bottom: 20px;
        }

        .bp-logo-wrap {
          width: 88px;
          height: 88px;
          border-radius: 50%;
          border: 4px solid #fff;
          background: #f0ede8;
          overflow: hidden;
          flex-shrink: 0;
          position: relative;
          margin-top: -44px;
          box-shadow: 0 4px 20px rgba(28,20,16,0.14);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .bp-logo-emoji {
          font-size: 36px;
          line-height: 1;
        }

        .bp-info-text {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
          min-width: 0;
        }

        .bp-info-location,
        .bp-info-hours {
          display: flex;
          align-items: center;
          gap: 5px;
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 13px;
          color: #7a6a5a;
        }

        /* ─── Layout ────────────────────────────────────────── */
        .bp-layout {
          max-width: 1280px;
          margin: 0 auto;
          padding: 48px 28px 0;
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 48px;
          align-items: start;
        }

        /* ─── Sections ──────────────────────────────────────── */
        .bp-section {
          border-bottom: 1px solid rgba(28,20,16,0.07);
          padding-bottom: 48px;
          margin-bottom: 48px;
        }

        .bp-section:last-child {
          border-bottom: none;
          margin-bottom: 0;
          padding-bottom: 0;
        }

        .bp-section-heading {
          font-family: var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif;
          font-size: 32px;
          font-weight: 600;
          color: #1C1410;
          margin: 0 0 28px;
          letter-spacing: -0.01em;
        }

        /* ─── About ─────────────────────────────────────────── */
        .bp-about-text {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 16px;
          line-height: 1.75;
          color: #5a4a3a;
          max-width: 64ch;
        }

        /* ─── Services ──────────────────────────────────────── */
        .bp-services-list {
          list-style: none;
          margin: 0;
          padding: 0;
        }

        .bp-service-row {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 20px 0;
          border-bottom: 1px solid rgba(28,20,16,0.07);
          position: relative;
          transition: padding-left 0.2s ease;
        }

        .bp-service-row::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 0;
          background: #D4792A;
          border-radius: 0 2px 2px 0;
          transition: width 0.2s ease;
        }

        .bp-service-row:hover::before {
          width: 3px;
        }

        .bp-service-row:hover {
          padding-left: 12px;
        }

        .bp-service-left {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }

        .bp-service-name {
          font-family: var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif;
          font-size: 20px;
          font-weight: 600;
          color: #1C1410;
          line-height: 1.2;
        }

        .bp-service-desc {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 13px;
          color: #9a8a7a;
          line-height: 1.4;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .bp-service-duration {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 12px;
          color: #b8a898;
          font-weight: 500;
          margin-top: 2px;
        }

        .bp-service-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 8px;
          flex-shrink: 0;
        }

        .bp-service-price {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #1C1410;
        }

        .bp-service-book {
          display: inline-block;
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 12px;
          font-weight: 600;
          color: #D4792A;
          border: 1.5px solid #D4792A;
          border-radius: 100px;
          padding: 4px 14px;
          text-decoration: none;
          transition: background 0.15s, color 0.15s;
          white-space: nowrap;
        }

        .bp-service-book:hover {
          background: #D4792A;
          color: #fff;
        }

        /* ─── Team ──────────────────────────────────────────── */
        .bp-team-section {
          background: #1C1410;
          margin-left: -28px;
          margin-right: -48px;
          padding: 48px 28px;
          border-radius: 0;
          border-bottom: none;
          margin-bottom: 48px;
        }

        .bp-team-section .bp-section-heading {
          color: #F8F5F0;
        }

        .bp-team-scroll {
          display: flex;
          gap: 20px;
          overflow-x: auto;
          padding-bottom: 8px;
          scrollbar-width: none;
        }

        .bp-team-scroll::-webkit-scrollbar {
          display: none;
        }

        .bp-team-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
          text-decoration: none;
          padding: 4px;
          border-radius: 16px;
          transition: transform 0.2s ease;
          width: 100px;
        }

        .bp-team-card:hover {
          transform: translateY(-4px);
        }

        .bp-team-avatar-wrap {
          position: relative;
          width: 72px;
          height: 72px;
          border-radius: 50%;
          border: 2px solid rgba(212,121,42,0.4);
          padding: 2px;
          transition: border-color 0.2s;
        }

        .bp-team-card:hover .bp-team-avatar-wrap {
          border-color: #D4792A;
        }

        .bp-team-name {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #F8F5F0;
          text-align: center;
          line-height: 1.3;
        }

        .bp-team-title {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 11px;
          color: #8a7a6a;
          text-align: center;
          margin-top: -6px;
        }

        /* ─── Reviews ───────────────────────────────────────── */
        .bp-reviews-list {
          display: flex;
          flex-direction: column;
          gap: 32px;
        }

        .bp-review {
          padding-bottom: 32px;
          border-bottom: 1px solid rgba(28,20,16,0.07);
        }

        .bp-review:last-child {
          padding-bottom: 0;
          border-bottom: none;
        }

        .bp-review-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 14px;
        }

        .bp-review-meta {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 1px;
        }

        .bp-reviewer-name {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #1C1410;
        }

        .bp-review-date {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 12px;
          color: #b8a898;
        }

        .bp-review-stars {
          flex-shrink: 0;
        }

        .bp-review-body {
          position: relative;
          padding-left: 28px;
        }

        .bp-review-quote {
          position: absolute;
          left: -4px;
          top: -8px;
          font-family: var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif;
          font-size: 60px;
          font-weight: 700;
          color: #D4792A;
          line-height: 1;
          opacity: 0.7;
          pointer-events: none;
          user-select: none;
        }

        .bp-review-text {
          font-family: var(--font-cormorant, 'Cormorant Garamond'), Georgia, serif;
          font-size: 18px;
          font-style: italic;
          color: #3a2a1a;
          line-height: 1.65;
          margin: 0;
        }

        .bp-review-staff {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 12px;
          color: #b8a898;
          margin-top: 8px;
        }

        .bp-no-reviews {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 15px;
          color: #b8a898;
          font-style: italic;
        }

        /* ─── Sidebar ───────────────────────────────────────── */
        .bp-sidebar {
          position: relative;
        }

        .bp-sidebar-sticky {
          position: sticky;
          top: 80px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .bp-sidebar-card {
          border-radius: 20px;
          padding: 24px;
        }

        .bp-hours-card {
          background: #1C1410;
          color: #F8F5F0;
        }

        .bp-contact-card {
          background: #fff;
          border: 1px solid rgba(28,20,16,0.08);
        }

        .bp-sidebar-title {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #9a8a7a;
          margin: 0 0 16px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .bp-hours-card .bp-sidebar-title {
          color: #6a5a4a;
        }

        .bp-hours-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .bp-hours-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 13px;
        }

        .bp-hours-day {
          color: #8a7a6a;
        }

        .bp-hours-time {
          color: #d0c8be;
          font-weight: 500;
        }

        .bp-hours-today .bp-hours-day {
          color: #D4792A;
          font-weight: 600;
        }

        .bp-hours-today .bp-hours-time {
          color: #D4792A;
        }

        .bp-contact-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .bp-contact-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 13px;
          color: #5a4a3a;
          text-decoration: none;
          transition: color 0.15s;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .bp-contact-row:hover {
          color: #D4792A;
        }

        /* ─── Book button ───────────────────────────────────── */
        .bp-book-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          border-radius: 14px;
          transition: background 0.2s, transform 0.15s;
          cursor: pointer;
          white-space: nowrap;
        }

        .bp-book-btn-top {
          background: #D4792A;
          color: #fff;
          padding: 12px 24px;
          margin-left: auto;
          flex-shrink: 0;
        }

        .bp-book-btn-top:hover {
          background: #bf6820;
          transform: translateY(-1px);
        }

        .bp-book-btn-sidebar {
          background: #D4792A;
          color: #fff;
          padding: 15px 24px;
          width: 100%;
          border-radius: 16px;
        }

        .bp-book-btn-sidebar:hover {
          background: #bf6820;
          transform: translateY(-1px);
        }

        .bp-book-btn-mobile {
          background: #D4792A;
          color: #fff;
          padding: 15px 24px;
          width: 100%;
          border-radius: 16px;
        }

        .bp-book-btn-mobile:hover {
          background: #bf6820;
        }

        .bp-deposit-note {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 11px;
          color: #b8a898;
          text-align: center;
          margin: 0;
        }

        /* ─── Mobile floating CTA ───────────────────────────── */
        .bp-mobile-cta {
          display: none;
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 12px 20px 24px;
          background: linear-gradient(to top, #F8F5F0 60%, transparent);
          z-index: 50;
          flex-direction: column;
          gap: 4px;
        }

        .bp-mobile-deposit {
          font-family: var(--font-dm-sans, 'DM Sans'), sans-serif;
          font-size: 11px;
          color: #9a8a7a;
          text-align: center;
          margin: 0;
        }

        /* ─── Responsive ────────────────────────────────────── */
        @media (max-width: 1024px) {
          .bp-layout {
            grid-template-columns: 1fr;
          }

          .bp-sidebar {
            display: none;
          }

          .bp-mobile-cta {
            display: flex;
          }

          .bp-book-btn-top {
            display: none;
          }

          .bp-team-section {
            margin-right: -28px;
          }

          .bp-cover-name {
            font-size: clamp(40px, 9vw, 70px);
          }
        }

        @media (max-width: 640px) {
          .bp-cover {
            height: 42vh;
          }

          .bp-info-inner {
            padding-top: 56px;
            padding-bottom: 16px;
          }

          .bp-logo-wrap {
            width: 72px;
            height: 72px;
            margin-top: -36px;
          }

          .bp-layout {
            padding: 32px 20px 0;
          }

          .bp-team-section {
            margin-left: -20px;
            margin-right: -20px;
          }

          .bp-info-bar {
            /* info bar padding smaller */
          }

          .bp-info-inner {
            padding-left: 20px;
            padding-right: 20px;
          }

          .bp-cover-name {
            padding: 0 20px;
            font-size: clamp(36px, 10vw, 56px);
          }

          .bp-cover-meta {
            left: 20px;
          }
        }
      `}</style>
    </div>
  );
}
