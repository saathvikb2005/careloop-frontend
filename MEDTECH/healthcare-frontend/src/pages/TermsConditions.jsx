import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, AlertTriangle, CheckCircle, Shield, Scale, Users } from 'lucide-react';
import './PrivacyPolicy.css';

export default function TermsConditions() {
  return (
    <div className="legal-page">
      <div className="legal-container">
        <div className="legal-header">
          <FileText size={48} className="header-icon" />
          <h1>Terms and Conditions</h1>
          <p className="last-updated">Last Updated: December 10, 2025</p>
        </div>

        <div className="legal-content">
          <section className="legal-section">
            <div className="section-icon">
              <CheckCircle size={24} />
            </div>
            <h2>1. Acceptance of Terms</h2>
            <p>
              By accessing and using HealthCare Pro ("the Service"), you accept and agree to be bound by these Terms and Conditions. 
              If you do not agree to these terms, please do not use our services.
            </p>
          </section>

          <section className="legal-section">
            <div className="section-icon">
              <Users size={24} />
            </div>
            <h2>2. User Accounts</h2>
            <p>
              To use certain features of our Service, you must create an account. You agree to:
            </p>
            <ul>
              <li>Provide accurate, current, and complete information during registration</li>
              <li>Maintain and update your account information</li>
              <li>Keep your password secure and confidential</li>
              <li>Notify us immediately of any unauthorized access</li>
              <li>Accept responsibility for all activities under your account</li>
              <li>Not create accounts for fraudulent purposes</li>
            </ul>
          </section>

          <section className="legal-section">
            <div className="section-icon">
              <Shield size={24} />
            </div>
            <h2>3. Medical Disclaimer</h2>
            <p className="warning-text">
              <AlertTriangle size={18} />
              <strong>IMPORTANT:</strong> Our Service provides health information and facilitates healthcare appointments but 
              does NOT provide medical advice, diagnosis, or treatment.
            </p>
            <ul>
              <li>AI-powered symptom checker is for informational purposes only</li>
              <li>Always consult qualified healthcare professionals for medical advice</li>
              <li>Do not disregard professional medical advice based on our Service</li>
              <li>In case of medical emergency, call emergency services immediately</li>
              <li>We are not liable for any medical decisions made using our Service</li>
            </ul>
          </section>

          <section className="legal-section">
            <div className="section-icon">
              <FileText size={24} />
            </div>
            <h2>4. User Responsibilities</h2>
            <p>
              As a user of our Service, you agree to:
            </p>
            <ul>
              <li>Provide truthful and accurate health information</li>
              <li>Use the Service for lawful purposes only</li>
              <li>Respect the privacy and rights of other users</li>
              <li>Not upload malicious code, viruses, or harmful content</li>
              <li>Not attempt to gain unauthorized access to our systems</li>
              <li>Not use the Service to harass, abuse, or harm others</li>
              <li>Not impersonate others or misrepresent your identity</li>
              <li>Comply with all applicable laws and regulations</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>5. Healthcare Provider Terms</h2>
            <p>
              If you register as a healthcare provider, you additionally agree to:
            </p>
            <ul>
              <li>Maintain valid medical licenses and certifications</li>
              <li>Provide accurate professional credentials</li>
              <li>Comply with HIPAA and other healthcare regulations</li>
              <li>Maintain professional standards of care</li>
              <li>Keep patient information confidential</li>
              <li>Respond to patient inquiries in a timely manner</li>
              <li>Update your availability and schedule accurately</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>6. Intellectual Property</h2>
            <p>
              All content, features, and functionality of our Service are owned by HealthCare Pro and protected by copyright, 
              trademark, and other intellectual property laws. You agree not to:
            </p>
            <ul>
              <li>Copy, modify, or distribute our content without permission</li>
              <li>Reverse engineer or decompile our software</li>
              <li>Remove copyright or proprietary notices</li>
              <li>Use our trademarks without authorization</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>7. Payment and Fees</h2>
            <p>
              Certain features of our Service may require payment:
            </p>
            <ul>
              <li>Consultation fees are set by individual healthcare providers</li>
              <li>Platform service fees may apply to certain transactions</li>
              <li>All fees are clearly displayed before you commit to payment</li>
              <li>Refund policies are subject to provider and platform terms</li>
              <li>You authorize us to charge your payment method for applicable fees</li>
              <li>Failed payments may result in service interruption</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>8. Cancellations and Refunds</h2>
            <p>
              Appointment cancellation and refund policies:
            </p>
            <ul>
              <li>Cancellations must be made at least 24 hours in advance</li>
              <li>Late cancellations may incur fees</li>
              <li>No-shows may be charged the full consultation fee</li>
              <li>Refunds are processed according to provider policies</li>
              <li>Platform fees are generally non-refundable</li>
            </ul>
          </section>

          <section className="legal-section">
            <div className="section-icon">
              <Scale size={24} />
            </div>
            <h2>9. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by law:
            </p>
            <ul>
              <li>We provide the Service "as is" without warranties of any kind</li>
              <li>We are not liable for any medical outcomes or decisions</li>
              <li>We are not responsible for third-party content or services</li>
              <li>Our total liability is limited to fees paid in the last 12 months</li>
              <li>We are not liable for indirect, incidental, or consequential damages</li>
              <li>Some jurisdictions do not allow liability limitations</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>10. Indemnification</h2>
            <p>
              You agree to indemnify and hold harmless HealthCare Pro and its affiliates from any claims, damages, losses, or 
              expenses arising from:
            </p>
            <ul>
              <li>Your use of the Service</li>
              <li>Your violation of these Terms</li>
              <li>Your violation of any third-party rights</li>
              <li>Any false or misleading information you provide</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>11. Privacy and Data Protection</h2>
            <p>
              Your use of the Service is also governed by our Privacy Policy. We are committed to protecting your health 
              information in compliance with HIPAA and other applicable privacy laws. Please review our 
              <Link to="/privacy" className="inline-link"> Privacy Policy</Link> for detailed information.
            </p>
          </section>

          <section className="legal-section">
            <h2>12. Termination</h2>
            <p>
              We reserve the right to suspend or terminate your account:
            </p>
            <ul>
              <li>If you violate these Terms and Conditions</li>
              <li>If your account is used for fraudulent purposes</li>
              <li>If required by law or regulatory authorities</li>
              <li>At our discretion with or without notice</li>
            </ul>
            <p>
              You may terminate your account at any time by contacting support. Termination does not relieve you of obligations 
              incurred before termination.
            </p>
          </section>

          <section className="legal-section">
            <h2>13. Dispute Resolution</h2>
            <p>
              Any disputes arising from these Terms shall be resolved through:
            </p>
            <ul>
              <li>Good faith negotiation between the parties</li>
              <li>Binding arbitration if negotiation fails</li>
              <li>Arbitration conducted under AAA rules</li>
              <li>Venue in the State of California, USA</li>
              <li>Governing law: California state law</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>14. Changes to Terms</h2>
            <p>
              We may modify these Terms at any time. We will notify you of material changes by:
            </p>
            <ul>
              <li>Posting the updated Terms on our website</li>
              <li>Updating the "Last Updated" date</li>
              <li>Sending email notification for significant changes</li>
            </ul>
            <p>
              Your continued use of the Service after changes constitutes acceptance of the modified Terms.
            </p>
          </section>

          <section className="legal-section">
            <h2>15. Severability</h2>
            <p>
              If any provision of these Terms is found to be invalid or unenforceable, the remaining provisions shall remain 
              in full force and effect. The invalid provision shall be modified to the minimum extent necessary to make it valid.
            </p>
          </section>

          <section className="legal-section contact-section">
            <h2>16. Contact Information</h2>
            <p>
              For questions about these Terms and Conditions, please contact us:
            </p>
            <div className="contact-info">
              <p><strong>Email:</strong> legal@healthease.in</p>
              <p><strong>Phone:</strong> +91-1800-123-4567</p>
              <p><strong>Address:</strong> 123 Healthcare Avenue, Medical District, CA 90210</p>
            </div>
          </section>

          <section className="legal-section acknowledgment">
            <h2>17. Acknowledgment</h2>
            <p>
              <strong>BY USING OUR SERVICE, YOU ACKNOWLEDGE THAT YOU HAVE READ, UNDERSTOOD, AND AGREE TO BE BOUND BY 
              THESE TERMS AND CONDITIONS.</strong>
            </p>
          </section>
        </div>

        <div className="legal-footer">
          <Link to="/signup" className="back-link">← Back to Sign Up</Link>
          <Link to="/privacy" className="related-link">View Privacy Policy</Link>
        </div>
      </div>
    </div>
  );
}
