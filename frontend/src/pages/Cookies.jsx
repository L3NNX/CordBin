import StaticPageLayout from "../components/layout/StaticPageLayout";

export default function Cookies() {
  return (
    <StaticPageLayout eyebrow="Privacy" title="Cookies and browser storage">
      <section className="space-y-4">
        <h2 className="text-xl text-foreground">Sign-in and appearance</h2>
        <p>CordBin saves your sign-in token in your browser’s local storage. The app reads it when you open your dashboard or make a signed-in request. Your dashboard theme preference is also saved locally.</p>
      </section>
      <section className="space-y-4">
        <h2 className="text-xl text-foreground">Managing stored data</h2>
        <p>Signing out removes your saved token. To clear your theme preference as well, remove CordBin’s site data in your browser settings. You can manage cookies for Google sign-in separately in those settings.</p>
      </section>
    </StaticPageLayout>
  );
}
