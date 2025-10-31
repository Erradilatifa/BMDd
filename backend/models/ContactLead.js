const mongoose = require('mongoose');

const ContactLeadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    comments: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['new', 'in_progress', 'resolved', 'archived'],
      default: 'new',
      index: true,
    },
    submittedAt: { type: Date },
    ipAddress: { type: String },
  },
  { timestamps: true, collection: 'contactleads' }
);

module.exports = mongoose.model('ContactLead', ContactLeadSchema);
