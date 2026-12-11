export async function api<T>(path: string, options: RequestInit = {}) {
    const res = await fetch(`/api${path}`, {
        ...options,
        headers: { 'Content-Type': 'application/json', ...options.headers },
    });
    if (res.status === 204) {
        return undefined as T;
    }
    const data = await res.json();
    if (!res.ok) {
        throw new Error(data.error ?? 'Something went wrong');
    }
    return data as T;
}

export function errorMessage(err: unknown) {
    return err instanceof Error ? err.message : 'Something went wrong';
}
