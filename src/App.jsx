import HomePage from './pages/HomePage.jsx'
import EventsPage from './pages/EventsPage.jsx'

function App() {
  return window.location.pathname === '/events' ? <EventsPage /> : <HomePage />
}

export default App
