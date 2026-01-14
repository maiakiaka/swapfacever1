import { useState, useEffect } from 'react';

const STORAGE_KEY = 'gemini_api_key';

export function useApiKey() {
    const [apiKey, setApiKey] = useState<string>('');
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            setApiKey(stored);
        }
        setIsLoaded(true);
    }, []);

    const saveApiKey = (key: string) => {
        localStorage.setItem(STORAGE_KEY, key);
        setApiKey(key);
    };

    const removeApiKey = () => {
        localStorage.removeItem(STORAGE_KEY);
        setApiKey('');
    };

    return { apiKey, isLoaded, saveApiKey, removeApiKey };
}
