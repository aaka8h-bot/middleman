export interface User {
  _id: string;
  email: string;
  name: string;
  phone: string;
  whatsappNumber: string;
  createdAt: Date;
  isVerified: boolean;
}

export interface Transaction {
  _id: string;
  buyerId: string;
  sellerId: string;
  buyerDetails: {
    name: string;
    email: string;
    phone: string;
    whatsappNumber: string;
    address: string;
  };
  sellerDetails: {
    name: string;
    email: string;
    phone: string;
    whatsappNumber: string;
    businessName: string;
  };
  productDetails: {
    name: string;
    description: string;
    price: number;
    category: string;
  };
  status: 'pending' | 'payment_requested' | 'payment_received' | 'confirmed' | 'completed' | 'cancelled';
  paymentAmount: number;
  paymentProof?: string;
  termsAccepted: boolean;
  teamVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Review {
  _id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  transactionId: string;
  createdAt: Date;
}