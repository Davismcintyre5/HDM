const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'on_hold'],
    default: 'pending',
  },
  dueDate: { type: Date, default: null },
}, { timestamps: true });

const paymentSchema = new mongoose.Schema({
  amount: { type: Number, required: true, min: 0.01 },
  type: { type: String, enum: ['partial', 'full'], required: true },
  method: {
    type: String,
    enum: ['cash', 'bank_transfer', 'mobile_money', 'card', 'other'],
    default: 'other',
  },
  reference: { type: String, default: '', trim: true },
  notes: { type: String, default: '', trim: true },
  paidAt: { type: Date, default: Date.now },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'HdmUser' },
}, { timestamps: true });

const clientProjectSchema = new mongoose.Schema({
  clientName: { type: String, required: true, trim: true },
  clientEmail: { type: String, default: '', trim: true, lowercase: true },
  clientPhone: { type: String, default: '', trim: true },
  projectName: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'on_hold', 'cancelled'],
    default: 'pending',
  },
  tasks: { type: [taskSchema], default: [] },
  currency: { type: String, default: 'KES', uppercase: true, trim: true },
  totalAmount: { type: Number, required: true, min: 0 },
  payments: { type: [paymentSchema], default: [] },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'HdmUser' },
}, {
  timestamps: true,
  collection: 'hdm_client_projects',
  optimisticConcurrency: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

clientProjectSchema.virtual('amountPaid').get(function amountPaid() {
  return Math.round(this.payments.reduce((sum, payment) => sum + payment.amount, 0) * 100) / 100;
});

clientProjectSchema.virtual('balanceDue').get(function balanceDue() {
  return Math.max(0, Math.round((this.totalAmount - this.amountPaid) * 100) / 100);
});

clientProjectSchema.virtual('paymentStatus').get(function paymentStatus() {
  if (this.amountPaid === 0) return 'unpaid';
  return this.balanceDue === 0 ? 'paid' : 'partial';
});

clientProjectSchema.index({ status: 1, updatedAt: -1 });
clientProjectSchema.index({ clientName: 1 });

module.exports = mongoose.model('HdmClientProject', clientProjectSchema);
