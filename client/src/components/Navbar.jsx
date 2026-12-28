import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function Navbar() {

    // Login user ki details
    const [user, setUser] = useState(() => {
        return JSON.parse(localStorage.getItem("user") || "null")
    })

    const navigate = useNavigate()

    // Logout function
    const handleLogout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("user")

        setUser(null)
        navigate("/")

        alert("Logout successful!")
    }

    return (
        <nav className="sticky top-0 z-50 bg-gray-950/95 backdrop-blur-md border-b border-gray-800">

            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

                {/* Website Logo */}
                <Link to="/" className="text-2xl font-bold">
                    <span className="text-white">Clip</span>
                    <span className="text-purple-500">Cutter</span>
                </Link>

                {/* Navigation Links */}
                <div className="hidden md:flex items-center gap-8 text-gray-300">

                    <Link to="/" className="hover:text-purple-400 transition">
                        Home
                    </Link>

                    <a href="/#features" className="hover:text-purple-400 transition">
                        Features
                    </a>

                    <a href="/#about" className="hover:text-purple-400 transition">
                        About
                    </a>

                </div>

                {/* Login / User Section */}
                <div className="flex items-center gap-4">

                    {user ? (
                        <>
                            <Link
                                to="/profile"
                                className="hidden sm:block text-gray-300 hover:text-purple-400 transition"
                            >
                                Welcome, {user.name}
                            </Link>

                            <Link
                                to="/profile"
                                className="px-4 py-2 border border-purple-500 text-purple-400 rounded-lg hover:bg-purple-600 hover:text-white transition"
                            >
                                Profile
                            </Link>

                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="px-4 py-2 border border-purple-500 text-purple-400 rounded-lg hover:bg-purple-600 hover:text-white transition"
                            >
                                Login
                            </Link>

                            <Link
                                to="/signup"
                                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
                            >
                                Sign Up
                            </Link>
                        </>
                    )}

                </div>

            </div>

        </nav>
    )
}

export default Navbar