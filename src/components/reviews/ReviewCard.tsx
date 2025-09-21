import React from 'react';
import { motion } from 'framer-motion';
import { Star, User } from 'lucide-react';
import { Card } from '../ui/Card';
import { Review } from '../../types';

interface ReviewCardProps {
  review: Review;
  index: number;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ review, index }) => {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card className="p-6 hover:shadow-lg transition-shadow">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <User className="h-6 w-6 text-white" />
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-lg font-semibold text-gray-800">
                {review.userName}
              </h4>
              <div className="flex items-center space-x-1">
                {renderStars(review.rating)}
                <span className="ml-2 text-sm text-gray-600">
                  {review.rating}/5
                </span>
              </div>
            </div>
            
            <p className="text-gray-700 mb-3 leading-relaxed">
              {review.comment}
            </p>
            
            <div className="text-sm text-gray-500">
              {new Date(review.createdAt).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};