import dbConnect from "../../../lib/mongodb";
import Ticket from "../../../models/Ticket";

export async function POST(request) {
   try {
      console.log("📝 Creating new ticket...");
      await dbConnect();
      console.log("✅ Database connected");

      const body = await request.json();
      console.log("📥 Request body:", JSON.stringify(body, null, 2));

      const { title, description, priority, customerEmail, attachments } = body;

      const ticket = new Ticket({
         title,
         description,
         priority: priority || "medium",
         customerEmail,
         attachments: attachments || [],
      });

      console.log("💾 Saving ticket to database...");
      await ticket.save();
      console.log("✅ Ticket saved successfully! ID:", ticket._id);

      return Response.json(ticket, { status: 201 });
   } catch (error) {
      console.error("❌ Error creating ticket:", error);
      console.error("Error details:", error.message);
      console.error("Stack trace:", error.stack);
      return Response.json({ error: "Failed to create ticket", details: error.message }, { status: 500 });
   }
}

export async function GET() {
   try {
      await dbConnect();

      const tickets = await Ticket.find({}).sort({ createdAt: -1 });

      return Response.json(tickets);
   } catch (error) {
      console.error("Error fetching tickets:", error);
      return Response.json({ error: "Failed to fetch tickets" }, { status: 500 });
   }
}
