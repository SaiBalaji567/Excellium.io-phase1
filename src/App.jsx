import { BrowserRouter, Routes, Route } from "react-router-dom";

import Landing from "./pages/Landing/Landing";
import Login from "./pages/Login/Login";
import SignUp from "./pages/SignUp/SignUp";
import Home from "./pages/Home/Home";
import Dashboard from "./pages/Dashboard/Dashboard";
import Strategy from "./pages/Strategy/Strategy";
import Profile from "./pages/Profile/Profile";
import Wallet from "./pages/Wallet/Wallet";
import Operations from "./pages/Operations/Operations";
import Privacy from "./pages/Legal/Privacy";
import Terms from "./pages/Legal/Terms";

import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Public Routes */}

                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<SignUp />} />

                {/* Protected Routes */}

                <Route
                    path="/home"
                    element={
                        <ProtectedRoute>
                            <Home />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/strategy"
                    element={
                        <ProtectedRoute>
                            <Strategy />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/wallet"
                    element={
                        <ProtectedRoute>
                            <Wallet />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/operations"
                    element={
                        <ProtectedRoute>
                            <Operations />
                        </ProtectedRoute>
                    }
                />

                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />

            </Routes>
        </BrowserRouter>
    );
}

export default App;