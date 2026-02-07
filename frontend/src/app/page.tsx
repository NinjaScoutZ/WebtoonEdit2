"use client";

import { Button } from "@/components/ui/button";
import { Upload, FileImage, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";
import ImageUploader from "@/components/features/ImageUploader";
import ProjectList from "@/components/features/ProjectList";

export default function Home() {


  return (
    <main className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-8 gap-12">

      <div className="text-center space-y-4 max-w-2xl">
        <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          Manga Translator Pro
        </h1>
        <p className="text-slate-400 text-lg">
          AI-powered manga translation directly in your browser.
          Upload images or CBR/CBZ files to get started.
        </p>
      </div>

      <div className="w-full max-w-3xl space-y-8">
        {/* Upload Area */}
        <ImageUploader />

        {/* Recent Projects */}
        <ProjectList />
      </div>
    </main>
  );
}


