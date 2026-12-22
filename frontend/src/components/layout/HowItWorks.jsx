import { useState } from "react";
import { Database, HardDrive } from "lucide-react";
import workflow from "../../assets/workflow.svg";

const CHUNK_MIB = 8;
const exampleSizes = [12, 20, 28];

// Each viewport isolates one illustration on the 2:1 Recraft sheet.
const artwork = {
  split: { x: 145, width: 246 },
  store: { x: 400, width: 268 },
  stream: { x: 670, width: 200 },
};

function Illustration({ stage }) {
  const { x, width } = artwork[stage];
  const displayWidth = width * 158 / 270;
  return (
    <svg x={180 - displayWidth / 2} y="14" width={displayWidth} height="158"
      viewBox={`${x} 120 ${width} 270`} overflow="hidden">
      <image href={workflow} width="1024" height="512" />
    </svg>
  );
}

function Connections({ count, reverse }) {
  return (
    <g stroke="#515151" strokeWidth="1.2" fill="none" strokeLinejoin="round">
      <path d="M180 177V197" />
      {reverse && <path d="M175 183l5-6 5 6" />}
      {Array.from({ length: count }, (_, i) => {
        const x = 24 + (i + 0.5) * 312 / count;
        return (
          <g key={i}>
            <path d={`M180 197 H${x} V218`} />
            {!reverse && <path d={`M${x-5} 212l5 6 5-6`} />}
          </g>
        );
      })}
    </g>
  );
}

function FileDiagram({ chunks, stream = false }) {
  const spacing = 312 / chunks.length;
  return (
    <>
      <Illustration stage={stream ? "stream" : "split"} />
      <Connections count={chunks.length} reverse={stream} />
      {chunks.map((size, i) => (
        <g key={i} transform={`translate(${24 + (i + 0.5) * spacing} 239)`}>
          <rect x={-spacing / 2 + 4} y="-17" width={spacing - 8} height="34"
            fill={stream ? "#191919" : "#eff0ff"} stroke={stream ? "#191919" : "#5865f2"} />
          <text y="5" fill={stream ? "white" : "#303caa"}>
            {stream ? `Part 0${i + 1}` : `${size} MiB`}
          </text>
        </g>
      ))}
    </>
  );
}

function StoreChunks({ count }) {
  return (
    <>
      <Illustration stage="store" />
      <Connections count={2} />
      <g transform="translate(28 222)">
        <rect width="148" height="51" fill="white" stroke="#888" />
        <HardDrive x="29" y="7" size={16} strokeWidth={1.6} />
        <text x="85" y="20">Discord</text>
        <text x="74" y="40" fill="#303caa">{count} chunks</text>
      </g>
      <g transform="translate(184 222)">
        <rect width="148" height="51" fill="white" stroke="#888" />
        <Database x="29" y="7" size={16} strokeWidth={1.6} />
        <text x="85" y="20">MongoDB</text>
        <text x="74" y="40" fill="#303caa">{count} message IDs</text>
      </g>
    </>
  );
}

export default function HowItWorks() {
  const [size, setSize] = useState(20);
  const chunks = Array.from({ length: Math.ceil(size / CHUNK_MIB) }, (_, i) =>
    Math.min(CHUNK_MIB, size - i * CHUNK_MIB)
  );
  const steps = [
    {
      title: "Split the file",
      diagram: <FileDiagram chunks={chunks} />,
      description: `Your browser splits this ${size} MiB video into ${chunks.length} chunks of up to ${CHUNK_MIB} MiB each. If the upload stops, only missing chunks need to be sent again.`,
    },
    {
      title: "Encrypt and store",
      diagram: <StoreChunks count={chunks.length} />,
      description: "CordBin’s server encrypts each chunk before sending it to Discord. MongoDB records the message IDs so CordBin can find the chunks later.",
    },
    {
      title: "Stream the video",
      diagram: <FileDiagram chunks={chunks} stream />,
      description: "When you open the video, CordBin retrieves the chunks in order, decrypts them on the server and streams them to your browser.",
    },
  ];

  return (
    <section id="how-it-works" aria-labelledby="workflow-heading" className="corner-bracket bg-[var(--landing-section)] px-4 py-9 text-neutral-950 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-6 lg:mb-10">
        <div>
          <div className="mb-6 flex items-center gap-2 font-mono text-xs text-black/55">
            <span className="h-3.5 w-1 bg-black/40" />
            How it works
          </div>
          <h2 id="workflow-heading" className="text-[clamp(1.85rem,4.2vw,3.6rem)]">
            From upload<br />to playback
          </h2>
        </div>
        <fieldset>
          <legend className="mb-3 font-mono text-xs text-black/65">Example video size</legend>
          <div className="flex border border-black/20 bg-white">
            {exampleSizes.map(value => (
              <button
                key={value}
                type="button"
                aria-pressed={size === value}
                onClick={() => setSize(value)}
                className="cursor-pointer px-3 py-3 font-mono text-xs transition-colors hover:bg-black/5 focus-visible:z-10 aria-pressed:bg-black aria-pressed:text-white sm:px-5 sm:text-sm"
              >
                {value} MiB
              </button>
            ))}
          </div>
        </fieldset>
      </header>
      <ol className="grid gap-3 lg:grid-cols-3">
        {steps.map(({ title, diagram, description }, index) => (
          <li key={title} className="relative grid border border-black/12 bg-[var(--landing-panel)] sm:grid-cols-2 lg:block">
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
              <span className="absolute left-0 top-0 h-3.5 w-3.5 border-l border-t !border-black/50" />
              <span className="absolute right-0 top-0 h-3.5 w-3.5 border-r border-t !border-black/50" />
              <span className="absolute bottom-0 left-0 h-3.5 w-3.5 border-b border-l !border-black/50" />
              <span className="absolute bottom-0 right-0 h-3.5 w-3.5 border-b border-r !border-black/50" />
            </span>
            <div className="grid place-items-center border-b border-black/10 bg-background sm:border-r sm:border-b-0 lg:border-r-0 lg:border-b"
              style={{ backgroundImage: "radial-gradient(var(--landing-dot) .8px, transparent 1px)", backgroundSize: "16px 16px" }}>
              <svg aria-hidden="true" viewBox="0 0 360 292" className="w-full max-w-[465px] font-mono text-[14px] mix-blend-multiply" textAnchor="middle">
                {diagram}
              </svg>
            </div>
            <div className="p-5 sm:p-6">
              <div className="mb-2 font-mono text-xs text-black/55">Step 0{index + 1}</div>
              <h3 className="text-xl tracking-tight sm:text-2xl">{title}</h3>
              <p aria-live={index === 0 ? "polite" : undefined} className="mt-2 text-sm leading-relaxed text-black/65 xl:text-base">{description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
