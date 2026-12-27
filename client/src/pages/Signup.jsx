import { useState } from 'react'
import axios from 'axios'

function Signup() {

    // Form fields ke liye state
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")

    // Signup form submit function
    const handleSignup = async (e) => {

        // Page reload hone se rokna
        e.preventDefault()

        // Empty fields check karna
        if (!name || !email || !password || !confirmPassword) {
            alert("Please fill all fields!")
            return
        }

        // Password match check karna
        if (password !== confirmPassword) {
            alert("Passwords do not match!")
            return
        }

        // Password length check karna
        if (password.length < 8) {
            alert("Password must be at least 8 characters!")
            return
        }

        try {

            // Backend Signup API ko data send karna
            const response = await axios.post(
                "http://localhost:5000/api/auth/signup",
                {
                    name,
                    email,
                    password
                }
            )

            // Success message show karna
            alert(response.data.message)

            // Form fields empty karna
            setName("")
            setEmail("")
            setPassword("")
            setConfirmPassword("")

        } catch (error) {

            // Backend error message show karna
            alert(
                error.response?.data?.message ||
                "Signup failed! Please try again."
            )

            console.error("Signup Error:", error)
        }
    }

    return (

        <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">

            <div className="w-full max-w-md bg-gray-900 p-8 rounded-2xl border border-gray-800">

                {/* Heading */}
                <h1 className="text-3xl font-bold text-white text-center mb-2">
                    Create Account
                </h1>

                <p className="text-gray-400 text-center mb-8">
                    Join ClipCutter and start creating clips
                </p>

                {/* Signup Form */}
                <form onSubmit={handleSignup} className="space-y-5">

                    {/* Name */}
                    <div>
                        <label className="text-gray-300 block mb-2">
                            Full Name
                        </label>

                        <input
                            type="text"
                            placeholder="Enter your name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full p-3 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:border-purple-500"
                        />
                    </div>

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
                            placeholder="Create password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-3 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:border-purple-500"
                        />
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="text-gray-300 block mb-2">
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            placeholder="Confirm password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full p-3 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:border-purple-500"
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold p-3 rounded-lg transition duration-300"
                    >
                        Create Account
                    </button>

                </form>

                {/* Login Link */}
                <p className="text-gray-400 text-center mt-6">
                    Already have an account?
                    <span className="text-purple-400 ml-1 cursor-pointer">
                        Login
                    </span>
                </p>

            </div>

        </div>
    )
}

export default Signup