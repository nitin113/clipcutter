// React Router import kar rahe hain
import { BrowserRouter, Routes, Route } from 'react-router-dom'

// Components import karna
import Navbar from './components/Navbar'
import Hero from './components/Hero'

// Pages import karna
import Signup from './pages/Signup'
import Login from './pages/Login'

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
          {/* Login Page */}
           <Route
            path="/login"
            element={<Login />}
          />
        </Routes>
        {/* Login Page */}


      </div>

    </BrowserRouter>
  )
}

export default App