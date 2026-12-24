import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  CalendarDays,
  MapPin,
  ArrowDown,
  ArrowUpRight,
} from "lucide-react";
import { Wordmark } from "./Identity";
import { site } from "../content";
import { afterOpening } from "../opening";

export function Hero({ still }: { still: boolean }) {
  const hero = useRef<HTMLElement>(null);
  const ride = useRef(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const journey = useRef({ progress: 0 });
  useEffect(() => {
    if (still) return;
    const el = hero.current!;
    const surface = canvas.current!;
    const about = document.getElementById("about")!;
    const frame = el.parentElement!;
    frame.classList.remove("flat");
    let stopped = false;
    let dispose: (() => void) | undefined;
    function fallback() {
      if (stopped) return;
      el.classList.remove("ready");
      frame.classList.add("flat");
      dispose?.();
      dispose = undefined;
    }
    surface.addEventListener("webglcontextlost", fallback);
    const nearHero = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      nearHero.disconnect();
      // Fetch code during the opening and create the context after it clears.
      Promise.all([import("../scene/crossing"), afterOpening()])
        .then(([{ crossing }]) => {
          if (!stopped)
            dispose = crossing(surface, about, journey.current, () => {
              el.classList.add("ready");
            });
        })
        .catch(fallback);
    }, { rootMargin: "160px" });
    nearHero.observe(el);
    nearHero.observe(about);

    function interrupt() {
      cancelAnimationFrame(ride.current);
    }
    const inputs = ["wheel", "touchstart", "keydown", "pointerdown"];
    inputs.forEach((type) =>
      window.addEventListener(type, interrupt, { passive: true }),
    );
    let renderedProgress = -1;
    let start = 0;
    let distance = 1;
    let pinned = false;
    function update() {
      const p = Math.min(1, Math.max(0, (scrollY - start) / distance));
      const inert = p > 0.2 && pinned;
      if (el.inert !== inert) el.inert = inert;
      if (renderedProgress === p) return;
      renderedProgress = p;
      journey.current.progress = p;
      el.style.setProperty("--travel", String(p));
      el.style.setProperty("--push", String(Math.min(1, p * 2.75)));
    }
    function measure() {
      const top = frame.getBoundingClientRect().top;
      start = scrollY + top;
      distance = Math.max(1, about.getBoundingClientRect().top - top - 76);
      pinned = frame.offsetHeight > el.offsetHeight;
      update();
    }
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(about);
    measure();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      interrupt();
      inputs.forEach((type) => window.removeEventListener(type, interrupt));
      stopped = true;
      nearHero.disconnect();
      observer.disconnect();
      surface.removeEventListener("webglcontextlost", fallback);
      window.removeEventListener("scroll", update);
      el.removeAttribute("style");
      el.inert = false;
      el.classList.remove("ready");
      dispose?.();
    };
  }, [still]);
  function enter(event: MouseEvent<HTMLAnchorElement>) {
    const about = document.getElementById("about");
    if (
      !about ||
      still ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      hero.current?.parentElement?.classList.contains("flat")
    )
      return;
    event.preventDefault();
    const start = scrollY;
    const distance = about.getBoundingClientRect().top - 76;
    const now = performance.now();
    const duration = Math.max(1400, 7600 * (1 - journey.current.progress));
    function advance(time: number) {
      const t = Math.min(1, Math.max(0, (time - now) / duration));
      const ramp = 0.16;
      const eased = t < ramp
        ? (t * t) / (2 * ramp)
        : t > 1 - ramp
          ? 1 - ramp - ((1 - t) * (1 - t)) / (2 * ramp)
          : t - ramp / 2;
      window.scrollTo({
        top: start + distance * eased / (1 - ramp),
        behavior: "instant",
      });
      if (t < 1) ride.current = requestAnimationFrame(advance);
      else {
        history.pushState(null, "", "#about");
        about?.focus({ preventScroll: true });
      }
    }
    ride.current = requestAnimationFrame(advance);
  }

  return (
    <>
      {!still && <canvas className="crossing" ref={canvas} aria-hidden="true" />}
      <div id="home" className={still ? "journey flat" : "journey"}>
        <section ref={hero} className="hero" aria-label="PROXY CSE">
          <div className="vista" aria-hidden="true">
            <div className="threshold-backdrop" />
          </div>
          <a
            href="#about"
            className="enter"
            onClick={enter}
            aria-label="Enter the portal"
          >
            <span className="micro">
              Enter <ArrowDown size={14} />
            </span>
          </a>
          <div className="hero-copy">
            <h1 aria-label={"PROXY " + site.edition}>
              <Wordmark />
              <sup>{site.edition}</sup>
            </h1>
            <div className="festival-meta">
              <CalendarDays />
              {site.date}
              <i />
              <MapPin />
              {site.location}
            </div>
            <a className="button primary" href="#events">
              Explore Events <ArrowUpRight size={21} />
            </a>
          </div>
          <div className="hero-controls micro">
            <a href="#about" className="scroll-link" onClick={enter}>
              <ArrowDown size={18} /> Scroll to explore
            </a>
          </div>
        </section>
      </div>
    </>
  );
}
