"use client";

import { useEffect, useRef, Fragment } from "react";
import gsap from "gsap";
import Header from "./Header";
import Footer from "./Footer";
import WorkList from "./WorkList";
import ScrollRevealText from "./ScrollRevealText";
import TransitionLink from "./TransitionLink";
import CopyEmailButton from "./CopyEmailButton";
import Arrow from "./Arrow";
import { scramble } from "../lib/scramble";
import { useLoader } from "../lib/loaderContext";
import { useClock } from "../lib/useClock";
import { useGsapReady } from "../lib/useGsapReady";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";
import type { BlogPostItem, Project, SiteProfileSetting } from "../lib/types";

const TECH_LOGOS: Array<{
  src: string;
  alt: string;
  className: string;
  sizeClass: string;
  textLabel?: string;
}> = [
  { src: "/nextjs.svg", alt: "Next.js", className: "tech-logo-invert", sizeClass: "h-5" },
  { src: "/tailwindcss.svg", alt: "Tailwind CSS", className: "", sizeClass: "h-6", textLabel: "Tailwind" },
  { src: "/laravel.webp", alt: "Laravel", className: "", sizeClass: "h-6" },
  { src: "/php.svg", alt: "PHP", className: "", sizeClass: "h-10" },
  { src: "/golang.svg", alt: "Golang", className: "", sizeClass: "h-11" },
  { src: "/nodejs.svg", alt: "Node.js", className: "", sizeClass: "h-7" },
  { src: "/expressjs.svg", alt: "Express.js", className: "tech-logo-invert", sizeClass: "h-[26px] translate-y-[3px]" },
  { src: "/mysql.png", alt: "MySQL", className: "", sizeClass: "h-8" },
  { src: "/firebase.svg", alt: "Firebase", className: "", sizeClass: "h-5", textLabel: "Firebase" },
  { src: "/nginx.png", alt: "Nginx", className: "", sizeClass: "h-[18px]" },
];

interface HomeClientProps {
  projects: Project[];
  newestProject: Project | null;
  latestPost: BlogPostItem | null;
  profile: SiteProfileSetting;
}

