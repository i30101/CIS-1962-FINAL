import { createContext, useContext } from 'react';
import type { User } from './types';

type AuthState = {
    user: User | null;
    setUser: (user: User | null) => void;
};

export const AuthContext = createContext<AuthState>({
    user: null,
    setUser: () => {},
});

export function useAuth() {
    return useContext(AuthContext);
}
