import mongoose from "mongoose";

const FeedbackSchema = new mongoose.Schema({
   ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: false, // can be general feedback
   },
   customerEmail: {
      type: String,
      required: true,
   },
   rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
   },
   comment: {
      type: String,
      required: true,
   },
   category: {
      type: String,
      enum: ["support", "product", "service", "general"],
      default: "general",
   },
   createdAt: {
      type: Date,
      default: Date.now,
   },
});

export default mongoose.models.Feedback || mongoose.model("Feedback", FeedbackSchema);
