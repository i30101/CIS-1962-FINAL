import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert as ErrorAlert, AlertDescription } from '@/components/ui/alert';
import { api, errorMessage } from '@/lib/api';
import type { Alert } from '@/lib/types';

const Alerts = () => {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api<Alert[]>('/alerts')
            .then(setAlerts)
            .catch((err) => setError(errorMessage(err)))
            .finally(() => setLoading(false));
    }, []);

    const handleDismiss = async (id: string) => {
        try {
            await api(`/alerts/${id}`, { method: 'DELETE' });
            setAlerts(alerts.filter((alert) => alert.id !== id));
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Alerts</h1>

            {error && (
                <ErrorAlert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </ErrorAlert>
            )}

            {loading && <p>Loading...</p>}
            {!loading && alerts.length === 0 && (
                <p className="text-muted-foreground">
                    No alerts yet. They show up here when a price check matches
                    one of your rules.
                </p>
            )}

            <ul className="space-y-3">
                {alerts.map((alert) => (
                    <li key={alert.id}>
                        <Card>
                            <CardContent className="flex items-center justify-between gap-4">
                                <div>
                                    <p>{alert.message}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {new Date(
                                            alert.createdAt,
                                        ).toLocaleString()}{' '}
                                        ·{' '}
                                        <Link
                                            to={`/items/${alert.itemId}`}
                                            className="underline"
                                        >
                                            View {alert.item.name}
                                        </Link>
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    aria-label={`Dismiss alert: ${alert.message}`}
                                    onClick={() => handleDismiss(alert.id)}
                                >
                                    Dismiss
                                </Button>
                            </CardContent>
                        </Card>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default Alerts;
