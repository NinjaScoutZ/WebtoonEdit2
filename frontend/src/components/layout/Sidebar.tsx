import React from "react";
import { Button } from "@/components/ui/button";
import {
    Upload,
    Search,
    ScanText,
    Eraser,
    Layers,
    Download,
    ChevronLeft,
    ChevronRight
} from "lucide-react";
import { useEditorStore } from "@/store/editor";

export function Sidebar() {
    const { runDetection, runOCR, isProcessing } = useEditorStore();

    return (
        <aside className="fixed left-0 top-16 bottom-0 w-20 glass-panel border-r border-white/10 flex flex-col items-center py-6 gap-6 z-40">

            <div className="flex flex-col gap-4 w-full px-2">
                <SidebarButton icon={<Upload />} label="Upload" />
                <SidebarButton
                    icon={<Search />}
                    label={isProcessing ? "..." : "Detect"}
                    onClick={runDetection}
                    disabled={isProcessing}
                />
                <SidebarButton
                    icon={<ScanText />}
                    label={isProcessing ? "..." : "OCR"}
                    onClick={() => runOCR('jpn')}
                    disabled={isProcessing}
                />
                <SidebarButton icon={<Eraser />} label="Inpaint" />
                <SidebarButton icon={<Layers />} label="Batch" />
            </div>

            <div className="mt-auto flex flex-col gap-4 w-full px-2">
                <SidebarButton icon={<Download />} label="Export" />
            </div>
        </aside>
    );
}

function SidebarButton({ icon, label, onClick, disabled }: { icon: React.ReactNode; label: string; onClick?: () => void; disabled?: boolean }) {
    return (
        <div className="flex flex-col items-center gap-1 group w-full cursor-pointer">
            <Button
                variant="ghost"
                size="icon"
                className="w-12 h-12 rounded-xl bg-white/5 border border-white/5 hover:bg-primary/20 hover:border-primary/50 hover:text-primary transition-all duration-200 group-hover:scale-105 disabled:opacity-50"
                onClick={onClick}
                disabled={disabled}
            >
                {icon}
            </Button>
            <span className="text-[10px] font-medium text-slate-400 group-hover:text-primary transition-colors">
                {label}
            </span>
        </div>
    );
}
