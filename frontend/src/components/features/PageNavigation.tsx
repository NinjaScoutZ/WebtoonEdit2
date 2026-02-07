"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEditorStore } from "@/store/editor";

export function PageNavigation() {
    const { pages, currentPageIndex, setCurrentPage, nextPage, previousPage } = useEditorStore();

    if (pages.length <= 1) {
        return null; // Don't show if only one page
    }

    return (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
            <div className="glass-card p-3 rounded-xl flex items-center gap-4 shadow-xl">
                {/* Previous Button */}
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={previousPage}
                    disabled={currentPageIndex === 0}
                    className="w-8 h-8 p-0"
                >
                    <ChevronLeft className="w-4 h-4" />
                </Button>

                {/* Page Indicator */}
                <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-300 font-medium">
                        Page {currentPageIndex + 1} / {pages.length}
                    </span>
                </div>

                {/* Next Button */}
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={nextPage}
                    disabled={currentPageIndex === pages.length - 1}
                    className="w-8 h-8 p-0"
                >
                    <ChevronRight className="w-4 h-4" />
                </Button>

                {/* Thumbnail Strip (Optional - Simple Version) */}
                {pages.length <= 10 && (
                    <div className="flex gap-1 ml-2 pl-2 border-l border-white/20">
                        {pages.map((page, idx) => (
                            <button
                                key={page.fileId}
                                onClick={() => setCurrentPage(idx)}
                                className={`w-10 h-12 rounded overflow-hidden border-2 transition-all ${idx === currentPageIndex
                                        ? 'border-purple-500 scale-110'
                                        : 'border-white/20 opacity-50 hover:opacity-100'
                                    }`}
                                title={page.filename}
                            >
                                <img
                                    src={page.thumbnail || page.url}
                                    alt={`Page ${idx + 1}`}
                                    className="w-full h-full object-cover"
                                />
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
