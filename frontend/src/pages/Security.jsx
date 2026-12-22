import StaticPageLayout from "../components/layout/StaticPageLayout";

const Security = () => {
  return (
    <StaticPageLayout
      eyebrow="Security"
      title="Encryption, access control & infrastructure safeguards"
    >

      {/* Encryption */}
      <section className="space-y-5">
        <h2 className="text-xl tracking-tight">Server-side encryption</h2>
        <p>
          The browser sends chunks to CordBin. The server encrypts each one with AES-256-GCM before sending it to Discord.
        </p>
        <p>
          The master key comes from the server environment. CordBin derives file keys in memory and stores each chunk’s IV with its MongoDB metadata.
        </p>
      </section>

      {/* Access Model */}
      <section className="space-y-5">
        <h2 className="text-xl tracking-tight">What the bot sends to Discord</h2>
        <div className="storage-visibility">
          <div><h3>Discord can see</h3><ul>
            <li>Encrypted bytes and the attachment size.</li>
            <li>A randomized filename such as <code>a1b2c3d4e5f6_1.enc</code> and a message such as <code>chunk_1</code>.</li>
            <li>The bot, channel, message ID and upload time.</li>
          </ul></div>
          <div><h3>Discord cannot see</h3><ul>
            <li>The plaintext contents or encryption keys in the upload.</li>
            <li>The original filename, declared file type or CordBin owner ID in the posted message.</li>
            <li>The per-chunk IV or the file’s sharing settings in the attachment.</li>
          </ul></div>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-xl tracking-tight">Access Control</h2>
        <p>
          Private previews and downloads require the owner’s authorization. Anyone with an active share link can download the file until the owner revokes it or its expiry passes.
        </p>
        <p>
          Direct Discord storage endpoints are never exposed to external users.
        </p>
      </section>

      {/* Infrastructure Compliance */}
      <section className="space-y-5">
        <h2 className="text-xl tracking-tight">Rate-Limit Compliance</h2>
        <p>
          Uploads and deletions use the Discord client library, which handles API rate limits.
        </p>
        <p>
          If cleanup fails, the dashboard lets the owner retry the remaining messages.
        </p>
      </section>

      {/* Data Integrity */}
      <section className="space-y-5">
        <h2 className="text-xl tracking-tight">Data Integrity</h2>
        <p>
          Metadata is stored separately from encrypted object chunks, enabling
          deterministic reconstruction and streaming retrieval.
        </p>
      </section>

      {/* Disclosure */}
      <section className="space-y-5">
        <h2 className="text-xl tracking-tight">Responsible Disclosure</h2>
        <p>
          Security issues can be reported to:
        </p>
        <p className="font-mono text-sm">security@cordbin.io</p>
      </section>

    </StaticPageLayout>
  );
};

export default Security;
