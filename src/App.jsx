import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";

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

function AnimatedRoutes() {
    const location = useLocation();

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, [location.pathname]);

    return (
        <div key={location.pathname} className="page-transition">
            <Routes location={location}>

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
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AnimatedRoutes />
        </BrowserRouter>
    );
}

export default App;