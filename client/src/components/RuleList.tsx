import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/prices';
import type { Rule } from '@/lib/types';

type Props = {
    itemId: string;
    rules: Rule[];
    onChange: () => void;
    onError: (err: unknown) => void;
};

function describe(rule: Rule) {
    const parts = [];
    if (rule.needInStock) {
        parts.push('is in stock');
    }
    if (rule.maxPrice !== null) {
        parts.push(`costs ${formatPrice(rule.maxPrice)} or less`);
    }
    const sms = rule.sendSms ? ' (also by text)' : '';
    return `Alert me when any store ${parts.join(' and ')}${sms}`;
}

const RuleList = ({ itemId, rules, onChange, onError }: Props) => {
    const [maxPrice, setMaxPrice] = useState('');
    const [needInStock, setNeedInStock] = useState(true);
    const [sendSms, setSendSms] = useState(false);

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api(`/items/${itemId}/rules`, {
                method: 'POST',
                body: JSON.stringify({
                    maxPrice: maxPrice ? Number(maxPrice) : null,
                    needInStock,
                    sendSms,
                }),
            });
            setMaxPrice('');
            onChange();
        } catch (err) {
            onError(err);
        }
    };

    const handleRemove = async (id: string) => {
        try {
            await api(`/rules/${id}`, { method: 'DELETE' });
            onChange();
        } catch (err) {
            onError(err);
        }
    };

    return (
        <div className="space-y-4">
            {rules.length === 0 ? (
                <p className="text-muted-foreground">No alert rules yet.</p>
            ) : (
                <ul className="space-y-2">
                    {rules.map((rule) => (
                        <li
                            key={rule.id}
                            className="flex items-center justify-between gap-2"
                        >
                            <span>{describe(rule)}</span>
                            <Button
                                variant="ghost"
                                aria-label={`Remove rule: ${describe(rule)}`}
                                onClick={() => handleRemove(rule.id)}
                            >
                                Remove
                            </Button>
                        </li>
                    ))}
                </ul>
            )}

            <form onSubmit={handleAdd} className="space-y-3">
                <div className="space-y-2">
                    <Label htmlFor="maxPrice">Max price (optional)</Label>
                    <Input
                        id="maxPrice"
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="40.00"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Checkbox
                        id="needInStock"
                        checked={needInStock}
                        onCheckedChange={(checked) => setNeedInStock(checked)}
                    />
                    <Label htmlFor="needInStock">Only when in stock</Label>
                </div>
                <div className="flex items-center gap-2">
                    <Checkbox
                        id="sendSms"
                        checked={sendSms}
                        onCheckedChange={(checked) => setSendSms(checked)}
                    />
                    <Label htmlFor="sendSms">
                        Also send a text (set your number in Settings)
                    </Label>
                </div>
                <Button type="submit">Add rule</Button>
            </form>
        </div>
    );
};

export default RuleList;
