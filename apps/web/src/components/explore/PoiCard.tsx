'use client';
import { motion } from 'framer-motion';
import { MapPin, Star, Clock, Sparkles, Check } from 'lucide-react';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { useChat } from '../../context/ChatContext';
import { AdminPoiActions } from '../admin/AdminPoiActions';

interface PoiCardProps {
    id: string;
    name: string;
    region: string;
    category: string;
    image: string;
    rating: number;
    price: string;
    duration?: string;
    tags?: string[];
    isHighlighted?: boolean;
    onClick?: () => void;
    onAddToTrip?: (e: React.MouseEvent) => void;
    onAdminRefresh?: () => void;
    isSelectMode?: boolean;
    isSelected?: boolean;
    onSelect?: (id: string) => void;
    isAdded?: boolean;
    index?: number;
}

export const PoiCard = ({
    id,
    name,
    region,
    category,
    image,
    rating,
    price,
    duration,
    tags = [],
    isHighlighted = false,
    onClick,
    onAddToTrip,
    onAdminRefresh,
    isSelectMode = false,
    isSelected = false,
    onSelect,
    isAdded = false,
    index = 0,
}: PoiCardProps) => {
    const { openChat } = useChat();
    const MAX_VISIBLE_TAGS = 2;
    const visibleTags = tags.slice(0, MAX_VISIBLE_TAGS);
    const remainingTags = Math.max(tags.length - MAX_VISIBLE_TAGS, 0);

    const handleAskAI = (e: React.MouseEvent) => {
        e.stopPropagation();
        openChat(`Tell me about ${name} in ${region}. What should I know before visiting?`);
    };

    const handleClick = () => {
        if (isSelectMode && onSelect) {
            onSelect(id);
        } else {
            onClick?.();
        }
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.3) }}
            whileHover={{ y: isSelectMode ? 0 : -5 }}
            onClick={handleClick}
            className={`explore-poi-card group relative bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-card transition-all duration-200 cursor-pointer border-2 ${
                isSelected ? 'border-blue-500 shadow-lg shadow-blue-500/15 ring-1 ring-blue-500/30' :
                isHighlighted ? 'border-primary shadow-lg shadow-primary/10' :
                'border-base-200/50'
            }`}
        >
            {/* Selection checkbox overlay */}
            {isSelectMode && (
                <div className="absolute top-3 left-3 z-10">
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                        isSelected
                            ? 'bg-blue-500 text-white shadow-md'
                            : 'bg-white/90 backdrop-blur-sm border-2 border-base-300/60'
                    }`}>
                        {isSelected && <Check className="w-4 h-4" strokeWidth={3} />}
                    </div>
                </div>
            )}

            <div className="relative h-48 overflow-hidden">
                <ImageWithFallback
                    src={image}
                    alt={name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                <div className="explore-poi-rating absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg shadow-sm flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
                    <span className="text-xs font-bold text-base-content">{rating}</span>
                </div>
                {!isSelectMode && (
                    <div className="absolute top-3 left-3">
                        <span className="explore-poi-category bg-secondary/90 backdrop-blur-sm text-white px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                            {category}
                        </span>
                    </div>
                )}

                {/* Ask AI & Add to Trip hover overlay (hidden in select mode) */}
                {!isSelectMode && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-3 gap-2 flex-wrap px-2">
                        <button
                            onClick={handleAskAI}
                            className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm text-primary font-bold text-xs md:text-sm px-3 py-2 md:px-4 md:py-2.5 rounded-full shadow-lg hover:bg-primary hover:text-white transition-all duration-200 transform translate-y-2 group-hover:translate-y-0 min-w-max"
                        >
                            <Sparkles className="w-3.5 h-3.5 md:w-4 md:h-4" />
                            Ask AI
                        </button>
                        {onAddToTrip && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    !isAdded && onAddToTrip(e);
                                }}
                                disabled={isAdded}
                                className={`flex items-center justify-center gap-1.5 font-bold text-xs md:text-sm px-3 py-2 md:px-4 md:py-2.5 rounded-full shadow-lg transition-all duration-200 transform translate-y-2 group-hover:translate-y-0 min-w-max ${
                                    isAdded
                                        ? 'bg-green-500/95 backdrop-blur-sm text-white cursor-default hover:bg-green-500'
                                        : 'bg-primary/95 backdrop-blur-sm text-white hover:bg-primary-focus'
                                }`}
                            >
                                {isAdded ? (
                                    <>
                                        <Check className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                                        <span>Already Added</span>
                                    </>
                                ) : (
                                    <>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="md:w-4 md:h-4 shrink-0"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                                        <span>Add</span>
                                    </>
                                )}
                            </button>
                        )}
                        <AdminPoiActions poiId={id} poiTitle={name} onRefresh={onAdminRefresh} variant="card" />
                    </div>
                )}
            </div>

            <div className="explore-poi-body p-4">
                <div className="flex items-start justify-between mb-2">
                    <div>
                        <h3 className="explore-poi-title font-bold text-base-content group-hover:text-primary transition-colors line-clamp-1">{name}</h3>
                        <div className="explore-poi-location flex items-center gap-1 text-base-content/50 text-xs mt-1">
                            <MapPin className="w-3 h-3" />
                            <span>{region}</span>
                        </div>
                    </div>
                </div>

                <div className="explore-poi-meta flex items-center gap-3 mt-4 pt-3 border-t border-base-200/50">
                    <div className="explore-poi-duration flex items-center gap-1.5 text-xs font-medium text-base-content/60 bg-base-200/50 px-2 py-1 rounded-md">
                        <Clock className="w-3.5 h-3.5 text-primary/70" />
                        {duration || '2-3 hrs'}
                    </div>
                    <div className="explore-poi-price text-xs font-bold text-primary bg-primary/5 px-2 py-1 rounded-md">
                        {price}
                    </div>
                </div>

                <div className="mt-3 flex items-center gap-2 min-h-[22px] flex-nowrap overflow-hidden">
                    {visibleTags.map((tag) => (
                        <span
                            key={tag}
                            className="explore-poi-tag text-[10px] bg-base-200/50 text-base-content/60 px-2 py-0.5 rounded-full border border-base-200/50 truncate max-w-[110px] whitespace-nowrap"
                            title={tag}
                        >
                            {tag}
                        </span>
                    ))}
                    {remainingTags > 0 && (
                        <span className="explore-poi-more text-[10px] text-base-content/50 px-1 py-0.5 whitespace-nowrap">+{remainingTags} more</span>
                    )}
                </div>
            </div>
        </motion.div>
    );
};
