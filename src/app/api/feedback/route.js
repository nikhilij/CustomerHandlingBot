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

      return new Response(JSON.stringify(feedback), {
         status: 201,
         headers: { "Content-Type": "application/json" },
      });
   } catch (error) {
      console.error("Error creating feedback:", error);
      return new Response(JSON.stringify({ error: "Failed to create feedback" }), {
         status: 500,
         headers: { "Content-Type": "application/json" },
      });
   }
}

export async function GET() {
   try {
      await dbConnect();

      const feedback = await Feedback.find({}).sort({ createdAt: -1 });

      return new Response(JSON.stringify(feedback), {
         status: 200,
         headers: { "Content-Type": "application/json" },
      });
   } catch (error) {
      console.error("Error fetching feedback:", error);
      return new Response(JSON.stringify({ error: "Failed to fetch feedback" }), {
         status: 500,
         headers: { "Content-Type": "application/json" },
      });
   }
}
