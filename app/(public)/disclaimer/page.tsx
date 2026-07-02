import type { Metadata } from "next"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "All content on Mango People News is for informational purposes only. No investment, financial, legal, or tax advice.",
  robots: { index: false },
  alternates: {
    canonical: '/disclaimer',
    languages: buildHreflang('/disclaimer', siteUrl),
  },
}

export default function DisclaimerPage() {
  const siteUrl = getSiteUrl()
  return (
    <div style={{ background: "var(--bg)" }} className="py-12 md:py-16">
      <div className="page-container max-w-4xl">
        <div className="mb-12">
          <h1 className="font-display font-black mb-3"
            style={{ fontSize: "clamp(28px, 5vw, 42px)", color: "var(--text-primary)" }}>
            Disclaimer
          </h1>
          <p className="text-base" style={{ color: "var(--text-secondary)" }}>
            <strong>Effective Date:</strong> May 1, 2026
          </p>
          <p className="text-base mt-2" style={{ color: "var(--text-secondary)" }}>
            Last Updated: May 1, 2026
          </p>
        </div>

        <div className="prose prose-invert max-w-none space-y-8" style={{ color: "var(--text-secondary)" }}>
          <div className="p-6 rounded-lg border-2" style={{ background: "var(--breaking-bg)", borderColor: "var(--breaking)" }}>
            <p style={{ color: "var(--breaking)", fontWeight: "bold" }}>⚠️ IMPORTANT NOTICE</p>
            <p className="leading-relaxed mt-3" style={{ color: "var(--breaking)" }}>
              This disclaimer is essential. Please read it carefully before using Mango People News. By accessing this Website, you acknowledge that you have read, understood, and agree to all disclaimers outlined below.
            </p>
          </div>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>1. General Disclaimer</h2>
            <p className="leading-relaxed">Mango People News (&quot;Website,&quot; &quot;we,&quot; &quot;us&quot;) provides informational and educational content about business, markets, economy, and financial topics. All content is provided on an &quot;AS-IS&quot; and &quot;AS-AVAILABLE&quot; basis without representations or warranties of any kind.</p>
            <p className="leading-relaxed mt-3"><strong>IMPORTANT:</strong> The information, news, analysis, and commentary on this Website are provided for informational purposes only and do not constitute investment advice, financial advice, legal advice, or professional recommendations of any kind.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>2. No Professional Advice</h2>
            <p className="leading-relaxed">Nothing on this Website should be construed as, or relied upon as, professional advice of any kind, including but not limited to investment advice, financial advice, legal advice, tax advice, or medical advice. Before making any significant financial, investment, or legal decisions, consult with qualified professionals.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>3. Content Accuracy and Reliability</h2>
            <p className="leading-relaxed">While we strive to provide accurate and timely information, we make no representations or warranties regarding the accuracy, completeness, or reliability of any information. Market data and financial information may be subject to delays, errors, or inaccuracies.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>4. Opinion and Commentary</h2>
            <p className="leading-relaxed">Articles, analysis, and commentary on this Website may contain opinions, forecasts, predictions, or forward-looking statements. These represent the views of our writers and contributors and should not be considered as factual statements, professional recommendations, or guarantees.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>5. Investment and Market Risk Disclaimer</h2>
            <p className="leading-relaxed"><strong>IMPORTANT RISK WARNING:</strong> Investing in stocks, mutual funds, cryptocurrencies, commodities, or other securities involves substantial risk of loss. Past performance does not guarantee future results. Before making any investment decisions, conduct thorough research and consult with a qualified financial advisor.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>6. Third-Party Content and Sources</h2>
            <p className="leading-relaxed">We may publish content that includes information from third-party news sources, quotes from external sources, data from government agencies or financial institutions, and user-generated content. We are not responsible for the accuracy of third-party information.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>7. No Guarantee of Website Availability</h2>
            <p className="leading-relaxed">We do not guarantee uninterrupted access or availability of the Website. The Website may experience temporary downtime, technical errors, or service interruptions. We are not liable for any damages resulting from Website unavailability.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>8. User Responsibility</h2>
            <p className="leading-relaxed">By using this Website, you acknowledge that you are using it at your own risk and assume full responsibility for any decisions you make based on Website content. You are solely responsible for evaluating the accuracy and reliability of information.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>9. Currency Exchange and International Content</h2>
            <p className="leading-relaxed">If you access this Website from outside India, currency exchange rates may fluctuate, tax implications may vary, and regulatory requirements may differ. We recommend consulting with local professionals regarding compliance in your jurisdiction.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>10. Limitation of Liability</h2>
            <p className="leading-relaxed"><strong>TO THE FULLEST EXTENT PERMITTED BY LAW:</strong> We shall not be liable for any direct, indirect, incidental, special, consequential, or punitive damages, including but not limited to financial losses, loss of profits, trading losses, or investment losses arising from your use of this Website.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>11. No Guarantee of Returns or Profits</h2>
            <p className="leading-relaxed">We do not guarantee any specific returns on investment, profits from following any advice, or prevention of financial losses. Investment results depend on many factors including market conditions, timing, and individual circumstances.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>12. Regulatory and Legal Compliance</h2>
            <p className="leading-relaxed">This Website is provided for informational purposes only and does not constitute an offer to sell or a solicitation to buy any securities, financial products, or investment services. We are not registered as a financial advisor, investment advisor, broker-dealer, or securities firm.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>13. Market Data Disclaimer</h2>
            <p className="leading-relaxed">All market data, quotes, and prices displayed on this Website are subject to change without notice, potentially delayed or inaccurate, and provided by third-party data providers. For real-time, accurate market data, please consult official stock exchange websites.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>14. No Affiliation with Companies Mentioned</h2>
            <p className="leading-relaxed">Mango People News is an independent news and information publication. We are not affiliated with, endorsed by, or associated with any companies, corporations, or individuals mentioned in our content, unless explicitly stated.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>15. Newsletter Subscriber Disclaimer</h2>
            <p className="leading-relaxed">If you subscribe to our newsletter, you understand that newsletter content is for informational purposes only and does not constitute investment or financial advice. We are not responsible for any losses or damages from newsletter content.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>16. Updates to Disclaimer</h2>
            <p className="leading-relaxed">We reserve the right to update, modify, or change this Disclaimer at any time without prior notice. Changes are effective immediately upon posting to the Website. We recommend reviewing this Disclaimer regularly.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>17. Acknowledgment</h2>
            <p className="leading-relaxed"><strong>By using Mango People News, you acknowledge that:</strong> You have read and understood this Disclaimer in its entirety, understand the risks associated with investing, are using the Website at your own risk, and will not hold Mango People News liable for any consequences.</p>
          </section>

          <section>
            <h2 className="font-bold text-2xl mb-4" style={{ color: "var(--text-primary)" }}>18. Contact Us</h2>
            <p className="leading-relaxed">If you have questions about this Disclaimer, please contact us at:</p>
            <div className="mt-4 p-4 rounded-lg" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
              <p className="mb-2"><strong>Email:</strong> <a href="mailto:mangopeoplenews2026@gmail.com" style={{ color: "var(--accent)" }}>mangopeoplenews2026@gmail.com</a></p>
              <p className="mb-2"><strong>Website:</strong> <a href={siteUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent)" }}>{siteUrl.replace(/^https?:\/\//, "")}</a></p>
            </div>
          </section>

          <section className="mt-12 pt-8 border-t" style={{ borderColor: "var(--border)" }}>
            <div className="p-6 rounded-lg" style={{ background: "var(--accent-light)", borderLeft: "4px solid var(--accent)" }}>
              <p style={{ color: "var(--accent-text)", fontWeight: "bold" }}>🔔 FINAL NOTE</p>
              <p className="leading-relaxed mt-3" style={{ color: "var(--accent-text)" }}>
                This Disclaimer is provided for your protection and our legal compliance. We take our responsibility to our users seriously and strive to provide accurate, helpful information. However, always remember to think critically, conduct your own research, and consult with qualified professionals before making any important decisions.
              </p>
            </div>
            <p className="text-sm mt-6" style={{ color: "var(--text-muted)" }}><strong>Last Updated:</strong> May 1, 2026</p>
          </section>
        </div>
      </div>
    </div>
  )
}
