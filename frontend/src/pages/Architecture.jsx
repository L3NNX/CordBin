import StaticPageLayout from "../components/layout/StaticPageLayout";

const Architecture = () => {
  return (
    <StaticPageLayout
      eyebrow="Architecture"
      title="Encrypted distributed object storage"
    >

      <section className="space-y-4">
        <h2 className="text-xl">System Overview</h2>
        <p>
          Your browser splits a file into chunks. The CordBin server encrypts them with AES-256-GCM and the bot posts them to one configured Discord channel.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl">File journey</h2>
        <div><ol className="file-journey">
          <li><strong>Chunk</strong>Browser splits the file into parts of up to 8 MiB.</li>
          <li><strong>Encrypt</strong>The server encrypts each part.</li>
          <li><strong>Distribute</strong>The bot posts an attachment to its configured channel.</li>
          <li><strong>Index metadata</strong>MongoDB records the message ID and IV for each part.</li>
        </ol></div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl">Server encryption</h2>
        <p>
          The server derives a key for each file from its master key. Each chunk gets its own IV, which the server records in MongoDB.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl">Transfer Orchestration</h2>
        <p>
          Files are divided into optimized chunks to comply with infrastructure
          constraints. Upload sessions are resumable and resilient against interruption.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl">Distribution & API Compliance</h2>
        <p>
          The bot sends each attachment to the same channel. Transfers depend on the Discord API and can pause or fail.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl">Metadata & Retrieval</h2>
        <p>
          Metadata is stored separately to enable deterministic reassembly during
          retrieval. Downloads stream and decrypt objects in real time without
          exposing raw storage endpoints.
        </p>
      </section>

    </StaticPageLayout>
  );
};
export default Architecture;
