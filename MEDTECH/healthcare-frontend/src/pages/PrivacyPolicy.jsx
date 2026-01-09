import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Lock, Eye, Database, UserCheck, AlertCircle } from 'lucide-react';
import './PrivacyPolicy.css';

export default function PrivacyPolicy() {
  return (
    <div className="legal-page">
      <div className="legal-container">
        <div className="legal-header">
          <Shield size={48} className="header-icon" />
          <h1>Privacy Policy</h1>
          <p className="last-updated">Last Updated: December 10, 2025</p>
        </div>

        <div className="legal-content">
          <section className="legal-section">
            <div className="section-icon">
              <Eye size={24} />
            </div>
            <h2>1. Information We Collect</h2>
            <p>
              We collect information that you provide directly to us, including:
            </p>
            <ul>
              <li><strong>Personal Information:</strong> Name, email address, phone number, date of birth</li>
              <li><strong>Health Information:</strong> Medical history, symptoms, prescriptions, appointments</li>
              <li><strong>Account Information:</strong> Username, password (encrypted), profile settings</li>
              <li><strong>Usage Data:</strong> How you interact with our platform, features used, timestamps</li>
            </ul>
          </section>

          <section className="legal-section">
            <div className="section-icon">
              <Database size={24} />
            </div>
            <h2>2. How We Use Your Information</h2>
            <p>
              We use the collected information for the following purposes:
            </p>
            <ul>
              <li>To provide, maintain, and improve our healthcare services</li>
              <li>To facilitate appointments between patients and healthcare providers</li>
              <li>To send you important notifications about your healthcare</li>
              <li>To analyze symptoms and provide AI-powered health insights</li>
              <li>To comply with legal obligations and protect our users</li>
              <li>To detect and prevent fraud, abuse, and security incidents</li>
            </ul>
          </section>

          <section className="legal-section">
            <div className="section-icon">
              <Lock size={24} />
            </div>
            <h2>3. Data Security</h2>
            <p>
              We implement robust security measures to protect your information:
            </p>
            <ul>
              <li>End-to-end encryption for sensitive health data</li>
              <li>Secure HTTPS connections for all data transmission</li>
              <li>Regular security audits and penetration testing</li>
              <li>Access controls and authentication mechanisms</li>
              <li>HIPAA-compliant data storage and handling practices</li>
              <li>Encrypted backups with geo-redundancy</li>
            </ul>
          </section>

          <section className="legal-section">
            <div className="section-icon">
              <UserCheck size={24} />
            </div>
            <h2>4. Information Sharing</h2>
            <p>
              We do not sell your personal information. We may share your information only in the following circumstances:
            </p>
            <ul>
              <li><strong>Healthcare Providers:</strong> With doctors and medical professionals you choose to consult</li>
              <li><strong>Service Providers:</strong> With trusted third-party vendors who help us operate our platform</li>
              <li><strong>Legal Requirements:</strong> When required by law or to protect rights and safety</li>
              <li><strong>With Your Consent:</strong> When you explicitly authorize us to share your information</li>
            </ul>
          </section>

          <section className="legal-section">
            <div className="section-icon">
              <Shield size={24} />
            </div>
            <h2>5. Your Rights</h2>
            <p>
              You have the following rights regarding your personal information:
            </p>
            <ul>
              <li><strong>Access:</strong> Request a copy of your personal data</li>
              <li><strong>Correction:</strong> Update or correct inaccurate information</li>
              <li><strong>Deletion:</strong> Request deletion of your personal data</li>
              <li><strong>Portability:</strong> Request transfer of your data to another service</li>
              <li><strong>Opt-out:</strong> Unsubscribe from marketing communications</li>
              <li><strong>Restrict Processing:</strong> Limit how we use your information</li>
            </ul>
          </section>

          <section className="legal-section">
            <div className="section-icon">
              <AlertCircle size={24} />
            </div>
            <h2>6. Cookies and Tracking</h2>
            <p>
              We use cookies and similar tracking technologies to:
            </p>
            <ul>
              <li>Remember your preferences and settings</li>
              <li>Analyze site traffic and usage patterns</li>
              <li>Personalize your experience on our platform</li>
              <li>Ensure security and prevent fraud</li>
            </ul>
            <p>
              You can control cookies through your browser settings.
            </p>
          </section>

          <section className="legal-section">
            <h2>7. Data Retention</h2>
            <p>
              We retain your personal information for as long as necessary to provide our services and comply with legal obligations. 
              Health records are maintained according to HIPAA requirements (minimum 6 years). You may request deletion of your account 
              at any time, subject to legal retention requirements.
            </p>
          </section>

          <section className="legal-section">
            <h2>8. Children's Privacy</h2>
            <p>
              Our services are not intended for children under 13 years of age. We do not knowingly collect personal information from 
              children under 13. If you believe we have collected information from a child under 13, please contact us immediately.
            </p>
          </section>

          <section className="legal-section">
            <h2>9. International Data Transfers</h2>
            <p>
              Your information may be transferred to and processed in countries other than your own. We ensure appropriate safeguards 
              are in place to protect your information in accordance with this Privacy Policy and applicable laws.
            </p>
          </section>

          <section className="legal-section">
            <h2>10. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new 
              Privacy Policy on this page and updating the "Last Updated" date. Your continued use of our services after such 
              changes constitutes acceptance of the updated policy.
            </p>
          </section>

          <section className="legal-section contact-section">
            <h2>11. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy or our data practices, please contact us:
            </p>
            <div className="contact-info">
              <p><strong>Email:</strong> privacy@healthease.in</p>
              <p><strong>Phone:</strong> +91-1800-123-4567</p>
              <p><strong>Address:</strong> 123 Healthcare Avenue, Medical District, CA 90210</p>
            </div>
          </section>
        </div>

        <div className="legal-footer">
          <Link to="/signup" className="back-link">← Back to Sign Up</Link>
          <Link to="/terms" className="related-link">View Terms and Conditions</Link>
        </div>
      </div>
    </div>
  );
}
