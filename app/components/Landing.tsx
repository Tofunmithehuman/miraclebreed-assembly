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
  HandHeart,
  Heart,
  HeartHandshake,
  MapPin,
  Music2,
  Navigation,
  Play,
  Smartphone,
  Sparkles,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

/* ---- Content: edit freely ---- */
const MAP_QUERY = "Miracle Breed Assembly"; // replace with the full street address, e.g. "Miracle Breed Assembly, 12 Example Street, Lagos"
const MAP_EMBED = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=15&output=embed`;
const MAP_DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(MAP_QUERY)}`;
const SERMON_URL = "#"; // paste your latest sermon link here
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

const ministries = [
  {
    Icon: Music2,
    name: "Worship & choir",
    text: "Lifting the name of Jesus in song.",
    img: "choir",
  },
  {
    Icon: HandHeart,
    name: "Prayer",
    text: "Standing in the gap for one another.",
    img: "prayer",
  },
  {
    Icon: Users,
    name: "Youth & children",
    text: "Raising the next generation in faith.",
    img: "youth",
  },
  {
    Icon: HeartHandshake,
    name: "Outreach",
    text: "Serving our community with love.",
    img: "outreach",
  },
];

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
      className="flex items-center rounded-lg border border-white bg-black/30 p-[3px] text-sm backdrop-blur-sm"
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

/* Real Google Map in a box that opens and closes. The iframe loads on first open. */
function MapToggle() {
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
    <div className="hero-in relative z-20 self-start md:self-auto">
      <div
        id="hero-map"
        role="region"
        aria-label="Map to Miracle Breed Assembly"
        inert={!open}
        className={`absolute bottom-full left-0 mb-4 w-[min(calc(100vw-3rem),380px)] origin-bottom-left overflow-hidden rounded-3xl bg-white text-char shadow-2xl transition duration-300 md:left-auto md:right-0 md:origin-bottom-right ${open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-3 scale-95 opacity-0"}`}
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
        aria-controls="hero-map"
        className="flex items-center gap-3 rounded-full border border-white/40 bg-white/15 py-2 pl-6 pr-2 text-sm font-semibold backdrop-blur-md transition hover:bg-white/25"
      >
        {open ? "Close map" : "View map"}
        <span className="grid size-9 place-items-center rounded-full bg-pin text-white">
          {open ? (
            <X size={16} />
          ) : (
            <Navigation size={16} fill="currentColor" />
          )}
        </span>
      </button>
    </div>
  );
}

