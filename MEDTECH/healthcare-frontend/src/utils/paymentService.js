/**
 * Advanced Payment Integration Service
 * Comprehensive payment processing with Stripe integration, invoice management,
 * subscription handling, refunds, and automated billing for healthcare consultations
 */

// Mock Stripe configuration - Replace with actual Stripe keys in production
const STRIPE_CONFIG = {
  publishableKey: 'pk_test_...',
  secretKey: 'sk_test_...',
  webhookSecret: 'whsec_...'
};

// Payment types and pricing
const PAYMENT_TYPES = {
  CONSULTATION: 'consultation',
  PRESCRIPTION: 'prescription',
  LAB_TEST: 'lab_test',
  SUBSCRIPTION: 'subscription',
  INSURANCE_CLAIM: 'insurance_claim',
  EMERGENCY: 'emergency',
  FOLLOW_UP: 'follow_up'
};

const PRICING_PLANS = {
  basic_consultation: { amount: 5000, currency: 'usd', name: 'Basic Consultation' },
  specialist_consultation: { amount: 15000, currency: 'usd', name: 'Specialist Consultation' },
  emergency_consultation: { amount: 25000, currency: 'usd', name: 'Emergency Consultation' },
  monthly_premium: { amount: 2999, currency: 'usd', name: 'Monthly Premium Plan' },
  annual_premium: { amount: 29999, currency: 'usd', name: 'Annual Premium Plan' },
  lab_test_basic: { amount: 7500, currency: 'usd', name: 'Basic Lab Test Package' },
  prescription_delivery: { amount: 500, currency: 'usd', name: 'Prescription Delivery Fee' }
};

class PaymentService {
  constructor() {
    this.initializeStripe();
    this.paymentHistory = new Map();
    this.invoices = new Map();
    this.subscriptions = new Map();
    this.refunds = new Map();
    this.paymentMethods = new Map();
    this.setupEventHandlers();
  }

  // Initialize Stripe (mock implementation)
  async initializeStripe() {
    try {
      // In production, use: stripe = Stripe(STRIPE_CONFIG.publishableKey);
      this.stripe = {
        // Mock Stripe object
        elements: () => ({
          create: (type, options) => ({
            mount: (selector) => console.log(`Mounted ${type} to ${selector}`),
            on: (event, handler) => console.log(`Added ${event} handler`),
            update: (options) => console.log('Updated element'),
            destroy: () => console.log('Destroyed element')
          })
        }),
        createToken: async () => ({ token: { id: 'tok_' + Math.random().toString(36).substr(2, 9) } }),
        createPaymentMethod: async () => ({ 
          paymentMethod: { 
            id: 'pm_' + Math.random().toString(36).substr(2, 9),
            type: 'card',
            card: { brand: 'visa', last4: '4242' }
          } 
        }),
        confirmCardPayment: async () => ({ 
          paymentIntent: { 
            id: 'pi_' + Math.random().toString(36).substr(2, 9),
            status: 'succeeded'
          } 
        })
      };

      console.log('Stripe initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize Stripe:', error);
      throw new Error('Payment system initialization failed');
    }
  }

  // Create payment intent for consultation
  async createPaymentIntent(paymentData) {
    try {
      const {
        amount,
        currency = 'usd',
        paymentType,
        patientId,
        doctorId,
        appointmentId,
        description,
        metadata = {}
      } = paymentData;

      // Validate required fields
      if (!amount || !paymentType || !patientId) {
        throw new Error('Missing required payment data');
      }

      // Create payment intent ID
      const paymentIntentId = 'pi_' + Math.random().toString(36).substr(2, 9);

      // Calculate fees and taxes
      const fees = this.calculateFees(amount, paymentType);
      const totalAmount = amount + fees.platformFee + fees.processingFee + fees.tax;

      const paymentIntent = {
        id: paymentIntentId,
        amount: totalAmount,
        currency,
        status: 'requires_payment_method',
        paymentType,
        patientId,
        doctorId,
        appointmentId,
        description,
        fees,
        metadata: {
          ...metadata,
          created_by: 'healthcare_platform',
          payment_category: paymentType
        },
        created: Date.now(),
        updated: Date.now()
      };

      // Store payment intent
      this.paymentHistory.set(paymentIntentId, paymentIntent);

      // Generate invoice
      const invoice = await this.generateInvoice(paymentIntent);
      
      console.log('Payment intent created:', paymentIntentId);
      return {
        success: true,
        paymentIntent,
        invoice,
        clientSecret: `${paymentIntentId}_secret_${Math.random().toString(36).substr(2, 9)}`
      };
    } catch (error) {
      console.error('Failed to create payment intent:', error);
      throw new Error(`Payment intent creation failed: ${error.message}`);
    }
  }

