"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { OCRPanel } from "@/components/features/OCRPanel";
import { PageNavigation } from "@/components/features/PageNavigation";
import dynamic from "next/dynamic";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";

// Dynamically import CanvasEditor to avoid SSR issues with Konva
const CanvasEditor = dynamic(
    () => import("@/components/features/CanvasEditor"),
    { ssr: false, loading: () => <div className="w-full h-full flex items-center justify-center text-slate-500">Loading Editor...</div> }
);

import { useEditorStore } from "@/store/editor";

function EditorContent() {
    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const searchParams = useSearchParams();
    const { setFile, setPages, currentPageIndex, pages } = useEditorStore();

    useEffect(() => {
        // Determine canvas size based on window
        const updateSize = () => {
            setDimensions({
                width: window.innerWidth - 80 - 320, // Sidebar (80) + OCRPanel (320)
                height: window.innerHeight - 64, // Navbar (64)
            });
        };

        updateSize();
        window.addEventListener("resize", updateSize);

        // Load image(s) from URL param
        const imgParam = searchParams.get('image');
        const imgsParam = searchParams.get('images');

        if (imgsParam) {
            // Multiple images mode
            const storedImages = localStorage.getItem('currentImages');
            if (storedImages) {
                try {
                    const images = JSON.parse(storedImages);
                    // Convert to PageInfo format
                    const pageInfos = images.map((img: any) => ({
                        fileId: img.file_id,
                        filename: img.filename,
                        url: img.url,
                        thumbnail: img.url, // Use full image as thumbnail for now
                        detections: [],
                        ocrResults: []
                    }));
                    setPages(pageInfos);
                    setImageUrl(pageInfos[0].url);
                } catch (e) {
                    console.error('Failed to parse stored images', e);
                }
            }
        } else if (imgParam) {
            // Single image mode (backward compat)
            setImageUrl(imgParam);
            const storedImage = localStorage.getItem('currentImage');
            if (storedImage) {
                const data = JSON.parse(storedImage);
                if (data.url === imgParam) {
                    setFile(data.file_id, data.url, data.project_id);
                }
            }
        }

        return () => window.removeEventListener("resize", updateSize);
    }, [searchParams, setFile, setPages]);

    // Update imageUrl when page changes
    useEffect(() => {
        if (pages.length > 0 && currentPageIndex >= 0) {
            setImageUrl(pages[currentPageIndex].url);
        }
    }, [currentPageIndex, pages]);

    return (
        <div className="flex h-[calc(100vh-64px)] overflow-hidden">
            <Sidebar />

            <main className="flex-1 flex items-center justify-center p-8 ml-20">
                {imageUrl ? (
                    <CanvasEditor
                        imageUrl={imageUrl}
                        width={dimensions.width}
                        height={dimensions.height}
                    />
                ) : (
                    <div className="text-center text-slate-500">
                        <p>No image loaded</p>
                        <p className="text-sm mt-2">Upload an image from the home page</p>
                    </div>
                )}
            </main>

            <OCRPanel />

            {/* Page Navigation */}
            <PageNavigation />
        </div>
    );
}

export default function EditorPage() {
    return (
        <Suspense fallback={<div className="w-full h-screen flex items-center justify-center">Loading...</div>}>
            <EditorContent />
        </Suspense>
    );
}
