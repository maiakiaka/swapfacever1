"use client";

import React, { useEffect, useRef } from 'react';
import { Sparkles, BrainCircuit } from 'lucide-react';

interface ThinkingBlockProps {
    content: string;
    isVisible: boolean;
}

export const ThinkingBlock: React.FC<ThinkingBlockProps> = ({ content, isVisible }) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [content]);

    if (!isVisible && !content) return null;

    return (
        <div className="glass-panel w-full mt-4 overflow-hidden flex flex-col transition-all duration-500 border-l-4 border-l-[var(--color-gold)]">
            <div className="flex items-center gap-2 p-3 bg-[var(--color-dark-surface)] border-b border-[var(--glass-border)]">
                <BrainCircuit size={16} className="text-[var(--color-gold)] animate-pulse" />
                <span className="text-xs font-bold text-[var(--color-gold)] uppercase tracking-wider">
                    AI Thinking Process
                </span>
            </div>
            <div
                ref={scrollRef}
                className="p-4 max-h-[150px] overflow-y-auto font-mono text-xs text-[var(--color-text-dim)] leading-relaxed"
            >
                {content ? (
                    <pre className="whitespace-pre-wrap">{content}</pre>
                ) : (
                    <span className="italic opacity-50">Waiting for analysis...</span>
                )}
            </div>
        </div>
    );
};
