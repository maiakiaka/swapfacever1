"use client";

import React, { useState } from 'react';
import { Key, Eye, EyeOff, Save, Check } from 'lucide-react';

interface ApiKeyModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (key: string) => void;
    initialKey?: string;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, onSave, initialKey = '' }) => {
    const [key, setKey] = useState(initialKey);
    const [showKey, setShowKey] = useState(false);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="glass-panel w-full max-w-md p-6 relative animate-in fade-in zoom-in duration-300">
                <h2 className="text-xl font-bold text-[var(--color-gold)] mb-4 flex items-center gap-2">
                    <Key size={20} /> Configure Gemini API
                </h2>

                <p className="text-sm text-[var(--color-text-dim)] mb-4">
                    Enter your Google Gemini API Key. It will be stored locally in your browser and used securely for requests.
                </p>

                <div className="relative mb-6">
                    <input
                        type={showKey ? "text" : "password"}
                        value={key}
                        onChange={(e) => setKey(e.target.value)}
                        placeholder="AIzaSy..."
                        className="w-full bg-[var(--color-dark)] border border-[var(--glass-border)] rounded-lg py-3 px-4 pr-12 text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-gold)] transition-colors"
                    />
                    <button
                        onClick={() => setShowKey(!showKey)}
                        className="absolute right-3 top-3.5 text-[var(--color-text-dim)] hover:text-[var(--color-gold)]"
                    >
                        {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                </div>

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded text-sm text-[var(--color-text-dim)] hover:text-white transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => { onSave(key); onClose(); }}
                        disabled={!key.trim()}
                        className="luxury-btn flex items-center gap-2"
                    >
                        <Save size={16} /> Save Key
                    </button>
                </div>
            </div>
        </div>
    );
};
