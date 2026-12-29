"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import Header from "./Header";
import Footer from "./Footer";
import ScrollRevealText from "./ScrollRevealText";
import CertificatesSection from "./CertificatesSection";
import CopyEmailButton from "./CopyEmailButton";
import PageReveal from "./PageReveal";
import ScrambleText from "./ScrambleText";
import SplitText from "./SplitText";
import TransitionLink from "./TransitionLink";
import Arrow from "./Arrow";
import { SOCIALS, type CertificateItem } from "../lib/data";
import { scramble } from "../lib/scramble";
import { useLoader } from "../lib/loaderContext";
import { useClock } from "../lib/useClock";
import { useGsapReady } from "../lib/useGsapReady";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";
import type {
  AwardItem,
  EducationItem,
  ExperienceItem,
  SiteProfileSetting,
} from "../lib/types";

function AccordionItem({
  index,
  label,
  items,
}: {
  index: number;
  label: string;
  items: string[];
}) {
  const [open, setOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const buttonId = `tech-accordion-btn-${index}`;
  const panelId = `tech-accordion-panel-${index}`;
  const indexLabel = String(index + 1).padStart(2, "0");

  useEffect(() => {
    if (!contentRef.current) return;
    gsap.to(contentRef.current, {
      height: open ? "auto" : 0,
      opacity: open ? 1 : 0,
      duration: open ? 0.4 : 0.3,
      ease: open ? "power3.out" : "power3.inOut",
    });
  }, [open]);

  return (
    <div className="group/item border-b border-zinc-200 dark:border-zinc-800">
      <button
        id={buttonId}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 py-4 text-left text-lg md:text-xl font-medium uppercase transition-opacity duration-300 group-hover/tech:opacity-35 group-hover/item:opacity-100! cursor-pointer"
      >
        <span className="flex items-baseline gap-4 min-w-0">
          <span className="font-mono text-[11px] font-normal tracking-widest opacity-45 shrink-0 tabular-nums">
            /{indexLabel}
          </span>
          <span className="truncate">{label}</span>
        </span>
        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden sm:inline font-mono text-[11px] font-normal tracking-widest opacity-40 tabular-nums">
            {String(items.length).padStart(2, "0")}
          </span>
          <div className="relative h-5 w-5 shrink-0" aria-hidden="true">
            <svg
              className={`absolute inset-0 h-full w-full transition-all duration-300 ${open ? "rotate-180 opacity-0" : "rotate-0 opacity-100"}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <svg
              className={`absolute inset-0 h-full w-full transition-all duration-300 ${open ? "rotate-0 opacity-100" : "-rotate-180 opacity-0"}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
            </svg>
          </div>
        </div>
      </button>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        aria-hidden={!open}
        ref={contentRef}
        style={{ height: 0, opacity: 0, overflow: "hidden" }}
      >
        <ul className="pb-4 pl-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 transition-opacity duration-300 group-hover/tech:opacity-35 group-hover/item:opacity-100!">
          {items.map((item) => (
            <li
              key={item}
              className="font-mono text-xs uppercase tracking-widest opacity-60 transition-opacity duration-200 hover:opacity-100"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

interface AboutClientProps {
  profile: SiteProfileSetting;
  experiences: ExperienceItem[];
  education: EducationItem[];
  awards: AwardItem[];
  certificates: CertificateItem[];
}

export default function AboutClient({
  profile,
  experiences,
  education,
  awards,
  certificates,
}: AboutClientProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroNameRef = useRef<HTMLHeadingElement>(null);
  const { ready } = useLoader();
  const time = useClock();
  const lang = useCurrentLang();
  const dict = getDictionary(lang);
  const [activeSection, setActiveSection] = useState("overview");
  const tocIndicatorRef = useRef<HTMLSpanElement>(null);
  const tocBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastActiveRef = useRef("overview");
  useGsapReady();

  const sections = [
    { id: "overview", label: lang === "id" ? "Ringkasan" : "Overview" },
    { id: "journey", label: lang === "id" ? "Perjalanan" : "Journey" },
    { id: "experience", label: lang === "id" ? "Pengalaman" : "Experience" },
    { id: "education", label: lang === "id" ? "Pendidikan" : "Education" },
    { id: "skills", label: lang === "id" ? "Stack Teknis" : "Skills" },
    { id: "awards", label: lang === "id" ? "Penghargaan" : "Awards" },
    { id: "certificates", label: lang === "id" ? "Sertifikat" : "Certificates" },
    { id: "interests", label: lang === "id" ? "Minat" : "Interests" },
    { id: "support", label: lang === "id" ? "Dukung & Kontak" : "Support & Contact" },
  ];

  // Track active section with smooth continuous scroll-linked rail indicator
  useEffect(() => {
    let rafId = 0;

    const updateIndicator = () => {
      const indicator = tocIndicatorRef.current;
      const docTops = sections.map((s) => {
        const el = document.getElementById(s.id);
        return el ? el.getBoundingClientRect().top + window.scrollY : 0;
      });

      const scrollLine = window.scrollY + 170;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const lastIdx = sections.length - 1;

      let activeIdx = 0;
      let floatIdx = 0;

      if (maxScroll > 0 && window.scrollY >= maxScroll - 24) {
        activeIdx = lastIdx;
        floatIdx = lastIdx;
      } else if (scrollLine <= docTops[0]) {
        activeIdx = 0;
        floatIdx = 0;
      } else if (scrollLine >= docTops[lastIdx]) {
        activeIdx = lastIdx;
        floatIdx = lastIdx;
      } else {
        for (let i = 0; i < lastIdx; i++) {
          const start = docTops[i];
          const end = docTops[i + 1];
          if (scrollLine >= start && scrollLine < end) {
            const span = Math.max(1, end - start);
            const t = Math.min(1, Math.max(0, (scrollLine - start) / span));
            floatIdx = i + t;
            activeIdx = t >= 0.5 ? i + 1 : i;
            break;
          }
        }
      }

      const nextId = sections[activeIdx].id;
      if (lastActiveRef.current !== nextId) {
        lastActiveRef.current = nextId;
        setActiveSection(nextId);
      }

      if (indicator) {
        const baseIdx = Math.floor(floatIdx);
        const nextIdx = Math.min(lastIdx, baseIdx + 1);
        const frac = floatIdx - baseIdx;
        const a = tocBtnRefs.current[baseIdx];
        const b = tocBtnRefs.current[nextIdx];

        if (a && b) {
          const top = a.offsetTop + (b.offsetTop - a.offsetTop) * frac;
          const height = a.offsetHeight + (b.offsetHeight - a.offsetHeight) * frac;
          indicator.style.transform = `translate3d(0, ${top}px, 0)`;
          indicator.style.height = `${height}px`;
          indicator.style.opacity = "1";
        } else if (a) {
          indicator.style.transform = `translate3d(0, ${a.offsetTop}px, 0)`;
          indicator.style.height = `${a.offsetHeight}px`;
          indicator.style.opacity = "1";
        }
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateIndicator);
    };

    updateIndicator();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    lastActiveRef.current = id;
    setActiveSection(id);
    // Align section heading text directly at 84px (12px below fixed 72px header), compensating section paddingTop
    const padTop = parseFloat(window.getComputedStyle(el).paddingTop) || 0;
    const offset = -(84 - padTop);
    const win = window as unknown as {
      lenis?: { scrollTo: (target: Element, opts?: { offset?: number }) => void };
    };
    if (win.lenis?.scrollTo) {
      win.lenis.scrollTo(el, { offset });
    } else {
      const targetY = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (!ready) return;
    scramble(heroNameRef.current, dict.about.heroScramble, 1.4);
  }, [ready, dict.about.heroScramble]);

  useEffect(() => {
    if (!ready) return;
    const ctx = gsap.context(() => {
      gsap.timeline()
        .fromTo(
          ".reveal-block",
          { scaleX: 0, transformOrigin: "left" },
          { scaleX: 1, duration: 0.7, ease: "power4.inOut", delay: 0.35 }
        )
        .set(".reveal-content", { opacity: 1 })
        .to(".reveal-block", {
          scaleX: 0,
          transformOrigin: "right",
          duration: 0.7,
          ease: "power4.inOut",
        });

      gsap.fromTo(
        ".about-hero-meta",
        { opacity: 0 },
        { opacity: 1, duration: 0.5, ease: "power3.out", stagger: 0.08 }
      );
      gsap.fromTo(
        ".about-body",
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", delay: 0.25, clearProps: "transform" }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [ready]);

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white overflow-x-clip selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black"
    >
      <Header activePage="about" />

      <main className="mx-auto w-full max-w-[1440px]">
        {/* ══ HERO — matches Home / Work / Blog / Dashboard / Contact offset ══ */}
        <section className="relative flex flex-col justify-start px-6 pt-28 pb-12 md:px-16 md:pt-[clamp(7.5rem,17vh,11.5rem)]">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <span className="about-hero-meta opacity-0 font-mono text-[11px] font-medium uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              /02 {dict.nav.about}
            </span>
            <TransitionLink
              href={`/${lang}/cv`}
              className="about-hero-meta opacity-0 inline-flex items-center gap-2 border border-zinc-300 dark:border-zinc-700 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-widest text-zinc-600 dark:text-zinc-300 hover:border-black hover:text-black dark:hover:border-white dark:hover:text-white transition-colors"
            >
              <span>{dict.cv.printBtn}</span>
              <Arrow size="xs" direction="right" />
            </TransitionLink>
          </div>

          <h1
            ref={heroNameRef}
            className="font-serif text-[clamp(1.25rem,6vw,3.25rem)] uppercase leading-none tracking-tight"
          >
            {dict.about.heroScramble}
          </h1>

          <div className="relative mt-2 inline-block overflow-hidden w-fit">
            <h2 className="reveal-content opacity-0 pl-4 font-sans text-[clamp(1.25rem,6vw,3.25rem)] font-semibold uppercase md:pl-16">
              {dict.about.heroTitle}
            </h2>
            <div className="reveal-block absolute inset-0 ml-4 scale-x-0 bg-black dark:bg-white md:ml-16" />
          </div>

          <div className="about-hero-meta opacity-0 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            <span>{profile.location}</span>
            <span>{lang === "id" ? profile.role_id : profile.role_en}</span>
            <span className="tabular-nums">{time || "00:00 AM"} (GMT +7)</span>
          </div>
        </section>

        {/* ══ BODY WITH OPEN STICKY SIDEBAR ══════════════════════════════════ */}
        <section className="about-body opacity-0 border-t border-zinc-200 dark:border-zinc-800 px-6 py-14 md:px-16 md:py-20">
          <PageReveal>
          {/* Mobile Horizontal Section Jump Pills */}
          <div className="lg:hidden mb-10 flex gap-2 overflow-x-auto no-scrollbar pb-2">
            {sections.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollToSection(s.id)}
                className={`shrink-0 border px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest transition-colors cursor-pointer ${
                  activeSection === s.id
                    ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                    : "border-zinc-300 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-12 xl:gap-20 items-start">
            {/* Open Sticky Left Sidebar — matches monochrome editorial aesthetic */}
            <aside data-reveal="left" className="hidden lg:block lg:sticky lg:top-20 space-y-4 border-r border-zinc-200 dark:border-zinc-800 pr-8">
              <div className="space-y-3">
                <div className="relative h-16 w-16 overflow-hidden bg-zinc-200 dark:bg-zinc-900">
                  <Image
                    src="/ammar.jpeg"
                    alt={profile.name}
                    fill
                    sizes="64px"
                    priority
                    className="object-cover object-center scale-[2.3] origin-[50%_39%]"
                  />
                </div>
                <div>
                  <p className="font-serif text-lg uppercase leading-tight">{profile.name}</p>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    @{profile.handle}
                  </p>
                </div>
              </div>

              <nav aria-label="About sections" className="space-y-1">
                <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-zinc-600 dark:text-zinc-400">
                  {lang === "id" ? "Daftar Isi" : "On This Page"}
                </p>
                <div className="relative space-y-0.5 border-l border-zinc-200/80 dark:border-zinc-800/80">
                  <span
                    ref={tocIndicatorRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-px top-0 w-[1.5px] bg-black dark:bg-white will-change-transform opacity-0 transition-opacity duration-200"
                  />
                  {sections.map((s, idx) => {
                    const isActive = activeSection === s.id;
                    return (
                      <button
                        key={s.id}
                        ref={(el) => {
                          tocBtnRefs.current[idx] = el;
                        }}
                        type="button"
                        onClick={() => scrollToSection(s.id)}
                        className={`w-full flex items-center justify-between py-1 pl-3 font-mono text-[11px] uppercase tracking-widest text-left transition-colors duration-300 cursor-pointer ${
                          isActive
                            ? "text-black dark:text-white font-medium"
                            : "text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white"
                        }`}
                      >
                        <span>{s.label}</span>
                        <span
                          className={`tabular-nums transition-opacity duration-300 ${
                            isActive ? "opacity-90" : "opacity-65"
                          }`}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </nav>

              <div className="pt-1 space-y-1.5">
                <TransitionLink
                  href={`/${lang}/cv`}
                  className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
                >
                  <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                    <path strokeLinecap="square" strokeLinejoin="miter" d="M9 6l6 6-6 6" />
                  </svg>
                  <span>{dict.cv.printBtn}</span>
                </TransitionLink>
                <TransitionLink
                  href={`/${lang}/contact`}
                  className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
                >
                  <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                    <path strokeLinecap="square" strokeLinejoin="miter" d="M9 6l6 6-6 6" />
                  </svg>
                  <span>{dict.nav.contact}</span>
                </TransitionLink>
                <TransitionLink
                  href={`/${lang}/openhire`}
                  className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
                >
                  <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                    <path strokeLinecap="square" strokeLinejoin="miter" d="M9 6l6 6-6 6" />
                  </svg>
                  <span>{dict.nav.openhire}</span>
                </TransitionLink>
              </div>

              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap gap-3 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                {SOCIALS.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-black dark:hover:text-white transition-colors"
                  >
                    {s.label.slice(0, 2).toUpperCase()}
                  </a>
                ))}
              </div>
            </aside>

            {/* Right Content Column */}
            <div className="min-w-0 divide-y divide-zinc-200 dark:divide-zinc-800">
              {/* 01 · OVERVIEW */}
              <section id="overview" className="pb-16 scroll-mt-20 space-y-8">
                <div data-reveal="blur" className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                  <div className="space-y-4 max-w-2xl">
                    <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                      {`/00-1 · ${lang === "id" ? "Ringkasan Profil" : "Profile Overview"}`}
                    </p>
                    <p className="text-base md:text-lg leading-relaxed text-zinc-700 dark:text-zinc-300">
                      {dict.home.aboutText}
                    </p>
                  </div>

                  {/* Mobile Portrait */}
                  <div className="lg:hidden relative h-24 w-24 shrink-0 overflow-hidden bg-zinc-200 dark:bg-zinc-900">
                    <Image
                      src="/ammar.jpeg"
                      alt={profile.name}
                      fill
                      sizes="96px"
                      className="object-cover object-center scale-[2.3] origin-[50%_39%]"
                    />
                  </div>
                </div>

                <div data-reveal-group className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-px bg-zinc-200 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800">
                  {[
                    { label: lang === "id" ? "Peran" : "Role", value: lang === "id" ? profile.role_id : profile.role_en },
                    { label: lang === "id" ? "Lokasi" : "Location", value: profile.location },
                    { label: lang === "id" ? "Fokus" : "Focus", value: "Full-Stack · Backend API · IoT" },
                    { label: lang === "id" ? "Mode" : "Mode", value: "Remote · Hybrid · Bogor / Jakarta" },
                    { label: lang === "id" ? "Bahasa" : "Languages", value: "Bahasa Indonesia · English" },
                    { label: "Email", value: profile.email },
                  ].map((fact) => (
                    <div key={fact.label} className="bg-zinc-50 dark:bg-black p-4 md:p-5">
                      <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                        {fact.label}
                      </p>
                      <p className="mt-1.5 text-xs md:text-sm font-medium break-words">{fact.value}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* 02 · JOURNEY */}
              <section id="journey" className="py-16 scroll-mt-6 space-y-6">
                <p data-reveal="fade" className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                  <ScrambleText text="/00-2" playOnView playOnHover={false} />
                </p>
                <SplitText
                  as="h3"
                  text={dict.about.journeyHeading}
                  className="font-serif text-2xl md:text-4xl uppercase leading-tight"
                />
                <div className="space-y-4 text-sm md:text-base leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-3xl">
                  {dict.about.journeyParagraphs.map((para, pi) => (
                    <p key={pi}>
                      <ScrollRevealText
                        text={para}
                        baseOpacity={0.18}
                        start="top 90%"
                        end="top 55%"
                        scrub={0.6}
                      />
                    </p>
                  ))}
                </div>
              </section>

              {/* 03 · EXPERIENCE */}
              <section id="experience" className="py-16 scroll-mt-6 space-y-8">
                <div>
                  <p data-reveal="fade" className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
                    <ScrambleText text="/00-3" playOnView playOnHover={false} />
                  </p>
                  <SplitText
                    as="h3"
                    text={dict.cv.experienceHeading}
                    className="font-serif text-2xl md:text-4xl uppercase leading-tight"
                  />
                </div>

                <div data-reveal-group className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
                  {experiences.map((exp) => (
                    <article key={exp.id} className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-4">
                      <div className="sm:col-span-3 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                        <p className="tabular-nums font-semibold text-black dark:text-white">{exp.period}</p>
                        <p className="mt-1">{exp.kind}</p>
                        {exp.location && <p className="mt-0.5 opacity-70">{exp.location}</p>}
                      </div>
                      <div className="sm:col-span-9 space-y-1.5">
                        <h4 className="font-serif text-xl uppercase leading-snug">
                          {lang === "id" ? exp.role_id : exp.role_en}
                        </h4>
                        <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          {exp.organization}
                        </p>
                        <p className="pt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {lang === "id" ? exp.summary_id : exp.summary_en}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* 04 · EDUCATION */}
              <section id="education" className="py-16 scroll-mt-6 space-y-8">
                <div>
                  <p data-reveal="fade" className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
                    <ScrambleText text="/00-4" playOnView playOnHover={false} />
                  </p>
                  <SplitText
                    as="h3"
                    text={lang === "id" ? "Pendidikan" : "Education"}
                    className="font-serif text-2xl md:text-4xl uppercase leading-tight"
                  />
                </div>

                <div data-reveal-group className="space-y-5">
                  {education.map((edu) => (
                    <article key={edu.id} className="border-l border-black dark:border-white pl-5 py-1 space-y-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-serif text-xl uppercase">{edu.school}</h4>
                        <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 tabular-nums">
                          {edu.period}
                        </span>
                      </div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                        {lang === "id" ? edu.degree_id : edu.degree_en} · {edu.location}
                      </p>
                      <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 pt-1">
                        {lang === "id" ? edu.notes_id : edu.notes_en}
                      </p>
                    </article>
                  ))}
                </div>
              </section>

              {/* 05 · SKILLS */}
              <section id="skills" className="py-16 scroll-mt-6 space-y-8">
                <div>
                  <p data-reveal="fade" className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
                    <ScrambleText text="/00-5" playOnView playOnHover={false} />
                  </p>
                  <SplitText
                    as="h3"
                    text={dict.cv.skillsHeading}
                    className="font-serif text-2xl md:text-4xl uppercase leading-tight"
                  />
                  <p data-reveal="blur" className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-2xl">
                    {dict.about.techHeading}
                  </p>
                </div>

                <div data-reveal-group className="tech-accordion group/tech border-t border-zinc-200 dark:border-zinc-800">
                  {dict.about.techCategories.map((cat, idx) => (
                    <AccordionItem key={cat.label} index={idx} label={cat.label} items={cat.items} />
                  ))}
                </div>
              </section>

              {/* 06 · AWARDS */}
              <section id="awards" className="py-16 scroll-mt-6 space-y-8">
                <div>
                  <p data-reveal="fade" className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
                    <ScrambleText text="/00-6" playOnView playOnHover={false} />
                  </p>
                  <SplitText
                    as="h3"
                    text={lang === "id" ? "Penghargaan & Pencapaian" : "Awards & Honors"}
                    className="font-serif text-2xl md:text-4xl uppercase leading-tight"
                  />
                </div>

                <div data-reveal-group className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {awards.map((aw) => (
                    <article
                      key={aw.id}
                      className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-5 space-y-2 transition-colors hover:border-black dark:hover:border-white"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                        <span className="border border-zinc-300 dark:border-zinc-700 px-2 py-0.5">
                          {aw.level}
                        </span>
                        <span className="tabular-nums">{aw.year}</span>
                      </div>
                      <h4 className="font-serif text-lg uppercase leading-snug pt-1">
                        {lang === "id" ? aw.title_id : aw.title_en}
                      </h4>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        {aw.issuer}
                      </p>
                      <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 pt-1">
                        {lang === "id" ? aw.summary_id : aw.summary_en}
                      </p>
                    </article>
                  ))}
                </div>
              </section>

              {/* 07 · CERTIFICATES CAROUSEL */}
              <section id="certificates" className="py-16 scroll-mt-6 space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <p data-reveal="fade" className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
                      <ScrambleText text="/00-7" playOnView playOnHover={false} />
                    </p>
                    <SplitText
                      as="h3"
                      text={dict.about.certificatesHeading}
                      className="font-serif text-2xl md:text-4xl uppercase leading-tight"
                    />
                    <p data-reveal="blur" className="mt-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                      {dict.about.certificatesSub}
                    </p>
                  </div>
                  <span data-reveal="fade" className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    {dict.about.certificatesBadge}
                  </span>
                </div>

                <div data-reveal="scale">
                  <CertificatesSection
                    lang={lang}
                    emptyText={dict.about.certificatesEmpty}
                    openPdfLabel={dict.about.certificatesOpenPdf}
                    verifyLabel={dict.about.certificatesCredential}
                    closeLabel={dict.about.certificatesClose}
                    initialItems={certificates}
                  />
                </div>
              </section>

              {/* 08 · INTERESTS */}
              <section id="interests" className="py-16 scroll-mt-6 space-y-8">
                <div>
                  <p data-reveal="fade" className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
                    <ScrambleText text="/00-8" playOnView playOnHover={false} />
                  </p>
                  <SplitText
                    as="h3"
                    text={dict.about.interestHeading}
                    className="font-serif text-2xl md:text-4xl uppercase leading-tight"
                  />
                </div>

                <p data-reveal="blur" className="text-sm md:text-base leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-2xl">
                  {dict.about.interestP1}
                </p>

                <div data-reveal="scale" className="aspect-video w-full overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-200 dark:bg-zinc-900">
                  <Image
                    src="/showcase.jpeg"
                    alt="Personal interest showcase"
                    width={1280}
                    height={720}
                    className="h-full w-full object-cover"
                  />
                </div>

                <p data-reveal="up" className="text-sm md:text-base leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-2xl">
                  {dict.about.interestP2}
                </p>
              </section>

              {/* 09 · SUPPORT & CONTACT */}
              <section id="support" className="pt-16 scroll-mt-6 space-y-8">
                <div>
                  <p data-reveal="fade" className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
                    <ScrambleText text="/00-9" playOnView playOnHover={false} />
                  </p>
                  <SplitText
                    as="h3"
                    text={dict.about.ctaHeading}
                    className="font-serif text-2xl md:text-4xl uppercase leading-tight"
                  />
                </div>

                <div data-reveal-group className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <a
                    href={`https://github.com/${profile.github_username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-5 hover:border-black dark:hover:border-white transition-colors"
                  >
                    <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
                      Open Source
                    </p>
                    <p className="mt-2 font-serif text-xl uppercase">GitHub</p>
                  </a>
                  <a
                    href="https://medium.com/@ammaricano"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-5 hover:border-black dark:hover:border-white transition-colors"
                  >
                    <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
                      Writing
                    </p>
                    <p className="mt-2 font-serif text-xl uppercase">Medium</p>
                  </a>
                  <a
                    href="https://saweria.co/ammaricano"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-5 hover:border-black dark:hover:border-white transition-colors"
                  >
                    <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
                      {lang === "id" ? "Dukungan" : "Support"}
                    </p>
                    <p className="mt-2 font-serif text-xl uppercase">Saweria</p>
                  </a>
                  <TransitionLink
                    href={`/${lang}/contact`}
                    className="border border-black dark:border-white bg-black dark:bg-white text-white dark:text-black p-5 hover:opacity-85 transition-opacity"
                  >
                    <p className="font-mono text-[11px] uppercase tracking-widest opacity-70">
                      Inquiry
                    </p>
                    <p className="mt-2 font-serif text-xl uppercase">{dict.nav.contact}</p>
                  </TransitionLink>
                </div>

                <div data-reveal="fade" className="flex flex-wrap items-center gap-6 pt-2">
                  <CopyEmailButton
                    email={profile.email}
                    label={dict.home.copyEmail}
                    copiedLabel={dict.home.emailCopied}
                  />
                </div>
              </section>
            </div>
          </div>
          </PageReveal>
        </section>

        <Footer time={time} />
      </main>
    </div>
  );
}
