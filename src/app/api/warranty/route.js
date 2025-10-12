import dbConnect from "../../../lib/mongodb";
import WarrantyClaim from "../../../models/WarrantyClaim";
import Ticket from "../../../models/Ticket";

export async function POST(request) {
   try {
      await dbConnect();

      const {
         customerName,
         customerEmail,
         productName,
         serialNumber,
         invoiceNumber,
         purchaseDate,
         issueDescription,
         priority,
         attachments,
         extractedInvoiceData,
         claimAmount,
      } = await request.json();

      // Create the warranty claim
      const warrantyClaim = new WarrantyClaim({
         customerName,
         customerEmail,
         productName,
         serialNumber,
         invoiceNumber,
         purchaseDate,
         issueDescription,
         priority: priority || "medium",
         attachments: attachments || [],
         extractedInvoiceData,
         claimAmount,
      });

      await warrantyClaim.save();

      // Optionally create a linked support ticket
      const ticket = new Ticket({
         title: `Warranty Claim: ${productName}`,
         description: `Warranty claim for ${productName} (Serial: ${serialNumber})\n\nIssue: ${issueDescription}`,
         priority: priority || "medium",
         customerEmail,
         attachments: attachments || [],
      });

      await ticket.save();

      // Link the ticket to the warranty claim
      warrantyClaim.supportTicketId = ticket._id;
      await warrantyClaim.save();

      console.log("✅ Warranty claim created:", warrantyClaim._id);
      console.log("✅ Support ticket created:", ticket._id);

      return new Response(
         JSON.stringify({
            warrantyClaim,
            ticket,
            message: "Warranty claim and support ticket created successfully",
         }),
         {
            status: 201,
            headers: { "Content-Type": "application/json" },
         }
      );
   } catch (error) {
      console.error("❌ Error creating warranty claim:", error);
      return new Response(JSON.stringify({ error: "Failed to create warranty claim", details: error.message }), {
         status: 500,
         headers: { "Content-Type": "application/json" },
      });
   }
}

export async function GET(request) {
   try {
      await dbConnect();

      const { searchParams } = new URL(request.url);
      const customerEmail = searchParams.get("customerEmail");

      let query = {};
      if (customerEmail) {
         query.customerEmail = customerEmail;
      }

      const warrantyClaims = await WarrantyClaim.find(query).populate("supportTicketId").sort({ createdAt: -1 });

      return new Response(JSON.stringify(warrantyClaims), {
         status: 200,
         headers: { "Content-Type": "application/json" },
      });
   } catch (error) {
      console.error("❌ Error fetching warranty claims:", error);
      return new Response(JSON.stringify({ error: "Failed to fetch warranty claims" }), {
         status: 500,
         headers: { "Content-Type": "application/json" },
      });
   }
}
