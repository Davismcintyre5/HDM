const HdmClientProject = require('../../models/hdm/ClientProject');
const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/apiError');
const { ok, created } = require('../../utils/apiResponse');

const projectStatuses = ['pending', 'in_progress', 'completed', 'on_hold', 'cancelled'];
const taskStatuses = ['pending', 'in_progress', 'completed', 'on_hold'];
const paymentMethods = ['cash', 'bank_transfer', 'mobile_money', 'card', 'other'];
const isObjectId = (id) => /^[a-f\d]{24}$/i.test(id);

const saveProject = async (project) => {
  try {
    await project.save();
  } catch (error) {
    if (error.name === 'VersionError') {
      throw ApiError.conflict('Project changed while saving. Please retry.');
    }
    throw error;
  }
};

const getProject = async (id) => {
  if (!isObjectId(id)) throw ApiError.notFound('Client project not found');
  const project = await HdmClientProject.findById(id);
  if (!project) throw ApiError.notFound('Client project not found');
  return project;
};

const validateMoney = (value, label) => {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0 || Number(amount.toFixed(2)) !== amount) {
    throw ApiError.badRequest(`${label} must be a non-negative amount with up to 2 decimal places`);
  }
  return amount;
};

exports.list = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) {
    if (!projectStatuses.includes(req.query.status)) {
      throw ApiError.badRequest('Invalid project status');
    }
    filter.status = req.query.status;
  }

  const projects = await HdmClientProject.find(filter)
    .sort({ updatedAt: -1 })
    .limit(200);
  return ok(res, projects);
});

exports.get = asyncHandler(async (req, res) => {
  return ok(res, await getProject(req.params.id));
});

exports.create = asyncHandler(async (req, res) => {
  const {
    clientName,
    clientEmail,
    clientPhone,
    projectName,
    description,
    status,
    tasks,
    currency,
    totalAmount,
  } = req.body || {};

  if (typeof clientName !== 'string' || !clientName.trim()) {
    throw ApiError.badRequest('Client name is required');
  }
  if (typeof projectName !== 'string' || !projectName.trim()) {
    throw ApiError.badRequest('Project name is required');
  }
  const amount = validateMoney(totalAmount, 'Total amount');
  if (amount <= 0) throw ApiError.badRequest('Total amount must be greater than 0');
  if (status && !projectStatuses.includes(status)) {
    throw ApiError.badRequest('Invalid project status');
  }
  if (tasks !== undefined && !Array.isArray(tasks)) {
    throw ApiError.badRequest('Tasks must be an array');
  }

  const project = await HdmClientProject.create({
    clientName,
    clientEmail,
    clientPhone,
    projectName,
    description,
    status,
    tasks,
    currency,
    totalAmount: amount,
    createdBy: req.userId,
  });
  return created(res, project);
});

exports.update = asyncHandler(async (req, res) => {
  const project = await getProject(req.params.id);
  const updates = req.body || {};
  const allowedFields = [
    'clientName',
    'clientEmail',
    'clientPhone',
    'projectName',
    'description',
    'status',
    'tasks',
    'currency',
    'totalAmount',
  ];
  const fields = Object.keys(updates);

  if (!fields.length || fields.some((field) => !allowedFields.includes(field))) {
    throw ApiError.badRequest('Provide valid client project fields to update');
  }
  if (updates.clientName !== undefined && !String(updates.clientName).trim()) {
    throw ApiError.badRequest('Client name cannot be empty');
  }
  if (updates.projectName !== undefined && !String(updates.projectName).trim()) {
    throw ApiError.badRequest('Project name cannot be empty');
  }
  if (updates.status !== undefined && !projectStatuses.includes(updates.status)) {
    throw ApiError.badRequest('Invalid project status');
  }
  if (updates.tasks !== undefined && !Array.isArray(updates.tasks)) {
    throw ApiError.badRequest('Tasks must be an array');
  }
  if (updates.totalAmount !== undefined) {
    const newTotal = validateMoney(updates.totalAmount, 'Total amount');
    if (newTotal <= 0) throw ApiError.badRequest('Total amount must be greater than 0');
    const paid = project.amountPaid;
    if (newTotal < paid) {
      throw ApiError.badRequest('Total amount cannot be less than the amount already paid');
    }
    project.totalAmount = newTotal;
  }

  for (const field of fields) {
    if (field !== 'totalAmount') project[field] = updates[field];
  }
  await saveProject(project);
  return ok(res, project);
});

exports.addTask = asyncHandler(async (req, res) => {
  const { title, description, status, dueDate } = req.body || {};
  if (typeof title !== 'string' || !title.trim()) {
    throw ApiError.badRequest('Task title is required');
  }
  if (status && !taskStatuses.includes(status)) {
    throw ApiError.badRequest('Invalid task status');
  }

  const project = await getProject(req.params.id);
  project.tasks.push({ title, description, status, dueDate });
  await saveProject(project);
  return created(res, project);
});

exports.updateTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const updates = req.body || {};
  const allowedFields = ['title', 'description', 'status', 'dueDate'];
  const fields = Object.keys(updates);
  if (!isObjectId(taskId)) throw ApiError.notFound('Task not found');
  if (!fields.length || fields.some((field) => !allowedFields.includes(field))) {
    throw ApiError.badRequest('Provide valid task fields to update');
  }
  if (updates.title !== undefined && (typeof updates.title !== 'string' || !updates.title.trim())) {
    throw ApiError.badRequest('Task title cannot be empty');
  }
  if (updates.status !== undefined && !taskStatuses.includes(updates.status)) {
    throw ApiError.badRequest('Invalid task status');
  }

  const project = await getProject(req.params.id);
  const task = project.tasks.id(taskId);
  if (!task) throw ApiError.notFound('Task not found');
  for (const field of fields) task[field] = updates[field];
  await saveProject(project);
  return ok(res, project);
});

exports.addPayment = asyncHandler(async (req, res) => {
  const { type, amount, method, reference, notes, paidAt } = req.body || {};
  if (type !== undefined && !['partial', 'full'].includes(type)) {
    throw ApiError.badRequest('Payment type must be partial or full');
  }
  if (method !== undefined && !paymentMethods.includes(method)) {
    throw ApiError.badRequest('Invalid payment method');
  }

  const project = await getProject(req.params.id);
  const balanceDue = project.balanceDue;
  if (balanceDue <= 0) throw ApiError.badRequest('Project is already fully paid');

  let paymentAmount;
  if (type === 'full') {
    if (amount !== undefined && validateMoney(amount, 'Payment amount') !== balanceDue) {
      throw ApiError.badRequest('A full payment must equal the remaining balance');
    }
    paymentAmount = balanceDue;
  } else {
    paymentAmount = validateMoney(amount, 'Payment amount');
  }
  if (paymentAmount <= 0) throw ApiError.badRequest('Payment amount must be greater than 0');
  if (paymentAmount > balanceDue) {
    throw ApiError.badRequest('Payment amount cannot exceed the remaining balance');
  }
  if (type === 'partial' && paymentAmount >= balanceDue) {
    throw ApiError.badRequest('A partial payment must be less than the remaining balance');
  }

  project.payments.push({
    amount: paymentAmount,
    type: paymentAmount === balanceDue ? 'full' : 'partial',
    method,
    reference,
    notes,
    paidAt,
    recordedBy: req.userId,
  });

  await saveProject(project);
  return created(res, project);
});
