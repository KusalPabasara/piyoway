'use client';
import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { UNIQUE_EXPERIENCES } from '../../data';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { DiscoverContentItem, getDiscoverItems } from '../../services/discover.service';

type BucketListCard = {
    id: string;
    slug: string;
    name: string;
    tagline: string;
    image: string;
    location: string;
    description: string;
};

export const UniqueExperiences = () => {
    const fallbackItems = useMemo<BucketListCard[]>(() => {
        return UNIQUE_EXPERIENCES.map((item) => ({
            id: item.id,
            slug: item.id,
            name: item.name,
            tagline: item.tagline,
            image: item.image,
            location: item.location,
            description: item.description,
        }));
    }, []);

    const [bucketItems, setBucketItems] = useState<BucketListCard[]>(fallbackItems);

    useEffect(() => {
        let active = true;

        const loadBucketList = async () => {
            try {
                const data = await getDiscoverItems('EXPERIENCE');
                const liveItems = (data.items || [])
                    .slice(0, 6)
                    .map((item: DiscoverContentItem) => ({
                        id: item.id,
                        slug: item.slug || item.id,
                        name: item.title,
                        tagline: item.subtitle || 'Only in Sri Lanka',
                        image: item.image,
                        location: item.location || item.region || 'Sri Lanka',
                        description: item.shortDescription || item.longDescription || 'Discover this experience.',
                    }));

                if (active && liveItems.length > 0) {
                    setBucketItems(liveItems);
                }
            } catch {
                // Keep fallback data if live fetch fails.
            }
        };

        loadBucketList();
        return () => {
            active = false;
        };
    }, []);

    return (
        <section className="py-20 px-4">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                    <div>
                        <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">Bucket List</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white font-display">
                            Only in Sri Lanka
                        </h2>
                        <p className="text-white/60 mt-3 max-w-lg">
                            Experiences you won&apos;t find anywhere else on Earth — ancient traditions, natural wonders, and cultural treasures unique to this island.
                        </p>
                    </div>
                    <Link href="/discover#experiences" className="inline-flex items-center gap-2 text-secondary font-bold hover:text-white transition-colors group">
                        View bucket list
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                {/* Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {bucketItems.map((exp, index) => (
                        <motion.div
                            key={exp.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.08, duration: 0.5 }}
                        >
                            <Link href={`/discover/${exp.slug}`} className="night-image-card group relative block h-[300px] rounded-2xl overflow-hidden shadow-card hover:shadow-2xl transition-all duration-300">
                                <ImageWithFallback
                                    src={exp.image}
                                    alt={exp.name}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                />

                                {/* Fading Transparent Glass Overlay */}
                                <div className="night-image-overlay absolute inset-0 bg-black/40 backdrop-blur-md z-[1] pointer-events-none" style={{
                                    maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 50%, rgba(0,0,0,0) 100%)',
                                    WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 50%, rgba(0,0,0,0) 100%)'
                                }} />

                                {/* Content inside Frosted Glass */}
                                <div className="night-image-info absolute bottom-0 left-0 right-0 p-6 text-white z-10 flex flex-col justify-end">
                                    <div className="night-image-subtitle flex items-center gap-2 text-secondary text-[10px] font-bold uppercase tracking-widest mb-2">
                                        <MapPin className="w-3.5 h-3.5" />
                                        {exp.location}
                                    </div>
                                    <h3 className="night-image-title text-xl font-bold font-display mb-1">{exp.name}</h3>
                                    <p className="night-image-subtitle text-sm text-white/80 italic mb-2">{exp.tagline}</p>
                                    <p className="night-image-subtitle text-xs text-white/60 leading-relaxed line-clamp-2 transition-all">
                                        {exp.description}
                                    </p>
                                </div>
                                
                                {/* Arrow Button */}
                                <div className="night-image-chip absolute top-4 right-4 w-10 h-10 bg-black/30 backdrop-blur-md border border-white/20 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:bg-secondary z-10">
                                    <ArrowRight className="w-5 h-5 text-white" />
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
