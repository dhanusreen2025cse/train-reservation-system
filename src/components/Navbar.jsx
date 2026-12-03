import { Link } from 'react-router-dom'

const links = [
  { to: '/', label: 'Home' },
  { to: '/trains', label: 'Trains' },
  { to: '/booking', label: 'Booking' },
  { to: '/my-bookings', label: 'My Bookings' },
]

function Navbar() {
  return (
    <header className="site-header">
      <nav className="navbar page-container" aria-label="Main navigation">
        <Link className="brand" to="/" aria-label="Train Reservation home">
          Train Reservation
        </Link>
        <div className="nav-links">
          {links.map(({ to, label }) => (
            <Link key={to} to={to} className="nav-link">
              {label}
            </Link>
          ))}
          <Link className="nav-link" to="/login">Login</Link>
        </div>
      </nav>
    </header>
  )
}

export default Navbar