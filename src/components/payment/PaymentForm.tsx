import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { QrCode, Upload, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { generateUPIQR } from '../../utils/qrcode';
import { transactionAPI, telegramAPI } from '../../utils/api';
import toast from 'react-hot-toast';

interface PaymentFormProps {
  transaction: any;
  onPaymentUpdate: () => void;
}

export const PaymentForm: React.FC<PaymentFormProps> = ({ 
  transaction, 
  onPaymentUpdate 
}) => {
  const [qrCode, setQrCode] = useState<string>('');
  const [paymentProof, setPaymentProof] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    generateQRCode();
  }, [transaction]);

  const generateQRCode = async () => {
    try {
      const description = `Payment for ${transaction.productDetails.name} - Transaction ${transaction._id}`;
      const qrCodeUrl = await generateUPIQR(transaction.paymentAmount, description);
      setQrCode(qrCodeUrl);
    } catch (error) {
      console.error('Failed to generate QR code:', error);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setPaymentProof(file);
    }
  };

  const uploadPaymentProof = async () => {
    if (!paymentProof) {
      toast.error('Please select a payment proof file');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('paymentProof', paymentProof);

      await transactionAPI.uploadPaymentProof(transaction._id, formData);

      // Send notification to Telegram
      await telegramAPI.sendMessage(
        `💳 <b>Payment Proof Uploaded</b>\n\n` +
        `Transaction ID: ${transaction._id}\n` +
        `Product: ${transaction.productDetails.name}\n` +
        `Amount: ₹${transaction.paymentAmount}\n` +
        `Buyer: ${transaction.buyerDetails.name}\n` +
        `Status: Awaiting verification`
      );

      toast.success('Payment proof uploaded successfully!');
      onPaymentUpdate();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to upload payment proof');
    } finally {
      setUploading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600';
      case 'payment_requested': return 'text-blue-600';
      case 'payment_received': return 'text-green-600';
      case 'confirmed': return 'text-green-700';
      case 'completed': return 'text-green-800';
      case 'cancelled': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-5 w-5" />;
      case 'payment_requested': return <QrCode className="h-5 w-5" />;
      case 'payment_received': return <CheckCircle className="h-5 w-5" />;
      case 'confirmed': return <CheckCircle className="h-5 w-5" />;
      case 'completed': return <CheckCircle className="h-5 w-5" />;
      case 'cancelled': return <AlertTriangle className="h-5 w-5" />;
      default: return <Clock className="h-5 w-5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Card */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            {getStatusIcon(transaction.status)}
            <span className={`ml-2 font-semibold capitalize ${getStatusColor(transaction.status)}`}>
              {transaction.status.replace('_', ' ')}
            </span>
          </div>
          <div className="text-2xl font-bold text-gray-800">
            ₹{transaction.paymentAmount.toLocaleString()}
          </div>
        </div>
      </Card>

      {/* Payment QR Code */}
      {(transaction.status === 'payment_requested' || transaction.status === 'pending') && (
        <Card className="p-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <h3 className="text-xl font-semibold mb-4 flex items-center justify-center">
              <QrCode className="h-6 w-6 mr-2" />
              Scan to Pay
            </h3>
            
            {qrCode && (
              <div className="flex justify-center mb-4">
                <motion.img
                  src={qrCode}
                  alt="UPI QR Code"
                  className="w-64 h-64 border-2 border-gray-200 rounded-xl shadow-lg"
                  whileHover={{ scale: 1.05 }}
                />
              </div>
            )}

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
                <div className="text-left">
                  <h4 className="font-semibold text-yellow-800">Important Instructions:</h4>
                  <ul className="text-sm text-yellow-700 mt-2 list-disc list-inside">
                    <li>Scan the QR code with any UPI app (GPay, PhonePe, Paytm, etc.)</li>
                    <li>Pay exactly ₹{transaction.paymentAmount.toLocaleString()}</li>
                    <li>Take a screenshot of the payment success message</li>
                    <li>Upload the payment proof below</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload Payment Proof (Screenshot)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              {paymentProof && (
                <div className="text-sm text-gray-600">
                  Selected file: {paymentProof.name}
                </div>
              )}

              <Button
                onClick={uploadPaymentProof}
                loading={uploading}
                disabled={!paymentProof}
                className="w-full"
              >
                <Upload className="h-5 w-5 mr-2" />
                Upload Payment Proof
              </Button>
            </div>
          </motion.div>
        </Card>
      )}

      {/* Payment Received Status */}
      {transaction.status === 'payment_received' && (
        <Card className="p-6 bg-green-50 border-green-200">
          <div className="text-center">
            <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-green-800 mb-2">Payment Received!</h3>
            <p className="text-green-700">
              Your payment proof has been received and is being verified by our team. 
              You will be contacted on WhatsApp for further updates.
            </p>
          </div>
        </Card>
      )}

      {/* Warning for No Payment */}
      {transaction.status === 'pending' && (
        <Card className="p-6 bg-red-50 border-red-200">
          <div className="flex items-start">
            <AlertTriangle className="h-6 w-6 text-red-600 mr-3 mt-0.5" />
            <div>
              <h3 className="text-lg font-semibold text-red-800 mb-2">Payment Required</h3>
              <p className="text-red-700">
                This transaction cannot proceed until payment is completed and verified. 
                Please make the payment using the QR code above and upload the payment proof.
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};