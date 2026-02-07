"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, FileImage, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";

interface ImageUploaderProps {
    onUploadComplete?: (files: UploadedFile[]) => void;
    className?: string;
}

export interface UploadedFile {
    file_id: string;
    filename: string;
    storage_filename: string;
    url: string;
}

export default function ImageUploader({ onUploadComplete, className }: ImageUploaderProps) {
    const [uploading, setUploading] = useState(false);
    const router = useRouter();

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        if (acceptedFiles.length === 0) return;

        setUploading(true);
        const formData = new FormData();

        // Currently handling single file for simplicity, but prepared for multi
        acceptedFiles.forEach(file => {
            formData.append('file', file);
        });

        try {
            // Upload one by one for now as the backend endpoint expects single 'file'
            // TODO: Update backend to accept multiple files
            const uploadPromises = acceptedFiles.map(file => {
                const fd = new FormData();
                fd.append('file', file);
                return api.post<UploadedFile>('/api/upload', fd, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            });

            const responses = await Promise.all(uploadPromises);
            const uploadedFiles = responses.map(r => r.data);

            if (onUploadComplete) {
                onUploadComplete(uploadedFiles);
            }

            // Auto redirect to editor with all images
            if (uploadedFiles.length > 0) {
                // Store entire array for multi-page
                localStorage.setItem('currentImages', JSON.stringify(uploadedFiles));
                localStorage.setItem('currentImage', JSON.stringify(uploadedFiles[0])); // Backward compat

                // Pass all file IDs via URL param
                const fileIds = uploadedFiles.map(f => f.file_id).join(',');
                router.push(`/editor?images=${encodeURIComponent(fileIds)}`);
            }

        } catch (error) {
            console.error("Upload failed:", error);
            alert("Failed to upload image. Please try again.");
        } finally {
            setUploading(false);
        }
    }, [onUploadComplete, router]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
            'application/x-cbr': ['.cbr'],
            'application/x-cbz': ['.cbz']
        },
        disabled: uploading,
        multiple: true  // Enable multiple file selection
    });

    return (
        <div
            {...getRootProps()}
            className={cn(
                "relative group cursor-pointer overflow-hidden rounded-3xl border-2 border-dashed p-12 text-center transition-all duration-300",
                isDragActive
                    ? "border-purple-500 bg-purple-500/10 scale-[1.02]"
                    : "border-slate-700 bg-slate-900/50 hover:border-slate-500 hover:bg-slate-800/50",
                uploading && "opacity-50 cursor-not-allowed",
                className
            )}
        >
            <input {...getInputProps()} />
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="flex flex-col items-center gap-6 relative z-10">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform duration-300">
                    {uploading ? (
                        <Loader2 className="w-10 h-10 text-white animate-spin" />
                    ) : (
                        <Upload className="w-10 h-10 text-white" />
                    )}
                </div>
                <div className="space-y-2">
                    <h3 className="text-2xl font-semibold text-slate-200">
                        {uploading ? "Uploading..." : "Drag & drop files here"}
                    </h3>
                    <p className="text-slate-400 text-sm">
                        Supports JPG, PNG, WEBP, CBR, CBZ (Multiple files allowed)
                    </p>
                </div>
                <Button size="lg" className="rounded-full px-8 text-base" disabled={uploading}>
                    {uploading ? "Processing..." : "Browse Files"}
                </Button>
            </div>
        </div>
    );
}
