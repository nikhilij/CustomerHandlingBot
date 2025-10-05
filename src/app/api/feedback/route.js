import dbConnect from "../../../lib/mongodb";
import Feedback from "../../../models/Feedback";

export async function POST(request) {
   try {
      await dbConnect();

      const { ticketId, customerEmail, rating, comment, category } = await request.json();

      const feedback = new Feedback({
         ticketId,
         customerEmail,
         rating,
         comment,
         category: category || "general",
      });

      await feedback.save();

      return Response.json(feedback, { status: 201 });
   } catch (error) {
      console.error("Error creating feedback:", error);
      return Response.json({ error: "Failed to create feedback" }, { status: 500 });
   }
}

export async function GET() {
   try {
      await dbConnect();

      const feedback = await Feedback.find({}).sort({ createdAt: -1 });

      return Response.json(feedback);
   } catch (error) {
      console.error("Error fetching feedback:", error);
      return Response.json({ error: "Failed to fetch feedback" }, { status: 500 });
   }
}
