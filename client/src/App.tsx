import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import AuthPage from './pages/AuthPage';
import Watchlist from './pages/Watchlist';
import Alerts from './pages/Alerts';
import Settings from './pages/Settings';
import { AuthContext } from './lib/auth';
import { api } from './lib/api';
import type { User } from './lib/types';

const ItemPage = lazy(() => import('./pages/ItemPage'));

function App() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api<User>('/auth/me')
            .then(setUser)
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return <p className="p-6">Loading...</p>;
    }

    const loggedIn = (page: React.ReactNode) =>
        user ? page : <Navigate to="/login" />;

    return (
        <AuthContext.Provider value={{ user, setUser }}>
            <BrowserRouter>
                <Navbar />
                <main className="mx-auto max-w-4xl p-6">
                    <Suspense fallback={<p>Loading...</p>}>
                        <Routes>
                            <Route path="/" element={loggedIn(<Watchlist />)} />
                            <Route
                                path="/items/:id"
                                element={loggedIn(<ItemPage />)}
                            />
                            <Route
                                path="/alerts"
                                element={loggedIn(<Alerts />)}
                            />
                            <Route
                                path="/settings"
                                element={loggedIn(<Settings />)}
                            />
                            <Route
                                path="/login"
                                element={<AuthPage mode="login" />}
                            />
                            <Route
                                path="/register"
                                element={<AuthPage mode="register" />}
                            />
                            <Route path="*" element={<p>Page not found.</p>} />
                        </Routes>
                    </Suspense>
                </main>
            </BrowserRouter>
        </AuthContext.Provider>
    );
}

export default App;
