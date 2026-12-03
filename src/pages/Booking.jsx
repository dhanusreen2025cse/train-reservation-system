import { useState } from 'react'
import { Link } from 'react-router-dom'
import trains from '../trains.js'

function Booking({ addBooking }) {
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    const booking = {
      id: `${Date.now()}`,
      passengerName: event.target.passengerName.value,
      trainName: event.target.trainName.value,
      source: event.target.source.value,
      destination: event.target.destination.value,
      journeyDate: event.target.journeyDate.value,
      tickets: event.target.tickets.value,
      status: 'Confirmed',
    }
    addBooking(booking)
    event.currentTarget.reset()
    setSubmitted(true)
  }

  return (
    <section className="content-page form-page">
      <div className="page-heading">
        <h1>Book Ticket</h1>
        <p>Enter the journey details below.</p>
      </div>
      <form className="form-card" onSubmit={handleSubmit}>
        {submitted && (
          <div className="success-message" role="status">
            Your ticket is booked! <Link to="/my-bookings">View your booking</Link>
          </div>
        )}
        <div className="form-grid">
          <label className="form-field form-field-wide">
            Passenger name
            <input name="passengerName" type="text" placeholder="e.g. Alex Morgan" autoComplete="name" required />
          </label>
          <label className="form-field form-field-wide">
            Choose a train
            <select name="trainName" defaultValue="" required>
              <option value="" disabled>Select a train</option>
              {trains.map((train) => (
                <option key={train.number} value={train.name}>
                  {train.name} — {train.source} to {train.destination}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field">
            Source
            <input name="source" type="text" placeholder="Enter your starting station" required />
          </label>
          <label className="form-field">
            Destination
            <input name="destination" type="text" placeholder="Enter your destination" required />
          </label>
          <label className="form-field">
            Journey date
            <input name="journeyDate" type="date" required />
          </label>
          <label className="form-field">
            Number of tickets
            <input name="tickets" type="number" min="1" max="6" defaultValue="1" required />
          </label>
        </div>
        <div className="form-footer">
          <span>Up to 6 tickets per booking</span>
          <button className="button button-primary" type="submit">Book Ticket</button>
        </div>
      </form>
    </section>
  )
}

export default Booking