import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/lib/auth';
import { api, errorMessage } from '@/lib/api';
import type { User } from '@/lib/types';

const Settings = () => {
    const { user, setUser } = useAuth();
    const [phone, setPhone] = useState(user?.phone ?? '');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            const data = await api<User>('/auth/me', {
                method: 'PATCH',
                body: JSON.stringify({ phone: phone.trim() || null }),
            });
            setUser(data);
            setMessage('Saved.');
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    return (
        <Card className="mx-auto max-w-md">
            <CardHeader>
                <CardTitle>
                    <h1>Settings</h1>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="mb-4 text-sm">Signed in as {user?.email}</p>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="phone">
                            Phone number for text alerts
                        </Label>
                        <Input
                            id="phone"
                            type="tel"
                            placeholder="+12155551234"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                        />
                        <p className="text-sm text-muted-foreground">
                            Leave blank to turn off texts.
                        </p>
                    </div>
                    {error && (
                        <Alert variant="destructive">
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    <p aria-live="polite" className="text-sm">
                        {message}
                    </p>
                    <Button type="submit">Save</Button>
                </form>
            </CardContent>
        </Card>
    );
};

export default Settings;
