import { Routes, Route } from 'react-router-dom'
import { RatesProvider } from './context/RatesContext'
import { ExpensesProvider } from './context/ExpensesContext'
import { PricesProvider } from './context/PricesContext'

import PublicLayout from './layouts/PublicLayout'
import CrmLayout from './layouts/CrmLayout'

import Home from './pages/public/Home'

import Login from './pages/crm/Login'
import Dashboard from './pages/crm/Dashboard'
import Orders from './pages/crm/Orders'
import Calendar from './pages/crm/Calendar'
import Stock from './pages/crm/Stock'
import Salary from './pages/crm/Salary'
import Employees from './pages/crm/Employees'
import Finance from './pages/crm/Finance'
import Pricing from './pages/crm/Pricing'

function Soon() {
  return (
    <div className="animate-fade-up rounded-2xl border border-line bg-card p-10 text-center">
      <p className="font-semibold">Раздел в разработке</p>
    </div>
  )
}

export default function App() {
  return (
    <RatesProvider>
      <ExpensesProvider>
        <PricesProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
            </Route>

            <Route path="/crm/login" element={<Login />} />

            <Route path="/crm" element={<CrmLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="orders" element={<Orders />} />
              <Route path="calendar" element={<Calendar />} />
              <Route path="stock" element={<Stock />} />
              <Route path="salary" element={<Salary />} />
              <Route path="employees" element={<Employees />} />
              <Route path="finance" element={<Finance />} />
              <Route path="pricing" element={<Pricing />} />
              <Route path="*" element={<Soon />} />
            </Route>
          </Routes>
        </PricesProvider>
      </ExpensesProvider>
    </RatesProvider>
  )
}