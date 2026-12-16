const HdmReview = require('../../models/hdm/Review');
const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/apiError');
const { created, ok } = require('../../utils/apiResponse');
const { validateEmail } = require('../../utils/helpers');

exports.submit = asyncHandler(async (req, res) => {
  const { name, role = '', email = '', phone = '', projectName, review, rating = 5 } = req.body;

  if (!name || !projectName || !review) {
    throw ApiError.badRequest('Name, project name, and review are required');
  }
  if (email && !validateEmail(email)) {
    throw ApiError.badRequest('Invalid email address');
  }

  const submission = await HdmReview.create({
    name: String(name).trim(),
    role: String(role).trim(),
    rating: Math.min(5, Math.max(1, Number(rating) || 5)),
    email: String(email).trim(),
    phone: String(phone).trim(),
    projectName: String(projectName).trim(),
    review: String(review).trim(),
  });

  return created(res, { id: submission._id }, 'Review submitted for approval');
});

exports.listApproved = asyncHandler(async (req, res) => {
  const reviews = await HdmReview.find({ status: 'approved' })
    .sort({ approvedAt: -1, createdAt: -1 })
    .select('name role rating projectName review details projectUrl images approvedAt createdAt')
    .lean();

  return ok(res, reviews);
});
