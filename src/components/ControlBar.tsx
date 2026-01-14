"use client";

import React from 'react';
import { Settings, Play, Download, Edit } from 'lucide-react';

export interface BoxOptions {
    aspectRatio: string;
    quality: string;
}

interface ControlBarProps {
    options: BoxOptions;
    setOptions: (opts: BoxOptions) => void;
    onSwap: () => void;
    isProcessing: boolean;
    canSwap: boolean;
}

export const ControlBar: React.FC<ControlBarProps> = ({
    options,
    setOptions,
    onSwap,
    isProcessing,
    canSwap
}) => {

    const handleChange = (key: keyof BoxOptions, value: string) => {
        setOptions({ ...options, [key]: value });
    };

    return (
        <div className="glass-panel p-4 mb-4 flex flex-wrap items-center justify-between gap-4">
            {/* Settings Group */}
            <div className="flex items-center gap-4 flex-1">
                <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase text-[var(--color-text-dim)] font-bold tracking-wider">Quality</label>
                    <select
                        value={options.quality}
                        onChange={(e) => handleChange('quality', e.target.value)}
                        className="bg-[var(--color-dark)] text-sm text-[var(--color-text-main)] border border-[var(--glass-border)] rounded px-2 py-1 focus:border-[var(--color-gold)] outline-none"
                    >
                        <option value="Standard">Standard</option>
                        <option value="2K">2K (Detailed)</option>
                        <option value="4K">4K (Ultra)</option>
                    </select>
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase text-[var(--color-text-dim)] font-bold tracking-wider">Aspect Ratio</label>
                    <select
                        value={options.aspectRatio}
                        onChange={(e) => handleChange('aspectRatio', e.target.value)}
                        className="bg-[var(--color-dark)] text-sm text-[var(--color-text-main)] border border-[var(--glass-border)] rounded px-2 py-1 focus:border-[var(--color-gold)] outline-none"
                    >
                        <option value="Auto">Auto (Match Body)</option>
                        <option value="1:1">1:1 (Square)</option>
                        <option value="9:16">9:16 (Story)</option>
                        <option value="16:9">16:9 (Cinema)</option>
                        <option value="3:2">3:2</option>
                        <option value="2:3">2:3</option>
                    </select>
                </div>
            </div>

            {/* Action Button */}
            <button
                onClick={onSwap}
                disabled={!canSwap || isProcessing}
                className={`
          luxury-btn flex items-center gap-2 px-8 py-3 text-lg
          ${(!canSwap || isProcessing) ? 'opacity-50 cursor-not-allowed grayscale' : ''}
        `}
            >
                {isProcessing ? (
                    <>Thinking...</>
                ) : (
                    <>
                        <Play fill="black" size={18} /> SWAP FACE
                    </>
                )}
            </button>
        </div>
    );
};
