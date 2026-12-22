import { Link } from "react-router-dom";
import { Check } from "lucide-react";

const plans = [
  { name: "Upload", desc: "Send a file from your browser.", features: ["8 MiB chunks", "Resumable uploads", "Server-side AES-256-GCM"] },
  { name: "Retrieve", desc: "Open files from your dashboard.", features: ["Owner-only access", "File previews", "Streaming downloads"] },
  { name: "Share", desc: "Give someone a link to a file.", features: ["Public download links", "Optional expiry", "Link revocation"] },
];

const Pricing = () => {
  return (
    <section id="pricing" className="w-full bg-[var(--landing-section)]">

      <div className="relative border border-border bg-[var(--landing-section)] px-6 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14">

        {/* Corner brackets */}
        <span className="pointer-events-none absolute inset-0 z-10">
          <span className="absolute left-0 top-0 h-3.5 w-3.5 border-l border-t border-black/30" />
          <span className="absolute right-0 top-0 h-3.5 w-3.5 border-r border-t border-black/30" />
          <span className="absolute bottom-0 left-0 h-3.5 w-3.5 border-b border-l border-black/30" />
          <span className="absolute bottom-0 right-0 h-3.5 w-3.5 border-b border-r border-black/30" />
        </span>

        {/* Eyebrow */}
        <div className="mb-6 inline-flex items-center gap-2 font-mono text-xs text-black/50">
          <span className="h-3.5 w-[4px] bg-black/40"></span>
          <span>Pricing</span>
        </div>

        {/* Heading */}
        <h2 className="max-w-[740px] text-[2.4rem] sm:text-[3rem] lg:text-[3.6rem] leading-[0.95] tracking-[-0.04em] text-black/90">
          Included with CordBin
        </h2>

        <p className="mt-5 text-black/65">These features are available in the beta. Paid subscriptions and tier-based quotas are unavailable.</p>

        {/* Plans Grid */}
        <div className="mt-8 grid gap-3 xl:grid-cols-3">

          {plans.map((plan, i) => (
            <article
              key={i}
              className="relative border border-black/12 bg-[var(--landing-panel)] px-5 py-6 sm:px-6 sm:py-7"
            >

              {/* Card corner brackets */}
              <span className="pointer-events-none absolute inset-0 z-10">
                <span className="absolute left-0 top-0 h-3.5 w-3.5 border-l border-t !border-black/50" />
                <span className="absolute right-0 top-0 h-3.5 w-3.5 border-r border-t !border-black/50" />
                <span className="absolute bottom-0 left-0 h-3.5 w-3.5 border-b border-l !border-black/50" />
                <span className="absolute bottom-0 right-0 h-3.5 w-3.5 border-b border-r !border-black/50" />
              </span>

              <div className="flex items-start justify-between gap-3">
                <h3 className="text-xl font-medium tracking-[-0.03em] text-black/90">
                  {plan.name}
                </h3>
              </div>

              <p className="mt-3 min-h-[48px] max-w-[290px] text-sm text-black/60">
                {plan.desc}
              </p>

              <Link
                to="/signup"
                className={`relative mt-4 flex h-11 w-full items-center justify-center border font-mono text-sm tracking-wide transition-colors border-black/15 bg-[var(--landing-panel)] text-black/85 hover:bg-black/5`}
              >
                Get Started

                <span className="pointer-events-none absolute inset-0">
                  <span className="absolute left-0 top-0 h-2.5 w-2.5 border-l border-t !border-black/30" />
                  <span className="absolute right-0 top-0 h-2.5 w-2.5 border-r border-t !border-black/30" />
                  <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l !border-black/30" />
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r !border-black/30" />
                </span>
              </Link>

              <div className="mt-6 flex items-center gap-4">
                <span className="h-px flex-1 bg-black/10"></span>
                <span className="font-mono text-xs text-black/40">
                 Included capabilities
                </span>
                <span className="h-px flex-1 bg-black/10"></span>
              </div>

              <ul className="mt-4 space-y-3">
                {plan.features.map((feature, j) => (
                  <li key={j} className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-black/10">
                      <Check className="size-3 text-black/65" />
                    </span>
                    <span className="text-sm text-black/65">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

            </article>
          ))}

        </div>
      </div>
    </section>
  );
};

export default Pricing;
