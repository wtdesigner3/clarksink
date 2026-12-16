import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    source: {
      type: String,
      enum: ['contact', 'footer', 'banner', 'product', 'career', 'newsletter'],
      required: true,
      index: true,
    },
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    firm: { type: String, default: '' },
    location: { type: String, default: '' },
    state: { type: String, default: '' },
    city: { type: String, default: '' },
    sinkRequired: { type: String, default: '' },
    category: { type: String, default: '' },
    product: { type: String, default: '' },
    quantity: { type: String, default: '' },
    pageUrl: { type: String, default: '' },
    resumeUrl: { type: String, default: '' },
    message: { type: String, default: '' },
    isRead: { type: Boolean, default: false },
    crmStatus: {
      type: String,
      enum: ['Prospect', 'Converted', 'Denied', 'Following', 'Closed'],
      default: 'Prospect',
    },
  },
  { timestamps: true }
);

export default mongoose.models.Enquiry || mongoose.model('Enquiry', enquirySchema);
