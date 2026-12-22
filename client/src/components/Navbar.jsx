// Navbar component create kar rahe hain
function Navbar() {
  return (
    // Navigation bar ka main container
    <nav className="flex items-center justify-between px-10 py-5 bg-gray-950 text-white">

      {/* Website Logo */}
      <h1 className="text-2xl font-bold text-purple-500">
        ClipCutter
      </h1>

      {/* Navigation Links */}
      <div className="flex gap-8">
        <a href="#">Home</a>
        <a href="#">Features</a>
        <a href="#">About</a>
      </div>

      {/* Authentication Buttons */}
      <div className="flex gap-4">
        <button className="px-4 py-2 border border-purple-500 rounded-lg">
          Login
        </button>

        <button className="px-4 py-2 bg-purple-600 rounded-lg">
          Sign Up
        </button>
      </div>

    </nav>
  )
}

// Navbar ko export kar rahe hain
export default Navbar