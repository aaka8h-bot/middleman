import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Building, Package, DollarSign, FileText, Check } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { transactionAPI, telegramAPI } from '../../utils/api';
import toast from 'react-hot-toast';

interface TransactionFormData {
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  buyerWhatsApp: string;
  buyerAddress: string;
  sellerName: string;
  sellerEmail: string;
  sellerPhone: string;
  sellerWhatsApp: string;
  businessName: string;
  productName: string;
  productDescription: string;
  productPrice: number;
  productCategory: string;
  termsAccepted: boolean;
}

interface TransactionFormProps {
  onTransactionCreated: (transactionId: string) => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onTransactionCreated }) => {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors }, watch } = useForm<TransactionFormData>();

  const onSubmit = async (data: TransactionFormData) => {
    if (!data.termsAccepted) {
      toast.error('Please accept the terms and conditions');
      return;
    }

    setLoading(true);
    try {
      const transactionData = {
        buyerDetails: {
          name: data.buyerName,
          email: data.buyerEmail,
          phone: data.buyerPhone,
          whatsappNumber: data.buyerWhatsApp,
          address: data.buyerAddress,
        },
        sellerDetails: {
          name: data.sellerName,
          email: data.sellerEmail,
          phone: data.sellerPhone,
          whatsappNumber: data.sellerWhatsApp,
          businessName: data.businessName,
        },
        productDetails: {
          name: data.productName,
          description: data.productDescription,
          price: data.productPrice,
          category: data.productCategory,
        },
        paymentAmount: data.productPrice,
        termsAccepted: data.termsAccepted,
      };

      const response = await transactionAPI.create(transactionData);
      const transaction = response.data;

      // Send notification to Telegram
      await telegramAPI.sendMessage(
        `🆕 <b>New Transaction Created</b>\n\n` +
        `Transaction ID: ${transaction._id}\n` +
        `Product: ${data.productName}\n` +
        `Amount: ₹${data.productPrice}\n` +
        `Buyer: ${data.buyerName}\n` +
        `Seller: ${data.sellerName}`,
        transactionData
      );

      toast.success('Transaction created successfully!');
      onTransactionCreated(transaction._id);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-8 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Create New Transaction
        </h2>
        <p className="text-gray-600 mt-2">Secure middleman service for your transaction</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Buyer Details */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <User className="h-5 w-5 mr-2 text-blue-600" />
            Buyer Information
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Buyer Name"
              icon={<User className="h-5 w-5 text-gray-400" />}
              error={errors.buyerName?.message}
              {...register('buyerName', { required: 'Buyer name is required' })}
            />
            <Input
              label="Buyer Email"
              type="email"
              icon={<Mail className="h-5 w-5 text-gray-400" />}
              error={errors.buyerEmail?.message}
              {...register('buyerEmail', {
                required: 'Buyer email is required',
                pattern: {
                  value: /\S+@\S+\.\S+/,
                  message: 'Invalid email format'
                }
              })}
            />
            <Input
              label="Buyer Phone"
              type="tel"
              icon={<Phone className="h-5 w-5 text-gray-400" />}
              error={errors.buyerPhone?.message}
              {...register('buyerPhone', { required: 'Buyer phone is required' })}
            />
            <Input
              label="Buyer WhatsApp"
              type="tel"
              icon={<Phone className="h-5 w-5 text-gray-400" />}
              error={errors.buyerWhatsApp?.message}
              {...register('buyerWhatsApp', { required: 'Buyer WhatsApp is required' })}
            />
            <div className="md:col-span-2">
              <Input
                label="Buyer Address"
                icon={<MapPin className="h-5 w-5 text-gray-400" />}
                error={errors.buyerAddress?.message}
                {...register('buyerAddress', { required: 'Buyer address is required' })}
              />
            </div>
          </div>
        </motion.div>

        {/* Seller Details */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <Building className="h-5 w-5 mr-2 text-green-600" />
            Seller Information
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Seller Name"
              icon={<User className="h-5 w-5 text-gray-400" />}
              error={errors.sellerName?.message}
              {...register('sellerName', { required: 'Seller name is required' })}
            />
            <Input
              label="Seller Email"
              type="email"
              icon={<Mail className="h-5 w-5 text-gray-400" />}
              error={errors.sellerEmail?.message}
              {...register('sellerEmail', {
                required: 'Seller email is required',
                pattern: {
                  value: /\S+@\S+\.\S+/,
                  message: 'Invalid email format'
                }
              })}
            />
            <Input
              label="Seller Phone"
              type="tel"
              icon={<Phone className="h-5 w-5 text-gray-400" />}
              error={errors.sellerPhone?.message}
              {...register('sellerPhone', { required: 'Seller phone is required' })}
            />
            <Input
              label="Seller WhatsApp"
              type="tel"
              icon={<Phone className="h-5 w-5 text-gray-400" />}
              error={errors.sellerWhatsApp?.message}
              {...register('sellerWhatsApp', { required: 'Seller WhatsApp is required' })}
            />
            <div className="md:col-span-2">
              <Input
                label="Business Name"
                icon={<Building className="h-5 w-5 text-gray-400" />}
                error={errors.businessName?.message}
                {...register('businessName', { required: 'Business name is required' })}
              />
            </div>
          </div>
        </motion.div>

        {/* Product Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <Package className="h-5 w-5 mr-2 text-purple-600" />
            Product Information
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Product Name"
              icon={<Package className="h-5 w-5 text-gray-400" />}
              error={errors.productName?.message}
              {...register('productName', { required: 'Product name is required' })}
            />
            <Input
              label="Product Category"
              icon={<FileText className="h-5 w-5 text-gray-400" />}
              error={errors.productCategory?.message}
              {...register('productCategory', { required: 'Product category is required' })}
            />
            <div className="md:col-span-2">
              <Input
                label="Product Description"
                icon={<FileText className="h-5 w-5 text-gray-400" />}
                error={errors.productDescription?.message}
                {...register('productDescription', { required: 'Product description is required' })}
              />
            </div>
            <Input
              label="Product Price (₹)"
              type="number"
              icon={<DollarSign className="h-5 w-5 text-gray-400" />}
              error={errors.productPrice?.message}
              {...register('productPrice', {
                required: 'Product price is required',
                min: { value: 1, message: 'Price must be greater than 0' }
              })}
            />
          </div>
        </motion.div>

        {/* Terms and Conditions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-gray-50 p-6 rounded-xl"
        >
          <div className="flex items-start">
            <input
              type="checkbox"
              id="termsAccepted"
              className="mt-1 mr-3"
              {...register('termsAccepted', { required: true })}
            />
            <label htmlFor="termsAccepted" className="text-sm text-gray-700">
              I agree to the{' '}
              <a
                href="https://example.com/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 underline"
              >
                Terms and Conditions
              </a>{' '}
              and understand that this transaction will be securely processed through our middleman service.
            </label>
          </div>
          {errors.termsAccepted && (
            <p className="text-sm text-red-600 mt-2">Please accept the terms and conditions</p>
          )}
        </motion.div>

        <Button type="submit" className="w-full py-4" loading={loading}>
          <Check className="h-5 w-5 mr-2" />
          Create Secure Transaction
        </Button>
      </form>
    </Card>
  );
};