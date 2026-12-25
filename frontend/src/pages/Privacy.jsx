import StaticPageLayout from "../components/layout/StaticPageLayout";

const Privacy = () => {
  return (
    <StaticPageLayout
      eyebrow="Legal"
      title="Privacy Policy"
    >

      <section className="space-y-6">
        <p>
          This Privacy Policy describes how CordBin collects, uses, and protects
          information when you use the service.
        </p>
      </section>

      <section className="privacy-summary">
        <h2>Your data at a glance</h2>
        <div className="privacy-facts">
          <div><h3>What is stored</h3><p>Discord holds encrypted chunks. MongoDB holds account details, file metadata, chunk references and encrypted image and video thumbnails.</p></div>
          <div><h3>How logs are used</h3><p>Transfer progress and errors help diagnose failed uploads and downloads. Streaming logs can include the original filename.</p></div>
          <div><h3>How to delete</h3><p>Choose Delete on your file in the dashboard. The server keeps the file record until its Discord messages are confirmed gone.</p></div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl tracking-tight">1. Data You Store</h2>
        <p>
          Your browser splits each file into chunks. CordBin receives those chunks, encrypts them with AES-256-GCM on the server and posts them to one Discord channel.
        </p>
        <p>
          The server handles plaintext during upload and decrypts chunks during authorized retrieval.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl tracking-tight">2. Metadata</h2>
        <p>
          To enable object reconstruction and retrieval, CordBin stores
          metadata such as:
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Object identifiers</li>
          <li>Chunk references</li>
          <li>Upload timestamps</li>
          <li>Original filename, size, type and owner ID</li>
          <li>Access tokens and expiry data</li>
        </ul>
        <p>
          Metadata does not contain decrypted file contents.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl tracking-tight">3. Account Information</h2>
        <p>
          CordBin stores your name, email address, sign-in provider and profile picture when provided. For email sign-in, we store a password hash. Gmail processes your email address to deliver verification and password reset links.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl tracking-tight">4. Logs & Operational Data</h2>
        <p>
          For infrastructure stability and abuse prevention, CordBin may log:
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li>API request metadata</li>
          <li>Rate limit responses</li>
          <li>Transfer status events</li>
        </ul>
        <p>
          Logs are used strictly for system health and are not sold or shared.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl tracking-tight">5. Third-Party Infrastructure</h2>
        <p>
          Encrypted object chunks are stored on Discord's infrastructure.
          By using CordBin, you acknowledge that encrypted storage depends
          on Discord's API and Terms of Service.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl tracking-tight">6. Data Deletion</h2>
        <p>
          Deleting a file disables sharing. CordBin keeps the file record until each recorded Discord message is deleted or confirmed missing. If cleanup fails, retry deletion from your dashboard.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl tracking-tight">7. Contact</h2>
        <p>
          For privacy-related inquiries, contact: support@cordbin.io
        </p>
      </section>

      <p className="font-mono text-xs text-muted-foreground">
        Last updated: 2026
      </p>

    </StaticPageLayout>
  );
};

export default Privacy;
