"use client";

import React, { useState } from 'react';
import { ImageFrame } from './ImageFrame';
import { EditModal } from './EditModal';
import { ControlBar, BoxOptions } from './ControlBar';
import { ThinkingBlock } from './ThinkingBlock';
import { ApiKeyModal } from './ApiKeyModal';
import { useApiKey } from '@/hooks/useApiKey';
import { runThinkingMode, generateFaceSwap, editFaceSwap } from '@/lib/gemini';
import { Download, Edit, AlertCircle, Key, Eye } from 'lucide-react';

export default function MainInterface() {
    const { apiKey, saveApiKey } = useApiKey();
    const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);

    const [faceImage, setFaceImage] = useState<string | null>(null);
    const [bodyImage, setBodyImage] = useState<string | null>(null);
    const [resultImage, setResultImage] = useState<string | null>(null);
    const [resultPreviewOpen, setResultPreviewOpen] = useState(false);

    const [thinkingText, setThinkingText] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [options, setOptions] = useState<BoxOptions>({
        quality: 'Standard',
        aspectRatio: 'Auto'
    });

    const handleUpload = async (file: File, type: 'face' | 'body') => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (type === 'face') setFaceImage(reader.result as string);
            else setBodyImage(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleSwap = async () => {
        if (!apiKey) {
            setApiKeyModalOpen(true);
            return;
        }
        if (!faceImage || !bodyImage) return;

        setIsProcessing(true);
        setThinkingText('');
        setResultImage(null);
        setError(null);

        try {
            // 1. Thinking Mode
            const thoughtAnalysis = await runThinkingMode(apiKey, faceImage, bodyImage, (chunk) => {
                setThinkingText(prev => prev + chunk);
            });

            if (!thoughtAnalysis) throw new Error("Thinking process failed.");

            // 2. Generate Image
            const response = await generateFaceSwap(
                apiKey,
                faceImage,
                bodyImage,
                options,
                thoughtAnalysis
            );


            if (!response.candidates || response.candidates.length === 0) {
                throw new Error("AI returned no candidates. Please check your prompt or API Key.");
            }

            const candidate = response.candidates[0];

            // Check for Safety/Refusal first
            if (!candidate.content && candidate.finishReason) {
                throw new Error(`AI Refused to generate. Reason: ${candidate.finishReason}`);
            }

            if (!candidate.content || !candidate.content.parts) {
                throw new Error("AI response format was unexpected (missing content/parts).");
            }

            // @ts-ignore 
            const imgPart = candidate.content.parts.find((p: any) => p.inlineData);

            if (imgPart && imgPart.inlineData) {
                setResultImage(`data:${imgPart.inlineData.mimeType};base64,${imgPart.inlineData.data}`);
            } else {
                // If checking for text content
                const textPart = candidate.content.parts.find((p: any) => p.text);
                if (textPart) {
                    console.warn("AI returned text instead of image:", textPart.text);
                    setError("AI returned text instead of image: " + (textPart.text || "").substring(0, 100) + "...");
                } else {
                    setError("AI generation completed but no image/text was found in the response.");
                }
            }

        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleDownload = () => {
        if (!resultImage) return;
        const link = document.createElement('a');
        link.href = resultImage;
        link.download = `swap-result-${Date.now()}.png`;
        link.click();
    };

    const handleEditClick = () => {
        setEditModalOpen(true);
    };

    const handleEditConfirm = async (prompt: string) => {
        if (!apiKey || !resultImage) return;

        setEditModalOpen(false);
        setIsProcessing(true);
        setThinkingText("Applying edits...");

        try {
            const response = await editFaceSwap(apiKey, { resultImage }, prompt);
            if (!response.candidates || response.candidates.length === 0) {
                throw new Error("AI returned no candidates for edit.");
            }

            const candidate = response.candidates[0];
            // @ts-ignore
            const imgPart = candidate.content.parts.find((p: any) => p.inlineData);

            if (imgPart && imgPart.inlineData) {
                setResultImage(`data:${imgPart.inlineData.mimeType};base64,${imgPart.inlineData.data}`);
            } else {
                throw new Error("AI did not return an edited image.");
            }
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "Edit failed");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="w-full max-w-6xl mx-auto p-4 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center glass-panel p-4">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-[var(--color-gold)] to-white bg-clip-text text-transparent">
                    NANO BANANA PRO
                </h1>
                <button
                    onClick={() => setApiKeyModalOpen(true)}
                    className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded border ${apiKey ? 'border-green-500 text-green-400' : 'border-red-500 text-red-400'}`}
                >
                    <Key size={14} />
                    {apiKey ? 'API Key Configured' : 'Set API Key'}
                </button>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
                <ImageFrame
                    label="Source Face"
                    imageSrc={faceImage}
                    onUpload={(f) => handleUpload(f, 'face')}
                    onClear={() => setFaceImage(null)}
                />
                <ImageFrame
                    label="Target Body"
                    imageSrc={bodyImage}
                    onUpload={(f) => handleUpload(f, 'body')}
                    onClear={() => setBodyImage(null)}
                />
            </div>

            {/* Controls */}
            <ControlBar
                options={options}
                setOptions={setOptions}
                onSwap={handleSwap}
                isProcessing={isProcessing}
                canSwap={!!faceImage && !!bodyImage}
            />

            {/* Thinking Visualizer */}
            <ThinkingBlock content={thinkingText} isVisible={isProcessing || !!thinkingText} />

            {/* Result Area */}
            <div className="glass-panel p-4 min-h-[400px] flex flex-col">
                <div className="flex justify-between items-center mb-4 border-b border-[var(--glass-border)] pb-2">
                    <span className="text-[var(--color-gold)] font-bold uppercase tracking-widest">Result</span>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setResultPreviewOpen(true)}
                            disabled={!resultImage}
                            className="luxury-btn secondary text-xs flex items-center gap-1"
                        >
                            <Eye size={14} /> Preview
                        </button>
                        <button
                            onClick={handleEditClick}
                            disabled={!resultImage}
                            className="luxury-btn secondary text-xs flex items-center gap-1"
                        >
                            <Edit size={14} /> Edit
                        </button>
                        <button onClick={handleDownload} disabled={!resultImage} className="luxury-btn text-xs flex items-center gap-1">
                            <Download size={14} /> Download
                        </button>
                    </div>
                </div>

                <div className="flex-1 flex items-center justify-center relative bg-[var(--color-dark)] rounded-lg overflow-hidden min-h-[300px]">
                    {resultImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={resultImage} alt="Swap Result" className="max-w-full max-h-[600px] object-contain shadow-2xl" />
                    ) : (
                        <div className="text-[var(--color-text-dim)] flex flex-col items-center opacity-30">
                            <span className="text-4xl mb-2">✨</span>
                            <span>AI Neural Result will appear here</span>
                        </div>
                    )}

                    {isProcessing && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                            <div className="text-[var(--color-gold)] animate-pulse font-mono">{thinkingText || "Generating High-Fidelity Image..."}</div>
                        </div>
                    )}
                </div>

                {error && (
                    <div className="mt-4 p-3 bg-red-900/20 border border-red-500/50 rounded flex items-center gap-2 text-red-200 text-sm">
                        <AlertCircle size={16} />
                        {error}
                    </div>
                )}
            </div>

            <ApiKeyModal
                isOpen={apiKeyModalOpen}
                onClose={() => setApiKeyModalOpen(false)}
                onSave={saveApiKey}
                initialKey={apiKey}
            />

            <EditModal
                isOpen={editModalOpen}
                onClose={() => setEditModalOpen(false)}
                onConfirm={handleEditConfirm}
                isProcessing={isProcessing}
            />

            {/* Result Preview Modal */}
            {resultPreviewOpen && resultImage && (
                <div
                    className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-8 cursor-zoom-out"
                    onClick={() => setResultPreviewOpen(false)}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={resultImage}
                        alt="Full Result Preview"
                        className="max-w-full max-h-full object-contain rounded-lg shadow-2xl border border-[var(--color-gold-dim)]"
                    />
                </div>
            )}
        </div>
    );
}
