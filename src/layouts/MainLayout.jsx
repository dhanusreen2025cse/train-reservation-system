import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'

function MainLayout() {
  return (
    <>
      <Navbar />
      <main className="page-container main-content">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="page-container">Train Reservation System</div>
      </footer>
    </>
  )
}

export default MainLayout