  // Process payment with Stripe
  async processPayment(paymentData) {
    try {
      const {
        paymentIntentId,
        paymentMethodId,
        billingDetails,
        savePaymentMethod = false
      } = paymentData;

      const paymentIntent = this.paymentHistory.get(paymentIntentId);
      if (!paymentIntent) {
        throw new Error('Payment intent not found');
      }

      // Simulate payment processing
      const processingResult = await this.simulatePaymentProcessing(paymentIntent, paymentMethodId);

      if (processingResult.success) {
        // Update payment status
        paymentIntent.status = 'succeeded';
        paymentIntent.paymentMethodId = paymentMethodId;
        paymentIntent.billingDetails = billingDetails;
        paymentIntent.processedAt = Date.now();
        paymentIntent.updated = Date.now();

        // Save payment method if requested
        if (savePaymentMethod) {
          await this.savePaymentMethod(paymentIntent.patientId, paymentMethodId, billingDetails);
        }

        // Update invoice status
        const invoice = this.findInvoiceByPaymentIntent(paymentIntentId);
        if (invoice) {
          invoice.status = 'paid';
          invoice.paidAt = Date.now();
        }

        // Trigger post-payment actions
        await this.handlePostPaymentActions(paymentIntent);

        return {
          success: true,
          paymentIntent,
          transactionId: processingResult.transactionId,
          receipt: processingResult.receipt
        };
      } else {
        paymentIntent.status = 'failed';
        paymentIntent.failureReason = processingResult.error;
        paymentIntent.updated = Date.now();

        throw new Error(processingResult.error);
      }
    } catch (error) {
      console.error('Payment processing failed:', error);
      throw new Error(`Payment failed: ${error.message}`);
    }
  }

  // Calculate platform and processing fees
  calculateFees(amount, paymentType) {
    const baseAmount = amount;
    
    // Platform fee (2.5% for consultations, 1.5% for prescriptions)
    let platformFeeRate = 0.025;
    if (paymentType === PAYMENT_TYPES.PRESCRIPTION) {
      platformFeeRate = 0.015;
    } else if (paymentType === PAYMENT_TYPES.EMERGENCY) {
      platformFeeRate = 0.035;
    }

    // Stripe processing fee (2.9% + $0.30)
    const processingFeeRate = 0.029;
    const processingFixedFee = 30; // cents

    const platformFee = Math.round(baseAmount * platformFeeRate);
    const processingFee = Math.round(baseAmount * processingFeeRate) + processingFixedFee;
    
    // Tax (varies by location - mock 8.5%)
    const taxRate = 0.085;
    const tax = Math.round((baseAmount + platformFee) * taxRate);

    return {
      platformFee,
      processingFee,
      tax,
      subtotal: baseAmount,
      total: baseAmount + platformFee + processingFee + tax
    };
  }

