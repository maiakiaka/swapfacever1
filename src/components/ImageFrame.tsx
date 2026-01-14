"use client";

import React, { useRef, useState } from 'react';
import { Upload, Eye, X, Image as ImageIcon } from 'lucide-react';

interface ImageFrameProps {
    label: string;
    imageSrc: string | null;
    onUpload?: (file: File) => void;
    onClear?: () => void;
    isLoading?: boolean;
}

export const ImageFrame: React.FC<ImageFrameProps> = ({
    label,
    imageSrc,
    onUpload,
    onClear,
    isLoading = false
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isHovering, setIsHovering] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && onUpload) {
            onUpload(file);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsHovering(false);
        const file = e.dataTransfer.files?.[0];
        if (file && onUpload) {
            onUpload(file);
        }
    };

    return (
        <div className="flex flex-col h-full">
            <div className="flex justify-between items-center mb-2 px-2">
                <span className="text-sm font-semibold tracking-wider text-[var(--color-gold)] uppercase flex items-center gap-2">
                    {label}
                </span>
                {imageSrc && (
                    <div className="flex gap-2">
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="text-xs bg-[var(--color-dark-surface)] hover:bg-[var(--color-gold-dim)] text-white px-2 py-1 rounded transition-colors flex items-center gap-1"
                        >
                            <Upload size={12} /> Replace
                        </button>
                        <button
                            onClick={() => setPreviewOpen(true)}
                            className="text-xs bg-[var(--color-dark-surface)] hover:bg-[var(--color-gold-dim)] text-white px-2 py-1 rounded transition-colors flex items-center gap-1"
                        >
                            <Eye size={12} /> Preview
                        </button>
                        {onClear && (
                            <button
                                onClick={onClear}
                                className="text-xs bg-[var(--color-dark-surface)] hover:bg-red-500/50 text-white px-2 py-1 rounded transition-colors"
                            >
                                <X size={12} />
                            </button>
                        )}
                    </div>
                )}
            </div>

            <div
                className={`
          glass-panel flex-1 relative overflow-hidden transition-all duration-300 min-h-[400px]
          ${!imageSrc ? 'border-dashed border-2 border-[var(--color-text-dim)] hover:border-[var(--color-gold)] cursor-pointer' : ''}
          ${isHovering ? 'bg-[var(--color-gold-glow)]' : ''}
        `}
                onDragOver={(e) => { e.preventDefault(); setIsHovering(true); }}
                onDragLeave={() => setIsHovering(false)}
                onDrop={handleDrop}
                onClick={() => !imageSrc && onUpload && fileInputRef.current?.click()}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                />

                {isLoading ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-10">
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-8 h-8 border-2 border-[var(--color-gold)] border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-xs text-[var(--color-gold)] animate-pulse">Loading...</span>
                        </div>
                    </div>
                ) : imageSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={imageSrc}
                        alt={label}
                        className="w-full h-full object-contain p-2"
                    />
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-[var(--color-text-dim)] pointer-events-none">
                        <Upload size={32} className="mb-2 opacity-50" />
                        <span className="text-xs uppercase tracking-widest">Click or Drop</span>
                    </div>
                )}
            </div>

            {/* Full Screen Preview Modal */}
            {previewOpen && imageSrc && (
                <div
                    className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-8 cursor-zoom-out"
                    onClick={() => setPreviewOpen(false)}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={imageSrc}
                        alt="Full Preview"
                        className="max-w-full max-h-full object-contain rounded-lg shadow-2xl border border-[var(--color-gold-dim)]"
                    />
                </div>
            )}
        </div>
    );
};
