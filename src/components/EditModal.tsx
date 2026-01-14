"use client";

import React, { useState } from 'react';
import { X, Wand2 } from 'lucide-react';

interface EditModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (prompt: string) => void;
    isProcessing: boolean;
}

export const EditModal: React.FC<EditModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    isProcessing
}) => {
    const [prompt, setPrompt] = useState('');

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="glass-panel w-full max-w-md p-6 relative animate-in fade-in zoom-in duration-300">
                <button
                    onClick={onClose}
                    className="absolute right-4 top-4 text-[var(--color-text-dim)] hover:text-white"
                >
                    <X size={20} />
                </button>

                <h2 className="text-xl font-bold text-[var(--color-gold)] mb-4 flex items-center gap-2">
                    <Wand2 size={20} /> AI Magic Edit
                </h2>

                <p className="text-sm text-[var(--color-text-dim)] mb-4">
                    Describe how you want to adjust the result image.
                    <br />
                    <span className="text-xs opacity-70">Example: "Make the lighting warmer", "Fix the jawline", "Add glasses"</span>
                </p>

                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Enter instructions..."
                    className="w-full h-32 bg-[var(--color-dark)] border border-[var(--glass-border)] rounded-lg p-3 text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-gold)] transition-colors resize-none mb-6"
                />

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded text-sm text-[var(--color-text-dim)] hover:text-white transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(prompt)}
                        disabled={!prompt.trim() || isProcessing}
                        className="luxury-btn flex items-center gap-2"
                    >
                        {isProcessing ? 'Processing...' : 'Apply Edit'}
                    </button>
                </div>
            </div>
        </div>
    );
};
