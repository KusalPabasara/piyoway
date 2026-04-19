'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '../../context/AuthContext';
import { MobileBottomNav } from './MobileBottomNav';
import { MobilePoweredBy } from './MobilePoweredBy';

const EFFECTIVE_DATE = '18 April 2026';
const COMPANY_NAME = 'Piyoway';
const CONTACT_EMAIL = 'piyoway@gmail.com';
const WEBSITE_URL = 'https://piyoway.com';

const S = 'bg-base-100 rounded-2xl p-5 mb-3 border border-base-300/40 shadow-sm';
const H2 = 'text-base font-bold text-base-content mb-3 flex items-start gap-2';
const NUM = 'text-primary font-black shrink-0';
const BODY = 'text-sm text-base-content/80 leading-relaxed';
const LIST = 'list-disc list-outside space-y-2 pl-5 text-sm text-base-content/80';

export const MobileTermsPage = () => {
    const { user, loading: authLoading, logout } = useAuth();
    const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const profileMenuRef = useRef<HTMLDivElement | null>(null);

    return (
        <div className="min-h-screen bg-base-200/35 pb-28 font-sans">
            {/* ─── App Bar ─── */}
            <div className="sticky top-0 z-40 bg-base-100/80 backdrop-blur-3xl border-b border-base-300/40">
                <div className="px-5 pt-4 pb-3 flex items-center justify-between">
                    <Link href="/" className="navbar-brand-logo relative block h-11 w-[140px] cursor-pointer flex-shrink-0">
                        <Image src="/images/logo1.webp" alt="Piyoway" fill className="navbar-logo-light object-contain object-left" priority unoptimized />
                        <Image src="/images/logo2.webp" alt="Piyoway" fill className="navbar-logo-dark object-contain object-left" priority unoptimized />
                    </Link>
                    <div className="flex items-center gap-2.5">
                        {!authLoading && user ? (
                            <div className="relative" ref={profileMenuRef}>
                                <button
                                    type="button"
                                    onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                                    className="flex items-center gap-2 rounded-2xl bg-base-100/85 backdrop-blur border border-base-300/70 px-2.5 py-2 shadow-sm"
                                >
                                    <span className="w-6 h-6 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center overflow-hidden">
                                        {user.avatarUrl ? (
                                            <Image src={user.avatarUrl} alt="User avatar" width={24} height={24} className="h-full w-full object-cover" />
                                        ) : (
                                            user.email.charAt(0).toUpperCase()
                                        )}
                                    </span>
                                    <span className="text-xs font-bold text-base-content/80 max-w-[72px] truncate">
                                        {user.email.split('@')[0]}
                                    </span>
                                </button>
                                {isProfileMenuOpen && (
                                    <ul className="absolute right-0 z-[70] mt-3 w-52 rounded-box border border-base-200 bg-base-100 p-2 text-base-content shadow-lg">
                                        <li><Link href="/profile" className="block rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>My Profile</Link></li>
                                        <li><Link href="/itinerary" className="block rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>My Trips</Link></li>
                                        {isAdmin && (
                                            <li><Link href="/admin" className="block rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>Admin Dashboard</Link></li>
                                        )}
                                        <div className="my-1 h-px bg-base-200" />
                                        <li>
                                            <button onClick={() => { setIsProfileMenuOpen(false); logout(); }} className="w-full rounded-lg px-3 py-2 text-left text-sm text-error">
                                                Sign Out
                                            </button>
                                        </li>
                                    </ul>
                                )}
                            </div>
                        ) : !authLoading ? (
                            <Link href="/login" className="flex items-center gap-1.5 rounded-2xl bg-primary text-white px-3 py-2 text-xs font-bold shadow-sm shadow-primary/25">
                                Sign In
                            </Link>
                        ) : null}
                    </div>
                </div>
            </div>

            {/* ─── Content ─── */}
            <main className="px-3 pt-4 pb-4">
                {/* Page header card */}
                <div className={S}>
                    <h1 className="text-xl font-bold text-base-content mb-1">Terms of Service</h1>
                    <p className="text-base-content/60 text-xs">
                        Effective date: <span className="font-semibold text-base-content/80">{EFFECTIVE_DATE}</span>
                    </p>
                </div>

                {/* Introduction */}
                <div className={S}>
                    <p className={BODY}>
                        Welcome to <strong>{COMPANY_NAME}</strong>. By accessing or using our website at{' '}
                        <a href={WEBSITE_URL} className="text-primary hover:underline">{WEBSITE_URL}</a> or
                        any associated mobile, tablet, or web application (the &ldquo;Service&rdquo;), you agree
                        to be bound by these Terms of Service (&ldquo;Terms&rdquo;). Please read them carefully
                        before using the Service. If you do not agree, do not use the Service.
                    </p>
                </div>

                {/* 1 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>1.</span> Who We Are</h2>
                    <p className={BODY}>
                        {COMPANY_NAME} is a tourist guide platform focused on the Galle region of Sri Lanka.
                        We provide information about Points of Interest (POIs), travel tips, local food,
                        events, itinerary planning, and listings for hotels, guides, and rentals. All factual
                        content is curated and published by our editorial or administrative team — we do not
                        generate or fabricate destination facts.
                    </p>
                </div>

                {/* 2 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>2.</span> Eligibility</h2>
                    <p className={BODY}>
                        You must be at least 13 years old to use the Service. By using it, you represent
                        that you meet this requirement. If you are under 18, you confirm you have obtained
                        permission from a parent or guardian.
                    </p>
                </div>

                {/* 3 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>3.</span> Accounts &amp; Registration</h2>
                    <ul className={LIST}>
                        <li>You may create an account using an email address and password, or via a supported OAuth provider (Google, Facebook).</li>
                        <li>You are responsible for maintaining the confidentiality of your credentials and for all activity that occurs under your account.</li>
                        <li>You must provide accurate information during registration. Impersonation of any person or entity is prohibited.</li>
                        <li>You may not share your account or allow others to use it on your behalf.</li>
                        <li>We reserve the right to suspend or terminate accounts that violate these Terms.</li>
                    </ul>
                </div>

                {/* 4 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>4.</span> Acceptable Use</h2>
                    <p className={`${BODY} mb-3`}>You agree <strong>not</strong> to:</p>
                    <ul className={LIST}>
                        <li>Use the Service for any unlawful purpose or in violation of any local, national, or international law.</li>
                        <li>Upload, transmit, or distribute content that is defamatory, obscene, harassing, hateful, or invasive of another&apos;s privacy.</li>
                        <li>Scrape, crawl, or use automated tools to extract data from the Service without our express written permission.</li>
                        <li>Interfere with or disrupt the integrity or performance of the Service or its servers.</li>
                        <li>Attempt to gain unauthorised access to any part of the Service, other accounts, or connected systems.</li>
                        <li>Reverse-engineer, decompile, or disassemble any part of the Service.</li>
                        <li>Submit false, misleading, or fraudulent reviews or information.</li>
                        <li>Use the Service to send unsolicited commercial communications (spam).</li>
                    </ul>
                </div>

                {/* 5 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>5.</span> User-Generated Content</h2>
                    <p className={`${BODY} mb-3`}>
                        The Service may allow you to submit reviews, ratings, and other content
                        (&ldquo;User Content&rdquo;). By submitting User Content, you:
                    </p>
                    <ul className={LIST}>
                        <li>Grant {COMPANY_NAME} a worldwide, non-exclusive, royalty-free licence to use, display, reproduce, and distribute that content in connection with operating and improving the Service.</li>
                        <li>Represent that you own or have the necessary rights to submit the content, and that it does not infringe any third-party intellectual property or privacy rights.</li>
                        <li>Understand that we may moderate, edit, or remove User Content at our sole discretion, particularly if it violates these Terms or our{' '}
                            <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
                        </li>
                    </ul>
                </div>

                {/* 6 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>6.</span> Informational Content Only</h2>
                    <p className={BODY}>
                        All destination content (POI descriptions, tips, event listings, food
                        recommendations) is provided for informational purposes only and does not constitute
                        professional travel, legal, medical, or safety advice. Conditions at destinations
                        change; always verify critical information before visiting.
                    </p>
                    <p className={`${BODY} mt-3`}>
                        <strong>No booking or payment services are offered through the Service.</strong>{' '}
                        Listings for hotels, guides, and rentals are informational only. Any transactions
                        you undertake with third parties are entirely between you and those parties.
                    </p>
                </div>

                {/* 7 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>7.</span> Intellectual Property</h2>
                    <p className={BODY}>
                        The {COMPANY_NAME} name, logo, and all content, features, and functionality of the
                        Service are owned by {COMPANY_NAME} or its licensors and are protected by applicable
                        intellectual property laws.
                    </p>
                    <p className={`${BODY} mt-3`}>
                        You are granted a limited, non-exclusive, non-transferable licence to access and use
                        the Service for your personal, non-commercial use only.
                    </p>
                </div>

                {/* 8 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>8.</span> Third-Party Links &amp; Services</h2>
                    <p className={BODY}>
                        The Service may contain links to third-party websites or services. We have no control
                        over, and accept no responsibility for, the content, privacy policies, or practices of
                        any third-party sites. Accessing such links is at your own risk.
                    </p>
                </div>

                {/* 9 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>9.</span> Disclaimers</h2>
                    <p className={BODY}>
                        THE SERVICE IS PROVIDED ON AN &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo; BASIS WITHOUT
                        WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES
                        OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
                    </p>
                </div>

                {/* 10 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>10.</span> Limitation of Liability</h2>
                    <p className={BODY}>
                        TO THE FULLEST EXTENT PERMITTED BY LAW, {COMPANY_NAME.toUpperCase()} AND ITS OFFICERS,
                        DIRECTORS, EMPLOYEES, AND AGENTS SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL,
                        SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING OUT OF YOUR USE OF THE SERVICE.
                    </p>
                </div>

                {/* 11 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>11.</span> Indemnification</h2>
                    <p className={BODY}>
                        You agree to indemnify, defend, and hold harmless {COMPANY_NAME} and its affiliates,
                        officers, employees, and agents from and against any claims, liabilities, damages,
                        losses, and expenses arising out of or related to your use of the Service, your User
                        Content, or your violation of these Terms.
                    </p>
                </div>

                {/* 12 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>12.</span> Termination</h2>
                    <p className={BODY}>
                        We may suspend or terminate your access to the Service at any time, with or without
                        notice, for conduct that we believe violates these Terms or is harmful to other users,
                        us, or third parties. Upon termination, your right to use the Service ceases immediately.
                    </p>
                </div>

                {/* 13 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>13.</span> Governing Law</h2>
                    <p className={BODY}>
                        These Terms are governed by and construed in accordance with the laws of Sri Lanka.
                        Any dispute arising under these Terms shall be subject to the exclusive jurisdiction
                        of the courts located in Sri Lanka.
                    </p>
                </div>

                {/* 14 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>14.</span> Changes to These Terms</h2>
                    <p className={BODY}>
                        We may update these Terms from time to time. If we make material changes, we will
                        notify you by updating the effective date at the top of this page. Your continued
                        use of the Service after the effective date constitutes your acceptance of the changes.
                    </p>
                </div>

                {/* 15 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>15.</span> Contact Us</h2>
                    <p className={`${BODY} mb-4`}>If you have questions about these Terms, please contact us at:</p>
                    <div className="bg-base-200 rounded-xl p-4 text-sm space-y-1">
                        <p className="font-bold text-base-content">{COMPANY_NAME}</p>
                        <p className="text-base-content/80">
                            Email:{' '}
                            <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">{CONTACT_EMAIL}</a>
                        </p>
                        <p className="text-base-content/80">
                            Website:{' '}
                            <a href={WEBSITE_URL} className="text-primary hover:underline">{WEBSITE_URL}</a>
                        </p>
                    </div>
                </div>

                {/* Also see */}
                <div className={`${S} flex gap-2 text-sm text-base-content/60`}>
                    <span>Also see:</span>
                    <Link href="/privacy" className="text-primary hover:underline font-medium">Privacy Policy</Link>
                </div>
            </main>

            <MobilePoweredBy />
            <MobileBottomNav />
        </div>
    );
};
