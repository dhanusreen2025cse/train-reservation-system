import { Link } from 'react-router-dom'

function MyBookings({ bookings }) {
  return (
    <section className="content-page">
      <div className="page-heading">
        <h1>My Bookings</h1>
        <p>Your booked tickets are shown below.</p>
      </div>
      {bookings.length > 0 ? (
        <table className="simple-table">
          <thead>
            <tr>
              <th>Passenger</th>
              <th>Train</th>
              <th>Source</th>
              <th>Destination</th>
              <th>Date</th>
              <th>Tickets</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>{booking.passengerName}</td>
                <td>{booking.trainName}</td>
                <td>{booking.source}</td>
                <td>{booking.destination}</td>
                <td>{booking.journeyDate}</td>
                <td>{booking.tickets}</td>
                <td>{booking.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-state">
          <h2>No Bookings</h2>
          <p>Book a ticket to see it here.</p>
          <Link className="button button-primary" to="/booking">Book Ticket</Link>
        </div>
      )}
    </section>
  )
}

export default MyBookings