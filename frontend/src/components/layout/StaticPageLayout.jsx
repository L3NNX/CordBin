import { ArrowLeft } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./StaticPageLayout.css";

const StaticPageLayout = ({ eyebrow, title, children }) => {
  const navigate = useNavigate();
  const page = useLocation().pathname.split("/")[1];
  function goBack() {
    const fromCordBin = document.referrer && new URL(document.referrer).origin === window.location.origin;
    if (window.history.state?.idx > 0 || (fromCordBin && window.history.length > 1)) {
      navigate(-1);
    } else {
      navigate("/", { replace: true });
    }
  }
  return (
    <main className="static-page" data-page={page}>
      <div className="static-toolbar">
          <button type="button" onClick={goBack}>
            <ArrowLeft size={16} aria-hidden="true" /> Back
          </button>
          <Link to="/" aria-label="CordBin home"><img src="/favicon.svg" alt="" width="28" height="28" /></Link>
      </div>
      <header className="static-heading">
        <div><p>{eyebrow}</p><h1>{title}</h1></div>
        <div className="static-art" aria-hidden="true">
          {page === "security" ? (
            <svg viewBox="0 0 220 150" fill="none" stroke="currentColor" strokeWidth="1.3" className="folio-drawing">
              <g transform="rotate(-8 110 75)">
                <path d="M110 13 160 31v38c0 34-20 55-50 69-30-14-50-35-50-69V31Z" />
                <path d="m110 22 42 15v31c0 29-15 47-42 61-27-14-42-32-42-61V37Z" />
                <path d="M96 69V58a14 14 0 0 1 28 0v11M90 69h40v30H90Z" />
                <path d="M110 79v10" stroke="var(--accent)" strokeWidth="3" />
              </g>
            </svg>
          ) : ["privacy", "terms", "cookies", "changelog", "contact"].includes(page) ? (
            <svg viewBox="0 0 220 150" fill="none" stroke="currentColor" strokeWidth="1.3" className="folio-drawing">
              {page === "contact" ? (
                <g transform="rotate(-7 110 75)">
                  <path fill="var(--paper)" d="M37 58 110 16l73 42v72H37Z" />
                  <path fill="var(--paper)" d="M59 78V34h104v44l-53 35Z" />
                  <path d="M75 53h64m-64 10h47" stroke="var(--accent)" />
                  <path fill="var(--paper)" d="m37 58 73 45 73-45v72H37Z" />
                  <path d="m38 129 53-39m92 39-53-39" />
                </g>
              ) : (
                <g transform="rotate(-9 110 75)">
                  <path d="M57 37h95v105H57Z" fill="var(--paper)" />
                  <path d="M64 28h95v107H64Z" fill="var(--paper)" />
                  <path d="M72 15h72l23 24v86H72Z" fill="var(--paper)" />
                  <path d="M144 15v24h23M85 50h62m-62 9h46m-46 19h68m-68 9h56m-56 9h63" />
                  <path d="M85 33h29" stroke="var(--accent)" strokeWidth="4" />
                </g>
              )}
            </svg>
          ) : <i />}
        </div>
      </header>
      <article className="static-body">{children}</article>
      <footer className="static-footer">
        <nav aria-label="Footer pages">
          {["About", "Architecture", "Security", "Privacy", "Terms"].map(name => (
            <Link key={name} to={`/${name.toLowerCase()}`} aria-current={page === name.toLowerCase() ? "page" : undefined}>{name}</Link>
          ))}
        </nav>
      </footer>
    </main>
  );
};

export default StaticPageLayout;
