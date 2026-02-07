import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Settings, BookOpen, LayoutDashboard, User } from "lucide-react";

export function Navbar() {
    return (
        <nav className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-white/10 h-16 px-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
                    Manga Translator Pro
                </span>
            </div>

            <div className="flex items-center gap-4">
                <Link href="/dashboard">
                    <Button variant="ghost" size="sm" className="gap-2">
                        <LayoutDashboard className="w-4 h-4" />
                        Dashboard
                    </Button>
                </Link>
                <Link href="/library">
                    <Button variant="ghost" size="sm" className="gap-2">
                        <BookOpen className="w-4 h-4" />
                        Library
                    </Button>
                </Link>
                <div className="w-px h-6 bg-white/10 mx-2" />
                <Button variant="ghost" size="icon">
                    <Settings className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon" className="rounded-full bg-slate-800/50 border border-white/5">
                    <User className="w-5 h-5" />
                </Button>
            </div>
        </nav>
    );
}
