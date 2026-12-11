import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import type { Link, Snapshot } from '@/lib/types';

const COLORS = [
    '#257de0',
    '#f47230',
    '#00b894',
    '#f2a600',
    '#ee7fac',
    '#008a17',
    '#6a4ce2',
    '#ec4647',
];

type Props = { links: Link[]; history: Snapshot[] };

const PriceChart = ({ links, history }: Props) => {
    if (history.length === 0) {
        return <p className="text-muted-foreground">No price history yet.</p>;
    }

    return (
        <div
            className="h-72"
            role="img"
            aria-label="Price history for each store. The same prices are listed in the stores table."
        >
            <ResponsiveContainer width="100%" height="100%">
                <LineChart>
                    <CartesianGrid stroke="#e5e5e5" vertical={false} />
                    <XAxis
                        dataKey="time"
                        type="number"
                        scale="time"
                        domain={['dataMin', 'dataMax']}
                        tickFormatter={(time) =>
                            new Date(time).toLocaleString([], {
                                month: 'short',
                                day: 'numeric',
                                hour: 'numeric',
                            })
                        }
                    />
                    <YAxis tickFormatter={(price) => `$${price}`} />
                    <Tooltip
                        labelFormatter={(time) =>
                            new Date(Number(time)).toLocaleString()
                        }
                        formatter={(price) => `$${Number(price).toFixed(2)}`}
                    />
                    <Legend
                        formatter={(vendor) => (
                            <span className="text-foreground">{vendor}</span>
                        )}
                    />
                    {links.map((link, i) => {
                        const data = history
                            .filter((s) => s.linkId === link.id)
                            .map((s) => ({
                                time: Date.parse(s.checkedAt),
                                price: s.price,
                            }));
                        return (
                            data.length > 0 && (
                                <Line
                                    key={link.id}
                                    name={link.vendor}
                                    dataKey="price"
                                    stroke={COLORS[i]}
                                    strokeWidth={2}
                                    dot={{ r: 4 }}
                                    data={data}
                                />
                            )
                        );
                    })}
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default PriceChart;
