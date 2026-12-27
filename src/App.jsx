import React from "react"
import {
  Routes, 
  Route,
  Navigate,
} from 'react-router-dom'

//layouts
import MainLayout from './layouts/MainLayout.jsx'
import AuthLayout from './layouts/AuthLayout.jsx'

//Protection
import ProtectedRoute from './Components/ProtectedRoute.jsx'

//Context providers
import { AuthProvider } from './context/AuthContext.jsx'
import { EntriesProvider } from './context/EntriesContext.jsx'
import { KeepsakeProvider } from './context/KeepsakeContext.jsx'

//Pages
import NewEntry from './pages/newEntry/NewEntry.jsx'
import AllEntries from './pages/prev_entries/AllEntries.jsx'
import Signup from './pages/auth/Signup.jsx'
import Sign_In from './pages/auth/Sign_In.jsx'
import ResetPassword from './pages/auth/ResetPassword.jsx'
import ForgotPassword from './pages/auth/ForgotPassword.jsx'
import NotFound from './pages/NotFound.jsx'
import EntryView from "./pages/prev_entries/EntryView.jsx"
import Home from "./pages/Home/HomePage.jsx";
import Moodboard from "./pages/moodboard/Moodboard.jsx";
import Settings from "./pages/settings/SettingsPage.jsx";


function App() {
    return (
        <AuthProvider>
            <EntriesProvider>
              <KeepsakeProvider>

                <Routes>

                    {/* GROUP A: Public Auth Pages */}

                    <Route element={<AuthLayout />}>
                        <Route path="/login" element={<Sign_In />} />
                        <Route path="/signup" element={<Signup />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/reset-password" element={<ResetPassword />} />
                    </Route>


                    {/* GROUP B: Protected App Pages */}

                    <Route element={<ProtectedRoute />}>

                        <Route
                            path="/"
                            element={<Home />}
                        />
                        
                        <Route element={<MainLayout />}>

                            

                            <Route
                                path="/new-entry"
                                element={<NewEntry />}
                            />

                            <Route
                                path="/all-entries"
                                element={<AllEntries />}
                            />

                            <Route
                                path="/entries/:id/edit"
                                element={<NewEntry />}
                            />

                            <Route
                                path="/calendar"
                                element={<Navigate to="/moodboard" replace />}
                            />

                            <Route
                                path="/moodboard"
                                element={<Moodboard />}
                            />

                            <Route
                                path="/settings"
                                element={<Settings />}
                            />
                            <Route
                                path="/entries/:id"
                                element={<EntryView />}
                            />

                        </Route>
                    </Route>


                    {/* GROUP C: Fallback */}

                    <Route
                        path="*"
                        element={<NotFound />}
                    />

                </Routes>

              </KeepsakeProvider>
            </EntriesProvider> 
        </AuthProvider>
    );
}

export default App;