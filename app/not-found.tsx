import Link from "next/link";
export default function NotFound() {
  return (
    <section className="container empty-state">
      <span className="eyebrow">404 / A DIFFERENT DIRECTION</span>
      <h1>
        Let’s get you
        <br />
        back on track.
      </h1>
      <p>
        This page could not be found. Explore our solutions or start a
        conversation.
      </p>
      <div className="hero-actions">
        <Link className="button" href="/">
          Explore solutions →
        </Link>
        <Link className="text-link" href="/contact">
          Contact us →
        </Link>
      </div>
    </section>
  );
}
