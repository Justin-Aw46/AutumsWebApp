import HomePage from './pages/HomePage.jsx'
import EventsPage from './pages/EventsPage.jsx'
import MenuPage from './pages/MenuPage.jsx'

function App() {
  if (window.location.pathname === '/events') return <EventsPage />
  if (window.location.pathname === '/menu') return <MenuPage />
  return <HomePage />
}

export default App
