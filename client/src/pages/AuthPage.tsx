import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/lib/auth';
import { api, errorMessage } from '@/lib/api';
import type { User } from '@/lib/types';

const AuthPage = ({ mode }: { mode: 'login' | 'register' }) => {
    const { user, setUser } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const isLogin = mode === 'login';

    if (user) {
        return <Navigate to="/" />;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            const data = await api<User>(`/auth/${mode}`, {
                method: 'POST',
                body: JSON.stringify({ email, password }),
            });
            setUser(data);
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    return (
        <Card className="mx-auto max-w-sm">
            <CardHeader>
                <CardTitle>
                    <h1>{isLogin ? 'Log in' : 'Create an account'}</h1>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            minLength={8}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    {error && (
                        <Alert variant="destructive">
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    <Button type="submit" className="w-full">
                        {isLogin ? 'Log in' : 'Sign up'}
                    </Button>
                </form>
                <p className="mt-4 text-sm">
                    {isLogin ? 'No account yet? ' : 'Already have an account? '}
                    <Link
                        to={isLogin ? '/register' : '/login'}
                        className="underline"
                    >
                        {isLogin ? 'Sign up' : 'Log in'}
                    </Link>
                </p>
            </CardContent>
        </Card>
    );
};

export default AuthPage;
