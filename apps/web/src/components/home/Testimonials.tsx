'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { TESTIMONIALS } from '../../data';
import { ImageWithFallback } from '../common/ImageWithFallback';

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
            <div className="relative py-24 bg-primary overflow-hidden rounded-3xl max-w-7xl mx-auto">
            {/* Decorative */}
            <div className="absolute top-10 left-10 w-72 h-72 bg-accent/10 rounded-full blur-3xl" />
            <div className="absolute bottom-10 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />

            <div className="max-w-4xl mx-auto relative z-10">
                <div className="text-center mb-12">
                    <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">What Travellers Say</p>
                    <h2 className="text-3xl md:text-4xl font-bold text-white font-display">
                        Stories from the Island
                    </h2>
                </div>

                <div className="relative">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={testimonial.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.5 }}
                            className="text-center bg-white/5 backdrop-blur-sm rounded-3xl p-8 md:p-12"
                        >
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-secondary/20 rounded-full mb-8">
                                <Quote className="w-8 h-8 text-secondary" />
                            </div>
                            <blockquote className="text-xl md:text-2xl text-white/90 leading-relaxed mb-8 max-w-3xl mx-auto font-medium italic">
                                &ldquo;{testimonial.quote}&rdquo;
                            </blockquote>
                            <div className="flex items-center justify-center gap-4">
                                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-secondary/50">
                                    <ImageWithFallback
                                        src={testimonial.avatar}
                                        alt={testimonial.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div className="text-left">
                                    <p className="text-white font-bold">{testimonial.name}</p>
                                    <p className="text-white/60 text-sm">{testimonial.country}</p>
                                </div>
                                <div className="ml-4 flex gap-0.5">
                                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                                        <Star key={i} className="w-4 h-4 text-secondary fill-secondary" />
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Nav arrows */}
                    <button
                        onClick={prev}
                        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/25 hover:scale-110 transition-all duration-200 hidden md:flex"
                        aria-label="Previous testimonial"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                        onClick={next}
                        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/25 hover:scale-110 transition-all duration-200 hidden md:flex"
                        aria-label="Next testimonial"
                    >
                        <ChevronRight className="w-5 h-5" />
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
