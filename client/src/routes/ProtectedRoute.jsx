// React Router se Navigate import karna
import { Navigate } from 'react-router-dom'

// Protected Route component
function ProtectedRoute({ children }) {

    // LocalStorage se JWT token lena
    const token = localStorage.getItem("token")

    // Agar token nahi hai toh Login Page par bhejna
    if (!token) {
        return <Navigate to="/login" replace />
    }

    // Token available hai toh requested page show karna
    return children
}

export default ProtectedRoute