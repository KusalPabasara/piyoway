'use client';
import React from 'react';
import { Zap, Sparkles, Download, PlayCircle } from 'lucide-react';

interface ActionBarProps {
    hasItems: boolean;
    isMapOpen?: boolean;
    onViewMap?: () => void;
    onOptimize?: () => void;
    onEditWithAI?: () => void;
    onExport?: () => void;
    onStart?: () => void;
}

export const ActionBar = ({ hasItems, isMapOpen, onViewMap, onOptimize, onEditWithAI, onExport, onStart }: ActionBarProps) => {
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
                            onClick={onViewMap}
                            disabled={!hasItems}
                            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl border transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0 ${isMapOpen
                                    ? 'bg-primary text-white border-primary shadow-md'
                                    : 'border-base-200 text-base-content/70 hover:border-primary hover:text-primary bg-white'
                                }`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"></polygon><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line></svg>
                            <span className="hidden sm:inline">{isMapOpen ? 'Close Map' : 'View Map'}</span>
                            <span className="sm:hidden">Map</span>
                        </button>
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
