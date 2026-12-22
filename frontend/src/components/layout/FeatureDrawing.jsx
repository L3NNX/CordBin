import "./FeatureDrawing.css";

function Route({ branch, reverse, muted }) {
  // Both layouts use the same route endpoints, rotated on narrow screens.
  return (
    <div aria-hidden="true" className={`wire wire-${branch} ${reverse ? "returning" : ""} ${muted ? "inactive" : ""}`}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path pathLength="100" d={branch === "client" ? "M0 50H100" : branch === "files"
          ? "M0 100H44Q50 100 50 94V6Q50 0 56 0H100"
          : "M0 0H44Q50 0 50 6V94Q50 100 56 100H100"} />
      </svg>
    </div>
  );
}

function Node({ name, detail, position }) {
  return (
    <div className={`system-node node-${position}`}>
      <strong className="font-medium tracking-tight">{name}</strong>
      <span className="text-xs text-black/65">{detail}</span>
    </div>
  );
}

export default function FeatureDrawing({ feature }) {
  return (
    <figure id="feature-drawing" className="feature-drawing">
      <figcaption className="flex justify-between gap-2 px-3 pt-4 font-mono text-[10px] uppercase tracking-wider text-black/60 sm:px-6 sm:pt-5 sm:text-xs">
        <span>System architecture</span>
        <span className="max-[370px]:sr-only">{feature.title}</span>
      </figcaption>
      <div className="system-map">
        <Node position="client" name="Browser" detail={feature.client} />
        <Route branch="client" reverse={feature.reverse} />
        <div className="system-node node-api">
          <strong className="font-medium tracking-tight">CordBin API</strong>
          <span key={feature.operation} className="flex items-center justify-center gap-2 bg-neutral-900 px-2 py-1.5 font-mono text-xs text-white">
            <feature.icon size={15} aria-hidden="true" />{feature.operation}
          </span>
        </div>
        <Route branch="files" reverse={feature.reverse} muted={!feature.storage} />
        <Route branch="metadata" reverse={feature.reverse || !feature.storage} />
        <Node position="files" name="Discord" detail={feature.storage ?? "File storage"} />
        <Node position="metadata" name="MongoDB" detail={feature.metadata} />
      </div>
    </figure>
  );
}
