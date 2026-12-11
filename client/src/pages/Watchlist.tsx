import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { api, errorMessage } from '@/lib/api';
import { bestOffer, formatPrice } from '@/lib/prices';
import type { Item } from '@/lib/types';

const Watchlist = () => {
    const [items, setItems] = useState<Item[]>([]);
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api<Item[]>('/items')
            .then(setItems)
            .catch((err) => setError(errorMessage(err)))
            .finally(() => setLoading(false));
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            const item = await api<Item>('/items', {
                method: 'POST',
                body: JSON.stringify({ name }),
            });
            setItems([{ ...item, links: [] }, ...items]);
            setName('');
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Watchlist</h1>

            <form onSubmit={handleCreate} className="flex items-end gap-2">
                <div className="flex-1 space-y-2">
                    <Label htmlFor="name">Add something to watch</Label>
                    <Input
                        id="name"
                        placeholder="e.g. Gateron Oil King switches"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>
                <Button type="submit">Add</Button>
            </form>

            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {loading && <p>Loading...</p>}
            {!loading && items.length === 0 && (
                <p className="text-muted-foreground">
                    Nothing here yet. Add an item, then paste in links from the
                    stores that sell it.
                </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
                {items.map((item) => {
                    const best = bestOffer(item.links);
                    return (
                        <Link key={item.id} to={`/items/${item.id}`}>
                            <Card className="hover:bg-muted">
                                <CardHeader>
                                    <CardTitle>{item.name}</CardTitle>
                                </CardHeader>
                                <CardContent className="text-sm">
                                    <p>
                                        {item.links.length} store
                                        {item.links.length === 1 ? '' : 's'}
                                    </p>
                                    <p>
                                        {best
                                            ? `Best: ${formatPrice(best.price)} at ${best.vendor}`
                                            : 'Not in stock anywhere'}
                                    </p>
                                </CardContent>
                            </Card>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default Watchlist;
