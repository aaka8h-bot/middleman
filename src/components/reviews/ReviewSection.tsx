import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, MessageSquare } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ReviewCard } from './ReviewCard';
import { reviewAPI } from '../../utils/api';
import { Review } from '../../types';
import toast from 'react-hot-toast';

export const ReviewSection: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await reviewAPI.getAll();
      const reviewData = response.data;
      setReviews(reviewData);
      
      // Calculate average rating
      if (reviewData.length > 0) {
        const avg = reviewData.reduce((sum: number, review: Review) => sum + review.rating, 0) / reviewData.length;
        setAverageRating(Math.round(avg * 10) / 10);
      }
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-6 w-6 ${
          i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Reviews Header */}
      <Card className="p-8 text-center bg-gradient-to-r from-blue-50 to-purple-50">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-3xl font-bold text-gray-800 mb-4 flex items-center justify-center">
            <MessageSquare className="h-8 w-8 mr-3 text-blue-600" />
            Customer Reviews
          </h2>
          
          {reviews.length > 0 && (
            <div className="flex items-center justify-center space-x-4">
              <div className="flex items-center">
                {renderStars(averageRating)}
              </div>
              <div className="text-2xl font-bold text-gray-800">
                {averageRating}/5
              </div>
              <div className="text-gray-600">
                ({reviews.length} review{reviews.length !== 1 ? 's' : ''})
              </div>
            </div>
          )}
          
          <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
            Real reviews from our customers who have used our secure middleman service. 
            Every review is from a verified transaction.
          </p>
        </motion.div>
      </Card>

      {/* Reviews List */}
      {reviews.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review, index) => (
            <ReviewCard key={review._id} review={review} index={index} />
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            No reviews yet
          </h3>
          <p className="text-gray-500">
            Be the first to complete a transaction and leave a review!
          </p>
        </Card>
      )}

      {/* Trust Indicators */}
      <Card className="p-8 bg-gradient-to-r from-green-50 to-emerald-50">
        <div className="text-center">
          <h3 className="text-2xl font-bold text-gray-800 mb-4">
            Why Trust Our Platform?
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">
                Verified Reviews
              </h4>
              <p className="text-gray-600">
                Only customers who completed transactions can leave reviews
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">
                Authentic Feedback
              </h4>
              <p className="text-gray-600">
                No fake reviews - every rating comes from real transactions
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">
                Permanent Records
              </h4>
              <p className="text-gray-600">
                Reviews are permanently stored and cannot be removed
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};