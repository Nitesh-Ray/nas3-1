import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import Dashboard from './pages/Dashboard'
import Home from './pages/Home'
import Learn from './pages/Learn'
import Narrative from './pages/Narrative'
import Sectors from './pages/Sectors'
import SectorDetail from './pages/SectorDetail'
import Seasonality from './pages/Seasonality'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Home />} />
        <Route path="narrative" element={<Narrative />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="sectors" element={<Sectors />} />
        <Route path="sectors/:name" element={<SectorDetail />} />
        <Route path="seasonality" element={<Seasonality />} />
        <Route path="learn" element={<Learn />} />
      </Route>
    </Routes>
  )
}
