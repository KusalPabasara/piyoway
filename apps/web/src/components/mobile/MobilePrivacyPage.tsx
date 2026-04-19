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
const H3 = 'font-bold text-base-content/90 mt-4 mb-2 text-sm';
const NUM = 'text-primary font-black shrink-0';
const BODY = 'text-sm text-base-content/80 leading-relaxed';
const LIST = 'list-disc list-outside space-y-2 pl-5 text-sm text-base-content/80';

export const MobilePrivacyPage = () => {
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
                    <h1 className="text-xl font-bold text-base-content mb-1">Privacy Policy</h1>
                    <p className="text-base-content/60 text-xs">
                        Effective date: <span className="font-semibold text-base-content/80">{EFFECTIVE_DATE}</span>
                    </p>
                </div>

                {/* Introduction */}
                <div className={S}>
                    <p className={BODY}>
                        At <strong>{COMPANY_NAME}</strong>, we take your privacy seriously. This Privacy
                        Policy explains what personal information we collect when you use our website at{' '}
                        <a href={WEBSITE_URL} className="text-primary hover:underline">{WEBSITE_URL}</a> and
                        associated applications (the &ldquo;Service&rdquo;), how we use it, with whom we share it,
                        and what rights you have over your data.
                    </p>
                    <p className="mt-3 text-sm bg-base-200/70 rounded-xl p-3 text-base-content/80">
                        By using the Service, you acknowledge that you have read and understood this Privacy
                        Policy. Please also read our{' '}
                        <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link>.
                    </p>
                </div>

                {/* 1 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>1.</span> Information We Collect</h2>
                    <h3 className={H3}>1.1 Information you provide directly</h3>
                    <ul className={LIST}>
                        <li><strong>Account registration:</strong> name, email address, and password (stored as a bcrypt hash — we never store plain-text passwords).</li>
                        <li><strong>OAuth sign-in:</strong> if you sign in with Google or Facebook, we receive your name, email, and profile picture from that provider.</li>
                        <li><strong>Profile information:</strong> optional fields such as nationality, travel style preferences, bio, and avatar image.</li>
                        <li><strong>User-generated content:</strong> reviews, ratings, and any other content you submit.</li>
                        <li><strong>Communications:</strong> messages you send to our support team or through in-app chat.</li>
                    </ul>
                    <h3 className={H3}>1.2 Information collected automatically</h3>
                    <ul className={LIST}>
                        <li><strong>Log data:</strong> IP address, browser type, operating system, referring URLs, and the pages you visit.</li>
                        <li><strong>Device information:</strong> device type, screen resolution, and browser settings.</li>
                        <li><strong>Usage data:</strong> features you interact with, itineraries you create, POIs you view, and search queries.</li>
                        <li><strong>Cookies &amp; local storage:</strong> session tokens, authentication state, and user preferences. See Section 6 for details.</li>
                    </ul>
                    <h3 className={H3}>1.3 Information we do not collect</h3>
                    <ul className={LIST}>
                        <li>We do not collect or store payment card details — no payment functionality is offered.</li>
                        <li>We do not knowingly collect personal data from children under 13.</li>
                    </ul>
                </div>

                {/* 2 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>2.</span> How We Use Your Information</h2>
                    <p className={`${BODY} mb-3`}>We use the information we collect to:</p>
                    <ul className={LIST}>
                        <li>Create and manage your account and authenticate you securely.</li>
                        <li>Provide the core features of the Service (itinerary planning, POI browsing, content discovery).</li>
                        <li>Personalise content and recommendations based on your stated preferences.</li>
                        <li>Send transactional emails (e.g., email verification, OTP codes, password reset).</li>
                        <li>Respond to your support requests and in-app chat messages.</li>
                        <li>Detect and prevent fraud, abuse, and security incidents.</li>
                        <li>Monitor and improve the performance, stability, and features of the Service.</li>
                        <li>Comply with applicable legal obligations.</li>
                    </ul>
                    <p className={`${BODY} mt-3`}>
                        We do <strong>not</strong> sell your personal data to third parties and do not use
                        your data for profiling or automated decision-making that produces legal effects.
                    </p>
                </div>

                {/* 3 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>3.</span> Legal Bases for Processing (GDPR)</h2>
                    <p className={`${BODY} mb-3`}>
                        If you are located in the EEA or the United Kingdom, we process your personal data on the following legal bases:
                    </p>
                    <ul className={LIST}>
                        <li><strong>Contract performance:</strong> to provide the Service you signed up for.</li>
                        <li><strong>Legitimate interests:</strong> to improve the Service, ensure security, and prevent abuse.</li>
                        <li><strong>Legal obligation:</strong> to comply with applicable laws and regulations.</li>
                        <li><strong>Consent:</strong> for any optional processing (e.g., marketing emails), where we will ask for your explicit consent.</li>
                    </ul>
                </div>

                {/* 4 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>4.</span> How We Share Your Information</h2>
                    <p className={`${BODY} mb-3`}>We do not sell, rent, or trade your personal information. We may share data with:</p>
                    <ul className={LIST}>
                        <li><strong>Service providers:</strong> cloud hosting, image storage via Cloudinary, email delivery, AI recommendation engine operating under appropriate data processing agreements.</li>
                        <li><strong>OAuth providers:</strong> when you use Google or Facebook sign-in, limited data is exchanged as described in Section 1.</li>
                        <li><strong>Legal authorities:</strong> if required by law, court order, or to protect rights, property, or safety.</li>
                        <li><strong>Business transfers:</strong> in the event of a merger or acquisition, users will be notified beforehand.</li>
                    </ul>
                </div>

                {/* 5 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>5.</span> Data Retention</h2>
                    <p className={BODY}>
                        We retain your personal data for as long as your account is active. You may delete
                        your account at any time from your profile settings; upon deletion, we remove your
                        personal data from our live systems within 30 days, except where retention is
                        required by law.
                    </p>
                    <p className={`${BODY} mt-3`}>
                        Anonymised, aggregated data that cannot identify you may be retained indefinitely.
                    </p>
                </div>

                {/* 6 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>6.</span> Cookies &amp; Tracking Technologies</h2>
                    <p className={`${BODY} mb-4`}>We use the following types of cookies:</p>
                    <div className="overflow-x-auto rounded-xl border border-base-300/50">
                        <table className="w-full text-xs border-collapse">
                            <thead>
                                <tr className="bg-base-200 text-left">
                                    <th className="px-3 py-2.5 font-bold rounded-tl-xl">Type</th>
                                    <th className="px-3 py-2.5 font-bold">Purpose</th>
                                    <th className="px-3 py-2.5 font-bold rounded-tr-xl">Required?</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-base-200">
                                <tr>
                                    <td className="px-3 py-2.5 font-semibold text-base-content/80">Essential</td>
                                    <td className="px-3 py-2.5 text-base-content/70">Authentication (JWT), session management, CSRF protection</td>
                                    <td className="px-3 py-2.5 text-success font-semibold">Yes</td>
                                </tr>
                                <tr>
                                    <td className="px-3 py-2.5 font-semibold text-base-content/80">Preference</td>
                                    <td className="px-3 py-2.5 text-base-content/70">Dark/light theme, UI state</td>
                                    <td className="px-3 py-2.5 text-success font-semibold">Yes</td>
                                </tr>
                                <tr>
                                    <td className="px-3 py-2.5 font-semibold text-base-content/80">Analytics</td>
                                    <td className="px-3 py-2.5 text-base-content/70">Aggregated usage metrics</td>
                                    <td className="px-3 py-2.5 text-warning font-semibold">Optional</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <p className={`${BODY} mt-3`}>
                        You can control cookies through your browser settings. Disabling essential cookies
                        will affect your ability to sign in and use the Service.
                    </p>
                </div>

                {/* 7 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>7.</span> Security</h2>
                    <p className={`${BODY} mb-3`}>We implement industry-standard security measures including:</p>
                    <ul className={LIST}>
                        <li>HTTPS/TLS encryption for all data in transit.</li>
                        <li>Bcrypt hashing of passwords (plain-text passwords are never stored).</li>
                        <li>JWT-based authentication with short-lived access tokens and secure refresh token rotation.</li>
                        <li>Two-factor OTP verification for admin-level accounts.</li>
                        <li>Role-based access controls (TOURIST, MODERATOR, ADMIN, SUPERADMIN).</li>
                    </ul>
                </div>

                {/* 8 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>8.</span> Your Rights</h2>
                    <p className={`${BODY} mb-3`}>Depending on your location, you may have the following rights:</p>
                    <ul className={LIST}>
                        <li><strong>Access:</strong> request a copy of the personal data we hold about you.</li>
                        <li><strong>Rectification:</strong> request correction of inaccurate or incomplete data.</li>
                        <li><strong>Erasure:</strong> request deletion of your data (&ldquo;right to be forgotten&rdquo;).</li>
                        <li><strong>Portability:</strong> receive your data in a structured, machine-readable format.</li>
                        <li><strong>Objection:</strong> object to processing based on legitimate interests.</li>
                        <li><strong>Withdraw consent:</strong> withdraw consent at any time without affecting prior processing.</li>
                    </ul>
                    <p className={`${BODY} mt-3`}>
                        To exercise any of these rights, contact us at{' '}
                        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">{CONTACT_EMAIL}</a>.
                        We will respond within 30 days.
                    </p>
                </div>

                {/* 9 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>9.</span> International Transfers</h2>
                    <p className={BODY}>
                        Our servers are located primarily in Sri Lanka. If you access the Service from
                        outside Sri Lanka, your information may be transferred to and processed in a country
                        with different data protection laws. By using the Service, you consent to this transfer.
                    </p>
                </div>

                {/* 10 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>10.</span> Children&apos;s Privacy</h2>
                    <p className={BODY}>
                        The Service is not directed at children under 13. We do not knowingly collect
                        personal information from children under 13. If you believe a child has provided us
                        with personal information, please contact us immediately.
                    </p>
                </div>

                {/* 11 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>11.</span> Third-Party Services</h2>
                    <p className={`${BODY} mb-3`}>The Service integrates with:</p>
                    <ul className={LIST}>
                        <li><strong>Cloudinary</strong> — image hosting and optimisation.</li>
                        <li><strong>Google / Facebook</strong> — OAuth authentication.</li>
                        <li><strong>Cloudflare</strong> — DDoS protection, bot mitigation, and CDN.</li>
                        <li><strong>AI Recommendation Engine (Gemini / Groq)</strong> — personalised recommendations and in-app chatbot. Do not share sensitive personal information in chat.</li>
                    </ul>
                </div>

                {/* 12 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>12.</span> Changes to This Policy</h2>
                    <p className={BODY}>
                        We may update this Privacy Policy from time to time. If we make material changes, we
                        will notify you by updating the effective date. Your continued use of the Service
                        after any changes constitutes your acceptance of the updated Policy.
                    </p>
                </div>

                {/* 13 */}
                <div className={S}>
                    <h2 className={H2}><span className={NUM}>13.</span> Contact Us</h2>
                    <p className={`${BODY} mb-4`}>For any privacy-related questions or requests, please contact us:</p>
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
                    <Link href="/terms" className="text-primary hover:underline font-medium">Terms of Service</Link>
                </div>
            </main>

            <MobilePoweredBy />
            <MobileBottomNav />
        </div>
    );
};
