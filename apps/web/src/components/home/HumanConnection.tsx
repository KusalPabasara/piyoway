'use client';
import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';
import { LOCALS } from '../../data';
import { ImageWithFallback } from '../common/ImageWithFallback';

export const HumanConnection = () => {
    return (
        <section className="py-24 px-4 bg-white">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">People of the Island</p>
                    <h2 className="text-3xl md:text-4xl font-bold text-base-content font-display">
                        Faces of Sri Lanka
                    </h2>
                    <p className="text-base-content/60 mt-3 max-w-2xl mx-auto">
                        It&apos;s the warm smiles and heartfelt stories of the locals that turn a journey into a memory.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {LOCALS.map((local, index) => (
                        <motion.div
                            key={local.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                            className="bg-trip-cream rounded-3xl p-6 relative group shadow-soft hover:shadow-card transition-all duration-200 border border-base-200/30"
                        >
                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-20 h-20 rounded-full border-4 border-white overflow-hidden shadow-md">
                                <ImageWithFallback
                                    src={local.image}
                                    alt={local.name}
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            <div className="mt-12 text-center">
                                <Quote className="w-8 h-8 text-secondary/20 mx-auto mb-4" />
                                <p className="text-base-content/80 italic font-medium mb-6 leading-relaxed">
                                    &quot;{local.quote}&quot;
                                </p>
                                <div className="border-t border-secondary/10 pt-4">
                                    <h4 className="font-display font-bold text-lg text-primary">{local.name}</h4>
                                    <p className="text-xs text-secondary font-bold uppercase tracking-wider">{local.role}</p>
                                    <p className="text-xs text-base-content/50 mt-1">{local.location}</p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
