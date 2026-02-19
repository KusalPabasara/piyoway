'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Filter, X } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { REGIONS } from '../../data/regions';

interface ExploreFiltersProps {
    selectedRegion: string | null;
    selectedCategory: string | null;
    onRegionChange: (id: string | null) => void;
    onCategoryChange: (id: string | null) => void;
    onClear: () => void;
}

export const ExploreFilters = ({
    selectedRegion,
    selectedCategory,
    onRegionChange,
    onCategoryChange,
    onClear
}: ExploreFiltersProps) => {
    const [isOpen, setIsOpen] = useState(false);

    // Helper to toggle selection
    const handleRegionClick = (id: string) => {
        onRegionChange(selectedRegion === id ? null : id);
    };

    const handleCategoryClick = (id: string) => {
        onCategoryChange(selectedCategory === id ? null : id);
    };

    const hasFilters = selectedRegion || selectedCategory;

    return (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sticky top-24">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold flex items-center gap-2 text-gray-800">
                    <Filter className="w-4 h-4" />
                    Filters
                </h3>
                {hasFilters && (
                    <button
                        onClick={onClear}
                        className="text-xs text-red-500 hover:text-red-600 font-semibold flex items-center gap-1 transition-colors"
                    >
                        <X className="w-3 h-3" />
                        Clear
                    </button>
                )}
            </div>

            <div className="space-y-6">
                {/* Regions */}
                <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Regions</h4>
                    <div className="space-y-2">
                        {REGIONS.map((region) => (
                            <button
                                key={region.id}
                                onClick={() => handleRegionClick(region.id)}
                                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all ${selectedRegion === region.id
                                    ? 'bg-primary text-white font-medium shadow-md'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-primary'
                                    }`}
                            >
                                <span>{region.name}</span>
                                {selectedRegion === region.id && <Check className="w-4 h-4" />}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="h-px bg-gray-100" />

                {/* Categories */}
                <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Categories</h4>
                    <div className="flex flex-wrap gap-2">
                        {CATEGORIES.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => handleCategoryClick(cat.id)}
                                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${selectedCategory === cat.id
                                    ? 'bg-secondary text-white border-secondary shadow-sm'
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-secondary hover:text-secondary'
                                    }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