export default function HomeClient({
  projects,
  newestProject,
  latestPost,
  profile,
}: HomeClientProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroNameRef = useRef<HTMLHeadingElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const marqueeTweenRef = useRef<gsap.core.Tween | null>(null);
  const isMobileRef = useRef(false);
  const { ready } = useLoader();
  const time = useClock();
  const lang = useCurrentLang();
  const dict = getDictionary(lang);
  useGsapReady();

  const featuredProjects = projects.filter((p) => p.featured);
  const homeProjects = (featuredProjects.length > 0 ? featuredProjects : projects).slice(0, 5);

  // Initial scramble — wait for loader
  useEffect(() => {
    if (!ready) return;
    scramble(heroNameRef.current, profile.name, 1.5);
  }, [ready, profile.name]);

  // Main GSAP — wait for loader
  useEffect(() => {
    if (!ready) return;
    isMobileRef.current = window.innerWidth < 768;
    const isMobileDevice = isMobileRef.current;

    const ctx = gsap.context(() => {
      const START = {
        metricsSection: isMobileDevice ? "top 85%" : "top 82%",
        techStrip: isMobileDevice ? "top 85%" : "top 82%",
        workSection: isMobileDevice ? "top 80%" : "top 75%",
        snapshotSection: isMobileDevice ? "top 82%" : "top 78%",
        contactSection: isMobileDevice ? "top 82%" : "top 78%",
      };

      const DELAY = {
        revealBlock: isMobileDevice ? 0.3 : 0.45,
        heroWord: isMobileDevice ? 0.4 : 0.55,
        heroBottom: isMobileDevice ? 0.75 : 1.0,
      };

      // Intro timeline
      gsap.timeline()
        .fromTo(
          ".reveal-block",
          { scaleX: 0, transformOrigin: "left" },
          { scaleX: 1, duration: 0.7, ease: "power4.inOut", delay: DELAY.revealBlock }
        )
        .set(".reveal-content", { opacity: 1 })
        .to(".reveal-block", {
          scaleX: 0,
          transformOrigin: "right",
          duration: 0.7,
          ease: "power4.inOut",
        });

      // Hero words & badge
      gsap.to(".hero-word", {
        opacity: 1,
        duration: 0.8,
        stagger: { each: 0.035, from: "random" },
        delay: DELAY.heroWord,
      });

      gsap.fromTo(
        ".hero-bottom",
        { opacity: 0 },
        { opacity: 1, duration: 0.6, ease: "power3.out", stagger: 0.08, delay: DELAY.heroBottom }
      );

      // Compact metrics & stack strip (replaces old min-h-screen circle)
      gsap.fromTo(
        ".home-metric",
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.07,
          scrollTrigger: { trigger: ".metrics-strip", start: START.metricsSection, once: true },
        }
      );

      gsap.fromTo(
        ".tech-marquee-viewport",
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: { trigger: ".tech-strip", start: START.techStrip, once: true },
        }
      );

      if (
        marqueeTrackRef.current &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        marqueeTweenRef.current = gsap.to(marqueeTrackRef.current, {
          xPercent: -50,
          duration: 32,
          ease: "none",
          repeat: -1,
        });
      }

      // Work section reveal
      gsap.fromTo(
        ".work-heading",
        { opacity: 0, y: 20, immediateRender: true },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: ".work-section", start: START.workSection, once: true, fastScrollEnd: true },
        }
      );
      gsap.fromTo(
        ".blink-word-2",
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.5,
          delay: 0.15,
          scrollTrigger: { trigger: ".work-section", start: START.workSection, once: true },
        }
      );
      gsap.fromTo(
        ".work-label",
        { opacity: 0, y: 12, immediateRender: true },
        {
          opacity: 0.65,
          y: 0,
          duration: 0.7,
          ease: "power3.out",
          delay: 0.1,
          scrollTrigger: { trigger: ".work-section", start: START.workSection, once: true, fastScrollEnd: true },
        }
      );

      // Snapshot cards
      gsap.fromTo(
        ".snapshot-card",
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: ".snapshot-section", start: START.snapshotSection, once: true },
        }
      );

      // Contact reveal
      gsap.fromTo(
        ".contact-heading",
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: ".contact-section", start: START.contactSection, once: true },
        }
      );
      gsap.fromTo(
        ".blink-word-3",
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.6,
          delay: 0.2,
          scrollTrigger: { trigger: ".contact-section", start: START.contactSection, once: true },
        }
      );
      gsap.fromTo(
        [".contact-body", ".contact-button"],
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.1,
          delay: 0.15,
          scrollTrigger: { trigger: ".contact-section", start: START.contactSection, once: true },
        }
      );
      gsap.fromTo(
        ".contact-bottom",
        { opacity: 0, y: 12 },
        {
          opacity: 0.6,
          y: 0,
          duration: 0.7,
          ease: "power3.out",
          delay: 0.35,
          scrollTrigger: { trigger: ".contact-section", start: START.contactSection, once: true },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [ready]);

  const snapshotCards = [
    {
      index: "01",
      title: dict.nav.dashboard,
      desc:
        lang === "id"
          ? "Metrik GitHub publik secara live: repositori, stars, bahasa utama, dan pembaruan terbaru."
          : "Live public GitHub metrics: repositories, stars, top languages, and recent updates.",
      cta: dict.home.openDashboard,
      href: `/${lang}/dashboard`,
    },
    {
      index: "02",
      title: dict.nav.cv,
      desc:
        lang === "id"
          ? "CV terstruktur yang dibuat otomatis dari profil, linimasa pengalaman, proyek, dan sertifikat."
          : "Structured CV generated automatically from profile, timeline, projects, and certificates.",
      cta: dict.home.openCv,
      href: `/${lang}/cv`,
    },
    {
      index: "03",
      title: dict.nav.guestbook,
      desc:
        lang === "id"
          ? "Ruang pesan pengunjung terverifikasi GitHub OAuth dengan dukungan balasan berantai."
          : "Visitor guestbook authenticated with GitHub OAuth and threaded replies.",
      cta: dict.home.openGuestbook,
      href: `/${lang}/guestbook`,
    },
  ];

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white overflow-x-hidden selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black"
    >
      <Header activePage="home" />

      <main className="w-full">
        {/* ══ HERO ════════════════════════════════════════════════════════════ */}
        <section className="relative flex min-h-svh flex-col justify-between px-6 pt-[18vh] pb-6 md:px-16 md:pt-[26vh]">
          <div>
            <h1
              ref={heroNameRef}
              className="font-serif text-[clamp(1.25rem,6vw,3.25rem)] uppercase leading-none tracking-tight"
            >
              {profile.name}
            </h1>
            <div className="relative mt-2 inline-block overflow-hidden w-fit">
              <h2 className="reveal-content opacity-0 pl-4 font-sans text-[clamp(1.25rem,6vw,3.25rem)] font-semibold uppercase md:pl-16">
                {lang === "id" ? profile.role_id : profile.role_en}
              </h2>
              <div className="reveal-block absolute inset-0 ml-4 scale-x-0 bg-black dark:bg-white md:ml-16" />
            </div>

            <div className="mt-12 md:mt-20 flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div className="hero-bottom opacity-0 flex flex-wrap items-center gap-4">
                <TransitionLink
                  href={`/${lang}/work`}
                  className="group inline-flex items-center gap-2.5 rounded-full border border-black dark:border-white bg-black dark:bg-white text-white dark:text-black px-6 py-2.5 font-mono text-[11px] uppercase tracking-widest transition-opacity hover:opacity-80"
                >
                  <span>{dict.home.viewAllWork}</span>
                  <Arrow size="xs" direction="right" />
                </TransitionLink>
                <TransitionLink
                  href={`/${lang}/cv`}
                  className="group inline-flex items-center gap-2 border border-zinc-300 dark:border-zinc-700 px-5 py-2.5 font-mono text-[11px] uppercase tracking-widest text-zinc-700 dark:text-zinc-300 hover:border-black hover:text-black dark:hover:border-white dark:hover:text-white transition-colors"
                >
                  <span>{dict.nav.cv}</span>
                </TransitionLink>
              </div>

              <p className="max-w-xs text-left text-sm leading-relaxed text-zinc-500 dark:text-zinc-400 md:max-w-md md:text-justify">
                {dict.home.heroText.split(" ").map((word, i) => (
                  <Fragment key={i}>
                    <span className="hero-word inline-block opacity-0">{word}</span>{" "}
                  </Fragment>
                ))}
              </p>
            </div>
          </div>

          <div className="mt-auto pt-12 flex items-end justify-between gap-4">
            <span className="hero-bottom font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 opacity-0">
              {profile.location}
            </span>
            <div className="hero-bottom c-scrolldown opacity-0" aria-hidden="true" />
            <span className="hero-bottom font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 opacity-0 tabular-nums">
              {time || "00:00 AM"}
              <span className="hidden md:inline"> (GMT +7)</span>
            </span>
          </div>
        </section>

        {/* ══ ABOUT ═══════════════════════════════════════════════════════════ */}
        <section className="about-section border-t border-zinc-200 dark:border-zinc-800 flex w-full items-center justify-center bg-zinc-50 px-6 py-20 dark:bg-black md:px-16 md:py-28">
          <div className="max-w-5xl w-full">
            <h2 className="text-xl font-semibold uppercase leading-snug md:text-4xl text-left md:text-justify">
              <ScrollRevealText
                text={dict.home.aboutText}
                baseOpacity={0.05}
                start="top 88%"
                end="top 35%"
                scrub={0.8}
              />
            </h2>
          </div>
        </section>

        {/* ══ COMPACT CORE STACK MARQUEE ════════════════════════════════════ */}
        <section className="tech-strip border-y border-zinc-200 dark:border-zinc-800 px-6 py-10 md:px-16 md:py-12">
          <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 shrink-0">
              {dict.home.techLabel}
            </p>
            <div
              className="tech-marquee-viewport opacity-0 flex-1 min-w-0 overflow-hidden"
              style={{
                maskImage: "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
                WebkitMaskImage: "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
              }}
              onMouseEnter={() => marqueeTweenRef.current?.pause()}
              onMouseLeave={() => marqueeTweenRef.current?.play()}
            >
              <div
                ref={marqueeTrackRef}
                className="group/logos flex w-max flex-nowrap items-center will-change-transform"
              >
                {[0, 1].map((copyIdx) => (
                  <div
                    key={copyIdx}
                    aria-hidden={copyIdx === 1}
                    className="flex shrink-0 flex-nowrap items-center gap-12 md:gap-16 pr-12 md:pr-16"
                  >
                    {TECH_LOGOS.map((t) => (
                      <div
                        key={`${copyIdx}-${t.alt}`}
                        title={t.alt}
                        className={`tech-logo inline-flex shrink-0 items-center justify-center gap-2 h-11 opacity-55 hover:opacity-100! group-hover/logos:opacity-25 cursor-pointer ${t.className}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={t.src}
                          alt={copyIdx === 0 ? t.alt : ""}
                          className={`${t.sizeClass} w-auto max-w-none object-contain`}
                        />
                        {t.textLabel && (
                          <span className="whitespace-nowrap font-sans text-[17px] font-semibold tracking-tight text-black dark:text-white leading-none">
                            {t.textLabel}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ══ WORK ════════════════════════════════════════════════════════════ */}
        <section className="px-6 py-20 md:px-16 md:py-28 work-section">
          <div className="mb-10 flex items-end justify-between gap-4">
            <h2 className="font-serif text-2xl uppercase leading-none tracking-tighter md:text-4xl">
              <span className="work-heading opacity-0">{dict.home.workHeading}</span>{" "}
              <em className="not-italic font-bold blink-word-2 opacity-0">{dict.home.workEmphasis}</em>
            </h2>
            <span className="work-label mb-1 font-mono text-[10px] uppercase tracking-widest opacity-0">
              {dict.home.workLabel}
            </span>
          </div>
          <WorkList projects={homeProjects} />
          <div className="mt-10 flex justify-end border-t border-zinc-200 dark:border-zinc-800 pt-6">
            <TransitionLink
              href={`/${lang}/work`}
              className="group relative inline-flex items-center gap-3 font-mono text-xs uppercase tracking-widest py-1.5
                after:content-[''] after:pointer-events-none after:absolute after:bottom-0 after:right-0 after:left-auto
                after:h-px after:w-0 after:bg-current after:transition-[width] after:duration-500 after:ease-in-out
                hover:after:left-0 hover:after:right-auto hover:after:w-full
                focus-visible:after:left-0 focus-visible:after:right-auto focus-visible:after:w-full"
            >
              <span>
                {dict.home.viewAllWork} ({String(projects.length).padStart(2, "0")})
              </span>
              <Arrow size="sm" direction="right" />
            </TransitionLink>
          </div>
        </section>

        {/* ══ DEVELOPER SNAPSHOT (Dashboard · CV · Guestbook) ════════════════ */}
        <section className="snapshot-section border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-6 py-20 md:px-16 md:py-24">
          <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
                /Platform
              </p>
              <h2 className="font-serif text-2xl uppercase leading-none md:text-4xl">
                {dict.home.snapshotHeading}
              </h2>
            </div>
            <p className="font-mono text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400 max-w-sm">
              {dict.home.snapshotSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {snapshotCards.map((card) => (
              <TransitionLink
                key={card.href}
                href={card.href}
                className="snapshot-card opacity-0 group flex flex-col justify-between gap-8 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-6 md:p-7 transition-colors duration-300 hover:border-black dark:hover:border-white"
              >
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    /{card.index}
                  </span>
                  <h3 className="mt-3 font-serif text-2xl uppercase tracking-tight">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {card.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-widest">
                  <span>{card.cta}</span>
                  <Arrow size="xs" direction="right" />
                </span>
              </TransitionLink>
            ))}
          </div>
        </section>

        {/* ══ CONTACT ══════════════════════════════════════════════════════════ */}
        <section className="border-t border-zinc-200 px-6 py-20 dark:border-zinc-800 md:px-16 md:py-28 contact-section">
          <h2 className="mb-6 font-sans text-4xl font-semibold uppercase leading-none tracking-tighter md:text-6xl">
            <span className="font-serif italic contact-heading opacity-0">{dict.home.contactHeading}</span>{" "}
            <span className="opacity-0 blink-word-3">{dict.home.contactEmphasis}</span>
          </h2>
          <p className="contact-body mb-10 max-w-xs font-mono text-sm uppercase leading-relaxed opacity-0">
            {dict.home.contactBody}
          </p>
          <div className="contact-button opacity-0 flex flex-wrap items-center gap-6">
            <a
              href={`mailto:${profile.email}`}
              className="group relative isolate inline-flex items-center justify-center gap-3 overflow-hidden rounded-full border border-black px-8 py-3 font-mono text-xs uppercase tracking-widest transition-all duration-700 dark:border-white"
            >
              <span className="absolute inset-0 -z-10 bg-zinc-50 dark:bg-black" />
              <span className="absolute inset-0 translate-y-full bg-black dark:bg-white transition-transform duration-500 group-hover:translate-y-0" />
              <span className="relative z-10 text-white mix-blend-difference inline-flex items-center gap-2.5">
                <span>{dict.home.contactBtn}</span>
                <Arrow size="sm" direction="right" />
              </span>
            </a>
            <CopyEmailButton
              email={profile.email}
              label={dict.home.copyEmail}
              copiedLabel={dict.home.emailCopied}
            />
          </div>
          <div className="contact-bottom mt-20 flex flex-col items-end gap-1 font-mono text-[10px] uppercase tracking-widest opacity-0 tabular-nums">
            <span>{dict.home.basedIn}</span>
            <span>{time || "00:00 AM"} (GMT +7)</span>
          </div>
        </section>

        <Footer time={time} />
      </main>
    </div>
  );
}
