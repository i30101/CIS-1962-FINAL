import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/prices';
import type { Link } from '@/lib/types';

type Props = {
    itemId: string;
    links: Link[];
    onChange: () => void;
    onError: (err: unknown) => void;
};

function stockBadge(link: Link) {
    if (link.status === 'unsupported') {
        return <Badge variant="outline">Unsupported site</Badge>;
    }
    if (link.status === 'error') {
        return <Badge variant="destructive">Check failed</Badge>;
    }
    if (link.inStock === null) {
        return <Badge variant="outline">Not checked</Badge>;
    }
    return link.inStock ? (
        <Badge>In stock</Badge>
    ) : (
        <Badge variant="secondary">Sold out</Badge>
    );
}

const LinkTable = ({ itemId, links, onChange, onError }: Props) => {
    const [url, setUrl] = useState('');
    const [adding, setAdding] = useState(false);

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        setAdding(true);
        try {
            await api(`/items/${itemId}/links`, {
                method: 'POST',
                body: JSON.stringify({ url }),
            });
            setUrl('');
            onChange();
        } catch (err) {
            onError(err);
        } finally {
            setAdding(false);
        }
    };

    const handleRemove = async (id: string) => {
        try {
            await api(`/links/${id}`, { method: 'DELETE' });
            onChange();
        } catch (err) {
            onError(err);
        }
    };

    return (
        <div className="space-y-4">
            <Table>
                <TableCaption>
                    {links.length === 0
                        ? 'No stores yet. Paste a product link below.'
                        : 'Prices are checked automatically every few hours.'}
                </TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead>Store</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Last checked</TableHead>
                        <TableHead>
                            <span className="sr-only">Actions</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {links.map((link) => (
                        <TableRow key={link.id}>
                            <TableCell>
                                <a
                                    href={link.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="underline"
                                >
                                    {link.vendor}
                                </a>
                            </TableCell>
                            <TableCell>{formatPrice(link.price)}</TableCell>
                            <TableCell>{stockBadge(link)}</TableCell>
                            <TableCell>
                                {link.lastCheckedAt
                                    ? new Date(
                                          link.lastCheckedAt,
                                      ).toLocaleString()
                                    : '-'}
                            </TableCell>
                            <TableCell>
                                <Button
                                    variant="ghost"
                                    aria-label={`Remove ${link.vendor}`}
                                    onClick={() => handleRemove(link.id)}
                                >
                                    Remove
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            <form onSubmit={handleAdd} className="flex items-end gap-2">
                <div className="flex-1 space-y-2">
                    <Label htmlFor="url">Product link</Label>
                    <Input
                        id="url"
                        type="url"
                        placeholder="https://store.com/products/..."
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        required
                    />
                </div>
                <Button type="submit" disabled={adding}>
                    {adding ? 'Checking...' : 'Add link'}
                </Button>
            </form>
        </div>
    );
};

export default LinkTable;
