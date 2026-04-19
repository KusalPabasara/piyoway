import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { parse } from "next-useragent";
import { Suspense } from "react";
import { Header, Footer } from "../../components/layout/Navigation";
import { MobileTermsPage } from "../../components/mobile/MobileTermsPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Read the Terms of Service for Piyoway — the tourist guide platform for Galle, Sri Lanka.",
  alternates: { canonical: "https://piyoway.com/terms" },
  robots: { index: true, follow: true },
};

const EFFECTIVE_DATE = "18 April 2026";
const COMPANY_NAME = "Piyoway";
const CONTACT_EMAIL = "piyoway@gmail.com";
const WEBSITE_URL = "https://piyoway.com";

// Section card: white card on mobile, transparent prose-style on desktop
const S = "bg-base-100 rounded-2xl p-5 mb-3 border border-base-300/40 shadow-sm md:bg-transparent md:rounded-none md:p-0 md:border-0 md:shadow-none md:mb-0";
const H2 = "text-lg md:text-xl font-bold text-base-content md:mt-10 mb-3 flex items-start gap-2";
const NUM = "text-primary font-black shrink-0";
const BODY = "text-sm md:text-base text-base-content/80 leading-relaxed";
const LIST = "list-disc list-outside space-y-2 pl-5 text-sm md:text-base text-base-content/80";

