'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Globe, Clock, Filter, MessageCircle } from 'lucide-react';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { getGuides } from '../../services/trip.service';
import { submitGuideApplication } from '../../services/admin.service';
import { useEffect } from 'react';

interface GuideView {
    id: string;
    name: string;
    image?: string;
    languages: string[];
    specialization?: string;
    experience?: string;
    rating?: number;
    pricingRange?: string;
    description?: string;
}

export default function GuidesPage() {
    const [filter, setFilter] = useState('All');
    const [guides, setGuides] = useState<GuideView[]>([]);
    const [loading, setLoading] = useState(true);
    const [applyLoading, setApplyLoading] = useState(false);
    const [applyMessage, setApplyMessage] = useState('');
    const [form, setForm] = useState({
        fullName: '',
        email: '',
        phone: '',
        languages: 'English,Sinhala',
        certifications: '',
        coverageArea: 'Galle',
        pricingInfo: '',
        bio: '',
    });

    useEffect(() => {
        getGuides('galle')
            .then((items) => setGuides(items as GuideView[]))
            .catch(() => setGuides([]))
            .finally(() => setLoading(false));
    }, []);

    const specializations = ['All', ...Array.from(new Set(guides.map((g) => g.specialization).filter(Boolean) as string[]))];
    const filteredGuides = filter === 'All' ? guides : guides.filter(g => g.specialization === filter);

    const handleApply = async (e: React.FormEvent) => {
        e.preventDefault();
        setApplyLoading(true);
        setApplyMessage('');
        try {
            await submitGuideApplication({
                fullName: form.fullName,
                email: form.email,
                phone: form.phone || undefined,
                languages: form.languages.split(',').map((x) => x.trim()).filter(Boolean),
                certifications: form.certifications.split(',').map((x) => x.trim()).filter(Boolean),
                coverageArea: form.coverageArea.split(',').map((x) => x.trim()).filter(Boolean),
                pricingInfo: form.pricingInfo || undefined,
                bio: form.bio || undefined,
            });
            setApplyMessage('Application submitted. Our admin team will review it soon.');
            setForm({ fullName: '', email: '', phone: '', languages: 'English,Sinhala', certifications: '', coverageArea: 'Galle', pricingInfo: '', bio: '' });
        } catch (err: any) {
            setApplyMessage(err.message || 'Failed to submit application.');
        } finally {
            setApplyLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-base-100 font-sans">
            <Header />

            {/* Hero */}
            <section className="relative pt-32 pb-20 bg-primary overflow-hidden">
                <div className="absolute inset-0 opacity-[0.04]"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff'%3E%3Cpath d='m36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-30 30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}
                />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-3">Local Experts</p>
                    <h1 className="text-4xl md:text-5xl font-bold text-white font-display mb-4">Certified Guides</h1>
                    <p className="text-white/70 max-w-2xl text-lg">
                        Explore Sri Lanka with experienced, multilingual guides who know every hidden gem and local secret.
                    </p>
                </div>
            </section>

            {/* Filter */}
            <div className="bg-white border-b border-base-200 sticky top-20 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center gap-3">
                        <Filter className="w-4 h-4 text-base-content/40" />
                        {specializations.map((spec) => (
                            <button
                                key={spec}
                                onClick={() => setFilter(spec)}
                                className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${filter === spec
                                    ? 'bg-primary text-white'
                                    : 'bg-base-200/50 text-base-content/60 hover:bg-base-200'
                                    }`}
                            >
                                {spec}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Guides Grid */}
            <main className="flex-1 py-12 px-4">
                <div className="max-w-7xl mx-auto">
                    {loading && (
                        <div className="flex justify-center py-8">
                            <span className="loading loading-spinner loading-lg text-primary" />
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredGuides.map((guide, index) => (
                            <motion.div
                                key={guide.id}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1, duration: 0.4 }}
                                className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-base-200"
                            >
                                <div className="p-8 text-center">
                                    <div className="relative w-24 h-24 mx-auto rounded-full overflow-hidden mb-5 ring-4 ring-primary/10 group-hover:ring-secondary/30 transition-all">
                                        <ImageWithFallback
                                            src={guide.image}
                                            alt={guide.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <h3 className="text-xl font-bold text-base-content mb-1 font-display">{guide.name}</h3>
                                    <p className="text-accent text-sm font-bold mb-4">{guide.specialization} Specialist</p>

                                    <div className="flex justify-center gap-1 mb-4">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Star key={i} className={`w-4 h-4 ${i < Math.round(guide.rating || 0) ? 'text-secondary fill-secondary' : 'text-base-200'}`} />
                                        ))}
                                        <span className="text-sm text-base-content/50 ml-1">{guide.rating ?? '-'}</span>
                                    </div>

                                    <div className="flex flex-wrap justify-center gap-2 mb-5">
                                        {guide.languages.map((lang) => (
                                            <span key={lang} className="flex items-center gap-1 text-[10px] bg-primary/5 text-primary px-2.5 py-1 rounded-full font-bold">
                                                <Globe className="w-3 h-3" />
                                                {lang}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="flex items-center justify-center gap-4 text-sm text-base-content/50 mb-6">
                                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{guide.experience}</span>
                                        <span className="font-bold text-secondary">{guide.pricingRange}</span>
                                    </div>

                                    <button className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
                                        <MessageCircle className="w-4 h-4" />
                                        Contact Guide
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {filteredGuides.length === 0 && (
                        <div className="text-center py-20">
                            <p className="text-base-content/50 text-lg">No guides found for this specialization.</p>
                        </div>
                    )}
                </div>

                <div className="max-w-3xl mx-auto mt-16 bg-white border border-base-200 rounded-3xl p-6 md:p-8 shadow-sm">
                    <h2 className="text-2xl font-bold font-display mb-2">Become a Guide</h2>
                    <p className="text-sm text-base-content/60 mb-6">Submit your profile for admin review. Approved applications can be published as official guide listings.</p>

                    <form onSubmit={handleApply} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input className="input input-bordered" placeholder="Full name" value={form.fullName} onChange={(e) => setForm((v) => ({ ...v, fullName: e.target.value }))} required />
                        <input className="input input-bordered" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm((v) => ({ ...v, email: e.target.value }))} required />
                        <input className="input input-bordered" placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm((v) => ({ ...v, phone: e.target.value }))} />
                        <input className="input input-bordered" placeholder="Languages (comma separated)" value={form.languages} onChange={(e) => setForm((v) => ({ ...v, languages: e.target.value }))} required />
                        <input className="input input-bordered md:col-span-2" placeholder="Certifications (comma separated)" value={form.certifications} onChange={(e) => setForm((v) => ({ ...v, certifications: e.target.value }))} />
                        <input className="input input-bordered md:col-span-2" placeholder="Coverage area (comma separated)" value={form.coverageArea} onChange={(e) => setForm((v) => ({ ...v, coverageArea: e.target.value }))} required />
                        <input className="input input-bordered md:col-span-2" placeholder="Pricing info (optional)" value={form.pricingInfo} onChange={(e) => setForm((v) => ({ ...v, pricingInfo: e.target.value }))} />
                        <textarea className="textarea textarea-bordered md:col-span-2" rows={3} placeholder="Short bio" value={form.bio} onChange={(e) => setForm((v) => ({ ...v, bio: e.target.value }))} />
                        <button className="btn btn-primary md:col-span-2" disabled={applyLoading} type="submit">
                            {applyLoading ? 'Submitting...' : 'Submit Application'}
                        </button>
                    </form>

                    {applyMessage && <p className="text-sm mt-4 text-base-content/70">{applyMessage}</p>}
                </div>
            </main>

            <Footer />
            <Chatbot currentPage="guides" />
        </div>
    );
}
