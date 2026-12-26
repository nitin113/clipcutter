// React Router import kar rahe hain
import { BrowserRouter, Routes, Route } from 'react-router-dom'

// Components import karna
import Navbar from './components/Navbar'
import Hero from './components/Hero'

// Pages import karna
import Signup from './pages/Signup'

function App() {
  return (
    <BrowserRouter>

      <div className="min-h-screen bg-gray-950">

        <Routes>

          {/* Home Page */}
          <Route
            path="/"
            element={
              <>
                <Navbar />
                <Hero />
              </>
            }
          />

          {/* Signup Page */}
          <Route
            path="/signup"
            element={<Signup />}
          />

        </Routes>

      </div>

    </BrowserRouter>
  )
}

export default App