const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  role: { type: String, trim: true, maxlength: 120, default: '' },
  rating: { type: Number, min: 1, max: 5, default: 5 },
  email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
  phone: { type: String, trim: true, maxlength: 40, default: '' },
  projectName: { type: String, required: true, trim: true, maxlength: 160 },
  review: { type: String, required: true, trim: true, maxlength: 5000 },
  details: { type: String, trim: true, maxlength: 2000, default: '' },
  projectUrl: { type: String, trim: true, maxlength: 2048, default: '' },
  images: [{
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
  }],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  approvedAt: { type: Date, default: null },
}, { timestamps: true, collection: 'hdm_reviews' });

reviewSchema.index({ status: 1, createdAt: -1 });
reviewSchema.index({ createdAt: -1 });

module.exports = mongoose.model('HdmReview', reviewSchema);
