// React hooks import karna
import { useState } from 'react'

// Axios API call ke liye
import axios from 'axios'

// Page redirect karne ke liye
import { useNavigate } from 'react-router-dom'

function Login() {

    // Email aur password ke liye state
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    // Navigation setup
    const navigate = useNavigate()

    // Login form submit function
    const handleLogin = async (e) => {

        // Page reload hone se rokna
        e.preventDefault()

        // Empty fields check karna
        if (!email || !password) {
            alert("Please fill all fields!")
            return
        }

        try {

            // Backend Login API ko data send karna
            const response = await axios.post(
                "http://localhost:5000/api/auth/login",
                {
                    email,
                    password
                }
            )

            // JWT Token localStorage mein save karna
            localStorage.setItem("token", response.data.token)

            // User information save karna
            localStorage.setItem(
                "user",
                JSON.stringify(response.data.user)
            )

            // Success message
            alert("Login successful!")

            // Home Page par redirect karna
            navigate("/")

        } catch (error) {

            // Backend se aaya error message
            alert(
                error.response?.data?.message ||
                "Login failed! Please try again."
            )

            console.error("Login Error:", error)
        }
    }

    return (

        <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">

            <div className="w-full max-w-md bg-gray-900 p-8 rounded-2xl border border-gray-800">

                {/* Heading */}
                <h1 className="text-3xl font-bold text-white text-center mb-2">
                    Welcome Back
                </h1>

                <p className="text-gray-400 text-center mb-8">
                    Login to your ClipCutter account
                </p>

                {/* Login Form */}
                <form
                    onSubmit={handleLogin}
                    className="space-y-5"
                >

                    {/* Email */}
                    <div>
                        <label className="text-gray-300 block mb-2">
                            Email Address
                        </label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:border-purple-500"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label className="text-gray-300 block mb-2">
                            Password
                        </label>

                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-3 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:border-purple-500"
                        />
                    </div>

                    {/* Login Button */}
                    <button
                        type="submit"
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold p-3 rounded-lg transition duration-300"
                    >
                        Login
                    </button>

                </form>

                {/* Signup Link */}
                <p className="text-gray-400 text-center mt-6">
                    Don't have an account?

                    <span
                        onClick={() => navigate("/signup")}
                        className="text-purple-400 ml-1 cursor-pointer hover:text-purple-300"
                    >
                        Sign Up
                    </span>
                </p>

            </div>

        </div>
    )
}

export default Login