import type { Metadata } from "next"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description:
    "Terms of use for Mango People News. Read about content usage, user accounts, licensing, and governing law.",
  robots: { index: false },
  alternates: {
    canonical: '/terms',
    languages: buildHreflang('/terms', siteUrl),
  },
}

export default function TermsPage() {
  const siteUrl = getSiteUrl()
  return (
    <div style={{ background: "var(--bg)" }} className="py-12 md:py-16">
      <div className="page-container max-w-4xl">
        <div className="mb-12">
          <h1 className="font-display font-black mb-3"
            style={{ fontSize: "clamp(28px, 5vw, 42px)", color: "var(--text-primary)" }}>
            Terms and Conditions
          </h1>
          <p className="text-base" style={{ color: "var(--text-secondary)" }}>
            <strong>Effective Date:</strong> May 1, 2026
          </p>
          <p className="text-base mt-2" style={{ color: "var(--text-secondary)" }}>
            Last Updated: May 1, 2026
          </p>
        </div>

        <div className="prose prose-invert max-w-none space-y-8" style={{ color: "var(--text-secondary)" }}>
          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>1. Acceptance of Terms</h2>
            <p className="leading-relaxed">Welcome to Mango People News (&quot;Website,&quot; &quot;Service,&quot; &quot;we,&quot; &quot;us,&quot; &quot;our&quot;). By accessing, browsing, and using this Website in any manner, including but not limited to visiting the site, reading articles, subscribing to newsletters, or using any of our services, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions.</p>
            <p className="leading-relaxed mt-3">If you do not agree to these Terms and Conditions, you must immediately cease using this Website. Your continued use of the Website constitutes your acceptance of these Terms and Conditions in their entirety.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>2. Use License and Restrictions</h2>
            <p className="leading-relaxed">We grant you a limited, non-exclusive, non-transferable, and revocable license to access and use this Website for personal, non-commercial purposes only, subject to these Terms and Conditions.</p>
            <p className="leading-relaxed mt-3"><strong>You agree NOT to:</strong></p>
            <ul className="list-disc list-inside space-y-2 leading-relaxed mt-3">
              <li>Use the Website for any unlawful purpose or in violation of any applicable laws or regulations</li>
              <li>Attempt to gain unauthorized access to, disrupt, or damage the Website or its servers</li>
              <li>Use automated tools, bots, scrapers, or similar mechanisms to access or extract content from the Website without permission</li>
              <li>Reproduce, republish, distribute, or transmit any content from the Website without prior written consent</li>
              <li>Copy, modify, or create derivative works based on our content or design</li>
              <li>Engage in spam, phishing, or any form of harassment or abuse</li>
              <li>Reverse engineer, decompile, or attempt to discover the source code or technology underlying the Website</li>
              <li>Use the Website to advertise or promote competing products or services without authorization</li>
              <li>Interfere with or disrupt the Website&apos;s functionality or the experience of other users</li>
              <li>Violate any intellectual property rights or proprietary information</li>
            </ul>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>3. Content Disclaimer</h2>
            <p className="leading-relaxed">All content published on Mango People News, including articles, news reports, analysis, graphics, and multimedia, is provided for informational and educational purposes only.</p>
            <p className="leading-relaxed mt-3"><strong>We do NOT guarantee:</strong></p>
            <ul className="list-disc list-inside space-y-2 leading-relaxed mt-3">
              <li>Accuracy, completeness, or reliability of any information</li>
              <li>That content is free from errors, omissions, or inaccuracies</li>
              <li>Timeliness or currency of published information</li>
              <li>That content will meet your specific expectations or requirements</li>
            </ul>
            <p className="leading-relaxed mt-3"><strong>Important Disclaimers:</strong></p>
            <ul className="list-disc list-inside space-y-2 leading-relaxed mt-3">
              <li>Content may contain opinions, analysis, commentary, or perspectives from our team or third-party contributors</li>
              <li>Opinions expressed do not necessarily reflect the views of Mango People News or constitute investment, financial, or legal advice</li>
              <li>We are not responsible for opinions or statements made by contributors or guest writers</li>
              <li>You should not rely solely on our content for making any critical decisions, including financial, investment, legal, or healthcare decisions</li>
              <li>Before making important decisions, consult with qualified professionals such as financial advisors, lawyers, or medical practitioners</li>
              <li>Market data and financial information may be subject to delays or inaccuracies</li>
            </ul>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>4. Intellectual Property Rights</h2>
            <p className="leading-relaxed">All content on the Website, including but not limited to articles, news reports, photographs, graphics, logos, design elements, brand names, trademarks, source code, and software, is the exclusive property of Mango People News or our licensors and is protected by copyright and other intellectual property laws.</p>
            <p className="leading-relaxed mt-3"><strong>Limited Use:</strong> You may view and print articles for personal, non-commercial use only, provided you retain all copyright notices and proprietary notices. Any other use requires our explicit written permission.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>5. User Accounts and Registration</h2>
            <p className="leading-relaxed">If you create an account on our Website, you are responsible for providing accurate information, maintaining the confidentiality of your login credentials, and all activities that occur under your account.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>6. User-Generated Content</h2>
            <p className="leading-relaxed">If you submit, post, or publish any content on our Website (including comments, feedback, or contributions), you grant Mango People News a non-exclusive, royalty-free license to use, modify, publish, and distribute your content. You warrant that you own or have the rights to the content you submit.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>7. Third-Party Links and External Websites</h2>
            <p className="leading-relaxed">Our Website may contain hyperlinks to external websites and resources that are not owned, operated, or controlled by Mango People News. We do not endorse, control, or assume responsibility for external websites or their content.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>8. Advertisements and Sponsored Content</h2>
            <p className="leading-relaxed">Mango People News uses Google AdSense and other third-party advertising networks to display advertisements on our Website. We do not endorse or guarantee the accuracy of any advertisements.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>9. Newsletter Subscription</h2>
            <p className="leading-relaxed">By subscribing to our newsletter, you consent to receive periodic emails with news updates, articles, and promotional content. You can unsubscribe at any time by clicking the unsubscribe link in any email.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>10. Limitation of Liability</h2>
            <p className="leading-relaxed">TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, MANGO PEOPLE NEWS AND ITS OWNERS, OPERATORS, EMPLOYEES, AGENTS, AND AFFILIATES SHALL NOT BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING FROM YOUR USE OF THIS WEBSITE.</p>
            <p className="leading-relaxed mt-3"><strong>Use at Your Own Risk:</strong> You access the Website on an &quot;AS-IS&quot; and &quot;AS-AVAILABLE&quot; basis without warranties or guarantees of any kind.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>11. Indemnification</h2>
            <p className="leading-relaxed">You agree to indemnify, defend, and hold harmless Mango People News and its owners, operators, employees, agents, and affiliates from any and all claims arising from your use of the Website or your violation of these Terms.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>12. Website Availability and Maintenance</h2>
            <p className="leading-relaxed">We do not guarantee uninterrupted access or availability. The Website may experience temporary downtime for maintenance, updates, or repairs.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>13. Suspension and Termination</h2>
            <p className="leading-relaxed">We reserve the right to suspend or terminate your access to the Website at any time, with or without cause. Termination may be immediate without prior notice if you violate these Terms.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>14. Modifications to Terms and Conditions</h2>
            <p className="leading-relaxed">We may update, revise, or modify these Terms and Conditions at any time without prior notice. Changes will be effective immediately upon posting. Your continued use of the Website following the posting of revised Terms constitutes your acceptance of the changes.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>15. Governing Law and Jurisdiction</h2>
            <p className="leading-relaxed">These Terms and Conditions shall be governed by and construed in accordance with the laws of the Republic of India. Any legal action shall be brought exclusively in the courts located in India.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>16. Severability</h2>
            <p className="leading-relaxed">If any provision of these Terms and Conditions is found to be invalid, unlawful, or unenforceable, that provision shall be severed, and the remaining provisions shall continue in full force and effect.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>17. Entire Agreement</h2>
            <p className="leading-relaxed">These Terms and Conditions, together with our Privacy Policy, constitute the entire agreement between you and Mango People News regarding your use of the Website.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>18. Contact Information</h2>
            <p className="leading-relaxed">If you have questions regarding these Terms and Conditions, please contact us at:</p>
            <div className="mt-4 p-4 rounded-lg" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
              <p className="mb-2"><strong>Email:</strong> <a href="mailto:mangopeoplenews2026@gmail.com" style={{ color: "var(--accent)" }}>mangopeoplenews2026@gmail.com</a></p>
              <p className="mb-2"><strong>Website:</strong> <a href={siteUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent)" }}>{siteUrl.replace(/^https?:\/\//, "")}</a></p>
            </div>
          </section>

          <section className="mt-12 pt-8 border-t" style={{ borderColor: "var(--border)" }}>
            <p className="font-semibold" style={{ color: "var(--text-primary)" }}>ACKNOWLEDGMENT</p>
            <p className="leading-relaxed mt-3">By using Mango People News, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions.</p>
            <p className="text-sm mt-6" style={{ color: "var(--text-muted)" }}><strong>Last Updated:</strong> May 1, 2026</p>
          </section>
        </div>
      </div>
    </div>
  )
}
