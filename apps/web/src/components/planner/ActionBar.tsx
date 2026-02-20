'use client';
import React from 'react';
import { Zap, Sparkles, Download, PlayCircle } from 'lucide-react';

interface ActionBarProps {
    hasItems: boolean;
    onOptimize?: () => void;
    onEditWithAI?: () => void;
    onExport?: () => void;
    onStart?: () => void;
}

export const ActionBar = ({ hasItems, onOptimize, onEditWithAI, onExport, onStart }: ActionBarProps) => {
    return (
        <div className="sticky bottom-0 z-30 bg-white/95 backdrop-blur-xl border-t border-base-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                <div className="flex items-center gap-3 overflow-x-auto hide-scrollbar">
                    {/* Trip summary */}
                    <div className="hidden sm:flex items-center gap-2 text-xs text-base-content/50 shrink-0 mr-auto">
                        <div className={`w-2 h-2 rounded-full ${hasItems ? 'bg-accent' : 'bg-base-300'}`} />
                        <span className="font-bold">{hasItems ? 'Trip in progress' : 'No items yet'}</span>
                    </div>

                    <div className="flex items-center gap-2 ml-auto">
                        <button
                            onClick={onOptimize}
                            disabled={!hasItems}
                            className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl border border-base-200 text-base-content/70 hover:border-primary hover:text-primary bg-white transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                        >
                            <Zap className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Optimize Route</span>
                            <span className="sm:hidden">Optimize</span>
                        </button>
                        <button
                            onClick={onEditWithAI}
                            disabled={!hasItems}
                            className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl border border-base-200 text-base-content/70 hover:border-accent hover:text-accent bg-white transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                        >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Edit with AI</span>
                            <span className="sm:hidden">AI Edit</span>
                        </button>
                        <button
                            onClick={onExport}
                            disabled={!hasItems}
                            className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl border border-base-200 text-base-content/70 hover:border-secondary hover:text-secondary bg-white transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Export Plan</span>
                            <span className="sm:hidden">Export</span>
                        </button>
                        <button
                            onClick={onStart}
                            disabled={!hasItems}
                            className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-primary text-white hover:bg-primary/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md shrink-0"
                        >
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>Start Journey</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
