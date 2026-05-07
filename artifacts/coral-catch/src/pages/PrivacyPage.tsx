export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary text-primary-foreground py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Privacy Policy</h1>
          <p className="text-primary-foreground/70 mt-2">Last updated: May 2025</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 prose prose-slate max-w-none">
        <div className="space-y-8 text-foreground">
          <section>
            <h2 className="text-xl font-bold text-foreground border-b border-border pb-2 mb-4">1. Introduction</h2>
            <p className="text-muted-foreground leading-relaxed">
              Coral Catch ("we", "us", "our") is committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, and safeguard your information when you visit our website and make purchases from us.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground border-b border-border pb-2 mb-4">2. Information We Collect</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">We collect the following personal information when you create an account or place an order:</p>
            <ul className="text-muted-foreground space-y-2 list-disc list-inside">
              <li>Full name</li>
              <li>Email address</li>
              <li>Mobile phone number</li>
              <li>Delivery address (street, city, state, pincode)</li>
              <li>Order history and preferences</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground border-b border-border pb-2 mb-4">3. How We Use Your Information</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">Your personal information is used exclusively for:</p>
            <ul className="text-muted-foreground space-y-2 list-disc list-inside">
              <li>Processing and fulfilling your orders</li>
              <li>Sending order status updates and delivery notifications</li>
              <li>Responding to your customer service inquiries</li>
              <li>Managing return and exchange requests</li>
              <li>Improving our website and services</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground border-b border-border pb-2 mb-4">4. Data Sharing</h2>
            <p className="text-muted-foreground leading-relaxed">
              <strong className="text-foreground">We do not sell, trade, or share your personal information with any third parties</strong> for marketing purposes. Your information may only be shared with delivery partners to the extent necessary to complete your order (i.e., your delivery address).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground border-b border-border pb-2 mb-4">5. Data Security</h2>
            <p className="text-muted-foreground leading-relaxed">
              We implement industry-standard security measures to protect your personal information. Your password is stored securely and never in plain text. We use secure session management to keep your account safe.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground border-b border-border pb-2 mb-4">6. Cookies</h2>
            <p className="text-muted-foreground leading-relaxed">
              We use session cookies to keep you logged in and to maintain your cart. These cookies are essential for the website to function and do not track your browsing activity on other websites.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground border-b border-border pb-2 mb-4">7. Your Rights</h2>
            <p className="text-muted-foreground leading-relaxed">You have the right to:</p>
            <ul className="text-muted-foreground space-y-2 list-disc list-inside mt-3">
              <li>Access your personal information</li>
              <li>Request correction of inaccurate data</li>
              <li>Request deletion of your account and associated data</li>
              <li>Opt out of any optional communications</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-3">
              To exercise any of these rights, please contact us at support@coralcatch.in.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground border-b border-border pb-2 mb-4">8. Children's Privacy</h2>
            <p className="text-muted-foreground leading-relaxed">
              Our website is not directed to children under the age of 13. We do not knowingly collect personal information from children.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground border-b border-border pb-2 mb-4">9. Contact Us</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you have any questions or concerns about this Privacy Policy, please contact us at:
            </p>
            <p className="text-muted-foreground mt-3">
              <strong className="text-foreground">Email:</strong> support@coralcatch.in<br />
              <strong className="text-foreground">Business:</strong> Coral Catch — Premium Fish Food
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
