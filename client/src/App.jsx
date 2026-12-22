// Navbar component import kar rahe hain
import Navbar from './components/Navbar'
import Hero from './components/Hero'

function App() {
  return (
    // Main website container
    <div className="min-h-screen bg-gray-950">

      {/* Navbar component display kar rahe hain */}
      <Navbar />
      {/*Main Hero section*/}
      <Hero />

    </div>
  )
}

export default App