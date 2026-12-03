import { Link } from 'react-router-dom'

function Home() {
  return (
    <div className="home-page">
      <section className="welcome-card">
        <div className="welcome-copy">
          <h1>Train Reservation System</h1>
          <p>View train details and book your train tickets here.</p>
          <div className="welcome-actions">
            <Link className="button button-primary" to="/trains">View Trains</Link>
            <Link className="button button-secondary" to="/booking">Book Ticket</Link>
          </div>
        </div>
      </section>

      <section className="feature-section">
        <h2>How to use this website</h2>
        <div className="feature-grid">
          <article className="feature-card">
            <h3>1. View Trains</h3>
            <p>Check train names, numbers and routes.</p>
          </article>
          <article className="feature-card">
            <h3>2. Book a Ticket</h3>
            <p>Enter passenger and journey details.</p>
          </article>
          <article className="feature-card">
            <h3>3. View Bookings</h3>
            <p>See your booked tickets on My Bookings.</p>
          </article>
        </div>
      </section>
    </div>
  )
}

export default Home