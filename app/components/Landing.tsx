"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Flower2,
  HandHeart,
  Heart,
  HeartHandshake,
  Mail,
  MapPin,
  Music2,
  Navigation,
  Phone,
  Play,
  Shield,
  Smartphone,
  Sparkles,
  Users,
  Video,
  X,
  type LucideIcon,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

/* ---- Content: edit freely ---- */
const LOGO = "/Logo.jpg"; // file in /public (the name is case-sensitive). Used in the loader, nav, menu and sermon card.
const MAP_QUERY = "Miracle Breed Assembly"; // replace with the full street address, e.g. "Miracle Breed Assembly, 12 Example Street, Lagos"
const MAP_EMBED = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=15&output=embed`;
const MAP_DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(MAP_QUERY)}`;
const SERMON_URL = "#"; // paste your latest sermon link here
const CONTACT = { email: "", phone: "", instagram: "" }; // fill in what you want shown in the footer. Empty ones are left out. Instagram is a full link.
const SUBSCRIBE_URL = ""; // where the footer sign-up form sends the email (for example a Formspree or Mailchimp form endpoint)
const SERVICE = { hour: 8, liveHours: 2, utcOffset: 1 }; // Sunday 8:00 AM, Lagos (UTC+1)

const times = [
  ["Sunday worship", "8:00 AM"],
  ["Bible study", "Wed 5:30 PM"],
  ["Prayer night", "Fri 6:00 PM"],
];
const links = [
  ["About Us", "about"],
  ["Ministries", "ministries"],
  ["Plan a Visit", "visit"],
];
const moreLinks = [
  ["Service times", "visit"],
  ["Contact", "visit"],
];
const menuItems = [...links, ...moreLinks];

type About = {
  name: string;
  Icon?: LucideIcon;
  text?: string;
  tag?: string;
  img?: string; // set = video-style card
  href?: string;
};
const about: About[] = [
  {
    Icon: Users,
    name: "Who we are",
    text: "A welcoming home for every family. Whatever season of life you are in, you will find warmth, prayer and people who care.",
  },
  {
    Icon: CalendarDays,
    name: "This Sunday, 8:00 AM",
    text: "Come as you are and worship with us. Bring your family, bring a friend, and expect a miracle.",
  },
  {
    tag: "Latest message",
    name: "Walking in Divine Favour",
    img: "sermon",
  },
  {
    Icon: HandHeart,
    name: "Explore ministries",
    text: "From worship and prayer to youth and outreach, there is a place for you to serve and grow.",
    href: "#ministries",
  },
  {
    Icon: Sparkles,
    name: "What we believe",
    text: "God's Word is our foundation. We teach it plainly, live it daily and trust Him for the impossible.",
  },
  {
    Icon: BookOpen,
    name: "Bible study, Wed 5:30 PM",
    text: "Go deeper in the Word midweek with teaching, honest questions and good fellowship.",
  },
  {
    Icon: Heart,
    name: "Prayer night, Fri 6:00 PM",
    text: "Bring your needs and your thanks. We pray together and expect God to answer.",
  },
  {
    Icon: MapPin,
    name: "Plan a visit",
    text: "Find us, see what to expect, and let us save you a seat this Sunday.",
    href: "#visit",
  },
];

const MINISTRY_BG = "/hero.jpg"; // placeholder photo used behind every ministry card for now

type Ministry = {
  Icon: LucideIcon;
  name: string;
  text: string;
  photo?: string; // give a ministry its own photo, e.g. photo: "choir" loads /public/images/choir.jpg
  tint: string; // colour laid over the photo
};
const ministries: Ministry[] = [
  {
    Icon: Music2,
    name: "Worship & choir",
    text: "Lifting the name of Jesus in song.",
    tint: "bg-violet-600/70",
  },
  {
    Icon: HandHeart,
    name: "Prayer",
    text: "Standing in the gap for one another.",
    tint: "bg-teal-600/70",
  },
  {
    Icon: Users,
    name: "Youth & children",
    text: "Raising the next generation in faith.",
    tint: "bg-rose-500/70",
  },
  {
    Icon: HeartHandshake,
    name: "Outreach",
    text: "Serving our community with love.",
    tint: "bg-orange-600/70",
  },
  {
    Icon: Shield,
    name: "Men's fellowship",
    text: "Brothers sharpening one another in faith.",
    tint: "bg-blue/75",
  },
  {
    Icon: Flower2,
    name: "Women's fellowship",
    text: "Sisters growing, praying and serving together.",
    tint: "bg-leaf/75",
  },
  {
    Icon: Video,
    name: "Media & tech",
    text: "Carrying every service to those who cannot be here.",
    tint: "bg-gold/75",
  },
];

const InstagramIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
  </svg>
);

/* Splits text into per-character spans for the mask reveal */
const Split = ({ t, className = "" }: { t: string; className?: string }) => (
  <span className={className} aria-label={t}>
    {t.split(" ").map((w, i) => (
      <span
        key={i}
        aria-hidden
        className="inline-block overflow-hidden pb-[.12em] align-bottom"
      >
        {[...w].map((c, j) => (
          <span key={j} className="ch inline-block">
            {c}
          </span>
        ))}
        &nbsp;
      </span>
    ))}
  </span>
);

/* Phone gyroscope on mobile, pointer parallax on desktop */
type DOE = { requestPermission?: () => Promise<string> };
function useTilt(ref: React.RefObject<HTMLElement | null>) {
  const [ask, setAsk] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.6 });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.6 });
    const c = gsap.utils.clamp(-10, 10);
    const gyro = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      ry(c(e.gamma / 3));
      rx(c((45 - e.beta) / 3));
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      ry((e.clientX / innerWidth - 0.5) * 14);
      rx(-(e.clientY / innerHeight - 0.5) * 14);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("deviceorientation", gyro);
    // Only phones and tablets (touch, no mouse) whose browser asks for permission (iOS)
    setAsk(
      matchMedia("(pointer: coarse)").matches &&
        typeof (DeviceOrientationEvent as unknown as DOE).requestPermission ===
          "function",
    );
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("deviceorientation", gyro);
    };
  }, [ref]);
  const enable = async () => {
    const r = await (
      DeviceOrientationEvent as unknown as DOE
    ).requestPermission?.();
    if (r === "granted") setAsk(false);
  };
  return { ask, enable };
}

