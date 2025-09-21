import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, History, User, LogOut, MessageSquare, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TransactionForm } from '../components/transaction/TransactionForm';
import { PaymentForm } from '../components/payment/PaymentForm';
import { ReviewSection } from '../components/reviews/ReviewSection';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { transactionAPI } from '../utils/api';
import toast from 'react-hot-toast';

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'new' | 'transactions' | 'reviews' | 'profile'>('new');
  const [transactions, setTransactions] = useState([]);
  const [currentTransaction, setCurrentTransaction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'transactions') {
      fetchTransactions();
    }
  }, [activeTab]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const response = await transactionAPI.getAll();
      setTransactions(response.data);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTransactionCreated = (transactionId: string) => {
    setActiveTab('transactions');
    fetchTransactions();
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  const tabs = [
    { key: 'new', label: 'New Transaction', icon: Plus },
    { key: 'transactions', label: 'My Transactions', icon: History },
    { key: 'reviews', label: 'Reviews', icon: MessageSquare },
    { key: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <motion.header
        className="bg-white/80 backdrop-blur-lg shadow-lg border-b border-white/20"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <motion.div
                className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center"
                whileHover={{ scale: 1.1 }}
              >
                <Shield className="h-6 w-6 text-white" />
              </motion.div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  SecurePay
                </h1>
                <p className="text-sm text-gray-600">Welcome back, {user?.name}!</p>
              </div>
            </div>
            <Button variant="secondary" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </motion.header>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <motion.div
            className="lg:w-64 flex-shrink-0"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Card className="p-6">
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const IconComponent = tab.icon;
                  return (
                    <motion.button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key as any)}
                      className={`
                        w-full flex items-center px-4 py-3 rounded-xl text-left transition-all duration-200
                        ${activeTab === tab.key
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                        }
                      `}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <IconComponent className="h-5 w-5 mr-3" />
                      {tab.label}
                    </motion.button>
                  );
                })}
              </nav>
            </Card>
          </motion.div>

          {/* Main Content */}
          <div className="flex-1">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'new' && (
                <TransactionForm onTransactionCreated={handleTransactionCreated} />
              )}

              {activeTab === 'transactions' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-gray-800">My Transactions</h2>
                  {loading ? (
                    <div className="flex justify-center py-12">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                  ) : transactions.length > 0 ? (
                    <div className="grid gap-6">
                      {transactions.map((transaction: any) => (
                        <Card key={transaction._id} className="p-6" hover>
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-800">
                              {transaction.productDetails.name}
                            </h3>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize
                              ${transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                                transaction.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                'bg-yellow-100 text-yellow-800'
                              }`}>
                              {transaction.status.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="grid md:grid-cols-3 gap-4 mb-4">
                            <div>
                              <p className="text-sm text-gray-600">Buyer</p>
                              <p className="font-medium">{transaction.buyerDetails.name}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Seller</p>
                              <p className="font-medium">{transaction.sellerDetails.name}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Amount</p>
                              <p className="font-bold text-lg">₹{transaction.paymentAmount.toLocaleString()}</p>
                            </div>
                          </div>
                          <Button
                            onClick={() => setCurrentTransaction(transaction)}
                            variant="secondary"
                            size="sm"
                          >
                            View Details
                          </Button>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <Card className="p-12 text-center">
                      <History className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-600 mb-2">
                        No transactions yet
                      </h3>
                      <p className="text-gray-500 mb-4">
                        Create your first secure transaction to get started
                      </p>
                      <Button onClick={() => setActiveTab('new')}>
                        Create Transaction
                      </Button>
                    </Card>
                  )}
                </div>
              )}

              {activeTab === 'reviews' && <ReviewSection />}

              {activeTab === 'profile' && (
                <Card className="p-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Profile Information</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-gray-600">Name</label>
                      <p className="text-lg font-medium text-gray-800">{user?.name}</p>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600">Email</label>
                      <p className="text-lg font-medium text-gray-800">{user?.email}</p>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600">Phone</label>
                      <p className="text-lg font-medium text-gray-800">{user?.phone}</p>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600">WhatsApp</label>
                      <p className="text-lg font-medium text-gray-800">{user?.whatsappNumber}</p>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600">Member Since</label>
                      <p className="text-lg font-medium text-gray-800">
                        {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN') : 'N/A'}
                      </p>
                    </div>
                  </div>
                </Card>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Transaction Details Modal */}
      {currentTransaction && (
        <motion.div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setCurrentTransaction(null)}
        >
          <motion.div
            className="bg-white rounded-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800">Transaction Details</h3>
              <Button variant="secondary" onClick={() => setCurrentTransaction(null)}>
                Close
              </Button>
            </div>
            <PaymentForm
              transaction={currentTransaction}
              onPaymentUpdate={() => {
                fetchTransactions();
                setCurrentTransaction(null);
              }}
            />
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};