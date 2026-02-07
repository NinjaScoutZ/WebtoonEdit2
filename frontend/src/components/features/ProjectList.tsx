"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { FileImage, Plus, Folder, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Project {
    id: string;
    name: string;
    updated_at: string;
    image_count: number;
    thumbnail_url: string | null;
}

export default function ProjectList() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const fetchProjects = async () => {
        try {
            const res = await api.get<Project[]>("/api/projects");
            setProjects(res.data);
        } catch (error) {
            console.error("Failed to fetch projects", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const createProject = async () => {
        const name = prompt("Enter project name:");
        if (!name) return;

        try {
            const res = await api.post<Project>("/api/projects", { name });
            setProjects([res.data, ...projects]);
            // Optional: Redirect to project page or simple refresh
        } catch (error) {
            console.error("Failed to create project", error);
            alert("Failed to create project");
        }
    };

    const deleteProject = async (e: React.MouseEvent, id: string) => {
        e.preventDefault(); // Prevent link navigation
        if (!confirm("Are you sure you want to delete this project?")) return;

        try {
            await api.delete(`/api/projects/${id}`);
            setProjects(projects.filter(p => p.id !== id));
        } catch (error) {
            console.error("Failed to delete project", error);
        }
    };

    if (loading) {
        return <div className="text-slate-500 text-center py-8">Loading projects...</div>;
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Folder className="w-5 h-5 text-purple-400" />
                    Recent Projects
                </h2>
                <Button onClick={createProject} size="sm" className="gap-2">
                    <Plus className="w-4 h-4" />
                    New Project
                </Button>
            </div>

            {projects.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl">
                    <p className="text-slate-500">No projects yet. Create one to get started!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {projects.map((project) => (
                        <Link
                            key={project.id}
                            href={`/project/${project.id}`}
                            className="glass-card p-4 rounded-xl flex items-center gap-4 group cursor-pointer hover:bg-white/5 relative"
                        >
                            <div className="w-16 h-24 bg-slate-800 rounded-lg overflow-hidden relative shrink-0">
                                {project.thumbnail_url ? (
                                    <img
                                        src={project.thumbnail_url}
                                        alt={project.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center bg-slate-800 text-slate-600">
                                        <FileImage className="w-8 h-8" />
                                    </div>
                                )}
                            </div>

                            <div className="flex-1 min-w-0 space-y-2">
                                <h4 className="font-medium text-slate-200 truncate group-hover:text-purple-400 transition-colors">
                                    {project.name}
                                </h4>
                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                    <span>{new Date(project.updated_at).toLocaleDateString()}</span>
                                    <span>•</span>
                                    <span>{project.image_count} images</span>
                                </div>
                            </div>

                            <Button
                                variant="ghost"
                                size="icon"
                                className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/20 hover:text-red-400"
                                onClick={(e) => deleteProject(e, project.id)}
                            >
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
