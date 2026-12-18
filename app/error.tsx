"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="container empty-state">
      <h1>Something interrupted this page.</h1>
      <p>Please try again in a moment.</p>
      <div>
        <button className="button" onClick={reset}>
          Try again
        </button>
      </div>
    </section>
  );
}