export default function TermsOfServicePage() {
  const reqHeaders = headers();
  const ua = parse(reqHeaders.get('user-agent') || '');

  if (ua.isMobile) {
    return (
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><span className="loading loading-spinner loading-lg"></span></div>}>
        <MobileTermsPage />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-base-100 font-sans">
      <Header />

      {/* bg-base-200/40 on mobile gives the explore-style card tray feel */}
      <main className="flex-1 pt-20 md:pt-24 pb-24 md:pb-20 bg-base-200/40 md:bg-transparent">
        <div className="max-w-3xl mx-auto px-3 sm:px-6 lg:px-8">

          {/* ── Page Header ── */}
          <div className="bg-base-100 rounded-2xl p-5 mb-3 md:bg-transparent md:rounded-none md:p-0 md:mb-10">
            <h1 className="text-2xl md:text-4xl font-bold text-base-content mb-2">
              Terms of Service
            </h1>
            <p className="text-base-content/60 text-sm">
              Effective date: <span className="font-semibold text-base-content/80">{EFFECTIVE_DATE}</span>
            </p>
          </div>

          {/* ── Introduction ── */}
          <div className={S}>
            <p className={BODY}>
              Welcome to <strong>{COMPANY_NAME}</strong>. By accessing or using our website at{" "}
              <a href={WEBSITE_URL} className="text-primary hover:underline">{WEBSITE_URL}</a> or
              any associated mobile, tablet, or web application (the &ldquo;Service&rdquo;), you agree
              to be bound by these Terms of Service (&ldquo;Terms&rdquo;). Please read them carefully
              before using the Service. If you do not agree, do not use the Service.
            </p>
          </div>

          {/* ── 1. Who We Are ── */}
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

          {/* ── 2. Eligibility ── */}
          <div className={S}>
            <h2 className={H2}><span className={NUM}>2.</span> Eligibility</h2>
            <p className={BODY}>
              You must be at least 13 years old to use the Service. By using it, you represent
              that you meet this requirement. If you are under 18, you confirm you have obtained
              permission from a parent or guardian.
            </p>
          </div>

          {/* ── 3. Accounts ── */}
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

          {/* ── 4. Acceptable Use ── */}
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

          {/* ── 5. User Content ── */}
          <div className={S}>
            <h2 className={H2}><span className={NUM}>5.</span> User-Generated Content</h2>
            <p className={`${BODY} mb-3`}>
              The Service may allow you to submit reviews, ratings, and other content
              (&ldquo;User Content&rdquo;). By submitting User Content, you:
            </p>
            <ul className={LIST}>
              <li>Grant {COMPANY_NAME} a worldwide, non-exclusive, royalty-free licence to use, display, reproduce, and distribute that content in connection with operating and improving the Service.</li>
              <li>Represent that you own or have the necessary rights to submit the content, and that it does not infringe any third-party intellectual property or privacy rights.</li>
              <li>Understand that we may moderate, edit, or remove User Content at our sole discretion, particularly if it violates these Terms or our{" "}
                <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
              </li>
            </ul>
          </div>

          {/* ── 6. Informational Content ── */}
          <div className={S}>
            <h2 className={H2}><span className={NUM}>6.</span> Informational Content Only</h2>
            <p className={BODY}>
              All destination content (POI descriptions, tips, event listings, food
              recommendations) is provided for informational purposes only and does not constitute
              professional travel, legal, medical, or safety advice. Conditions at destinations
              change; always verify critical information before visiting. We make no guarantees
              about the accuracy, completeness, or current relevance of any content on the Service.
            </p>
            <p className={`${BODY} mt-3`}>
              <strong>No booking or payment services are offered through the Service.</strong>{" "}
              Listings for hotels, guides, and rentals are informational only. Any transactions
              you undertake with third parties are entirely between you and those parties.
            </p>
          </div>

          {/* ── 7. Intellectual Property ── */}
          <div className={S}>
            <h2 className={H2}><span className={NUM}>7.</span> Intellectual Property</h2>
            <p className={BODY}>
              The {COMPANY_NAME} name, logo, and all content, features, and functionality of the
              Service (including but not limited to text, graphics, images, software, and code) are
              owned by {COMPANY_NAME} or its licensors and are protected by copyright, trademark,
              and other applicable intellectual property laws.
            </p>
            <p className={`${BODY} mt-3`}>
              You are granted a limited, non-exclusive, non-transferable licence to access and use
              the Service for your personal, non-commercial use. You may not reproduce, distribute,
              modify, create derivative works of, publicly display, or commercially exploit any
              part of the Service without our prior written consent.
            </p>
          </div>

          {/* ── 8. Third-Party Links ── */}
          <div className={S}>
            <h2 className={H2}><span className={NUM}>8.</span> Third-Party Links &amp; Services</h2>
            <p className={BODY}>
              The Service may contain links to third-party websites or services. We have no control
              over, and accept no responsibility for, the content, privacy policies, or practices of
              any third-party sites. Accessing such links is at your own risk.
            </p>
          </div>

          {/* ── 9. Disclaimers ── */}
          <div className={S}>
            <h2 className={H2}><span className={NUM}>9.</span> Disclaimers</h2>
            <p className={BODY}>
              THE SERVICE IS PROVIDED ON AN &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo; BASIS WITHOUT
              WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES
              OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO
              NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR FREE OF VIRUSES
              OR OTHER HARMFUL COMPONENTS.
            </p>
          </div>

          {/* ── 10. Limitation of Liability ── */}
          <div className={S}>
            <h2 className={H2}><span className={NUM}>10.</span> Limitation of Liability</h2>
            <p className={BODY}>
              TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, {COMPANY_NAME.toUpperCase()} AND
              ITS OFFICERS, DIRECTORS, EMPLOYEES, AND AGENTS SHALL NOT BE LIABLE FOR ANY INDIRECT,
              INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING OUT OF OR RELATED TO
              YOUR USE OF OR INABILITY TO USE THE SERVICE, EVEN IF ADVISED OF THE POSSIBILITY OF
              SUCH DAMAGES. IN NO EVENT SHALL OUR TOTAL LIABILITY TO YOU EXCEED THE AMOUNT PAID
              BY YOU, IF ANY, FOR ACCESSING THE SERVICE IN THE TWELVE MONTHS PRECEDING THE CLAIM.
            </p>
          </div>

          {/* ── 11. Indemnification ── */}
          <div className={S}>
            <h2 className={H2}><span className={NUM}>11.</span> Indemnification</h2>
            <p className={BODY}>
              You agree to indemnify, defend, and hold harmless {COMPANY_NAME} and its affiliates,
              officers, employees, and agents from and against any claims, liabilities, damages,
              losses, and expenses (including reasonable legal fees) arising out of or related to
              your use of the Service, your User Content, or your violation of these Terms.
            </p>
          </div>

          {/* ── 12. Termination ── */}
          <div className={S}>
            <h2 className={H2}><span className={NUM}>12.</span> Termination</h2>
            <p className={BODY}>
              We may suspend or terminate your access to the Service at any time, with or without
              notice, for conduct that we believe violates these Terms or is harmful to other users,
              us, third parties, or for any other reason at our discretion. You may also delete your
              account at any time from your profile settings. Upon termination, your right to use
              the Service ceases immediately.
            </p>
          </div>

          {/* ── 13. Governing Law ── */}
          <div className={S}>
            <h2 className={H2}><span className={NUM}>13.</span> Governing Law</h2>
            <p className={BODY}>
              These Terms are governed by and construed in accordance with the laws of Sri Lanka,
              without regard to its conflict of law provisions. Any dispute arising under these
              Terms shall be subject to the exclusive jurisdiction of the courts located in Sri Lanka.
            </p>
          </div>

          {/* ── 14. Changes ── */}
          <div className={S}>
            <h2 className={H2}><span className={NUM}>14.</span> Changes to These Terms</h2>
            <p className={BODY}>
              We may update these Terms from time to time. If we make material changes, we will
              notify you by updating the effective date at the top of this page and, where
              appropriate, by email or an in-app notification. Your continued use of the Service
              after the effective date of any revised Terms constitutes your acceptance of those changes.
            </p>
          </div>

          {/* ── 15. Contact ── */}
          <div className={S}>
            <h2 className={H2}><span className={NUM}>15.</span> Contact Us</h2>
            <p className={`${BODY} mb-4`}>If you have questions about these Terms, please contact us at:</p>
            <div className="bg-base-200 rounded-xl p-4 text-sm space-y-1">
              <p className="font-bold text-base-content">{COMPANY_NAME}</p>
              <p className="text-base-content/80">
                Email:{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">{CONTACT_EMAIL}</a>
              </p>
              <p className="text-base-content/80">
                Website:{" "}
                <a href={WEBSITE_URL} className="text-primary hover:underline">{WEBSITE_URL}</a>
              </p>
            </div>
          </div>

          {/* ── Footer link ── */}
          <div className="bg-base-100 rounded-2xl p-5 mb-3 border border-base-300/40 shadow-sm md:bg-transparent md:rounded-none md:p-0 md:border-0 md:shadow-none md:mt-12 md:pt-8 md:border-t md:border-base-200 flex flex-col sm:flex-row gap-2 text-sm text-base-content/60">
            <span>Also see:</span>
            <Link href="/privacy" className="text-primary hover:underline font-medium">Privacy Policy</Link>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
