'use client';
import { motion } from 'framer-motion';
import { MapPin, Star, Clock, Sparkles } from 'lucide-react';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { useChat } from '../../context/ChatContext';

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
    onClick?: () => void;
    onAddToTrip?: (e: React.MouseEvent) => void;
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
    onClick,
    onAddToTrip
}: PoiCardProps) => {
    const { openChat } = useChat();

    const handleAskAI = (e: React.MouseEvent) => {
        e.stopPropagation();
        openChat(`Tell me about ${name} in ${region}. What should I know before visiting?`);
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            whileHover={{ y: -5 }}
            onClick={onClick}
            className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-card transition-all duration-300 cursor-pointer border border-base-200"
        >
            <div className="relative h-48 overflow-hidden">
                <ImageWithFallback
                    src={image}
                    alt={name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg shadow-sm flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
                    <span className="text-xs font-bold text-gray-800">{rating}</span>
                </div>
                <div className="absolute top-3 left-3">
                    <span className="bg-secondary/90 backdrop-blur-sm text-white px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                        {category}
                    </span>
                </div>

                {/* Ask AI & Add to Trip hover overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-3 gap-2">
                    <button
                        onClick={handleAskAI}
                        className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm text-primary font-bold text-xs px-3 py-2 rounded-full shadow-lg hover:bg-primary hover:text-white transition-all duration-200 transform translate-y-2 group-hover:translate-y-0"
                    >
                        <Sparkles className="w-3.5 h-3.5" />
                        Ask AI
                    </button>
                    {onAddToTrip && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onAddToTrip(e);
                            }}
                            className="flex items-center gap-1.5 bg-primary/95 backdrop-blur-sm text-white font-bold text-xs px-3 py-2 rounded-full shadow-lg hover:bg-primary-focus transition-all duration-200 transform translate-y-2 group-hover:translate-y-0"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                            Add
                        </button>
                    )}
                </div>
            </div>

            <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                    <div>
                        <h3 className="font-bold text-gray-900 group-hover:text-primary transition-colors line-clamp-1">{name}</h3>
                        <div className="flex items-center gap-1 text-gray-500 text-xs mt-1">
                            <MapPin className="w-3 h-3" />
                            <span>{region}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3 mt-4 pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-gray-600 bg-gray-50 px-2 py-1 rounded-md">
                        <Clock className="w-3.5 h-3.5 text-primary/70" />
                        {duration || '2-3 hrs'}
                    </div>
                    <div className="text-xs font-bold text-primary bg-primary/5 px-2 py-1 rounded-md">
                        {price}
                    </div>
                </div>

                {tags.length > 0 && (
                    <div className="flex gap-2 mt-3 flex-wrap">
                        {tags.slice(0, 2).map((tag) => (
                            <span key={tag} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full border border-gray-200">
                                {tag}
                            </span>
                        ))}
                        {tags.length > 2 && (
                            <span className="text-[10px] text-gray-500 px-1 py-0.5">+{tags.length - 2} more</span>
                        )}
                    </div>
                )}
            </div>
        </motion.div>
    );
};
