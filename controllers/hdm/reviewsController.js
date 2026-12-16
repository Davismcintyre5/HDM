const HdmReview = require('../../models/hdm/Review');
const cloudinaryService = require('../../services/cloudinaryService');
const emailService = require('../../services/emailService');
const env = require('../../config/env');
const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/apiError');
const { ok } = require('../../utils/apiResponse');
const { validateEmail } = require('../../utils/helpers');

const validateUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

exports.list = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && ['pending', 'approved', 'rejected'].includes(req.query.status)) {
    filter.status = req.query.status;
  }
  const reviews = await HdmReview.find(filter).sort({ createdAt: -1 }).lean();
  return ok(res, reviews);
});

exports.sendCompletionEmail = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const projectName = typeof body.projectName === 'string' ? body.projectName.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (!name || name.length > 120) {
    throw ApiError.badRequest('Client name is required and must be 120 characters or fewer');
  }
  if (!validateEmail(email) || email.length > 254) {
    throw ApiError.badRequest('A valid client email is required');
  }
  if (!projectName || projectName.length > 160) {
    throw ApiError.badRequest('Project name is required and must be 160 characters or fewer');
  }
  if (body.message !== undefined && typeof body.message !== 'string') {
    throw ApiError.badRequest('Message must be a string');
  }
  if (message.length > 2000) {
    throw ApiError.badRequest('Message must be 2000 characters or fewer');
  }

  const reviewUrl = new URL('/review', env.hdmUrl).toString();
  const result = await emailService.completionReviewRequest({
    to: email,
    data: {
      name,
      projectName: projectName.replace(/[\r\n]+/g, ' '),
      message,
      reviewUrl,
    },
  });

  return ok(res, { sent: result.ok, queued: !result.ok, email });
});

exports.update = asyncHandler(async (req, res) => {
  const review = await HdmReview.findById(req.params.id);
  if (!review) throw ApiError.notFound('Review not found');

  const fields = ['name', 'role', 'rating', 'email', 'phone', 'projectName', 'review', 'details', 'projectUrl', 'status'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) review[field] = req.body[field];
  });
  if (req.body.rating !== undefined) {
    const rating = Number(req.body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw ApiError.badRequest('Rating must be between 1 and 5');
    }
    review.rating = rating;
  }

  if (review.projectUrl && !validateUrl(review.projectUrl)) {
    throw ApiError.badRequest('Invalid project URL');
  }

  if (Array.isArray(req.body.images)) {
    if (req.body.images.length > 5) {
      throw ApiError.badRequest('A review can have no more than 5 images');
    }
    const existingIds = new Set(review.images.map((image) => image.publicId).filter(Boolean));
    const keptIds = new Set();
    review.images = req.body.images
      .filter((image) => typeof image === 'string' && /^https?:\/\//i.test(image))
      .slice(0, 5)
      .map((image) => {
        const match = review.images.find((item) => item.url === image);
        if (match?.publicId) keptIds.add(match.publicId);
        return match || { url: image, publicId: '' };
      });
    await Promise.all([...existingIds].filter((id) => !keptIds.has(id)).map((id) =>
      cloudinaryService.deleteFile(id).catch(() => {})
    ));
  }

  if (['approved', 'rejected', 'pending'].includes(req.body.status)) {
    review.approvedAt = req.body.status === 'approved' ? (review.approvedAt || new Date()) : null;
  }

  await review.save();
  return ok(res, review);
});

exports.uploadImages = asyncHandler(async (req, res) => {
  const review = await HdmReview.findById(req.params.id);
  if (!review) throw ApiError.notFound('Review not found');
  if (!req.files?.length) throw ApiError.badRequest('No images uploaded');

  const available = 5 - review.images.length;
  if (available <= 0) throw ApiError.badRequest('A review can have no more than 5 images');

  const files = req.files.slice(0, available);
  const uploaded = await Promise.all(files.map((file) =>
    cloudinaryService.uploadFile(file.buffer, file.originalname, 'reviews')
  ));

  review.images.push(...uploaded.map((result) => ({
    url: result.secure_url,
    publicId: result.public_id,
  })));
  await review.save();

  return ok(res, review);
});

exports.remove = asyncHandler(async (req, res) => {
  const review = await HdmReview.findById(req.params.id);
  if (!review) throw ApiError.notFound('Review not found');

  const publicIds = review.images
    .map((image) => image.publicId)
    .filter(Boolean);
  if (publicIds.length) {
    await cloudinaryService.deleteFiles(publicIds);
  }

  await review.deleteOne();
  return ok(res, { message: 'Review deleted' });
});
