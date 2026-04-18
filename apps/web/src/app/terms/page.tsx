import type { Metadata } from "next";
import Link from "next/link";
import { Header, Footer } from "../../components/layout/Navigation";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Read the Terms of Service for Piyoway — the tourist guide platform for Galle, Sri Lanka.",
  alternates: { canonical: "https://piyoway.com/terms" },
  robots: { index: true, follow: true },
};

const EFFECTIVE_DATE = "18 April 2026";
const COMPANY_NAME = "Piyoway";
const CONTACT_EMAIL = "legal@piyoway.com";
const WEBSITE_URL = "https://piyoway.com";

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen flex flex-col bg-base-100 font-sans">
      <Header />

      <main className="flex-1 pt-24 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Page Header */}
          <div className="mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-base-content mb-3">
              Terms of Service
            </h1>
            <p className="text-base-content/60 text-sm">
              Effective date: <span className="font-semibold text-base-content/80">{EFFECTIVE_DATE}</span>
            </p>
          </div>

          {/* Introduction */}
          <section className="prose prose-base max-w-none text-base-content/80 legal-prose">
            <p className="text-base leading-relaxed mb-6">
              Welcome to <strong>{COMPANY_NAME}</strong>. By accessing or using our website at{" "}
              <a href={WEBSITE_URL} className="text-primary hover:underline">{WEBSITE_URL}</a> or
              any associated mobile, tablet, or web application (the &ldquo;Service&rdquo;), you agree
              to be bound by these Terms of Service (&ldquo;Terms&rdquo;). Please read them carefully
              before using the Service. If you do not agree, do not use the Service.
            </p>

            {/* 1 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">1.</span> Who We Are
            </h2>
            <p>
              {COMPANY_NAME} is a tourist guide platform focused on the Galle region of Sri Lanka.
              We provide information about Points of Interest (POIs), travel tips, local food,
              events, itinerary planning, and listings for hotels, guides, and rentals. All factual
              content is curated and published by our editorial or administrative team — we do not
              generate or fabricate destination facts.
            </p>

            {/* 2 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">2.</span> Eligibility
            </h2>
            <p>
              You must be at least 13 years old to use the Service. By using it, you represent
              that you meet this requirement. If you are under 18, you confirm you have obtained
              permission from a parent or guardian.
            </p>

            {/* 3 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">3.</span> Accounts &amp; Registration
            </h2>
            <ul className="list-disc list-outside space-y-2 pl-5 mb-4">
              <li>
                You may create an account using an email address and password, or via a supported
                OAuth provider (Google, Facebook).
              </li>
              <li>
                You are responsible for maintaining the confidentiality of your credentials and for
                all activity that occurs under your account.
              </li>
              <li>
                You must provide accurate information during registration. Impersonation of any
                person or entity is prohibited.
              </li>
              <li>
                You may not share your account or allow others to use it on your behalf.
              </li>
              <li>
                We reserve the right to suspend or terminate accounts that violate these Terms.
              </li>
            </ul>

            {/* 4 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">4.</span> Acceptable Use
            </h2>
            <p>You agree <strong>not</strong> to:</p>
            <ul className="list-disc list-outside space-y-2 pl-5 mb-4">
              <li>Use the Service for any unlawful purpose or in violation of any local, national, or international law.</li>
              <li>Upload, transmit, or distribute content that is defamatory, obscene, harassing, hateful, or invasive of another&apos;s privacy.</li>
              <li>Scrape, crawl, or use automated tools to extract data from the Service without our express written permission.</li>
              <li>Interfere with or disrupt the integrity or performance of the Service or its servers.</li>
              <li>Attempt to gain unauthorised access to any part of the Service, other accounts, or connected systems.</li>
              <li>Reverse-engineer, decompile, or disassemble any part of the Service.</li>
              <li>Submit false, misleading, or fraudulent reviews or information.</li>
              <li>Use the Service to send unsolicited commercial communications (spam).</li>
            </ul>

            {/* 5 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">5.</span> User-Generated Content
            </h2>
            <p>
              The Service may allow you to submit reviews, ratings, and other content
              (&ldquo;User Content&rdquo;). By submitting User Content, you:
            </p>
            <ul className="list-disc list-outside space-y-2 pl-5 mb-4">
              <li>
                Grant {COMPANY_NAME} a worldwide, non-exclusive, royalty-free licence to use,
                display, reproduce, and distribute that content in connection with operating and
                improving the Service.
              </li>
              <li>
                Represent that you own or have the necessary rights to submit the content, and
                that it does not infringe any third-party intellectual property or privacy rights.
              </li>
              <li>
                Understand that we may moderate, edit, or remove User Content at our sole
                discretion, particularly if it violates these Terms or our{" "}
                <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
              </li>
            </ul>

            {/* 6 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">6.</span> Informational Content Only
            </h2>
            <p>
              All destination content (POI descriptions, tips, event listings, food
              recommendations) is provided for informational purposes only and does not constitute
              professional travel, legal, medical, or safety advice. Conditions at destinations
              change; always verify critical information before visiting. We make no guarantees
              about the accuracy, completeness, or current relevance of any content on the Service.
            </p>
            <p className="mt-3">
              <strong>No booking or payment services are offered through the Service.</strong>{" "}
              Listings for hotels, guides, and rentals are informational only. Any transactions
              you undertake with third parties are entirely between you and those parties.
            </p>

            {/* 7 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">7.</span> Intellectual Property
            </h2>
            <p>
              The {COMPANY_NAME} name, logo, and all content, features, and functionality of the
              Service (including but not limited to text, graphics, images, software, and code) are
              owned by {COMPANY_NAME} or its licensors and are protected by copyright, trademark,
              and other applicable intellectual property laws.
            </p>
            <p className="mt-3">
              You are granted a limited, non-exclusive, non-transferable licence to access and use
              the Service for your personal, non-commercial use. You may not reproduce, distribute,
              modify, create derivative works of, publicly display, or commercially exploit any
              part of the Service without our prior written consent.
            </p>

            {/* 8 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">8.</span> Third-Party Links &amp; Services
            </h2>
            <p>
              The Service may contain links to third-party websites or services. We have no control
              over, and accept no responsibility for, the content, privacy policies, or practices of
              any third-party sites. Accessing such links is at your own risk.
            </p>

            {/* 9 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">9.</span> Disclaimers
            </h2>
            <p>
              THE SERVICE IS PROVIDED ON AN &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo; BASIS WITHOUT
              WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES
              OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO
              NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR FREE OF VIRUSES
              OR OTHER HARMFUL COMPONENTS.
            </p>

            {/* 10 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">10.</span> Limitation of Liability
            </h2>
            <p>
              TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, {COMPANY_NAME.toUpperCase()} AND
              ITS OFFICERS, DIRECTORS, EMPLOYEES, AND AGENTS SHALL NOT BE LIABLE FOR ANY INDIRECT,
              INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING OUT OF OR RELATED TO
              YOUR USE OF OR INABILITY TO USE THE SERVICE, EVEN IF ADVISED OF THE POSSIBILITY OF
              SUCH DAMAGES. IN NO EVENT SHALL OUR TOTAL LIABILITY TO YOU EXCEED THE AMOUNT PAID
              BY YOU, IF ANY, FOR ACCESSING THE SERVICE IN THE TWELVE MONTHS PRECEDING THE CLAIM.
            </p>

            {/* 11 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">11.</span> Indemnification
            </h2>
            <p>
              You agree to indemnify, defend, and hold harmless {COMPANY_NAME} and its affiliates,
              officers, employees, and agents from and against any claims, liabilities, damages,
              losses, and expenses (including reasonable legal fees) arising out of or related to
              your use of the Service, your User Content, or your violation of these Terms.
            </p>

            {/* 12 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">12.</span> Termination
            </h2>
            <p>
              We may suspend or terminate your access to the Service at any time, with or without
              notice, for conduct that we believe violates these Terms or is harmful to other users,
              us, third parties, or for any other reason at our discretion. You may also delete your
              account at any time from your profile settings. Upon termination, your right to use
              the Service ceases immediately.
            </p>

            {/* 13 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">13.</span> Governing Law
            </h2>
            <p>
              These Terms are governed by and construed in accordance with the laws of Sri Lanka,
              without regard to its conflict of law provisions. Any dispute arising under these
              Terms shall be subject to the exclusive jurisdiction of the courts located in Sri Lanka.
            </p>

            {/* 14 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">14.</span> Changes to These Terms
            </h2>
            <p>
              We may update these Terms from time to time. If we make material changes, we will
              notify you by updating the effective date at the top of this page and, where
              appropriate, by email or an in-app notification. Your continued use of the Service
              after the effective date of any revised Terms constitutes your acceptance of those
              changes.
            </p>

            {/* 15 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">15.</span> Contact Us
            </h2>
            <p>
              If you have questions about these Terms, please contact us at:
            </p>
            <div className="mt-4 bg-base-200 rounded-xl p-5 text-sm space-y-1">
              <p className="font-bold text-base-content">{COMPANY_NAME}</p>
              <p>
                Email:{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
                  {CONTACT_EMAIL}
                </a>
              </p>
              <p>
                Website:{" "}
                <a href={WEBSITE_URL} className="text-primary hover:underline">
                  {WEBSITE_URL}
                </a>
              </p>
            </div>

            {/* Footer links */}
            <div className="mt-12 pt-8 border-t border-base-200 flex flex-col sm:flex-row gap-3 text-sm text-base-content/60">
              <span>Also see:</span>
              <Link href="/privacy" className="text-primary hover:underline font-medium">
                Privacy Policy
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
