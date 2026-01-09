import React, { useState, useEffect } from 'react';
import { CreditCard, Wallet, Building, CheckCircle, XCircle, AlertCircle, Loader } from 'lucide-react';
import './PaymentGateway.css';

const PaymentGateway = ({ amount, appointmentId, onSuccess, onFailure, onClose }) => {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });

  // Initialize Razorpay (Add this script to your index.html)
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleRazorpayPayment = async () => {
    try {
      setIsProcessing(true);

      // Create order on backend
      const orderResponse = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amount * 100, // Convert to paise
          currency: 'INR',
          appointmentId: appointmentId
        })
      });

      const orderData = await orderResponse.json();

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID, // Add to .env file
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'HealthCare Platform',
        description: 'Appointment Booking Payment',
        order_id: orderData.id,
        handler: async function (response) {
          // Verify payment on backend
          const verifyResponse = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              appointmentId: appointmentId
            })
          });

          const verifyData = await verifyResponse.json();

          if (verifyData.success) {
            setPaymentStatus('success');
            setTimeout(() => {
              if (onSuccess) onSuccess(verifyData);
            }, 2000);
          } else {
            setPaymentStatus('failed');
            if (onFailure) onFailure(verifyData);
          }
          setIsProcessing(false);
        },
        prefill: {
          name: localStorage.getItem('userName') || '',
          email: localStorage.getItem('userEmail') || '',
          contact: localStorage.getItem('userPhone') || ''
        },
        theme: {
          color: '#3498db'
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false);
            setPaymentStatus('cancelled');
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error('Payment failed:', error);
      setPaymentStatus('failed');
      setIsProcessing(false);
      if (onFailure) onFailure(error);
    }
  };

  const handleCardPayment = async () => {
    // Validate card details
    if (!cardDetails.number || !cardDetails.name || !cardDetails.expiry || !cardDetails.cvv) {
      alert('Please fill in all card details');
      return;
    }

    // In production, use Razorpay or Stripe for card processing
    setIsProcessing(true);

    // Simulate payment processing
    setTimeout(() => {
      const success = Math.random() > 0.1; // 90% success rate for demo
      
      if (success) {
        setPaymentStatus('success');
        setTimeout(() => {
          if (onSuccess) onSuccess({
            paymentId: 'pay_' + Date.now(),
            amount: amount,
            method: 'card'
          });
        }, 2000);
      } else {
        setPaymentStatus('failed');
        if (onFailure) onFailure({ message: 'Payment processing failed' });
      }
      setIsProcessing(false);
    }, 3000);
  };

  const handleUPIPayment = async () => {
    setIsProcessing(true);
    
    // Simulate UPI payment
    setTimeout(() => {
      const success = Math.random() > 0.1;
      
      if (success) {
        setPaymentStatus('success');
        setTimeout(() => {
          if (onSuccess) onSuccess({
            paymentId: 'upi_' + Date.now(),
            amount: amount,
            method: 'upi'
          });
        }, 2000);
      } else {
        setPaymentStatus('failed');
        if (onFailure) onFailure({ message: 'UPI payment failed' });
      }
      setIsProcessing(false);
    }, 2000);
  };

  const handleWalletPayment = async () => {
    // Use Razorpay for wallet payment
    handleRazorpayPayment();
  };

  const handlePayment = () => {
    switch (paymentMethod) {
      case 'card':
        handleCardPayment();
        break;
      case 'upi':
        handleUPIPayment();
        break;
      case 'wallet':
        handleWalletPayment();
        break;
      case 'razorpay':
        handleRazorpayPayment();
        break;
      default:
        alert('Please select a payment method');
    }
  };

  if (paymentStatus === 'success') {
    return (
      <div className="payment-gateway">
        <div className="payment-status success">
          <CheckCircle size={64} color="#27ae60" />
          <h2>Payment Successful!</h2>
          <p>Your appointment has been confirmed</p>
          <p className="amount">₹{amount}</p>
        </div>
      </div>
    );
  }

  if (paymentStatus === 'failed') {
    return (
      <div className="payment-gateway">
        <div className="payment-status failed">
          <XCircle size={64} color="#e74c3c" />
          <h2>Payment Failed</h2>
          <p>Please try again or use a different payment method</p>
          <button className="retry-btn" onClick={() => setPaymentStatus(null)}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-gateway">
      <div className="payment-header">
        <h2>Complete Payment</h2>
        <p className="payment-amount">Amount to Pay: ₹{amount}</p>
      </div>

      {/* Payment Method Selection */}
      <div className="payment-methods">
        <button
          className={`method-btn ${paymentMethod === 'razorpay' ? 'active' : ''}`}
          onClick={() => setPaymentMethod('razorpay')}
        >
          <CreditCard size={24} />
          <span>Razorpay (UPI/Card/Wallet)</span>
        </button>

        <button
          className={`method-btn ${paymentMethod === 'card' ? 'active' : ''}`}
          onClick={() => setPaymentMethod('card')}
        >
          <CreditCard size={24} />
          <span>Credit/Debit Card</span>
        </button>

        <button
          className={`method-btn ${paymentMethod === 'upi' ? 'active' : ''}`}
          onClick={() => setPaymentMethod('upi')}
        >
          <Wallet size={24} />
          <span>UPI</span>
        </button>

        <button
          className={`method-btn ${paymentMethod === 'wallet' ? 'active' : ''}`}
          onClick={() => setPaymentMethod('wallet')}
        >
          <Building size={24} />
          <span>Wallet</span>
        </button>
      </div>

      {/* Payment Forms */}
      {paymentMethod === 'card' && (
        <div className="payment-form card-form">
          <div className="form-field">
            <label>Card Number</label>
            <input
              type="text"
              placeholder="1234 5678 9012 3456"
              maxLength="19"
              value={cardDetails.number}
              onChange={(e) => setCardDetails({...cardDetails, number: e.target.value})}
            />
          </div>

          <div className="form-field">
            <label>Cardholder Name</label>
            <input
              type="text"
              placeholder="John Doe"
              value={cardDetails.name}
              onChange={(e) => setCardDetails({...cardDetails, name: e.target.value})}
            />
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Expiry Date</label>
              <input
                type="text"
                placeholder="MM/YY"
                maxLength="5"
                value={cardDetails.expiry}
                onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
              />
            </div>

            <div className="form-field">
              <label>CVV</label>
              <input
                type="password"
                placeholder="123"
                maxLength="3"
                value={cardDetails.cvv}
                onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value})}
              />
            </div>
          </div>
        </div>
      )}

      {paymentMethod === 'upi' && (
        <div className="payment-form upi-form">
          <div className="form-field">
            <label>UPI ID</label>
            <input
              type="text"
              placeholder="yourname@upi"
            />
          </div>
          <p className="info-text">
            <AlertCircle size={16} />
            Enter your UPI ID to receive payment request
          </p>
        </div>
      )}

      {paymentMethod === 'razorpay' && (
        <div className="payment-form razorpay-info">
          <p className="info-text">
            <AlertCircle size={16} />
            You will be redirected to Razorpay secure payment gateway
          </p>
          <ul className="razorpay-features">
            <li>✓ Support for all payment methods</li>
            <li>✓ Secure payment processing</li>
            <li>✓ Instant payment confirmation</li>
          </ul>
        </div>
      )}

      {/* Payment Actions */}
      <div className="payment-actions">
        <button className="cancel-btn" onClick={onClose} disabled={isProcessing}>
          Cancel
        </button>
        <button 
          className="pay-btn" 
          onClick={handlePayment}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <>
              <Loader className="spinning" size={20} />
              Processing...
            </>
          ) : (
            <>Pay ₹{amount}</>
          )}
        </button>
      </div>

      {/* Security Info */}
      <div className="security-info">
        <p>🔒 Your payment information is secure and encrypted</p>
      </div>
    </div>
  );
};

export default PaymentGateway;
