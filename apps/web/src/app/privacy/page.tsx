import type { Metadata } from "next";
import Link from "next/link";
import { Header, Footer } from "../../components/layout/Navigation";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Read how Piyoway collects, uses, and protects your personal data in accordance with applicable privacy law.",
  alternates: { canonical: "https://piyoway.com/privacy" },
  robots: { index: true, follow: true },
};

const EFFECTIVE_DATE = "18 April 2026";
const COMPANY_NAME = "Piyoway";
const CONTACT_EMAIL = "privacy@piyoway.com";
const WEBSITE_URL = "https://piyoway.com";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-base-100 font-sans">
      <Header />

      <main className="flex-1 pt-24 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Page Header */}
          <div className="mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-base-content mb-3">
              Privacy Policy
            </h1>
            <p className="text-base-content/60 text-sm">
              Effective date:{" "}
              <span className="font-semibold text-base-content/80">{EFFECTIVE_DATE}</span>
            </p>
          </div>

          <section className="prose prose-base max-w-none text-base-content/80 legal-prose">
            <p className="text-base leading-relaxed mb-6">
              At <strong>{COMPANY_NAME}</strong>, we take your privacy seriously. This Privacy
              Policy explains what personal information we collect when you use our website at{" "}
              <a href={WEBSITE_URL} className="text-primary hover:underline">{WEBSITE_URL}</a> and
              associated applications (the &ldquo;Service&rdquo;), how we use it, with whom we share it,
              and what rights you have over your data.
            </p>
            <p className="mb-8 text-sm bg-base-200 rounded-xl p-4">
              By using the Service, you acknowledge that you have read and understood this Privacy
              Policy. Please also read our{" "}
              <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link>.
            </p>

            {/* 1 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">1.</span> Information We Collect
            </h2>

            <h3 className="font-bold text-base-content/90 mt-5 mb-2">
              1.1 Information you provide directly
            </h3>
            <ul className="list-disc list-outside space-y-2 pl-5 mb-4">
              <li>
                <strong>Account registration:</strong> name, email address, and password (stored
                as a bcrypt hash — we never store plain-text passwords).
              </li>
              <li>
                <strong>OAuth sign-in:</strong> if you sign in with Google or Facebook, we receive
                your name, email, and profile picture from that provider based on the permissions
                you grant.
              </li>
              <li>
                <strong>Profile information:</strong> optional fields such as nationality, travel
                style preferences, bio, and avatar image you choose to upload.
              </li>
              <li>
                <strong>User-generated content:</strong> reviews, ratings, and any other content
                you submit through the Service.
              </li>
              <li>
                <strong>Communications:</strong> messages you send to our support team or through
                in-app chat.
              </li>
            </ul>

            <h3 className="font-bold text-base-content/90 mt-5 mb-2">
              1.2 Information collected automatically
            </h3>
            <ul className="list-disc list-outside space-y-2 pl-5 mb-4">
              <li>
                <strong>Log data:</strong> IP address, browser type, operating system, referring
                URLs, and the pages you visit.
              </li>
              <li>
                <strong>Device information:</strong> device type (mobile, tablet, desktop), screen
                resolution, and browser settings.
              </li>
              <li>
                <strong>Usage data:</strong> features you interact with, itineraries you create,
                POIs you view, and search queries.
              </li>
              <li>
                <strong>Cookies &amp; local storage:</strong> session tokens, authentication state,
                and user preferences (theme, language). See Section 6 for details.
              </li>
            </ul>

            <h3 className="font-bold text-base-content/90 mt-5 mb-2">
              1.3 Information we do not collect
            </h3>
            <ul className="list-disc list-outside space-y-2 pl-5 mb-4">
              <li>We do not collect or store payment card details — no payment functionality is offered.</li>
              <li>We do not knowingly collect personal data from children under 13.</li>
            </ul>

            {/* 2 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">2.</span> How We Use Your Information
            </h2>
            <p>We use the information we collect to:</p>
            <ul className="list-disc list-outside space-y-2 pl-5 mb-4">
              <li>Create and manage your account and authenticate you securely.</li>
              <li>Provide the core features of the Service (itinerary planning, POI browsing, content discovery).</li>
              <li>Personalise content and recommendations based on your stated preferences.</li>
              <li>Send transactional emails (e.g., email verification, OTP codes for admin login, password reset).</li>
              <li>Respond to your support requests and in-app chat messages.</li>
              <li>Detect and prevent fraud, abuse, and security incidents.</li>
              <li>Monitor and improve the performance, stability, and features of the Service.</li>
              <li>Comply with applicable legal obligations.</li>
            </ul>
            <p>
              We do <strong>not</strong> sell your personal data to third parties. We do not use
              your data for profiling or automated decision-making that produces legal or similarly
              significant effects.
            </p>

            {/* 3 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">3.</span> Legal Bases for Processing (GDPR)
            </h2>
            <p>
              If you are located in the European Economic Area (EEA) or the United Kingdom, we
              process your personal data on the following legal bases:
            </p>
            <ul className="list-disc list-outside space-y-2 pl-5 mb-4">
              <li>
                <strong>Contract performance:</strong> to provide the Service you signed up for
                (account creation, itinerary saving, etc.).
              </li>
              <li>
                <strong>Legitimate interests:</strong> to improve the Service, ensure security, and
                prevent abuse — where these interests are not overridden by your rights.
              </li>
              <li>
                <strong>Legal obligation:</strong> to comply with applicable laws and regulations.
              </li>
              <li>
                <strong>Consent:</strong> for any optional processing not covered above (e.g.,
                marketing emails), where we will ask for your explicit consent.
              </li>
            </ul>

            {/* 4 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">4.</span> How We Share Your Information
            </h2>
            <p>
              We do not sell, rent, or trade your personal information. We may share data with:
            </p>
            <ul className="list-disc list-outside space-y-2 pl-5 mb-4">
              <li>
                <strong>Service providers:</strong> third-party vendors who help us operate the
                Service (e.g., cloud hosting, image storage via Cloudinary, email delivery, AI
                recommendation engine). These providers process data only on our instructions and
                under appropriate data processing agreements.
              </li>
              <li>
                <strong>OAuth providers:</strong> when you use Google or Facebook sign-in, limited
                data is exchanged as described in Section 1.2. Please review those providers&apos;
                privacy policies.
              </li>
              <li>
                <strong>Legal authorities:</strong> if required by law, court order, or to protect
                the rights, property, or safety of {COMPANY_NAME}, our users, or the public.
              </li>
              <li>
                <strong>Business transfers:</strong> in the event of a merger, acquisition, or sale
                of all or a portion of our assets, your information may be transferred. We will
                notify affected users beforehand.
              </li>
            </ul>

            {/* 5 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">5.</span> Data Retention
            </h2>
            <p>
              We retain your personal data for as long as your account is active or as needed to
              provide the Service. You may delete your account at any time from your profile
              settings; upon deletion, we remove your personal data from our live systems within
              30 days, except where we are required to retain it for legal compliance purposes
              (e.g., audit logs), which are retained for the minimum period required by law.
            </p>
            <p className="mt-3">
              Anonymised, aggregated data (e.g., analytics) that cannot identify you may be
              retained indefinitely.
            </p>

            {/* 6 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">6.</span> Cookies &amp; Tracking Technologies
            </h2>
            <p>We use the following types of cookies and similar technologies:</p>
            <div className="overflow-x-auto my-4">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-base-200 text-left">
                    <th className="px-4 py-3 font-bold rounded-tl-lg">Type</th>
                    <th className="px-4 py-3 font-bold">Purpose</th>
                    <th className="px-4 py-3 font-bold rounded-tr-lg">Required?</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-base-200">
                  <tr>
                    <td className="px-4 py-3 font-semibold">Essential</td>
                    <td className="px-4 py-3">Authentication (JWT), session management, CSRF protection</td>
                    <td className="px-4 py-3 text-success font-semibold">Yes</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold">Preference</td>
                    <td className="px-4 py-3">Dark/light theme, UI state</td>
                    <td className="px-4 py-3 text-success font-semibold">Yes</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold">Analytics</td>
                    <td className="px-4 py-3">Aggregated usage metrics to improve the Service</td>
                    <td className="px-4 py-3 text-warning font-semibold">Optional</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              You can control cookies through your browser settings. Disabling essential cookies
              will affect your ability to sign in and use the Service.
            </p>

            {/* 7 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">7.</span> Security
            </h2>
            <p>
              We implement industry-standard security measures to protect your personal data,
              including:
            </p>
            <ul className="list-disc list-outside space-y-2 pl-5 mb-4">
              <li>HTTPS/TLS encryption for all data transmitted between your device and our servers.</li>
              <li>Bcrypt hashing of passwords (plain-text passwords are never stored).</li>
              <li>JWT-based authentication with short-lived access tokens and secure refresh token rotation.</li>
              <li>Two-factor OTP verification for admin-level accounts.</li>
              <li>Role-based access controls (TOURIST, MODERATOR, ADMIN, SUPERADMIN).</li>
              <li>Regular security reviews and dependency audits.</li>
            </ul>
            <p>
              No system is completely secure. In the event of a data breach that affects your
              rights and freedoms, we will notify you and relevant authorities as required by law.
            </p>

            {/* 8 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">8.</span> Your Rights
            </h2>
            <p>
              Depending on your location, you may have the following rights regarding your personal
              data:
            </p>
            <ul className="list-disc list-outside space-y-2 pl-5 mb-4">
              <li><strong>Access:</strong> request a copy of the personal data we hold about you.</li>
              <li><strong>Rectification:</strong> request correction of inaccurate or incomplete data.</li>
              <li><strong>Erasure:</strong> request deletion of your data (&ldquo;right to be forgotten&rdquo;).</li>
              <li><strong>Restriction:</strong> request that we limit processing of your data in certain circumstances.</li>
              <li><strong>Portability:</strong> receive your data in a structured, machine-readable format.</li>
              <li><strong>Objection:</strong> object to processing based on legitimate interests.</li>
              <li><strong>Withdraw consent:</strong> where processing is based on consent, withdraw it at any time without affecting prior processing.</li>
            </ul>
            <p>
              To exercise any of these rights, please contact us at{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
                {CONTACT_EMAIL}
              </a>
              . We will respond within 30 days. You also have the right to lodge a complaint with
              your local supervisory authority.
            </p>
            <p className="mt-3">
              You can update or delete profile information directly from your account settings
              page. To fully delete your account and associated data, use the account deletion
              option in your profile or contact us.
            </p>

            {/* 9 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">9.</span> International Transfers
            </h2>
            <p>
              Our servers are located primarily in Sri Lanka. If you access the Service from
              outside Sri Lanka, your information may be transferred to and processed in a country
              with different data protection laws. By using the Service, you consent to this
              transfer. We take steps to ensure that any international transfers comply with
              applicable data protection requirements.
            </p>

            {/* 10 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">10.</span> Children&apos;s Privacy
            </h2>
            <p>
              The Service is not directed at children under 13. We do not knowingly collect
              personal information from children under 13. If we become aware that we have
              collected such data, we will take steps to delete it promptly. If you believe a
              child has provided us with personal information, please contact us immediately.
            </p>

            {/* 11 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">11.</span> Third-Party Services
            </h2>
            <p>
              The Service integrates with third-party services whose own privacy policies govern
              their data practices:
            </p>
            <ul className="list-disc list-outside space-y-2 pl-5 mb-4">
              <li><strong>Cloudinary</strong> — image hosting and optimisation.</li>
              <li><strong>Google / Facebook</strong> — OAuth authentication (only when you choose to sign in via these providers).</li>
              <li><strong>Cloudflare</strong> — DDoS protection, bot mitigation, and CDN services. Cloudflare may process request metadata (IP addresses, user-agent strings) per their privacy policy.</li>
              <li><strong>AI Recommendation Engine (Gemini / Groq)</strong> — used for personalised discover recommendations and the in-app travel chatbot. Chat messages are transmitted to these providers for processing; do not share sensitive personal information in chat.</li>
            </ul>

            {/* 12 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">12.</span> Changes to This Policy
            </h2>
            <p>
              We may update this Privacy Policy from time to time. If we make material changes, we
              will notify you by updating the effective date at the top of this page and, where
              appropriate, by email or in-app notification. Your continued use of the Service after
              any changes constitutes your acceptance of the updated Policy.
            </p>

            {/* 13 */}
            <h2 className="text-xl font-bold text-base-content mt-10 mb-3 flex items-start gap-2">
              <span className="text-primary font-black">13.</span> Contact Us
            </h2>
            <p>
              For any privacy-related questions, requests, or complaints, please contact our
              Privacy team:
            </p>
            <div className="mt-4 bg-base-200 rounded-xl p-5 text-sm space-y-1">
              <p className="font-bold text-base-content">{COMPANY_NAME} — Privacy Team</p>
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
              <Link href="/terms" className="text-primary hover:underline font-medium">
                Terms of Service
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
