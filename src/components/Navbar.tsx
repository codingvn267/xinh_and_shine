"use client";
import Link from "next/link";
import { useState } from "react";
import { SignInButton, SignUpButton, UserButton, Show } from "@clerk/nextjs";
import { useLang } from "./LangProvider";

export default function Navbar() {
  const { lang, t, toggle } = useLang();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: "/", label: t.navHome },
    { href: "/services", label: t.navServices },
    { href: "/booking", label: t.navBooking },
    { href: "/gallery", label: t.navGallery },
    { href: "/about", label: t.navAbout },
    { href: "/blog", label: t.navBlog },
    { href: "/contact", label: t.navContact },
  ];

  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <Link href="/" className="brand">Xinh &amp; Shine Hair Lab</Link>

        <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="nav-link"
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="topbar-actions">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="btn btn-outline btn-sm">Sign In</button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="btn btn-primary btn-sm">Sign Up</button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            <UserButton />
          </Show>

          <button
            className="lang-switch"
            aria-label="Switch language"
            onClick={toggle}
          >
            <span className="lang-pill">{lang.toUpperCase()}</span>
            <span className="lang-pill muted">
              {lang === "en" ? "VI" : "EN"}
            </span>
          </button>

          <button
            className="menu-toggle"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className={`hamburger ${menuOpen ? "open" : ""}`} />
          </button>
        </div>
      </div>
    </header>
  );
}
