export type User = {
    id: string;
    email: string;
    phone: string | null;
};

export type Link = {
    id: string;
    url: string;
    vendor: string;
    status: 'pending' | 'ok' | 'unsupported' | 'error';
    price: number | null;
    inStock: boolean | null;
    lastCheckedAt: string | null;
};

export type Rule = {
    id: string;
    maxPrice: number | null;
    needInStock: boolean;
    sendSms: boolean;
};

export type Item = {
    id: string;
    name: string;
    links: Link[];
};

export type ItemDetail = Item & { rules: Rule[] };

export type Snapshot = {
    linkId: string;
    price: number;
    inStock: boolean;
    checkedAt: string;
};

export type Alert = {
    id: string;
    itemId: string;
    message: string;
    createdAt: string;
    item: { name: string };
};