export default function Landing() {
  const root = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const hST = useRef<ScrollTrigger | null>(null); // the pinned horizontal scroll
  const stops = useRef<number[]>([0]); // progress value of each card position
  const lenisRef = useRef<Lenis | null>(null);
  const { ask, enable } = useTilt(bg);

  /* Smooth, inertial scrolling (Lenis), driven by GSAP's ticker so ScrollTrigger stays in sync */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenisRef.current = lenis;

    // After the person stops scrolling inside the pinned section, settle on a card
    let idle = 0;
    const snapToCard = () => {
      const st = hST.current;
      if (!st) return;
      const y = lenis.scroll;
      if (y <= st.start || y >= st.end) return; // outside the pin
      const p = (y - st.start) / (st.end - st.start);
      const target =
        st.start + gsap.utils.snap(stops.current, p) * (st.end - st.start);
      if (Math.abs(target - y) > 2)
        lenis.scrollTo(target, { duration: 0.6, easing: easeOut });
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

  /* Intro + scroll animations */
  useEffect(() => {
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

      // 2b. Who-we-are: the page scrolls down, the cards travel sideways.
      // Created before the triggers below it so pin spacing is counted.
      const rowEl = row.current!;
      const cardEls = () =>
        Array.from(rowEl.querySelectorAll<HTMLElement>(".who-card"));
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
      let whoIn: gsap.core.Timeline | undefined; // headline + cards reveal, built in step 5
      const h = gsap.to(rowEl, {
        x: () => -maxX(),
        ease: "none",
        scrollTrigger: {
          trigger: ".who-sec",
          start: "top top",
          end: () => "+=" + Math.max(maxX(), 1),
          pin: true,
          scrub: true, // Lenis already smooths the scroll, so no extra lag here
          anticipatePin: 1,
          invalidateOnRefresh: true,
          // Safety net: whatever happened before, the section's content is
          // revealed the moment it pins.
          onEnter: () => whoIn?.play(),
          onEnterBack: () => whoIn?.play(),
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
            stops.current = [...unique].sort((a, b) => a - b);
          },
        },
      });
      hST.current = h.scrollTrigger ?? null;

      // 3. Image curtain opens + inner zoom settles (replays)
      gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: el,
              containerAnimation: h,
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

      // 4. Headline character reveals (replays). The pinned section's own
      // headline is revealed in step 5, together with its cards.
      gsap.utils.toArray<HTMLElement>(".split").forEach((el) => {
        if (el.closest(".who-sec")) return;
        gsap.fromTo(
          el.querySelectorAll(".ch"),
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: 0.9,
            stagger: 0.02,
            ease: "expo.out",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              toggleActions: replay,
            },
          },
        );
      });

      // 5. Who-we-are: the headline letters and the cards reveal together.
      // One trigger on the section itself (a block element that is always
      // measurable), instead of one on the inline headline and one on the row.
      // It never resets while pinned, only when you scroll back above it.
      whoIn = gsap
        .timeline({
          scrollTrigger: {
            trigger: ".who-sec",
            start: "top 80%",
            toggleActions: "play none none reset",
          },
        })
        .fromTo(
          ".who-sec .split .ch",
          { yPercent: 110 },
          { yPercent: 0, duration: 0.9, stagger: 0.02, ease: "expo.out" },
        )
        .fromTo(
          ".who-card",
          { y: 60, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.12, duration: 1, ease: "expo.out" },
          0.25,
        );

      // 6. Ministry cards rise in a scrubbed stagger (scrub already runs both ways)
      gsap.fromTo(
        ".mini",
        { yPercent: 40, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          stagger: 0.15,
          ease: "none",
          scrollTrigger: {
            trigger: ".mini-wrap",
            start: "top 80%",
            end: "top 25%",
            scrub: true,
          },
        },
      );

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
    return () => {
      ctx.revert();
      hST.current = null;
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

  /* Who-we-are cards: lift, tilt toward the cursor, glow that follows it,
     icon pop and arrow nudge (mouse devices only) */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!matchMedia("(hover: hover)").matches) return;
    const cards = root.current?.querySelectorAll<HTMLElement>(".who-card");
    if (!cards) return;

    const undo: (() => void)[] = [];
    cards.forEach((card) => {
      const ico = card.querySelector<HTMLElement>("[data-ico]");
      const arrow = card.querySelector<HTMLElement>("[data-arrow]");
      const glow = card.querySelector<HTMLElement>("[data-glow]");
      const media = card.querySelector<HTMLElement>("[data-clip]");
      const rx = gsap.quickTo(card, "rotationX", {
        duration: 0.5,
        ease: "power3",
      });
      const ry = gsap.quickTo(card, "rotationY", {
        duration: 0.5,
        ease: "power3",
      });
      const flat = "0 0 0 0 rgba(0,0,0,0)";
      gsap.set(card, { transformPerspective: 900, boxShadow: flat });

      const enter = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        gsap.to(card, {
          y: -10,
          boxShadow: "0 28px 50px -18px rgba(0,0,0,.32)",
          duration: 0.45,
          ease: "power3.out",
          overwrite: "auto",
        });
        if (ico)
          gsap.to(ico, {
            backgroundColor: "#141414",
            color: "#ffffff",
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
      };
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", `${px * 100}%`);
        card.style.setProperty("--my", `${py * 100}%`);
        rx(-(py - 0.5) * 8);
        ry((px - 0.5) * 8);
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
            backgroundColor: "#f4f4f4",
            color: "#141414",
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
      };

      card.addEventListener("pointerenter", enter);
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
      undo.push(() => {
        card.removeEventListener("pointerenter", enter);
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", leave);
        gsap.killTweensOf([card, ico, arrow, glow, media].filter(Boolean));
        gsap.set(card, { clearProps: "boxShadow" });
      });
    });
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
      // The pinned section lives inside a spacer, so aim for where its pin starts
      const pin = id === "#about" ? hST.current : null;
      lenisRef.current?.scrollTo(pin ? pin.start : (target as HTMLElement), {
        duration: 1.4,
        easing: easeInOut,
      });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const scrollRow = (dir: number) => {
    const st = hST.current;
    if (!st) {
      // Reduced motion: the row is a normal scrollable strip
      row.current?.scrollBy({ left: dir * 350, behavior: "smooth" });
      return;
    }
    // The cards are driven by page scroll, so move the page to the next card stop
    const s = stops.current;
    const p = st.progress;
    const eps = 0.001;
    const to =
      dir > 0
        ? (s.find((v) => v > p + eps) ?? s[s.length - 1])
        : ([...s].reverse().find((v) => v < p - eps) ?? s[0]);
    const y = st.start + to * (st.end - st.start);
    if (lenisRef.current)
      lenisRef.current.scrollTo(y, { duration: 0.9, easing: easeInOut });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const pill = "rounded-full border border-ink/15 px-3 py-1 text-xs";
  const cardSize =
    "who-card w-[78%] shrink-0 snap-start rounded-3xl sm:w-[330px]";

  return (
    <div ref={root} className="overflow-x-clip">
      {/* Loader */}
      <div className="ld fixed inset-0 z-50 grid place-items-center bg-char text-white">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt=""
            className="size-14 rounded-full bg-white p-1"
          />
          <span className="font-display text-xl font-medium">
            Miracle Breed Assembly
          </span>
        </div>
        <span className="ld-n absolute bottom-8 right-8 text-7xl font-light tabular-nums">
          0
        </span>
      </div>

      {/* Hero */}
      <header className="hero relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-black text-white">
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
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/60" />
        </div>

        <nav className="hero-in relative z-10 flex items-center justify-between gap-4 px-6 py-5 md:px-12 md:py-8">
          <div className="flex items-center gap-8">
            <a href="#" className="shrink-0">
              <img
                src="/logo.png"
                alt=""
                className="size-11 rounded-full bg-white p-1"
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
          </div>
        </nav>

        <div className="relative z-10 flex flex-col gap-10 px-6 pb-10 pt-20 md:flex-row md:items-end md:justify-between md:gap-12 md:px-12 md:pb-14">
          <div className="max-w-xl">
            <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
              <Split t="Where faith meets miracles" />
            </h1>
            <p className="hero-in mt-6 max-w-md text-base leading-relaxed text-white/85 md:text-lg">
              Wherever you are on your journey, you are welcome here. Whether
              you are seeking answers or looking for community, join us this
              Sunday at 8:00 AM.
            </p>
            <div className="mt-8 flex gap-3 md:mt-10 md:gap-4">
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
          <MapToggle />
        </div>
      </header>

      {/* Who we are */}
      <section
        id="about"
        className="who-sec flex h-[100svh] flex-col justify-center overflow-hidden bg-mist py-10 text-char md:py-14"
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
          <div className="hidden gap-2 md:flex">
            {[-1, 1].map((d) => (
              <button
                key={d}
                onClick={() => scrollRow(d)}
                aria-label={d < 0 ? "Previous" : "Next"}
                className="grid size-11 place-items-center rounded-full bg-white transition hover:bg-char hover:text-white"
              >
                {d < 0 ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={row}
          className="who-row relative mt-8 flex max-h-[420px] min-h-[240px] flex-1 snap-x snap-mandatory scroll-pl-6 gap-5 overflow-x-auto px-6 pb-2 [scrollbar-width:none] md:mt-10 md:scroll-pl-12 md:px-12 [&::-webkit-scrollbar]:hidden"
        >
          {about.map(({ Icon, name, text, tag, img, href }) =>
            img ? (
              <a
                key={name}
                href={SERMON_URL}
                className={`${cardSize} group relative block overflow-hidden bg-char text-white`}
              >
                <div data-clip className="absolute inset-0">
                  <img
                    src={`/images/${img}.jpg`}
                    alt=""
                    className="size-full object-cover"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                <img
                  src="/logo.png"
                  alt=""
                  className="absolute left-6 top-6 size-11 rounded-full bg-white p-1"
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

      {/* Ministries */}
      <section
        id="ministries"
        className="mx-3 mt-20 rounded-[2rem] bg-paper px-5 py-24 md:px-12"
      >
        <div className="text-center">
          <span className={pill}>Ministries</span>
          <h2 className="font-display mx-auto mt-6 max-w-2xl text-4xl font-medium md:text-5xl">
            <Split className="split" t="Faith that grows and serves together" />
          </h2>
        </div>
        <div className="mini-wrap mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ministries.map(({ Icon, name, text, img }) => (
            <article
              key={name}
              className="mini group relative aspect-[3/4] overflow-hidden rounded-3xl bg-ink"
            >
              {/* The CSS transition lives on the image, never on the .mini card GSAP moves */}
              <img
                src={`/images/${img}.jpg`}
                alt=""
                className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 to-transparent" />
              <span className="absolute left-4 top-4 grid size-11 place-items-center rounded-full bg-gold text-ink">
                <Icon size={20} />
              </span>
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <h3 className="font-display text-xl font-medium">{name}</h3>
                <p className="mt-1 text-sm text-white/75">{text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Visit + wordmark footer */}
      <footer
        id="visit"
        className="mt-3 overflow-hidden rounded-t-[2rem] bg-ink p-6 pb-0 text-white md:p-12 md:pb-0"
      >
        <div className="grid gap-10 md:grid-cols-2">
          <h2 className="font-display text-4xl font-medium md:text-6xl">
            <Split
              className="split"
              t="Come as you are. There is a seat for you."
            />
          </h2>
          <ul className="space-y-3 md:w-96 md:justify-self-end">
            {times.map(([a, b]) => (
              <li
                key={a}
                className="flex justify-between border-b border-white/15 pb-3"
              >
                <span>{a}</span>
                <span className="text-gold">{b}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="font-display mt-16 select-none whitespace-nowrap text-[12vw] font-semibold leading-[0.9] tracking-tight">
          <Split className="split" t="Miracle Breed" />
        </p>
      </footer>

      {ask && (
        <button
          onClick={enable}
          className="fixed right-5 top-24 z-40 flex items-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-medium text-char shadow-lg md:hidden"
        >
          <Smartphone size={16} /> Enable motion
        </button>
      )}
    </div>
  );
}
