import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Layers3, Link2, LockKeyhole, Waves } from "lucide-react";
import FeatureDrawing from "./FeatureDrawing";

const features = [
  {
    icon: LockKeyhole,
    title: "File encryption",
    description: "CordBin encrypts each chunk with AES-256-GCM before storing it on Discord.",
    client: "Chunks up to 8 MiB",
    operation: "Encrypt chunks",
    storage: "Encrypted chunks",
    metadata: "Chunk locations",
  },
  {
    icon: Layers3,
    title: "Resumable uploads",
    description: "If an upload stops, select the same file again to send only the missing chunks.",
    client: "Missing chunks",
    operation: "Resume upload",
    storage: "New chunks",
    metadata: "Upload progress",
  },
  {
    icon: Waves,
    title: "Streaming decryption",
    description: "Start a preview or download while CordBin decrypts one chunk at a time.",
    client: "File stream",
    operation: "Decrypt chunks",
    storage: "Encrypted chunks",
    metadata: "Chunk order",
    reverse: true,
  },
  {
    icon: Link2,
    title: "Share links",
    description: "Choose when a link expires or revoke it whenever you need to.",
    client: "Shared link",
    operation: "Check access",
    metadata: "Token and expiry",
  },
];

const ROTATION_MS = 3500;

function FeatureProgress({ running, selected, onSelect }) {
  const bar = useRef(null);
  const elapsed = useRef(0);

  useEffect(() => {
    if (!running) return;
    const line = bar.current;
    let frame;
    let previous = performance.now();
    function tick(now) {
      elapsed.current += Math.max(0, now - previous);
      previous = now;
      const progress = Math.min(elapsed.current / ROTATION_MS, 1);
      line.style.transform = `scaleX(${progress})`;
      if (progress === 1) {
        onSelect((selected + 1) % features.length);
      } else {
        frame = requestAnimationFrame(tick);
      }
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, selected, onSelect]);

  return (
    <span
      ref={bar}
      aria-hidden="true"
      className="feature-progress absolute inset-x-0 top-0 h-0.5 origin-left bg-black"
      style={{ transform: "scaleX(0)" }}
    />
  );
}

export default function Features() {
  const [selected, setSelected] = useState(0);
  const [visible, setVisible] = useState(false);
  const panel = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    });
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="features" aria-labelledby="features-heading" className="corner-bracket bg-[var(--landing-section)] px-4 py-9 text-neutral-950 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-5 lg:mb-10">
        <div>
          <div className="mb-6 flex items-center gap-2 font-mono text-xs text-black/55">
            <span className="h-3.5 w-1 bg-black/40" />
            Features
          </div>
          <h2 id="features-heading" className="text-[clamp(1.85rem,4.2vw,3.6rem)]">
            How CordBin stores<br />and shares your files
          </h2>
        </div>
        <Link to="/architecture" className="corner-bracket inline-flex items-center gap-3 bg-white px-4 py-2.5 font-mono text-sm transition-colors hover:bg-black hover:text-white">
          View architecture <ArrowUpRight size={16} />
        </Link>
      </header>

      <div ref={panel} className="border border-black/15">
        <FeatureDrawing feature={features[selected]} />
        <div className="grid grid-cols-2 gap-px border-t border-black/15 bg-black/10 lg:grid-cols-4">
          {features.map((feature, index) => (
            <button
              type="button"
              key={feature.title}
              aria-pressed={selected === index}
              aria-controls="feature-drawing"
              onClick={() => setSelected(index)}
              className="group relative flex cursor-pointer flex-col items-start gap-2 bg-[var(--landing-panel)] p-3 text-left transition-colors hover:bg-white focus-visible:z-10 aria-pressed:bg-white sm:p-6"
            >
              {selected === index && (
                <FeatureProgress running={visible} selected={index} onSelect={setSelected} />
              )}
              <span className="mb-1 flex w-full items-center justify-between text-black/55 group-aria-pressed:text-black">
                <feature.icon aria-hidden="true" size={19} strokeWidth={1.65} />
                <span aria-hidden="true" className="font-mono text-xs">0{index + 1}</span>
              </span>
              <span className="text-base font-medium leading-snug tracking-tight sm:text-lg">{feature.title}</span>
              <span className="hidden text-sm leading-relaxed text-black/65 sm:block">{feature.description}</span>
            </button>
          ))}
        </div>
        <p className="min-h-28 border-t border-black/10 bg-white p-4 text-sm leading-relaxed text-black/70 sm:hidden">
          {features[selected].description}
        </p>
      </div>
    </section>
  );
}
