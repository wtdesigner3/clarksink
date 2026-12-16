import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    variationId: { type: String, default: '0' },
    name: { type: String, required: true },
    sku: { type: String, default: '' },
    hsnCode: { type: String, default: '' },
    image: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true },
    gst: { type: Number, default: 18 },
    color: { type: String, default: 'None' },
    size: { type: String, default: '' },
    grade: { type: String, default: '' },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    orderId: { type: String, required: true, unique: true },
    txnId: { type: String, default: '' },
    invoiceNo: { type: String, default: '' },
    items: [orderItemSchema],
    couponCode: { type: String, default: '' },
    couponDiscount: { type: Number, default: 0 },
    subtotal: { type: Number, required: true },
    shipping: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    shippingAddress: {
      name: String,
      email: String,
      phone: String,
      city: String,
      state: String,
      pincode: String,
      address: String,
    },
    remark: { type: String, default: '' },
    status: {
      type: String,
      enum: ['cancelled', 'processing', 'dispatch', 'delivered', 'assigned', 'accepted'],
      default: 'processing',
    },
    paymentMethod: { type: String, enum: ['COD', 'ONLINE'], default: 'COD' },
    paymentStatus: { type: String, default: 'Pending' },
    orderType: { type: String, enum: ['Forwarded', 'Processing'], default: 'Processing' },
    forwardedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    forwardedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.Order || mongoose.model('Order', orderSchema);