  // Generate detailed invoice
  async generateInvoice(paymentIntent) {
    try {
      const invoiceId = 'inv_' + Math.random().toString(36).substr(2, 9);
      
      const invoice = {
        id: invoiceId,
        number: `INV-${Date.now()}`,
        paymentIntentId: paymentIntent.id,
        patientId: paymentIntent.patientId,
        doctorId: paymentIntent.doctorId,
        appointmentId: paymentIntent.appointmentId,
        status: 'pending',
        
        // Invoice details
        issueDate: new Date().toISOString(),
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
        
        // Amounts
        subtotal: paymentIntent.amount - paymentIntent.fees.platformFee - paymentIntent.fees.processingFee - paymentIntent.fees.tax,
        platformFee: paymentIntent.fees.platformFee,
        processingFee: paymentIntent.fees.processingFee,
        tax: paymentIntent.fees.tax,
        total: paymentIntent.amount,
        
        // Line items
        lineItems: [
          {
            description: paymentIntent.description || 'Healthcare Service',
            quantity: 1,
            unitPrice: paymentIntent.amount - paymentIntent.fees.platformFee - paymentIntent.fees.processingFee - paymentIntent.fees.tax,
            total: paymentIntent.amount - paymentIntent.fees.platformFee - paymentIntent.fees.processingFee - paymentIntent.fees.tax
          }
        ],
        
        // Metadata
        metadata: paymentIntent.metadata,
        created: Date.now(),
        updated: Date.now()
      };

      // Store invoice
      this.invoices.set(invoiceId, invoice);
      
      console.log('Invoice generated:', invoiceId);
      return invoice;
    } catch (error) {
      console.error('Invoice generation failed:', error);
      throw new Error(`Failed to generate invoice: ${error.message}`);
    }
  }

  // Manage subscriptions for premium plans
  async createSubscription(subscriptionData) {
    try {
      const {
        patientId,
        planId,
        paymentMethodId,
        billingCycle = 'monthly',
        startDate = new Date()
      } = subscriptionData;

      const subscriptionId = 'sub_' + Math.random().toString(36).substr(2, 9);
      const plan = PRICING_PLANS[planId];

      if (!plan) {
        throw new Error('Invalid subscription plan');
      }

      const subscription = {
        id: subscriptionId,
        patientId,
        planId,
        paymentMethodId,
        status: 'active',
        
        // Plan details
        plan: {
          ...plan,
          billingCycle
        },
        
        // Billing
        currentPeriodStart: startDate,
        currentPeriodEnd: this.calculateNextBillingDate(startDate, billingCycle),
        nextBillingDate: this.calculateNextBillingDate(startDate, billingCycle),
        
        // Usage tracking
        usage: {
          consultationsUsed: 0,
          consultationsIncluded: this.getIncludedConsultations(planId),
          additionalCharges: 0
        },
        
        // Metadata
        created: Date.now(),
        updated: Date.now()
      };

      this.subscriptions.set(subscriptionId, subscription);
      
      // Process initial payment
      const initialPayment = await this.processSubscriptionPayment(subscription);
      
      console.log('Subscription created:', subscriptionId);
      return {
        success: true,
        subscription,
        initialPayment
      };
    } catch (error) {
      console.error('Subscription creation failed:', error);
      throw new Error(`Failed to create subscription: ${error.message}`);
    }
  }

