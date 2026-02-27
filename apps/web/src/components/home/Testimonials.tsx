'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { TESTIMONIALS } from '../../data';
import { ImageWithFallback } from '../common/ImageWithFallback';

const BG_IMAGES = [
    '/images/experiences/Traditional_Ayurveda.webp',
    '/images/experiences/proketail.webp',
    '/images/home/train.webp',
    '/images/experiences/tea_trails.webp',
    '/images/home/beach.webp',
];

export const Testimonials = () => {
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrent((prev) => (prev + 1) % TESTIMONIALS.length);
        }, 6000);
        return () => clearInterval(timer);
    }, []);

    const prev = () => setCurrent((c) => (c - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
    const next = () => setCurrent((c) => (c + 1) % TESTIMONIALS.length);

    const testimonial = TESTIMONIALS[current];

    return (
        <section className="py-6 px-4 sm:px-6 lg:px-8">
            <div className="relative py-24 overflow-hidden rounded-[2rem] max-w-7xl mx-auto shadow-2xl group">
                {/* Animated Background Images */}
                <div className="absolute inset-0 z-0">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={current}
                            initial={{ opacity: 0, scale: 1.05 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1.2, ease: "easeInOut" }}
                            className="absolute inset-0"
                        >
                            <ImageWithFallback
                                src={BG_IMAGES[current % BG_IMAGES.length]}
                                alt="Background"
                                className="w-full h-full object-cover"
                            />
                        </motion.div>
                    </AnimatePresence>
                    {/* Deep Overlay to match primary color branding but translucent */}
                    <div className="absolute inset-0 bg-primary/80 mix-blend-multiply transition-colors duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/60 to-primary/95" />
                </div>

                {/* Decorative gradients */}
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/10 to-transparent pointer-events-none z-0" />
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-secondary/20 rounded-full blur-3xl pointer-events-none z-0" />
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-primary-light/30 rounded-full blur-3xl pointer-events-none z-0" />

                <div className="max-w-3xl mx-auto relative z-10">
                    <div className="text-center mb-10">
                        <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">What Travellers Say</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white font-display">
                            Stories from the Island
                        </h2>
                    </div>

                    <div className="relative px-4 sm:px-0">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={testimonial.id}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                                className="bg-white/[0.04] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row items-stretch min-h-[320px] w-full relative z-10 backdrop-blur-sm"
                            >
                                {/* Image Section (Left) */}
                                <div className="relative md:w-[40%] h-64 md:h-auto shrink-0 overflow-hidden group">
                                    <ImageWithFallback
                                        src={testimonial.avatar}
                                        alt={testimonial.name}
                                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                    {/* Gradient fade to text section */}
                                    <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-primary/80 to-transparent opacity-50 mix-blend-multiply" />
                                </div>

                                {/* Content Section (Right) */}
                                <div className="relative md:w-[60%] p-6 md:p-10 flex flex-col justify-center items-start text-left bg-gradient-to-bl from-white/5 to-transparent">
                                    <Quote className="w-10 h-10 text-secondary/30 mb-6 shrink-0" strokeWidth={1.5} />
                                    <blockquote className="text-lg md:text-xl lg:text-2xl text-white/95 leading-relaxed mb-8 font-medium italic drop-shadow-sm">
                                        &ldquo;{testimonial.quote}&rdquo;
                                    </blockquote>
                                    <div className="mt-auto flex flex-col sm:flex-row sm:items-center justify-between w-full gap-4 border-t border-white/10 pt-5">
                                        <div>
                                            <p className="text-white font-bold text-base font-display tracking-wide">{testimonial.name}</p>
                                            <p className="text-white/60 text-xs uppercase tracking-widest mt-1">{testimonial.country}</p>
                                        </div>
                                        <div className="flex gap-1 bg-white/5 px-3 py-1.5 rounded-full border border-white/10 backdrop-blur-sm shadow-inner self-start sm:self-auto">
                                            {Array.from({ length: testimonial.rating }).map((_, i) => (
                                                <Star key={i} className="w-3.5 h-3.5 text-secondary fill-secondary drop-shadow-[0_0_1px_rgba(var(--secondary),0.8)]" />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </AnimatePresence>

                        {/* Nav arrows halfway outside the card */}
                        <button
                            onClick={prev}
                            className="absolute left-0 sm:-left-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:bg-secondary hover:border-secondary transition-all duration-300 hidden md:flex backdrop-blur-md shadow-xl z-20 hover:scale-110"
                            aria-label="Previous testimonial"
                        >
                            <ChevronLeft className="w-5 h-5 -ml-0.5" />
                        </button>
                        <button
                            onClick={next}
                            className="absolute right-0 sm:-right-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:bg-secondary hover:border-secondary transition-all duration-300 hidden md:flex backdrop-blur-md shadow-xl z-20 hover:scale-110"
                            aria-label="Next testimonial"
                        >
                            <ChevronRight className="w-5 h-5 -mr-0.5" />
                        </button>
                    </div>

                    {/* Dots */}
                    <div className="flex justify-center gap-2 mt-10">
                        {TESTIMONIALS.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setCurrent(i)}
                                className={`h-2 rounded-full transition-all duration-300 ${current === i ? 'w-8 bg-secondary' : 'w-2 bg-white/30 hover:bg-white/50'}`}
                                aria-label={`Go to testimonial ${i + 1}`}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};
