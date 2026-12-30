import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Sidebar from '../components/crm/Sidebar'
import Topbar from '../components/crm/Topbar'
import BottomNav from '../components/crm/BottomNav'
import NewOrderModal from '../components/crm/NewOrderModal'
import OrderModal from '../components/crm/OrderModal'


export default function CrmLayout() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/crm/login" replace />


  return (
    <div className="relative flex min-h-screen bg-bg">
      {/* мягкое зелёное свечение на фоне */}
      <div className="pointer-events-none fixed right-0 top-0 h-96 w-96 rounded-full bg-accent/5 blur-3xl" />


      <Sidebar />
      <div className="relative flex min-w-0 flex-1 flex-col">
        <Topbar />
        {/* на телефоне снизу запас под нижнюю панель */}
        <main className="flex-1 p-4 pb-28 md:p-6 md:pb-6">
          <Outlet />
        </main>
      </div>


      <BottomNav />
      <NewOrderModal />
      <OrderModal />
    </div>
  )
}