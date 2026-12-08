import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Tourism from './pages/Tourism.jsx'
import FunParks from './pages/FunParks.jsx'
import Hotel from './pages/Hotel.jsx'
import HotelDetail from './pages/HotelDetail.jsx'
import NatureWildlife from './pages/NatureWildlife.jsx'
import Services from './pages/Services.jsx'
import SignIn from './pages/SignIn.jsx'
import SignUp from './pages/SignUp.jsx'
import Waterfall from './pages/Waterfall.jsx'
import PlaceDetail from './pages/PlaceDetail.jsx'
import Events from './pages/Events.jsx'
import EventDetail from './pages/EventDetail.jsx'
import SearchResults from './pages/SearchResults.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Admin from './pages/Admin.jsx'
import NotFound from './pages/NotFound.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AdminRoute from './components/AdminRoute.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'
import ChatWidget from './components/ChatWidget.jsx'

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/tourism" element={<Tourism />} />
        <Route path="/funparks" element={<FunParks />} />
        <Route path="/hotel" element={<Hotel />} />
        <Route path="/hotel/:slug" element={<HotelDetail />} />
        <Route path="/nature-wildlife" element={<NatureWildlife />} />
        <Route path="/services" element={<Services />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/waterfall" element={<Waterfall />} />
        <Route path="/place/:slug" element={<PlaceDetail />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:slug" element={<EventDetail />} />
        <Route path="/search" element={<SearchResults />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <ChatWidget />
    </>
  )
}

export default App
