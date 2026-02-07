"use client";

import { Button } from "@/components/ui/button";
import { Copy, Edit2, Languages } from "lucide-react";
import { useEditorStore } from "@/store/editor";

export function OCRPanel() {
    const { ocrResults } = useEditorStore();

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
    };

    return (
        <aside className="w-80 bg-slate-950 border-l border-white/10 flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-white/10">
                <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                    <Languages className="w-5 h-5 text-purple-400" />
                    OCR Results
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                    {ocrResults.length} text region{ocrResults.length !== 1 ? 's' : ''} detected
                </p>
            </div>

            {/* Results List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {ocrResults.length === 0 ? (
                    <div className="text-center text-slate-500 py-12">
                        <Languages className="w-12 h-12 mx-auto mb-3 opacity-30" />
                        <p>No OCR results yet</p>
                        <p className="text-xs mt-1">Run Detection first, then OCR</p>
                    </div>
                ) : (
                    ocrResults.map((result, idx) => (
                        <div
                            key={result.id}
                            className="glass-card p-3 rounded-lg space-y-2"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-purple-400">
                                    Region {idx + 1}
                                </span>
                                <span className="text-xs text-slate-500">
                                    {(result.confidence * 100).toFixed(0)}%
                                </span>
                            </div>
                            <div className="text-sm text-slate-200 leading-relaxed min-h-[40px]">
                                {result.text || <span className="text-slate-600 italic">No text detected</span>}
                            </div>
                            <div className="flex gap-1">
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 px-2 text-xs"
                                    onClick={() => copyToClipboard(result.text)}
                                >
                                    <Copy className="w-3 h-3" />
                                </Button>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 px-2 text-xs"
                                >
                                    <Edit2 className="w-3 h-3" />
                                </Button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-white/10 space-y-2">
                <Button variant="outline" className="w-full" size="sm">
                    Export All Text
                </Button>
            </div>
        </aside>
    );
}
