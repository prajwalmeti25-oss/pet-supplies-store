function About() {
  return (
    <div className="container content-page">
      <section className="about-intro">
        <p className="eyebrow">About Paw &amp; Pantry</p>
        <h1>A student project with a practical purpose.</h1>
        <p className="intro">
          Paw &amp; Pantry is being developed as a straightforward place to
          explore everyday supplies for companion animals. The goal is to make
          shopping clear and useful, while keeping the technology easy to
          understand and explain.
        </p>
      </section>

      <section className="about-details">
        <article className="info-panel">
          <span className="info-icon" aria-hidden="true">🌱</span>
          <h2>What we are building</h2>
          <p>
            A responsive product catalogue that will grow to include search,
            pet categories, secure accounts, a cart and order history.
          </p>
        </article>
        <article className="info-panel">
          <span className="info-icon" aria-hidden="true">🧩</span>
          <h2>How it is built</h2>
          <p>
            React and Vite power the website. Supabase will provide the
            database and authentication once those stages are implemented.
          </p>
        </article>
      </section>

      <p className="demo-notice about-notice">
        Without Supabase configuration, the catalogue uses sample preview
        data. Checkout never simulates payment.
      </p>
    </div>
  );
}

export default About;
