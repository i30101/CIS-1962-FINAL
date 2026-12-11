import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import LinkTable from '@/components/LinkTable';
import RuleList from '@/components/RuleList';
import PriceChart from '@/components/PriceChart';
import { api, errorMessage } from '@/lib/api';
import { bestOffer, formatPrice } from '@/lib/prices';
import type { ItemDetail, Snapshot } from '@/lib/types';

const ItemPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [item, setItem] = useState<ItemDetail | null>(null);
    const [history, setHistory] = useState<Snapshot[]>([]);
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [checking, setChecking] = useState(false);

    // bumped after any change to refetch the item and its history
    const [version, setVersion] = useState(0);

    useEffect(() => {
        Promise.all([
            api<ItemDetail>(`/items/${id}`),
            api<Snapshot[]>(`/items/${id}/history`),
        ])
            .then(([data, snapshots]) => {
                setItem(data);
                setName(data.name);
                setHistory(snapshots);
                setError('');
            })
            .catch((err) => setError(errorMessage(err)));
    }, [id, version]);

    const reload = () => setVersion(version + 1);
    const showError = (err: unknown) => setError(errorMessage(err));

    const handleRename = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api(`/items/${id}`, {
                method: 'PATCH',
                body: JSON.stringify({ name }),
            });
            reload();
        } catch (err) {
            showError(err);
        }
    };

    const handleCheck = async () => {
        setChecking(true);
        try {
            await api(`/items/${id}/check`, { method: 'POST' });
            reload();
        } catch (err) {
            showError(err);
        } finally {
            setChecking(false);
        }
    };

    const handleDelete = async () => {
        try {
            await api(`/items/${id}`, { method: 'DELETE' });
            navigate('/');
        } catch (err) {
            showError(err);
        }
    };

    if (!item) {
        return error ? (
            <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        ) : (
            <p>Loading...</p>
        );
    }

    const best = bestOffer(item.links);

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
                <h1 className="mr-auto text-2xl font-bold">{item.name}</h1>
                <Button onClick={handleCheck} disabled={checking}>
                    {checking ? 'Checking...' : 'Check now'}
                </Button>
                <Button variant="destructive" onClick={handleDelete}>
                    Delete item
                </Button>
            </div>

            <p aria-live="polite">
                {best
                    ? `Best option right now: ${formatPrice(best.price)} at ${best.vendor}`
                    : 'Not in stock at any tracked store right now.'}
            </p>

            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>
                        <h2>Stores</h2>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <LinkTable
                        itemId={item.id}
                        links={item.links}
                        onChange={reload}
                        onError={showError}
                    />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>
                        <h2>Price history</h2>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <PriceChart links={item.links} history={history} />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>
                        <h2>Alert rules</h2>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <RuleList
                        itemId={item.id}
                        rules={item.rules}
                        onChange={reload}
                        onError={showError}
                    />
                </CardContent>
            </Card>

            <form onSubmit={handleRename} className="flex items-end gap-2">
                <div className="flex-1 space-y-2">
                    <Label htmlFor="rename">Item name</Label>
                    <Input
                        id="rename"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>
                <Button type="submit" variant="outline">
                    Rename
                </Button>
            </form>
        </div>
    );
};

export default ItemPage;
