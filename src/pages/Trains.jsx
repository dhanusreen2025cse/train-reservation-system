import trains from '../trains.js'

function Trains() {
  return (
    <section className="content-page">
      <div className="page-heading">
        <h1>Available Trains</h1>
        <p>Choose a train for your journey.</p>
      </div>
      <table className="simple-table">
        <thead>
          <tr>
            <th>Train Number</th>
            <th>Train Name</th>
            <th>Source</th>
            <th>Destination</th>
            <th>Departure</th>
          </tr>
        </thead>
        <tbody>
          {trains.map((train) => (
            <tr key={train.number}>
              <td>{train.number}</td>
              <td>{train.name}</td>
              <td>{train.source}</td>
              <td>{train.destination}</td>
              <td>{train.departure}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

export default Trains