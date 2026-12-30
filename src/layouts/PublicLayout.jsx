import { Outlet } from 'react-router-dom'
import Header from '../components/public/Header'
import Footer from '../components/public/Footer'

export default function PublicLayout({ children }) {
  return (
    <div className="relative min-h-screen bg-bg">
      <Header />
      <main>{children ?? <Outlet />}</main>
      <Footer />
    </div>
  )
}