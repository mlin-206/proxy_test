import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Title } from "./Identity";
import { site, number } from "../content";

function Portal({
  index,
  still,
  loading,
}: {
  index: number;
  still: boolean;
  loading: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const mode = useRef(index);
  useEffect(() => {
    mode.current = index;
  }, [index]);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    if (still || loading) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    import("../scene/sculpture")
      .then(({ mountScene }) => {
        if (cancelled || !canvas.current) return;
        dispose = mountScene(canvas.current, mode);
        setFallback(!dispose);
      })
      .catch(() => {
        if (!cancelled) setFallback(true);
      });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [still, loading]);
  return (
    <div className="portal" aria-hidden="true">
      {(still || fallback) && (
        <img className="still" src={"/portal-" + index + ".webp"} alt="" />
      )}
      {!still && <canvas ref={canvas} />}
    </div>
  );
}

export function Hero({ still, loading }: { still: boolean; loading: boolean }) {
  const [index, setIndex] = useState(0);
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    if (still) return;
    const el = hero.current!;
    const style = el.style;
    let travel = 0
    let target = 0
    let frame = 0
    function update() {
      target = Math.max(0, Math.min(window.scrollY / el.offsetHeight, 1))
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function draw() {
      travel += (target - travel) * 0.2
      if (Math.abs(target - travel) < 0.001) travel = target
      style.setProperty("--travel", String(travel));
      const opacity = Math.max(0, 1 - travel * 3.4)
      style.setProperty("--opacity", String(Math.max(0, 1 - travel * 1.7)))
      if (el.inert !== (opacity < 0.02)) el.inert = opacity < 0.02
      if (travel !== target) frame = requestAnimationFrame(draw)
      else frame = 0
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(frame)
      el.removeAttribute("style");
      el.inert = false;
    };
  }, [still]);
  return (
    <div id="home" className="journey">
      <section ref={hero} className="hero">
        <div className="dust" aria-hidden="true">
          {Array.from({ length: 28 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 47) % 100) + "%",
                top: 12 + ((i * 11) % 61) + "%",
                animationDelay: -i * 1.21 + "s",
              }}
            />
          ))}
        </div>
        <Portal loading={loading} index={index} still={still} />
        <div className="hero-copy">
          <Title />
          <div className="festival-meta">
            {site.date}
            <i />
            {site.location}
          </div>
          <a className="button primary" href="#events">
            Explore Events <ArrowUpRight size={20} strokeWidth={2.2} />
          </a>
        </div>
        <div className="hero-controls">
          <span className="coordinates" aria-hidden="true">
            <span>10.55° N</span> <span>76.22° E</span>
          </span>
          <a href="#about" className="scroll-link">
            Scroll to explore <ArrowDown size={16} />
          </a>
          <div
            className="switcher"
            role="group"
            aria-label="Change portal geometry"
          >
            <span aria-live="polite">
              {number(index)} <b>/</b> <span>03</span>
            </span>
            <button
              className="circle"
              aria-label="Previous portal"
              onClick={() => setIndex((index + 2) % 3)}
            >
              <ArrowLeft />
            </button>
            <button
              className="circle"
              aria-label="Next portal"
              onClick={() => setIndex((index + 1) % 3)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
