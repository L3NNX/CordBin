import StaticPageLayout from "../components/layout/StaticPageLayout";

export default function Changelog() {
  return (
    <StaticPageLayout eyebrow="Product updates" title="Changelog">
      <section className="space-y-4">
        <time dateTime="2026-06-29" className="font-mono text-xs">June 29, 2026</time>
        <h2 className="text-xl text-foreground">Product guides and service information</h2>
        <p>The footer now links to the architecture guide, documentation, security overview and system status page. You can also find contact information, the privacy policy and terms of service there.</p>
      </section>
    </StaticPageLayout>
  );
}
