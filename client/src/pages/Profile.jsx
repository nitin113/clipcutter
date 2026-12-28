import { useEffect, useState } from 'react'
import axios from 'axios'

function Profile() {

    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    // Backend se profile data fetch karna
    useEffect(() => {

        const getProfile = async () => {

            try {
                const token = localStorage.getItem("token")

                const response = await axios.get(
                    "http://localhost:5000/api/auth/profile",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                )

                setUser(response.data.user)

            } catch (error) {

                setError(
                    error.response?.data?.message || "Unable to load profile"
                )

            } finally {
                setLoading(false)
            }
        }

        getProfile()

    }, [])

    // Loading UI
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
                <p className="text-purple-400 text-lg animate-pulse">
                    Loading Profile...
                </p>
            </div>
        )
    }

    // Error UI
    if (error) {
        return (
            <div className="min-h-screen bg-gray-950 flex items-center justify-center">
                <p className="text-red-400 text-lg">{error}</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-950 text-white px-6 py-12">

            <div className="max-w-5xl mx-auto">

                {/* Page Heading */}
                <div className="mb-10">
                    <h1 className="text-3xl md:text-4xl font-bold">
                        My <span className="text-purple-500">Profile</span>
                    </h1>

                    <p className="text-gray-400 mt-2">
                        Manage your ClipCutter account information.
                    </p>
                </div>

                {/* Profile Card */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-xl">

                    {/* User Avatar */}
                    <div className="flex flex-col sm:flex-row items-center gap-6 border-b border-gray-800 pb-8">

                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-4xl font-bold shadow-lg">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>

                        <div className="text-center sm:text-left">
                            <h2 className="text-2xl font-bold">
                                {user?.name}
                            </h2>

                            <p className="text-gray-400 mt-1">
                                {user?.email}
                            </p>

                            <span className="inline-block mt-3 px-3 py-1 text-sm rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                                ● Active Account
                            </span>
                        </div>

                    </div>

                    {/* Account Information */}
                    <div className="pt-8">

                        <h3 className="text-xl font-semibold mb-6">
                            Account Information
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

                            <div className="bg-gray-800/60 p-5 rounded-xl border border-gray-700">
                                <p className="text-gray-400 text-sm mb-2">
                                    Full Name
                                </p>

                                <p className="text-white font-medium">
                                    {user?.name}
                                </p>
                            </div>

                            <div className="bg-gray-800/60 p-5 rounded-xl border border-gray-700">
                                <p className="text-gray-400 text-sm mb-2">
                                    Email Address
                                </p>

                                <p className="text-white font-medium break-all">
                                    {user?.email}
                                </p>
                            </div>

                        </div>

                    </div>

                </div>

                {/* Footer Note */}
                <p className="text-center text-gray-500 text-sm mt-8">
                    Thank you for using ClipCutter!
                </p>

            </div>

        </div>
    )
}

export default Profile