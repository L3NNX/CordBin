const useCases = [
  {
    title: "Send a rough cut",
    description: "Give a reviewer a link to preview a video. Revoke it when the next cut is ready.",
    category: "Video editing",
    extension: "MP4",
  },
  {
    title: "Resume a lecture upload",
    description: "Lost Wi-Fi halfway through a recording? Reselect the same file to send the remaining chunks.",
    category: "Course materials",
    extension: "WEBM",
  },
  {
    title: "Share a design draft",
    description: "Send a mockup for review and set the link to expire after the meeting.",
    category: "Design review",
    extension: "PNG",
  },
  {
    title: "Deliver a build",
    description: "Share a packaged release with testers without giving them access to your other files.",
    category: "Development",
    extension: "ZIP",
  },
  {
    title: "Listen before downloading",
    description: "Preview a recording in your browser to find the right take before saving it locally.",
    category: "Audio production",
    extension: "MP3",
  },
  {
    title: "Hand off a report",
    description: "Give someone temporary access to one document and revoke the link when the review ends.",
    category: "Research",
    extension: "PDF",
  },
  {
    title: "Collect field photos",
    description: "Use the Images view to scan thumbnails and pick the photo you want to share.",
    category: "Photography",
    extension: "JPG",
  },
  {
    title: "Find a dataset",
    description: "Search your library by filename to locate a particular export among older versions.",
    category: "Data analysis",
    extension: "CSV",
  },
  {
    title: "Review storage usage",
    description: "Check how much space your files use before uploading the next project archive.",
    category: "Housekeeping",
    extension: "TAR",
  },
];

function Corners() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      <span className="absolute left-0 top-0 size-3.5 border-l border-t border-black/40" />
      <span className="absolute right-0 top-0 size-3.5 border-r border-t border-black/40" />
      <span className="absolute bottom-0 left-0 size-3.5 border-b border-l border-black/40" />
      <span className="absolute bottom-0 right-0 size-3.5 border-b border-r border-black/40" />
    </span>
  );
}

export default function UseCases() {
  return (
    <section
      id="use-cases"
      aria-labelledby="use-cases-heading"
      className="relative border border-black/12 bg-[var(--landing-section)] px-6 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14"
    >
      <span id="testimonials" className="absolute top-0" aria-hidden="true" />
      <Corners />
      <div className="mb-6 inline-flex items-center gap-2 font-mono text-xs text-black/55">
        <span className="h-3.5 w-[2px] bg-black/40" />
        Use cases
      </div>
      <h2 id="use-cases-heading" className="text-[clamp(2.125rem,4.2vw,3.6rem)] leading-none tracking-[-0.04em] text-black/90">
        What would you share<br />with CordBin?
      </h2>

      <div className="mt-10 grid auto-rows-fr gap-3 md:grid-cols-2 lg:grid-cols-3">
        {useCases.map(({ title, description, category, extension }) => (
          <article
            key={title}
            className="relative flex flex-col border border-black/15 bg-[var(--landing-panel)] p-5 sm:p-6 md:max-lg:last:col-span-2 motion-safe:transition-opacity motion-safe:duration-300 last:opacity-55 lg:[&:nth-last-child(-n+3)]:opacity-55 hover:!opacity-100 focus-visible:!opacity-100"
            tabIndex={0}
          >
            <Corners />
            <h3 className="text-xl font-normal tracking-tight sm:text-[1.375rem]">{title}</h3>
            <p className="mt-2.5 max-w-[48ch] flex-1 leading-relaxed text-black/65">{description}</p>
            <div className="mt-6 flex items-center gap-3 font-mono text-xs text-black/60">
              <span className="border border-black/20 px-2 py-1.5 text-black/85">{extension}</span>
              {category}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
