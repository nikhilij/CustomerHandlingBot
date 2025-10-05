import mongoose from "mongoose";

const TicketSchema = new mongoose.Schema({
   title: {
      type: String,
      required: true,
   },
   description: {
      type: String,
      required: true,
   },
   status: {
      type: String,
      enum: ["open", "in-progress", "closed"],
      default: "open",
   },
   priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
   },
   customerEmail: {
      type: String,
      required: true,
   },
   attachments: [
      {
         filename: String,
         data: String, // base64 encoded
         contentType: String,
      },
   ],
   createdAt: {
      type: Date,
      default: Date.now,
   },
   updatedAt: {
      type: Date,
      default: Date.now,
   },
});

export default mongoose.models.Ticket || mongoose.model("Ticket", TicketSchema);
