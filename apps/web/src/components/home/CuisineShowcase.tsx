'use client';
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { SRI_LANKAN_CUISINE } from '../../data';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { DiscoverContentItem, getDiscoverItems } from '../../services/discover.service';

const spiceColors: Record<string, string> = {
    'Mild': 'bg-success/10 text-success',
    'Medium': 'bg-warning/10 text-warning',
    'Medium-Hot': 'bg-secondary/10 text-secondary',
    'Hot': 'bg-error/10 text-error',
    'Varies': 'bg-info/10 text-info',
    'None': 'bg-base-300 text-base-content/60',
};

type CuisineCard = {
    id: string;
    slug: string;
    title: string;
    image: string;
    shortDescription: string;
    region: string;
    spiceLevel: string;
};

const toSlug = (value: string) =>
    String(value || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

const FALLBACK_CUISINE: CuisineCard[] = SRI_LANKAN_CUISINE.slice(0, 6).map((dish) => ({
    id: dish.id,
    slug: (dish as any).slug || toSlug(dish.title || dish.id),
    title: dish.title,
    image: dish.image,
    shortDescription: dish.shortDescription || '',
    region: (dish as any).region || dish.location || '',
    spiceLevel: (dish as any).spiceLevel || 'Medium',
}));

export const CuisineShowcase = () => {
    const [dishes, setDishes] = useState<CuisineCard[]>(FALLBACK_CUISINE);

    useEffect(() => {
        let active = true;
        getDiscoverItems('CUISINE', true)
            .then((res) => {
                const items: DiscoverContentItem[] = res?.items || [];
                if (active && items.length > 0) {
                    setDishes(items.slice(0, 6).map((item) => ({
                        id: item.id,
                        slug: item.slug,
                        title: item.title,
                        image: item.image,
                        shortDescription: item.shortDescription,
                        region: item.region || item.location || item.district || '',
                        spiceLevel: item.spiceLevel || 'Medium',
                    })));
                }
            })
            .catch(() => { /* keep fallback */ });
        return () => { active = false; };
    }, []);

    return (
        <section className="py-20 px-4">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                    <div>
                        <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">Flavours of the Island</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white font-display">
                            Sri Lankan Cuisine
                        </h2>
                        <p className="text-white/60 mt-3 max-w-lg">
                            A fiery, fragrant, and unforgettable culinary journey — from street-side kottu to royal Lamprais wrapped in banana leaf.
                        </p>
                    </div>
                     <Link href="/discover#cuisine" className="inline-flex items-center gap-2 text-secondary font-bold hover:text-white transition-colors group">
                        Explore all cuisine
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {dishes.map((dish, index) => (
                        <motion.div
                            key={dish.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.08, duration: 0.4 }}
                            className="night-image-card group relative block h-[300px] rounded-2xl overflow-hidden shadow-card hover:shadow-2xl transition-all duration-300"
                        >
                            <Link href={`/discover/${dish.slug}`} className="group relative block h-[300px] rounded-2xl overflow-hidden shadow-card hover:shadow-2xl transition-all duration-300">
                            {/* Image container */}
                            <ImageWithFallback
                                src={dish.image}
                                alt={dish.title}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                            />

                            {/* Fading Transparent Glass Overlay */}
                            <div className="night-image-overlay absolute inset-0 bg-black/40 backdrop-blur-md z-[1] pointer-events-none" style={{
                                maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 65%, rgba(0,0,0,0) 100%)',
                                WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 65%, rgba(0,0,0,0) 100%)'
                            }} />

                            {/* Spice Level Badge */}
                            <div className="night-image-chip absolute top-4 left-4 bg-black/30 backdrop-blur-md border border-white/20 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-md z-10 flex items-center gap-1.5">
                                <Flame className="w-3 h-3 text-error" />
                                {dish.spiceLevel}
                            </div>

                            {/* Content inside Frosted Glass */}
                            <div className="night-image-info absolute bottom-0 left-0 right-0 p-5 z-10 text-white flex flex-col">
                                <h3 className="night-image-title text-xl font-bold mb-1 font-display line-clamp-2">
                                    {dish.title}
                                </h3>
                                <p className="night-image-subtitle text-[10px] font-bold uppercase tracking-widest text-secondary mb-2">{dish.region}</p>
                                <p className="night-image-subtitle text-xs text-white/80 leading-relaxed line-clamp-3">
                                    {dish.shortDescription}
                                </p>
                            </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
