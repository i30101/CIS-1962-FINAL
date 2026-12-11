import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';

const Navbar = () => {
    const { user, setUser } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await api('/auth/logout', { method: 'POST' });
        setUser(null);
        navigate('/login');
    };

    return (
        <header className="border-b">
            <nav className="mx-auto flex max-w-4xl items-center gap-4 p-4">
                <Link to="/" className="mr-auto text-lg font-semibold">
                    Price Tracker
                </Link>
                {user ? (
                    <>
                        <Link to="/" className="hover:underline">
                            Watchlist
                        </Link>
                        <Link to="/alerts" className="hover:underline">
                            Alerts
                        </Link>
                        <Link to="/settings" className="hover:underline">
                            Settings
                        </Link>
                        <Button variant="outline" onClick={handleLogout}>
                            Log out
                        </Button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="hover:underline">
                            Log in
                        </Link>
                        <Link to="/register" className="hover:underline">
                            Sign up
                        </Link>
                    </>
                )}
            </nav>
        </header>
    );
};

export default Navbar;