  // Handle refunds and cancellations
  async processRefund(refundData) {
    try {
      const {
        paymentIntentId,
        amount,
        reason = 'requested_by_customer',
        metadata = {}
      } = refundData;

      const paymentIntent = this.paymentHistory.get(paymentIntentId);
      if (!paymentIntent) {
        throw new Error('Payment not found');
      }

      if (paymentIntent.status !== 'succeeded') {
        throw new Error('Cannot refund unsuccessful payment');
      }

      const refundId = 'ref_' + Math.random().toString(36).substr(2, 9);
      const refundAmount = amount || paymentIntent.amount;

      // Calculate refund fees
      const refundFees = this.calculateRefundFees(refundAmount, reason);

      const refund = {
        id: refundId,
        paymentIntentId,
        amount: refundAmount,
        fees: refundFees,
        netRefund: refundAmount - refundFees.processingFee,
        reason,
        status: 'succeeded',
        metadata,
        created: Date.now()
      };

      // Process refund (mock)
      await this.processRefundTransaction(refund);

      // Update payment intent
      paymentIntent.refunded = true;
      paymentIntent.refundedAmount = refundAmount;
      paymentIntent.updated = Date.now();

      // Update invoice
      const invoice = this.findInvoiceByPaymentIntent(paymentIntentId);
      if (invoice) {
        invoice.status = 'refunded';
        invoice.refundedAt = Date.now();
      }

      this.refunds.set(refundId, refund);
      
      console.log('Refund processed:', refundId);
      return {
        success: true,
        refund,
        estimatedArrival: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) // 5-10 business days
      };
    } catch (error) {
      console.error('Refund processing failed:', error);
      throw new Error(`Refund failed: ${error.message}`);
    }
  }

  // Payment method management
  async savePaymentMethod(patientId, paymentMethodId, billingDetails) {
    try {
      const saved = {
        id: paymentMethodId,
        patientId,
        type: 'card',
        card: {
          brand: 'visa', // Mock data
          last4: '4242',
          expMonth: 12,
          expYear: 2025
        },
        billingDetails,
        isDefault: false,
        created: Date.now()
      };

      if (!this.paymentMethods.has(patientId)) {
        this.paymentMethods.set(patientId, []);
      }

      const patientMethods = this.paymentMethods.get(patientId);
      
      // Set as default if it's the first method
      if (patientMethods.length === 0) {
        saved.isDefault = true;
      }

      patientMethods.push(saved);
      
      console.log('Payment method saved for patient:', patientId);
      return saved;
    } catch (error) {
      console.error('Failed to save payment method:', error);
      throw new Error(`Failed to save payment method: ${error.message}`);
    }
  }

  // Get payment history for patient or doctor
  getPaymentHistory(userId, userType = 'patient', filters = {}) {
    try {
      const { startDate, endDate, status, paymentType, limit = 50 } = filters;
      
      let payments = Array.from(this.paymentHistory.values());

      // Filter by user
      if (userType === 'patient') {
        payments = payments.filter(p => p.patientId === userId);
      } else if (userType === 'doctor') {
        payments = payments.filter(p => p.doctorId === userId);
      }

      // Apply filters
      if (startDate) {
        payments = payments.filter(p => p.created >= new Date(startDate).getTime());
      }
      if (endDate) {
        payments = payments.filter(p => p.created <= new Date(endDate).getTime());
      }
      if (status) {
        payments = payments.filter(p => p.status === status);
      }
      if (paymentType) {
        payments = payments.filter(p => p.paymentType === paymentType);
      }

      // Sort by creation date (newest first)
      payments.sort((a, b) => b.created - a.created);

      // Apply limit
      payments = payments.slice(0, limit);

      return {
        success: true,
        payments,
        total: payments.length,
        filters: filters
      };
    } catch (error) {
      console.error('Failed to get payment history:', error);
      throw new Error(`Failed to retrieve payment history: ${error.message}`);
    }
  }

  // Generate payment analytics
  async getPaymentAnalytics(dateRange = 30) {
    try {
      const endDate = Date.now();
      const startDate = endDate - (dateRange * 24 * 60 * 60 * 1000);

      const payments = Array.from(this.paymentHistory.values())
        .filter(p => p.created >= startDate && p.status === 'succeeded');

      const analytics = {
        totalRevenue: payments.reduce((sum, p) => sum + p.amount, 0),
        totalTransactions: payments.length,
        averageTransactionValue: payments.length > 0 ? 
          payments.reduce((sum, p) => sum + p.amount, 0) / payments.length : 0,
        
        // By payment type
        byPaymentType: {},
        
        // By day
        dailyRevenue: {},
        
        // Refund rate
        totalRefunds: Array.from(this.refunds.values()).length,
        refundRate: 0,
        
        // Top services
        topServices: {}
      };

      // Calculate by payment type
      payments.forEach(payment => {
        if (!analytics.byPaymentType[payment.paymentType]) {
          analytics.byPaymentType[payment.paymentType] = {
            count: 0,
            revenue: 0
          };
        }
        analytics.byPaymentType[payment.paymentType].count++;
        analytics.byPaymentType[payment.paymentType].revenue += payment.amount;
      });

      // Calculate refund rate
      if (payments.length > 0) {
        analytics.refundRate = (analytics.totalRefunds / payments.length) * 100;
      }

      return {
        success: true,
        analytics,
        dateRange: {
          start: new Date(startDate),
          end: new Date(endDate)
        }
      };
    } catch (error) {
      console.error('Failed to generate analytics:', error);
      throw new Error(`Analytics generation failed: ${error.message}`);
    }
  }

  // Helper methods
  async simulatePaymentProcessing(paymentIntent, paymentMethodId) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simulate 95% success rate
    const success = Math.random() > 0.05;

    if (success) {
      return {
        success: true,
        transactionId: 'txn_' + Math.random().toString(36).substr(2, 9),
        receipt: {
          id: 'rcpt_' + Math.random().toString(36).substr(2, 9),
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          date: new Date().toISOString()
        }
      };
    } else {
      const errors = [
        'Insufficient funds',
        'Card declined',
        'Invalid card number',
        'Card expired',
        'Processing error'
      ];
      return {
        success: false,
        error: errors[Math.floor(Math.random() * errors.length)]
      };
    }
  }

  findInvoiceByPaymentIntent(paymentIntentId) {
    return Array.from(this.invoices.values()).find(inv => inv.paymentIntentId === paymentIntentId);
  }

  calculateNextBillingDate(startDate, billingCycle) {
    const start = new Date(startDate);
    if (billingCycle === 'monthly') {
      return new Date(start.setMonth(start.getMonth() + 1));
    } else if (billingCycle === 'annual') {
      return new Date(start.setFullYear(start.getFullYear() + 1));
    }
    return start;
  }

  getIncludedConsultations(planId) {
    const consultations = {
      monthly_premium: 5,
      annual_premium: 60
    };
    return consultations[planId] || 0;
  }

  calculateRefundFees(amount, reason) {
    let processingFee = 0;
    
    // No fee for refunds due to service issues
    if (reason === 'service_issue' || reason === 'doctor_cancelled') {
      processingFee = 0;
    } else {
      // Standard refund processing fee
      processingFee = Math.min(amount * 0.029 + 30, 500); // Max $5.00 fee
    }

    return { processingFee };
  }

  async processRefundTransaction(refund) {
    // Mock refund processing
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`Refund processed: ${refund.id} for $${refund.amount / 100}`);
  }

  async processSubscriptionPayment(subscription) {
    // Mock subscription payment processing
    const paymentData = {
      amount: subscription.plan.amount,
      currency: subscription.plan.currency,
      paymentType: PAYMENT_TYPES.SUBSCRIPTION,
      patientId: subscription.patientId,
      description: `${subscription.plan.name} - ${subscription.plan.billingCycle}`,
      metadata: {
        subscriptionId: subscription.id,
        billingCycle: subscription.plan.billingCycle
      }
    };

    const paymentIntent = await this.createPaymentIntent(paymentData);
    return paymentIntent;
  }

  async handlePostPaymentActions(paymentIntent) {
    try {
      // Send payment confirmation
      console.log(`Payment confirmation sent for: ${paymentIntent.id}`);
      
      // Update appointment status if applicable
      if (paymentIntent.appointmentId) {
        console.log(`Appointment ${paymentIntent.appointmentId} payment confirmed`);
      }
      
      // Trigger any webhooks or notifications
      console.log('Post-payment actions completed');
    } catch (error) {
      console.error('Post-payment actions failed:', error);
    }
  }

  setupEventHandlers() {
    // Mock webhook handlers for Stripe events
    console.log('Payment service event handlers initialized');
  }
}

// Export singleton instance
export const paymentService = new PaymentService();
export { PAYMENT_TYPES, PRICING_PLANS };