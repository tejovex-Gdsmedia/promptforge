"use client";

import { Folder, Plus, Check, X } from "lucide-react";
import GlassCard from "./GlassCard";
import { useUIStore } from "@/lib/store/uiStore";
import { useState } from "react";
import { toast } from "sonner";

const FOLDER_COLORS = ["#2563EB", "#64748B", "#F87171", "#38BDF8", "#4ADE80", "#FBBF24", "#C084FC"];

export default function FolderSidebar({ prompts = [] }: { prompts?: any[] }) {
  const { folders, activeFolder, setActiveFolder, activeProfession, setActiveProfession, setFolders } = useUIStore();
  const [isCreating, setIsCreating] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderProf, setNewFolderProf] = useState("");
  const [newFolderColor, setNewFolderColor] = useState(FOLDER_COLORS[0]);

  const handleAddField = async () => {
    if (!newFolderName) return;
    try {
      const res = await fetch("/api/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: newFolderName, color: newFolderColor, profession: newFolderProf || null }),
      });
      if (res.ok) {
        const { folder } = await res.json();
        setFolders([...folders, folder]);
        setIsCreating(false);
        setNewFolderName("");
        setNewFolderProf("");
        setNewFolderColor(FOLDER_COLORS[0]);
        toast.success("Folder created");
      } else {
        toast.error("Failed to create folder");
      }
    } catch {
      toast.error("Failed to create folder");
    }
  };

  const allProfessions = Array.from(new Set([
    ...folders.map(f => f.profession || "Uncategorized"),
    ...prompts.map(p => p.profession || "Uncategorized")
  ])).sort();

  return (
    <GlassCard className="w-full lg:w-64 lg:shrink-0 p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-lg">Folders</h2>
        <button onClick={() => setIsCreating(true)} className="p-1 hover:bg-blue-50 rounded-md">
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {isCreating && (
        <div className="bg-slate-50 p-3 rounded-lg flex flex-col gap-2">
            <input
                placeholder="Folder name"
                className="bg-deep border border-glass-border p-2 rounded text-sm w-full"
                value={newFolderName}
                onChange={e => setNewFolderName(e.target.value)}
            />
            <input
                placeholder="Profession (optional)"
                className="bg-deep border border-glass-border p-2 rounded text-sm w-full"
                value={newFolderProf}
                onChange={e => setNewFolderProf(e.target.value)}
            />
            <div className="flex items-center gap-1.5">
              {FOLDER_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setNewFolderColor(c)}
                  className={`w-5 h-5 rounded-full border-2 transition-all ${newFolderColor === c ? "border-slate-900 scale-110" : "border-transparent"}`}
                  style={{ backgroundColor: c }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
            <div className="flex justify-end gap-2">
                <button onClick={() => setIsCreating(false)}><X className="w-4 h-4 text-text-muted"/></button>
                <button onClick={handleAddField}><Check className="w-4 h-4 text-green-400"/></button>
            </div>
        </div>
      )}

      <button
        onClick={() => setActiveFolder(null)}
        className={`text-sm w-full text-left p-2 rounded-lg transition-colors ${
          !activeFolder && !activeProfession ? "bg-blue-50 text-text-primary" : "hover:bg-slate-50 text-text-secondary"
        }`}
      >
        All Prompts ({prompts.length})
      </button>

      <div className="flex flex-col gap-6">
        {allProfessions.map((profession) => {
          const items = folders.filter(f => (f.profession || "Uncategorized") === profession);
          const count = prompts.filter(p => (profession === "Uncategorized" ? !p.profession : p.profession === profession)).length;

          return (
          <div key={profession}>
            <button
              onClick={() => setActiveProfession(profession)}
              className={`text-xs font-medium uppercase tracking-wider mb-2 w-full text-left transition-colors flex justify-between p-1 rounded hover:bg-blue-50 ${
                activeProfession === profession ? "text-text-primary bg-blue-50" : "text-text-muted hover:text-text-primary"
              }`}
            >
              {profession} ({count})
            </button>
            {items.length > 0 && (
              <div className="flex flex-col gap-2">
                {items.map((folder: any) => (
                  <button
                    key={folder.id}
                    onClick={() => setActiveFolder(folder)}
                    className={`flex items-center gap-2 p-2 rounded-lg transition-colors ${
                      activeFolder?.id === folder.id ? "bg-blue-50" : "hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 border border-slate-900/10"
                      style={{ backgroundColor: folder.color || "#2563EB" }}
                    />
                    <Folder className="w-4 h-4" />
                    {folder.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )})}
      </div>
    </GlassCard>
  );
}
