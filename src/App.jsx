import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout.jsx'
import Booking from './pages/Booking.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import MyBookings from './pages/MyBookings.jsx'
import Signup from './pages/Signup.jsx'
import Trains from './pages/Trains.jsx'
import './App.css'

function App() {
  const [bookings, setBookings] = useState([])

  function addBooking(booking) {
    setBookings([...bookings, booking])
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/trains" element={<Trains />} />
          <Route path="/booking" element={<Booking addBooking={addBooking} />} />
          <Route path="/my-bookings" element={<MyBookings bookings={bookings} />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
