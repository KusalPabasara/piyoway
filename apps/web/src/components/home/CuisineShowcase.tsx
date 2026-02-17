'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { Flame, ArrowRight } from 'lucide-react';
import { SRI_LANKAN_CUISINE } from '../../data/MockData';
import { ImageWithFallback } from '../common/ImageWithFallback';

const spiceColors: Record<string, string> = {
    'Mild': 'bg-green-100 text-green-700',
    'Medium': 'bg-yellow-100 text-yellow-700',
    'Medium-Hot': 'bg-orange-100 text-orange-700',
    'Hot': 'bg-red-100 text-red-700',
    'Varies': 'bg-blue-100 text-blue-700',
    'None': 'bg-gray-100 text-gray-600',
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
                    {SRI_LANKAN_CUISINE.map((dish, index) => (
                        <motion.div
                            key={dish.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.08, duration: 0.4 }}
                            className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-base-200"
                        >
                            <div className="relative h-[200px] overflow-hidden">
                                <ImageWithFallback
                                    src={dish.image}
                                    alt={dish.name}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                                <div className="absolute top-3 right-3">
                                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${spiceColors[dish.spiceLevel] || 'bg-gray-100'}`}>
                                        <Flame className="w-3 h-3" />
                                        {dish.spiceLevel}
                                    </span>
                                </div>
                            </div>
                            <div className="p-5">
                                <h3 className="text-lg font-bold text-base-content mb-1 group-hover:text-primary transition-colors font-display">
                                    {dish.name}
                                </h3>
                                <p className="text-xs text-accent font-medium mb-2">{dish.region}</p>
                                <p className="text-sm text-base-content/60 leading-relaxed line-clamp-3">
                                    {dish.description}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
