'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { Flame, ArrowRight } from 'lucide-react';
import { SRI_LANKAN_CUISINE } from '../../data';
import { ImageWithFallback } from '../common/ImageWithFallback';

const spiceColors: Record<string, string> = {
    'Mild': 'bg-success/10 text-success',
    'Medium': 'bg-warning/10 text-warning',
    'Medium-Hot': 'bg-secondary/10 text-secondary',
    'Hot': 'bg-error/10 text-error',
    'Varies': 'bg-info/10 text-info',
    'None': 'bg-base-300 text-base-content/60',
};

export const CuisineShowcase = () => {
    return (
        <section className="py-20 px-4 bg-gradient-to-b from-trip-beige/50 to-base-100">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-14">
                    <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">Flavours of the Island</p>
                    <h2 className="text-3xl md:text-4xl font-bold text-base-content font-display">
                        Sri Lankan Cuisine
                    </h2>
                    <p className="text-base-content/60 mt-3 max-w-2xl mx-auto">
                        A fiery, fragrant, and unforgettable culinary journey — from street-side kottu to royal Lamprais wrapped in banana leaf.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {SRI_LANKAN_CUISINE.slice(0, 6).map((dish, index) => (
                        <motion.div
                            key={dish.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.08, duration: 0.4 }}
                            className="group bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-card transition-all duration-200 border border-base-200/50 card-hover-lift"
                        >
                            <div className="relative h-[200px] overflow-hidden">
                                <ImageWithFallback
                                    src={dish.image}
                                    alt={dish.title}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                            </div>
                            <div className="p-5">
                                <h3 className="text-lg font-bold text-base-content mb-1 group-hover:text-primary transition-colors font-display">
                                    {dish.title}
                                </h3>
                                <p className="text-xs text-accent font-medium mb-2">{dish.region}</p>
                                <p className="text-sm text-base-content/60 leading-relaxed line-clamp-3">
                                    {dish.shortDescription}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
