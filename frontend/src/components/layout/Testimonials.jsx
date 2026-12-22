const notes = [
  ["Before upload", "The browser slices the file into parts of up to 8 MiB."],
  ["In storage", "The server encrypts each part and posts it as an attachment in one Discord channel."],
  ["On retrieval", "MongoDB supplies the message references and IVs so the server can decrypt the chunks in order."],
];

const Testimonials = () => {
  return (
    <div
      id="testimonials"
      className="relative border border-black/12 bg-[var(--landing-section)] px-6 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14"
      data-testid="testimonials-section"
    >
      {/* Panel corner brackets */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
        <span className="absolute left-0 top-0 h-3.5 w-3.5 border-l border-t border-black/30" />
        <span className="absolute right-0 top-0 h-3.5 w-3.5 border-r border-t border-black/30" />
        <span className="absolute bottom-0 left-0 h-3.5 w-3.5 border-b border-l border-black/30" />
        <span className="absolute bottom-0 right-0 h-3.5 w-3.5 border-b border-r border-black/30" />
      </span>

      <div className="mb-6 inline-flex items-center gap-2 font-mono text-xs text-black/50">
        <span className="h-3.5 w-[2px] bg-black/40" />
        <span>Engineering notes</span>
      </div>

      <h2 className="max-w-[700px] text-[2.4rem] sm:text-[3rem] lg:text-[3.6rem] leading-[0.95] tracking-[-0.04em] text-black/90">
        Inside a file transfer
      </h2>

      {/* Symmetrical card grid */}
      <div className="mt-10 grid gap-3 md:grid-cols-2 xl:grid-cols-3 auto-rows-fr">
        {notes.map(([title, description]) => (
          <article key={title} className="border border-black/15 bg-[var(--landing-panel)] p-6">
            <h3 className="font-medium">{title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-black/65">{description}</p>
          </article>
        ))}
      </div>
    </div>
  );
};

export default Testimonials;