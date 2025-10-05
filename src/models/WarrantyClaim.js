import mongoose from "mongoose";

const WarrantyClaimSchema = new mongoose.Schema({
   customerName: {
      type: String,
      required: true,
   },
   customerEmail: {
      type: String,
      required: true,
   },
   productName: {
      type: String,
      required: true,
   },
   serialNumber: {
      type: String,
      required: true,
   },
   invoiceNumber: {
      type: String,
   },
   purchaseDate: {
      type: Date,
   },
   issueDescription: {
      type: String,
      required: true,
   },
   status: {
      type: String,
      enum: ["pending", "approved", "rejected", "in-progress", "completed"],
      default: "pending",
   },
   priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
   },
   supportTicketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
   },
   attachments: [
      {
         filename: String,
         data: String, // base64 encoded
         contentType: String,
      },
   ],
   extractedInvoiceData: {
      type: Object, // Store parsed invoice details
   },
   claimAmount: {
      type: Number,
   },
   resolution: {
      type: String,
   },
   resolvedAt: {
      type: Date,
   },
   createdAt: {
      type: Date,
      default: Date.now,
   },
   updatedAt: {
      type: Date,
      default: Date.now,
   },
});

// Update the updatedAt timestamp before saving
WarrantyClaimSchema.pre("save", function (next) {
   this.updatedAt = Date.now();
   next();
});

export default mongoose.models.WarrantyClaim || mongoose.model("WarrantyClaim", WarrantyClaimSchema);