/* Live countdown to the next Sunday service */
const pad = (n: number) => String(n).padStart(2, "0");
function fmt(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor(s / 3600) % 24;
  const m = Math.floor(s / 60) % 60;
  return d ? `${d}d ${pad(h)}:${pad(m)}` : `${pad(h)}:${pad(m)}:${pad(s % 60)}`;
}
function LiveChip() {
  const [s, setS] = useState<{ live: boolean; left: string } | null>(null);
  useEffect(() => {
    const tick = () => {
      const now = Date.now() + SERVICE.utcOffset * 36e5; // church wall-clock, read with UTC getters
      const l = new Date(now);
      let start =
        Date.UTC(
          l.getUTCFullYear(),
          l.getUTCMonth(),
          l.getUTCDate(),
          SERVICE.hour,
        ) +
        ((7 - l.getUTCDay()) % 7) * 864e5;
      if (now > start + SERVICE.liveHours * 36e5) start += 7 * 864e5;
      setS({ live: now >= start, left: fmt(start - now) });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div
      className="flex items-center rounded-lg border border-white bg-black/30 p-0.75 text-sm backdrop-blur-sm"
      aria-live="off"
    >
      <span className="rounded-md bg-live px-2.5 py-1 font-semibold tabular-nums">
        {s ? (s.live ? "LIVE" : s.left) : "--:--"}
      </span>
      <span className="px-2.5 font-medium">
        {s?.live ? "Join us now" : "To Live"}
      </span>
    </div>
  );
}

/* Floating map button, fixed bottom-right. Opens a real Google Map; the iframe loads on first open. */
function MapFab() {
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);
  const toggle = () => {
    setSeen(true);
    setOpen((o) => !o);
  };
  return (
    <div className="hero-in fixed bottom-5 right-5 z-40 md:bottom-8 md:right-8">
      <div
        id="map-panel"
        role="region"
        aria-label="Map to Miracle Breed Assembly"
        inert={!open}
        className={`absolute bottom-full right-0 mb-4 w-[min(calc(100vw-2.5rem),380px)] origin-bottom-right overflow-hidden rounded-3xl bg-white text-char shadow-2xl transition duration-300 ${open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-3 scale-95 opacity-0"}`}
      >
        <div className="flex items-center justify-between gap-4 py-3 pl-5 pr-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              Miracle Breed Assembly
            </p>
            <a
              href={MAP_DIRECTIONS}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-pin"
            >
              Get directions
            </a>
          </div>
          <button
            onClick={toggle}
            aria-label="Close map"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-mist transition hover:bg-black/10"
          >
            <X size={16} />
          </button>
        </div>
        <div className="h-64 bg-mist sm:h-72">
          {seen && (
            <iframe
              title="Map to Miracle Breed Assembly"
              src={MAP_EMBED}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="size-full border-0"
            />
          )}
        </div>
      </div>
      <button
        onClick={toggle}
        aria-expanded={open}
        aria-controls="map-panel"
        aria-label={open ? "Close map" : "Open map and directions"}
        className="grid size-14 place-items-center rounded-full bg-pin text-white shadow-xl transition-transform duration-300 hover:scale-105 active:scale-95"
      >
        {open ? <X size={22} /> : <Navigation size={22} fill="currentColor" />}
      </button>
    </div>
  );
}

type PinKey = "who" | "min";
type Pin = { st: ScrollTrigger | null; stops: number[] };

export default function Landing() {
  const root = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const minRow = useRef<HTMLDivElement>(null);
  // The two pinned horizontal scrollers: their ScrollTrigger and the progress value of each card position
  const pins = useRef<Record<PinKey, Pin>>({
    who: { st: null, stops: [0] },
    min: { st: null, stops: [0] },
  });
  const lenisRef = useRef<Lenis | null>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const motionTl = useRef<gsap.core.Timeline | null>(null);
  const motionBtn = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [motionOpen, setMotionOpen] = useState(false);
  // The current year is read after load, not during render, because Next.js
  // prerenders this page and would freeze the date at build time.
  const [year, setYear] = useState(2026);
  const [email, setEmail] = useState("");
  const [sub, setSub] = useState<
    "idle" | "sending" | "done" | "error" | "unset"
  >("idle");
  useEffect(() => setYear(new Date().getFullYear()), []);
  const { ask, enable } = useTilt(bg);

  /* Smooth, inertial scrolling (Lenis), driven by GSAP's ticker so ScrollTrigger stays in sync */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenisRef.current = lenis;

    // After the person stops scrolling inside a pinned section, settle on a card
    let idle = 0;
    const snapToCard = () => {
      const y = lenis.scroll;
      for (const { st, stops } of Object.values(pins.current)) {
        if (!st || y <= st.start || y >= st.end) continue;
        const p = (y - st.start) / (st.end - st.start);
        const target =
          st.start + gsap.utils.snap(stops, p) * (st.end - st.start);
        if (Math.abs(target - y) > 2)
          lenis.scrollTo(target, { duration: 0.6, easing: easeOut });
        return;
      }
    };
    lenis.on("scroll", () => {
      ScrollTrigger.update();
      clearTimeout(idle);
      idle = window.setTimeout(snapToCard, 160);
    });

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      clearTimeout(idle);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  /* Mobile menu: a circle opens from the burger, the links rise in one by one */
  useEffect(() => {
    const ctx = gsap.context(() => {
      const origin = "calc(100% - 2.75rem) 2.75rem";
      menuTl.current = gsap
        .timeline({ paused: true })
        .set(".menu-panel", { visibility: "visible" })
        .fromTo(
          ".menu-panel",
          { clipPath: `circle(0vmax at ${origin})` },
          {
            clipPath: `circle(150vmax at ${origin})`,
            duration: 0.8,
            ease: "power3.inOut",
          },
          0,
        )
        .fromTo(
          ".menu-link",
          { yPercent: 110 },
          { yPercent: 0, duration: 0.7, stagger: 0.06, ease: "expo.out" },
          0.3,
        )
        .fromTo(
          ".menu-foot",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
          0.6,
        );
      if (matchMedia("(prefers-reduced-motion: reduce)").matches)
        menuTl.current.timeScale(20);
    }, root);
    return () => {
      ctx.revert();
      menuTl.current = null;
    };
  }, []);
  useEffect(() => {
    const tl = menuTl.current;
    if (!tl) return;
    if (menuOpen) tl.timeScale(1).play();
    else tl.timeScale(1.6).reverse();
  }, [menuOpen]);
  useEffect(() => {
    if (!menuOpen) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    const wide = matchMedia("(min-width: 768px)");
    const onWide = () => wide.matches && setMenu(false);
    window.addEventListener("keydown", esc);
    wide.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", esc);
      wide.removeEventListener("change", onWide);
    };
  }, [menuOpen]);

  /* "Enable motion" pop-up. Only phones and tablets that ask permission for motion
     sensors (iPhone, iPad) ever see it, and only once per visit. */
  useEffect(() => {
    const ctx = gsap.context(() => {
      motionTl.current = gsap
        .timeline({ paused: true })
        .set(".motion-modal", { visibility: "visible" })
        .fromTo(
          ".motion-back",
          { opacity: 0 },
          { opacity: 1, duration: 0.35 },
          0,
        )
        .fromTo(
          ".motion-card",
          { y: 48, scale: 0.9, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.7)" },
          0.05,
        )
        .fromTo(
          ".motion-in",
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.07,
            duration: 0.4,
            ease: "power2.out",
          },
          0.25,
        );
      if (matchMedia("(prefers-reduced-motion: reduce)").matches)
        motionTl.current.timeScale(20);
    }, root);
    return () => {
      ctx.revert();
      motionTl.current = null;
    };
  }, []);
  useEffect(() => {
    const tl = motionTl.current;
    if (!tl) return;
    if (!motionOpen) {
      tl.timeScale(1.6).reverse();
      return;
    }
    tl.timeScale(1).play();
    const focus = window.setTimeout(() => motionBtn.current?.focus(), 350);
    // The phone icon tilts back and forth to show what the effect does
    const ctx = gsap.context(() => {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        gsap.fromTo(
          ".motion-ico",
          { rotate: -14 },
          {
            rotate: 14,
            duration: 0.9,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
          },
        );
    }, root);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && closeMotion();
    window.addEventListener("keydown", esc);
    return () => {
      clearTimeout(focus);
      ctx.revert();
      window.removeEventListener("keydown", esc);
    };
  }, [motionOpen]);
  useEffect(() => {
    if (!ask) return;
    try {
      if (sessionStorage.getItem("motion-asked")) return;
    } catch {}
    const id = window.setTimeout(() => setMotionOpen(true), 3800); // after the intro has played
    return () => clearTimeout(id);
  }, [ask]);

  const closeMotion = () => {
    setMotionOpen(false);
    try {
      sessionStorage.setItem("motion-asked", "1");
    } catch {}
  };
  const allowMotion = async () => {
    try {
      await enable(); // must run from a tap: iOS refuses otherwise
    } catch {}
    closeMotion();
  };

  const setMenu = (open: boolean) => {
    setMenuOpen(open);
    const l = lenisRef.current;
    if (open) l?.stop();
    else l?.start();
    // Without Lenis (reduced motion) fall back to plain overflow
    document.documentElement.style.overflow = open && !l ? "hidden" : "";
  };

  /* Intro + scroll animations */
  useEffect(() => {
    // Reveals are driven by what is really on screen (IntersectionObserver), not by
    // scroll maths, so they stay correct inside and after the pinned sections.
    const watchers = new Map<Element, gsap.core.Timeline>();
    const observers = new Map<number, IntersectionObserver>();
    const watch = (target: Element, tl: gsap.core.Timeline, th = 0.01) => {
      let io = observers.get(th);
      if (!io) {
        io = new IntersectionObserver(
          (entries) => {
            for (const en of entries) {
              const t = watchers.get(en.target);
              if (!t) continue;
              if (!en.isIntersecting)
                t.pause(0); // fully out of view: ready to replay
              else if (en.intersectionRatio >= th) t.play();
            }
          },
          { threshold: [0, th] },
        );
        observers.set(th, io);
      }
      watchers.set(target, tl);
      io.observe(target);
    };

    const ctx = gsap.context(() => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(".ld", { display: "none" });
        return;
      }

      // Plays when an element enters from either direction, and resets
      // off screen so it is ready to play again.
      const replay = "play reset play reset";

      gsap.set(".ch", { yPercent: 110 });
      gsap.set("[data-clip]", { clipPath: "inset(100% 0 0 0)" });
      gsap.set("[data-clip] img", { scale: 1.35 });

      // 1. Loader counter, then curtain lifts into the hero
      const n = { v: 0 };
      gsap
        .timeline()
        .to(n, {
          v: 100,
          duration: 1.4,
          ease: "power2.inOut",
          onUpdate: () => {
            const el = document.querySelector(".ld-n");
            if (el) el.textContent = String(Math.round(n.v));
          },
        })
        .to(".ld", { yPercent: -100, duration: 0.9, ease: "power4.inOut" })
        .from(
          ".hero-img img",
          { scale: 1.25, duration: 1.8, ease: "expo.out" },
          "<0.1",
        )
        .to(
          ".hero .ch",
          { yPercent: 0, duration: 1, stagger: 0.03, ease: "expo.out" },
          "<0.3",
        )
        // fromTo, not from: explicit start and end values mean the buttons
        // always finish visible, whatever CSS or Strict Mode did beforehand.
        .fromTo(
          ".hero-in",
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.1,
            duration: 0.8,
            clearProps: "transform,opacity",
          },
          "<0.3",
        );

      // 2. Hero photo drifts slower than the page
      gsap.to(".hero-img", {
        yPercent: 10,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // 3. Pinned horizontal scrollers (Who we are, Ministries): the page
      // scrolls down, the cards travel sideways. Pins refresh first
      // (refreshPriority) so everything below them counts their spacing.
      const makePin = (
        key: PinKey,
        sec: string,
        rowEl: HTMLElement,
        priority: number,
      ) => {
        const cardEls = () =>
          Array.from(rowEl.querySelectorAll<HTMLElement>(".hcard"));
        const padOf = (side: "paddingLeft" | "paddingRight") =>
          parseFloat(getComputedStyle(rowEl)[side]) || 0;
        const maxX = () => {
          const c = cardEls();
          const last = c[c.length - 1];
          return Math.max(
            0,
            last.offsetLeft +
              last.offsetWidth +
              padOf("paddingRight") -
              rowEl.clientWidth,
          );
        };
        // The row stops being a native scroller and gets moved by GSAP instead
        gsap.set(rowEl, { overflowX: "visible", scrollSnapType: "none" });
        const tween = gsap.to(rowEl, {
          x: () => -maxX(),
          ease: "none",
          scrollTrigger: {
            trigger: sec,
            start: "top top",
            end: () => "+=" + Math.max(maxX(), 1),
            pin: true,
            scrub: true, // Lenis already smooths the scroll, so no extra lag here
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: priority,
            onRefresh: () => {
              const m = maxX();
              const raw = cardEls().map((c) =>
                m > 0
                  ? Math.min(
                      1,
                      Math.max(0, (c.offsetLeft - padOf("paddingLeft")) / m),
                    )
                  : 0,
              );
              const unique = new Set(
                [...raw, 1].map((v) => Math.round(v * 1000) / 1000),
              );
              pins.current[key].stops = [...unique].sort((a, b) => a - b);
            },
          },
        });
        pins.current[key].st = tween.scrollTrigger ?? null;
        return tween;
      };
      const whoTween = makePin("who", ".who-sec", row.current!, 2);
      makePin("min", ".min-sec", minRow.current!, 1);

      // 4. Sermon image curtain opens + inner zoom settles as its card slides in (replays)
      gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: el,
              containerAnimation: whoTween,
              start: "left 90%",
              toggleActions: replay,
            },
          })
          .fromTo(
            el,
            { clipPath: "inset(100% 0 0 0)" },
            { clipPath: "inset(0% 0 0 0)", duration: 1.2, ease: "expo.out" },
          )
          .fromTo(
            el.querySelector("img"),
            { scale: 1.35 },
            { scale: 1, duration: 1.6, ease: "expo.out" },
            0,
          );
      });

      // 5. Headline character reveals (replay when scrolled back into view)
      gsap.utils.toArray<HTMLElement>(".split").forEach((el) => {
        if (el.closest(".who-sec, .min-sec")) return; // those reveal with their cards below
        const tl = gsap
          .timeline({ paused: true })
          .fromTo(
            el.querySelectorAll(".ch"),
            { yPercent: 110 },
            { yPercent: 0, duration: 0.9, stagger: 0.02, ease: "expo.out" },
          );
        watch(el.closest("h2, p") ?? el, tl);
      });

      // 6. Who we are + Ministries: headline letters and cards reveal together
      const secIn = (sel: string) =>
        gsap
          .timeline({ paused: true })
          .fromTo(
            `${sel} .split .ch`,
            { yPercent: 110 },
            { yPercent: 0, duration: 0.9, stagger: 0.02, ease: "expo.out" },
          )
          .fromTo(
            `${sel} .hcard`,
            { y: 60, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.12, duration: 1, ease: "expo.out" },
            0.25,
          );
      for (const sel of [".who-sec", ".min-sec"]) {
        const el = root.current?.querySelector(sel);
        if (el) watch(el, secIn(sel), 0.3);
      }

      // 6b. Footer glow breathes slowly
      gsap.to(".ft-glow", {
        opacity: 0.65,
        duration: 3.2,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
      });

      // 7. Marquee speeds up with scroll velocity
      const mq = gsap.to(".mq", {
        xPercent: -50,
        repeat: -1,
        duration: 28,
        ease: "none",
      });
      ScrollTrigger.create({
        onUpdate: (s) => {
          mq.timeScale(1 + Math.abs(s.getVelocity()) / 250);
          gsap.to(mq, { timeScale: 1, duration: 0.8, overwrite: true });
        },
      });
    }, root);

    // Re-measure once fonts and images have settled
    let alive = true;
    const refresh = () => alive && ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      alive = false;
      window.removeEventListener("load", refresh);
      observers.forEach((o) => o.disconnect());
      ctx.revert();
      pins.current.who.st = null;
      pins.current.min.st = null;
    };
  }, []);

  /* Magnetic pull + press squish on [data-magnet] buttons (mouse devices only) */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!matchMedia("(hover: hover)").matches) return;

    const undo: (() => void)[] = [];
    root.current
      ?.querySelectorAll<HTMLElement>("[data-magnet]")
      .forEach((el) => {
        const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
        const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          x((e.clientX - (r.left + r.width / 2)) * 0.25);
          y((e.clientY - (r.top + r.height / 2)) * 0.25);
        };
        const leave = () => {
          x(0);
          y(0);
          gsap.to(el, { scale: 1, duration: 0.3 });
        };
        const down = () => gsap.to(el, { scale: 0.94, duration: 0.15 });
        const up = () =>
          gsap.to(el, { scale: 1, duration: 0.4, ease: "back.out(3)" });

        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        el.addEventListener("pointerdown", down);
        el.addEventListener("pointerup", up);
        undo.push(() => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
          el.removeEventListener("pointerdown", down);
          el.removeEventListener("pointerup", up);
          gsap.set(el, { clearProps: "x,y,scale" });
        });
      });
    return () => undo.forEach((f) => f());
  }, []);

  /* Cards (Who we are + Ministries): lift, glow, icon pop, arrow nudge, image zoom.
     Mouse devices get it on hover (plus tilt toward the cursor). On phones the
     card nearest the centre of the screen gets the same treatment. */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = matchMedia("(hover: hover)").matches;
    const cards = Array.from(
      root.current?.querySelectorAll<HTMLElement>(".hcard") ?? [],
    );

    const flat = "0 0 0 0 rgba(0,0,0,0)";
    const api = new Map<
      HTMLElement,
      { enter: () => void; leave: () => void }
    >();
    const undo: (() => void)[] = [];

    cards.forEach((card) => {
      const ico = card.querySelector<HTMLElement>("[data-ico]");
      const flip = ico?.hasAttribute("data-flip");
      const arrow = card.querySelector<HTMLElement>("[data-arrow]");
      const glow = card.querySelector<HTMLElement>("[data-glow]");
      const media = card.querySelector<HTMLElement>(
        "[data-clip], [data-media]",
      );
      const illu = card.querySelector<HTMLElement>("[data-illu]");
      const rx = gsap.quickTo(card, "rotationX", {
        duration: 0.5,
        ease: "power3",
      });
      const ry = gsap.quickTo(card, "rotationY", {
        duration: 0.5,
        ease: "power3",
      });
      gsap.set(card, { transformPerspective: 900, boxShadow: flat });

      const enter = () => {
        gsap.to(card, {
          y: -10,
          boxShadow: "0 28px 50px -18px rgba(0,0,0,.32)",
          duration: 0.45,
          ease: "power3.out",
          overwrite: "auto",
        });
        if (ico)
          gsap.to(ico, {
            ...(flip ? { backgroundColor: "#141414", color: "#ffffff" } : {}),
            scale: 1.12,
            rotate: -10,
            duration: 0.5,
            ease: "back.out(2.2)",
            overwrite: "auto",
          });
        if (arrow)
          gsap.to(arrow, {
            x: 4,
            y: -4,
            duration: 0.35,
            ease: "power3.out",
            overwrite: "auto",
          });
        if (glow)
          gsap.to(glow, { opacity: 1, duration: 0.4, overwrite: "auto" });
        if (media)
          gsap.to(media, {
            scale: 1.07,
            duration: 0.9,
            ease: "power3.out",
            overwrite: "auto",
          });
        if (illu)
          gsap.to(illu, {
            rotate: 8,
            scale: 1.1,
            y: -8,
            duration: 0.8,
            ease: "power3.out",
            overwrite: "auto",
          });
      };
      const leave = () => {
        rx(0);
        ry(0);
        gsap.to(card, {
          y: 0,
          boxShadow: flat,
          duration: 0.5,
          ease: "power3.out",
          overwrite: "auto",
        });
        if (ico)
          gsap.to(ico, {
            ...(flip ? { backgroundColor: "#f4f4f4", color: "#141414" } : {}),
            scale: 1,
            rotate: 0,
            duration: 0.45,
            ease: "power3.out",
            overwrite: "auto",
          });
        if (arrow)
          gsap.to(arrow, {
            x: 0,
            y: 0,
            duration: 0.35,
            ease: "power3.out",
            overwrite: "auto",
          });
        if (glow)
          gsap.to(glow, { opacity: 0, duration: 0.4, overwrite: "auto" });
        if (media)
          gsap.to(media, {
            scale: 1,
            duration: 0.7,
            ease: "power3.out",
            overwrite: "auto",
          });
        if (illu)
          gsap.to(illu, {
            rotate: 0,
            scale: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            overwrite: "auto",
          });
      };
      api.set(card, { enter, leave });

      if (fine) {
        const onEnter = (e: PointerEvent) =>
          e.pointerType === "mouse" && enter();
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          card.style.setProperty("--mx", `${px * 100}%`);
          card.style.setProperty("--my", `${py * 100}%`);
          rx(-(py - 0.5) * 8);
          ry((px - 0.5) * 8);
        };
        card.addEventListener("pointerenter", onEnter);
        card.addEventListener("pointermove", onMove);
        card.addEventListener("pointerleave", leave);
        undo.push(() => {
          card.removeEventListener("pointerenter", onEnter);
          card.removeEventListener("pointermove", onMove);
          card.removeEventListener("pointerleave", leave);
        });
      }
      undo.push(() => {
        gsap.killTweensOf(
          [card, ico, arrow, glow, media, illu].filter(Boolean),
        );
        gsap.set(card, { clearProps: "boxShadow" });
      });
    });

    if (!fine) {
      // Touch: the card closest to the middle of the screen is "focused"
      let focused: HTMLElement | null = null;
      let raf = 0;
      const pick = () => {
        raf = 0;
        const vh = innerHeight;
        const mid = innerWidth / 2;
        let best: HTMLElement | null = null;
        let bestD = Infinity;
        const secs =
          root.current?.querySelectorAll<HTMLElement>(".who-sec, .min-sec");
        for (const sec of Array.from(secs ?? [])) {
          const r = sec.getBoundingClientRect();
          if (Math.min(r.bottom, vh) - Math.max(r.top, 0) < vh * 0.5) continue;
          for (const c of Array.from(
            sec.querySelectorAll<HTMLElement>(".hcard"),
          )) {
            const cr = c.getBoundingClientRect();
            const d = Math.abs(cr.left + cr.width / 2 - mid);
            if (d < bestD) {
              bestD = d;
              best = c;
            }
          }
        }
        if (best === focused) return;
        if (focused) api.get(focused)?.leave();
        focused = best;
        if (focused) api.get(focused)?.enter();
      };
      const onScroll = () => {
        if (!raf) raf = requestAnimationFrame(pick);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      ScrollTrigger.addEventListener("refresh", onScroll);
      onScroll();
      undo.push(() => {
        cancelAnimationFrame(raf);
        window.removeEventListener("scroll", onScroll);
        ScrollTrigger.removeEventListener("refresh", onScroll);
      });
    }
    return () => undo.forEach((f) => f());
  }, []);

  /* Glide to in-page anchors instead of jumping */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      const id = a?.getAttribute("href");
      if (!a || !id) return;
      const target = id === "#" ? 0 : document.querySelector(id);
      if (target === null) return;
      e.preventDefault();
      // The pinned sections live inside spacers, so aim for where their pin starts
      const pin =
        id === "#about"
          ? pins.current.who.st
          : id === "#ministries"
            ? pins.current.min.st
            : null;
      lenisRef.current?.scrollTo(pin ? pin.start : (target as HTMLElement), {
        duration: 1.4,
        easing: easeInOut,
      });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const scrollRow = (key: PinKey, dir: number) => {
    const { st, stops } = pins.current[key];
    if (!st) {
      // Reduced motion: the row is a normal scrollable strip
      (key === "who" ? row : minRow).current?.scrollBy({
        left: dir * 350,
        behavior: "smooth",
      });
      return;
    }
    // The cards are driven by page scroll, so move the page to the next card stop
    const p = st.progress;
    const eps = 0.001;
    const to =
      dir > 0
        ? (stops.find((v) => v > p + eps) ?? stops[stops.length - 1])
        : ([...stops].reverse().find((v) => v < p - eps) ?? stops[0]);
    const y = st.start + to * (st.end - st.start);
    if (lenisRef.current)
      lenisRef.current.scrollTo(y, { duration: 0.9, easing: easeInOut });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!SUBSCRIBE_URL) return setSub("unset");
    setSub("sending");
    try {
      const res = await fetch(SUBSCRIBE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email }),
      });
      setSub(res.ok ? "done" : "error");
      if (res.ok) setEmail("");
    } catch {
      setSub("error");
    }
  };

  const social: { label: string; href: string; icon: React.ReactNode }[] = [
    {
      label: "Get directions",
      href: MAP_DIRECTIONS,
      icon: <Navigation size={16} />,
    },
    ...(CONTACT.email
      ? [
          {
            label: "Email us",
            href: `mailto:${CONTACT.email}`,
            icon: <Mail size={16} />,
          },
        ]
      : []),
    ...(CONTACT.phone
      ? [
          {
            label: "Call us",
            href: `tel:${CONTACT.phone}`,
            icon: <Phone size={16} />,
          },
        ]
      : []),
    ...(CONTACT.instagram
      ? [
          {
            label: "Instagram",
            href: CONTACT.instagram,
            icon: <InstagramIcon />,
          },
        ]
      : []),
  ];

  const arrows = (key: PinKey) => (
    <div className="hidden gap-2 md:flex">
      {[-1, 1].map((d) => (
        <button
          key={d}
          onClick={() => scrollRow(key, d)}
          aria-label={d < 0 ? "Previous" : "Next"}
          className="grid size-11 place-items-center rounded-full bg-white transition hover:bg-char hover:text-white"
        >
          {d < 0 ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
        </button>
      ))}
    </div>
  );

  const cardSize = "hcard w-[78%] shrink-0 snap-start rounded-3xl sm:w-[330px]";
  const rowClass =
    "relative mt-8 flex max-h-105 min-h-60 flex-1 snap-x snap-mandatory scroll-pl-6 gap-5 overflow-x-auto px-6 pb-2 scrollbar-none md:mt-10 md:scroll-pl-12 md:px-12 [&::-webkit-scrollbar]:hidden";

  return (
    <div ref={root} className="overflow-x-clip">
      {/* Loader */}
      <div className="ld fixed inset-0 z-70 grid place-items-center bg-char text-white">
        <div className="flex items-center gap-3">
          <img
            src={LOGO}
            alt=""
            className="size-14 rounded-full object-cover"
          />
          <span className="font-display text-xl font-medium">
            Miracle Breed Assembly
          </span>
        </div>
        <span className="ld-n absolute bottom-8 right-8 text-7xl font-light tabular-nums">
          0
        </span>
      </div>

      {/* Mobile menu button: fixed, so you can open the menu from anywhere on the page */}
      <button
        type="button"
        onClick={() => setMenu(!menuOpen)}
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        className="hero-in fixed right-6 top-5 z-65 grid size-11 place-items-center rounded-full border border-white/25 bg-char/50 text-white shadow-lg backdrop-blur-md md:hidden"
      >
        <span className="relative block h-3.5 w-5">
          <span
            className={`absolute left-0 top-0 h-0.5 w-full rounded bg-current transition-transform duration-300 ${menuOpen ? "translate-y-1.5 rotate-45" : ""}`}
          />
          <span
            className={`absolute bottom-0 left-0 h-0.5 w-full rounded bg-current transition-transform duration-300 ${menuOpen ? "-translate-y-1.5 -rotate-45" : ""}`}
          />
        </span>
      </button>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        style={{ visibility: "hidden" }}
        className="menu-panel fixed inset-0 z-60 flex flex-col bg-char/60 text-white backdrop-blur-2xl backdrop-saturate-150 md:hidden"
      >
        <div className="px-6 py-5">
          <img
            src={LOGO}
            alt=""
            className="size-11 rounded-full object-cover"
          />
        </div>
        <nav
          aria-label="Mobile"
          className="flex flex-1 flex-col justify-center px-6"
        >
          <ul>
            {menuItems.map(([label, id], i) => (
              <li
                key={label}
                className="overflow-hidden border-b border-white/15"
              >
                <a
                  href={`#${id}`}
                  onClick={() => setMenu(false)}
                  className="menu-link flex items-center justify-between py-4 text-4xl font-medium tracking-tight"
                >
                  <span className="flex items-baseline gap-4">
                    <i className="text-xs font-normal not-italic tabular-nums text-white/40">
                      {pad(i + 1)}
                    </i>
                    {label}
                  </span>
                  <ArrowUpRight size={22} className="text-white/40" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="menu-foot px-6 pb-8 pt-6">
          <ul className="space-y-2 text-sm text-white/70">
            {times.map(([a, b]) => (
              <li key={a} className="flex justify-between">
                <span>{a}</span>
                <span className="text-gold">{b}</span>
              </li>
            ))}
          </ul>
          <a
            href="#visit"
            onClick={() => setMenu(false)}
            className="mt-6 block rounded-full bg-white px-6 py-4 text-center text-sm font-semibold text-black"
          >
            Connect With Us
          </a>
        </div>
      </div>

      {/* Fixed map button */}
      <MapFab />

      {/* Hero */}
      <header className="hero relative flex min-h-svh flex-col justify-between overflow-hidden bg-black text-white">
        {/* Tilted by gyroscope / pointer. The inner wrapper takes the scroll parallax. */}
        <div
          ref={bg}
          className="absolute inset-0 scale-125 will-change-transform"
        >
          <div className="hero-img absolute inset-0">
            <img
              src="/hero.jpg"
              alt=""
              className="size-full object-cover grayscale contrast-125"
            />
          </div>
          <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-black/60" />
        </div>

        <nav className="hero-in relative z-10 flex items-center justify-between gap-4 px-6 py-5 md:px-12 md:py-8">
          <div className="flex items-center gap-8">
            <a href="#" className="shrink-0">
              <img
                src={LOGO}
                alt=""
                className="size-11 rounded-full object-cover"
              />
              <span className="sr-only">Miracle Breed Assembly home</span>
            </a>
            <ul className="hidden items-center gap-6 text-sm md:flex">
              {links.map(([l, id]) => (
                <li key={l}>
                  <a
                    href={`#${id}`}
                    className="text-white/85 transition hover:text-white"
                  >
                    {l}
                  </a>
                </li>
              ))}
              <li className="group relative">
                <button
                  aria-haspopup="menu"
                  className="flex items-center gap-1 text-white/85 transition hover:text-white"
                >
                  More
                  <ChevronDown
                    size={14}
                    className="transition group-hover:rotate-180 group-focus-within:rotate-180"
                  />
                </button>
                <div className="invisible absolute left-0 top-full pt-3 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <ul className="w-44 rounded-2xl bg-white p-2 text-char shadow-xl">
                    {moreLinks.map(([l, id]) => (
                      <li key={l}>
                        <a
                          href={`#${id}`}
                          className="block rounded-xl px-3 py-2 hover:bg-mist"
                        >
                          {l}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            </ul>
          </div>
          <div className="flex items-center gap-3">
            <LiveChip />
            <a
              href="#visit"
              data-magnet
              className="hidden rounded-full border border-white px-6 py-3 text-sm font-medium transition-colors hover:bg-white hover:text-char sm:inline-block"
            >
              Connect With Us
            </a>
            {/* Keeps the chip clear of the fixed menu button on phones */}
            <span aria-hidden className="size-11 md:hidden" />
          </div>
        </nav>

        <div className="relative z-10 px-6 pb-10 pt-20 md:px-12 md:pb-14">
          <div className="max-w-xl">
            <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
              <Split t="Where faith meets miracles" />
            </h1>
            <p className="hero-in mt-2 max-w-md text-base leading-relaxed text-white/85 md:text-lg">
              Wherever you are on your journey, you are welcome here. Whether
              you are seeking answers or looking for community, join us this
              Sunday at 8:00 AM.
            </p>
            <div className="mt-4 flex gap-3 md:mt-6 md:gap-4">
              <a
                href="#visit"
                data-magnet
                className="hero-in flex-1 rounded-full bg-white px-6 py-4 text-center text-sm font-semibold text-black transition-colors hover:bg-white/90 md:flex-none md:px-9"
              >
                Get Started
              </a>
              <a
                href="#ministries"
                data-magnet
                className="hero-in flex-1 rounded-full border border-white px-6 py-4 text-center text-sm font-semibold transition-colors hover:bg-white hover:text-black md:flex-none md:px-9"
              >
                Get Involved
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Who we are */}
      <section
        id="about"
        className="who-sec flex h-svh flex-col justify-center overflow-hidden bg-mist py-10 text-char md:py-14"
      >
        <div className="flex shrink-0 items-end justify-between gap-6 px-6 md:px-12">
          <div>
            <span className="text-xs uppercase tracking-wider text-char/55">
              Who we are
            </span>
            <h2 className="mt-5 max-w-2xl text-4xl font-normal leading-[1.1] md:text-5xl">
              <Split
                className="split"
                t="A welcoming home for every family, rooted in faith."
              />
            </h2>
          </div>
          {arrows("who")}
        </div>

        <div ref={row} className={`who-row ${rowClass}`}>
          {about.map(({ Icon, name, text, tag, img, href }) =>
            img ? (
              <a
                key={name}
                href={SERMON_URL}
                className={`${cardSize} group relative block overflow-hidden bg-char text-white`}
              >
                <div data-clip className="absolute inset-0">
                  <img
                    src={`/hero.jpg`} // swap for `/images/${img}.jpg` once the sermon photo is in /public/images
                    alt=""
                    className="size-full object-cover"
                  />
                </div>
                <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-black/20" />
                <img
                  src={LOGO}
                  alt=""
                  className="absolute left-6 top-6 size-11 rounded-full object-cover"
                />
                <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/25 backdrop-blur-md transition group-hover:scale-110">
                  <Play size={18} fill="currentColor" />
                </span>
                <div className="absolute inset-x-6 bottom-6">
                  <p className="text-sm text-white/75">{tag}</p>
                  <p className="font-semibold">{name}</p>
                </div>
              </a>
            ) : (
              <article
                key={name}
                className={`${cardSize} relative flex flex-col justify-between bg-white p-6`}
              >
                {/* Soft glow that follows the cursor */}
                <span
                  data-glow
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-3xl opacity-0"
                  style={{
                    background:
                      "radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(10,124,255,.14), transparent 70%)",
                  }}
                />
                <div>
                  <span
                    data-ico
                    data-flip
                    className="grid size-11 place-items-center rounded-full bg-mist"
                  >
                    {Icon && <Icon size={18} />}
                  </span>
                  <p className="mt-6 text-[17px] leading-snug">{text}</p>
                </div>
                <div className="flex items-center justify-between">
                  {href ? (
                    <a
                      href={href}
                      className="font-semibold after:absolute after:inset-0 after:rounded-3xl"
                    >
                      {name}
                    </a>
                  ) : (
                    <span className="font-semibold">{name}</span>
                  )}
                  {href && <ArrowUpRight data-arrow size={18} />}
                </div>
              </article>
            ),
          )}
        </div>
      </section>

      {/* Velocity marquee */}
      <div className="overflow-hidden border-y border-ink/10 py-6">
        <div className="mq font-display flex w-max text-5xl font-medium md:text-7xl">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center gap-8 pr-8">
              {["Worship", "Prayer", "Family", "Outreach", "Faith"].map(
                (w, i) => (
                  <span key={w} className="flex items-center gap-8">
                    {w}
                    <i
                      className={`size-4 rounded-full ${["bg-blue", "bg-gold", "bg-leaf"][i % 3]}`}
                    />
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Ministries: same pinned sideways scroll as Who we are */}
      <section
        id="ministries"
        className="min-sec flex h-svh flex-col justify-center overflow-hidden bg-paper/70 py-10 text-char md:py-14"
      >
        <div className="flex shrink-0 items-end justify-between gap-6 px-6 md:px-12">
          <div>
            <span className="text-xs uppercase tracking-wider text-char/55">
              Ministries
            </span>
            <h2 className="mt-5 max-w-2xl text-4xl font-normal leading-[1.1] md:text-5xl">
              <Split
                className="split"
                t="Faith that grows and serves together"
              />
            </h2>
          </div>
          {arrows("min")}
        </div>

        <div ref={minRow} className={`min-row ${rowClass}`}>
          {ministries.map(({ Icon, name, text, photo, tint }) => (
            <article
              key={name}
              className={`${cardSize} group relative overflow-hidden bg-ink text-white`}
            >
              <div data-media className="absolute inset-0">
                <img
                  src={photo ? `/images/${photo}.jpg` : MINISTRY_BG}
                  alt=""
                  className="size-full object-cover grayscale"
                  onError={(e) => (e.currentTarget.style.display = "none")}
                />
              </div>
              <div className={`absolute inset-0 ${tint}`} />
              {/* Large line illustration, drawn from the ministry's icon */}
              <Icon
                data-illu
                aria-hidden
                strokeWidth={1}
                className="absolute -right-8 top-12 size-56 text-white opacity-20"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />
              <span
                data-ico
                className="absolute left-5 top-5 grid size-11 place-items-center rounded-full bg-white text-ink"
              >
                <Icon size={20} />
              </span>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <h3 className="font-display text-xl font-medium">{name}</h3>
                <p className="mt-1 text-sm text-white/80">{text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Footer: glowing call-to-action card, then the link columns */}
      <footer
        id="visit"
        className="mt-3 rounded-t-4xl bg-char p-3 text-white md:p-4"
      >
        <div className="relative isolate overflow-hidden rounded-3xl ring-1 ring-white/5">
          <div
            aria-hidden
            className="ft-glow absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(ellipse 65% 42% at 50% 108%, rgba(10,124,255,.9) 0%, rgba(27,111,181,.55) 45%, transparent 75%), linear-gradient(to top, rgba(27,111,181,.75) 0%, rgba(27,111,181,.28) 22%, transparent 55%)",
            }}
          />
          <div className="mx-auto flex min-h-[26rem] max-w-3xl flex-col items-center justify-center px-6 py-24 text-center md:min-h-[30rem]">
            <h2 className="text-4xl font-semibold leading-[1.1] tracking-tight md:text-6xl">
              <Split
                className="split"
                t="Come as you are. There is a seat for you."
              />
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-white/60 md:text-base">
              Join us this Sunday at 8:00 AM. Bring your family, bring a friend,
              and expect a miracle.
            </p>
            <a
              href={MAP_DIRECTIONS}
              target="_blank"
              rel="noopener noreferrer"
              data-magnet
              className="mt-8 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-char"
            >
              Get directions
            </a>
          </div>
        </div>

        <div className="px-3 pb-6 pt-14 md:px-8">
          <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
            <div>
              <div className="flex items-center gap-3">
                <img
                  src={LOGO}
                  alt=""
                  className="size-11 rounded-full object-cover"
                />
                <span className="font-display text-lg font-semibold leading-tight">
                  Miracle Breed Assembly
                </span>
              </div>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
                A welcoming home for every family, rooted in faith.
              </p>
              <p className="mt-3 flex max-w-xs items-start gap-2 text-sm text-white/60">
                <MapPin size={14} className="mt-0.5 shrink-0" />
                {MAP_QUERY}
              </p>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-wider text-white/45">
                Site map
              </h3>
              <ul className="mt-5 space-y-3 text-sm">
                {links.map(([l, id]) => (
                  <li key={l}>
                    <a
                      href={`#${id}`}
                      className="text-white/85 transition-colors hover:text-gold"
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-wider text-white/45">
                Worship with us
              </h3>
              <ul className="mt-5 space-y-3 text-sm">
                {times.map(([a, b]) => (
                  <li key={a} className="text-white/85">
                    {a} <span className="text-gold">{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-wider text-white/45">
                Join us
              </h3>
              <div className="mt-5 flex gap-2">
                {social.map(({ label, href, icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="grid size-10 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                  >
                    {icon}
                  </a>
                ))}
              </div>
              <form
                onSubmit={subscribe}
                className="mt-4 flex items-center rounded-full border border-white/15 bg-white/5 p-1.5"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  aria-label="Email address"
                  className="min-w-0 flex-1 bg-transparent px-4 text-sm text-white outline-none placeholder:text-white/40"
                />
                <button
                  type="submit"
                  disabled={sub === "sending"}
                  className="rounded-full bg-white px-5 py-2.5 text-sm font-medium text-char disabled:opacity-60"
                >
                  Subscribe
                </button>
              </form>
              <p
                aria-live="polite"
                className="mt-2 min-h-5 text-xs text-white/60"
              >
                {sub === "done" && "Thank you. We will be in touch."}
                {sub === "error" && "Something went wrong. Please try again."}
                {sub === "unset" &&
                  "Sign-up is not connected yet. Set SUBSCRIBE_URL in Landing.tsx."}
              </p>
            </div>
          </div>

          <div className="mt-12 flex items-center justify-between gap-4 text-xs text-white/50">
            <p>© {year} Miracle Breed Assembly. All rights reserved.</p>
            <a href="#" className="transition-colors hover:text-white">
              Back to top
            </a>
          </div>
        </div>
      </footer>

      {/* Enable motion pop-up */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="motion-title"
        aria-hidden={!motionOpen}
        inert={!motionOpen}
        style={{ visibility: "hidden" }}
        className="motion-modal fixed inset-0 z-80 grid place-items-center px-5"
      >
        <div
          className="motion-back absolute inset-0 bg-black/55 backdrop-blur-sm"
          onClick={closeMotion}
        />
        <div className="motion-card relative w-full max-w-sm rounded-3xl border border-white/40 bg-white/85 p-7 text-center text-char shadow-2xl backdrop-blur-xl">
          <span className="motion-in mx-auto grid size-16 place-items-center rounded-full bg-char text-white">
            <Smartphone size={28} className="motion-ico" />
          </span>
          <h2
            id="motion-title"
            className="motion-in mt-5 text-2xl font-semibold tracking-tight"
          >
            Bring the page to life
          </h2>
          <p className="motion-in mt-2 text-[15px] leading-relaxed text-char/70">
            Tilt your phone and the photo at the top moves with you. This only
            uses your phone&apos;s motion sensors. Nothing is recorded or sent
            anywhere.
          </p>
          <button
            ref={motionBtn}
            onClick={allowMotion}
            className="motion-in mt-6 w-full rounded-full bg-char px-6 py-4 text-sm font-semibold text-white"
          >
            Enable motion
          </button>
          <button
            onClick={closeMotion}
            className="motion-in mt-1 w-full rounded-full px-6 py-3 text-sm font-medium text-char/60"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
