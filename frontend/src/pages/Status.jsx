import StaticPageLayout from "../components/layout/StaticPageLayout";

const Status = () => {
  return (
    <StaticPageLayout
      eyebrow="Status"
      title="System operational status"
    >

      {/* Current Status */}
      <section className="space-y-6">
        <h2 className="text-xl tracking-tight">Service components</h2>

        <div className="space-y-3 font-mono text-sm">
          <div className="flex justify-between">
            <span>Encrypted Storage Layer</span>
            <span className="text-muted-foreground">No live reading</span>
          </div>

          <div className="flex justify-between">
            <span>Metadata Registry</span>
            <span className="text-muted-foreground">No live reading</span>
          </div>

          <div className="flex justify-between">
            <span>Discord client</span>
            <span className="text-muted-foreground">No live reading</span>
          </div>

          <div className="flex justify-between">
            <span>Discord API Dependency</span>
            <span className="text-muted-foreground">No live reading</span>
          </div>
        </div>
      </section>

      {/* Dependency Notice */}
      <section className="space-y-5">
        <h2 className="text-xl tracking-tight">Infrastructure Dependencies</h2>
        <p>
          CordBin depends on Discord’s API and content delivery network for
          object storage. Service availability may be affected by upstream
          infrastructure conditions.
        </p>
      </section>

      {/* Incident History */}
      <section className="space-y-5">
        <h2 className="text-xl tracking-tight">Recent Incidents</h2>
        <p className="text-muted-foreground">
          An incident history is unavailable.
        </p>
      </section>

      {/* Uptime */}
      <section className="space-y-5">
        <h2 className="text-xl tracking-tight">Uptime</h2>
        <p>
          The backend health endpoint reports its own process uptime.
        </p>
      </section>



    </StaticPageLayout>
  );
};

export default Status;