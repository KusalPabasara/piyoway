'use client';
import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';

export const MicroStory = () => {
    return (
        <section className="py-24 px-4 bg-trip-cream relative overflow-hidden">
            <div className="max-w-4xl mx-auto text-center relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                >
                    <div className="relative inline-block">
                        <div className="absolute inset-0 bg-secondary/10 rounded-full blur-xl animate-glow-pulse" />
                        <Quote className="w-12 h-12 text-secondary/20 mx-auto mb-6 relative" />
                    </div>
                    <h2 className="text-3xl md:text-5xl font-display font-bold text-primary mb-8 leading-tight">
                        &quot;Ayubowan — May you live long.&quot;
                    </h2>
                    <p className="text-lg md:text-xl text-neutral/70 leading-relaxed font-light">
                        This isn&apos;t just a greeting; it&apos;s a wish for your life. In Sri Lanka, time isn&apos;t measured in minutes, but in moments.
                        The steam rising from a cup of Ceylon tea in the misty hills, the rhythmic chanting of temple drums at dusk,
                        the gentle lap of the Indian Ocean against golden sands. Here, you don&apos;t just visit — you belong.
                    </p>
                    <div className="w-24 h-1 bg-gradient-to-r from-transparent via-secondary/40 to-transparent mx-auto mt-12 rounded-full" />
                </motion.div>
            </div>

            {/* Background decorative elements */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-secondary/5 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />
        </section>
    );
};
