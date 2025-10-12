import OpenAI from "openai";
import PDFParser from "pdf2json";

// Check for Azure OpenAI configuration first
const azureOpenAIKey = process.env.AZURE_OPENAI_API_KEY;
const azureOpenAIEndpoint = process.env.AZURE_OPENAI_ENDPOINT;
const azureOpenAIDeploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME;
const azureOpenAIApiVersion = process.env.AZURE_OPENAI_API_VERSION || "2024-12-01-preview";

// Fallback to standard OpenAI if Azure not configured
const openaiApiKey = process.env.OPENAI_API_KEY;

// Initialize OpenAI client
let openai;

if (azureOpenAIKey && azureOpenAIEndpoint && azureOpenAIDeploymentName) {
   // Use Azure OpenAI
   openai = new OpenAI({
      apiKey: azureOpenAIKey,
      baseURL: `${azureOpenAIEndpoint}/openai/deployments/${azureOpenAIDeploymentName}`,
      defaultQuery: { "api-version": azureOpenAIApiVersion },
      defaultHeaders: { "api-key": azureOpenAIKey },
   });
} else if (openaiApiKey) {
   // Use standard OpenAI
   openai = new OpenAI({
      apiKey: openaiApiKey,
   });
} else {
   throw new Error(
      "Missing OpenAI configuration. Please provide either Azure OpenAI details or OpenAI API key for /api/chat"
   );
}

export async function POST(req) {
   try {
      const body = await req.json();
      const { message, history = [], customerEmail, attachments = [] } = body;

      // Build messages array for the chat completion
      const systemPrompt = `You are a helpful, empathetic customer support assistant. Answer politely, ask clarifying questions when needed, and when appropriate offer to create a support ticket. 

When a PDF document is attached and its content is extracted, carefully analyze ALL the information in it including:
- Invoice numbers, amounts, dates
- Product/service details
- Customer information
- Any issues or discrepancies
- Payment status

**IMPORTANT - Warranty Claims:**
When a customer mentions ANY of these keywords: "warranty", "warranty claim", "claim warranty", "RMA", "replacement", "malfunction", "not working", "defective", "broken":
1. Extract product details from the conversation or attached invoice
2. Ask for the serial number if not provided
3. Ask for the issue description
4. Use the createWarrantyClaim action to process the warranty claim
5. Also create a support ticket automatically

Provide a clear, structured analysis and offer relevant assistance based on the document content. Customer email: ${customerEmail || "unknown"}.`;

      const messages = [
         { role: "system", content: systemPrompt },
         // map any previous history
         ...history.map((m) => ({ role: m.sender === "user" ? "user" : "assistant", content: m.text })),
         { role: "user", content: message },
      ];

      // If attachments are present, attempt to extract text from PDFs and append to messages
      if ((attachments || []).length > 0)
         console.log(
            "Received attachments:",
            attachments.map((a) => a.filename)
         );
      for (const att of attachments || []) {
         try {
            // Extract text from PDF attachments
            if (
               att.contentType === "application/pdf" ||
               (att.filename && att.filename.toLowerCase().endsWith(".pdf"))
            ) {
               try {
                  const base64 = (att.data || "").split(",")[1] || "";
                  if (base64) {
                     // Fast PDF parsing with pdf2json
                     const startTime = Date.now();
                     const buffer = Buffer.from(base64, "base64");

                     const pdfParser = new PDFParser();

                     const extractedText = await new Promise((resolve, reject) => {
                        pdfParser.on("pdfParser_dataReady", (pdfData) => {
                           try {
                              // Extract text from all pages
                              const text = pdfData.Pages.map((page) => {
                                 return page.Texts.map((textItem) => {
                                    return decodeURIComponent(textItem.R.map((r) => r.T).join(" "));
                                 }).join(" ");
                              }).join("\n\n");
                              resolve(text);
                           } catch (err) {
                              reject(err);
                           }
                        });

                        pdfParser.on("pdfParser_dataError", (err) => reject(err));

                        pdfParser.parseBuffer(buffer);
                     });

                     const parseTime = Date.now() - startTime;
                     console.log(`⚡ PDF parsed in ${parseTime}ms`);

                     if (extractedText.trim()) {
                        messages.push({
                           role: "user",
                           content: `[PDF Document: ${att.filename}]\n\nExtracted Content:\n${extractedText.substring(0, 4000)}${extractedText.length > 4000 ? "\n\n[Content truncated...]" : ""}`,
                        });
                        console.log(`✓ Extracted ${extractedText.length} characters from ${att.filename}`);
                     } else {
                        messages.push({
                           role: "user",
                           content: `[PDF Document Attached: ${att.filename}] - PDF file received but no text could be extracted. It may contain only images or be encrypted.`,
                        });
                     }
                  }
               } catch (pdfError) {
                  console.error("PDF parsing error:", pdfError);
                  messages.push({
                     role: "user",
                     content: `[PDF Document: ${att.filename}] - PDF file received but could not be parsed. Please provide the information manually if needed.`,
                  });
               }
            } else if (att.contentType && att.contentType.startsWith("image/")) {
               messages.push({
                  role: "user",
                  content: `[Image Attached: ${att.filename}] - Customer has provided an image file. Please acknowledge receipt and assist accordingly.`,
               });
            } else {
               messages.push({
                  role: "user",
                  content: `[File Attached: ${att.filename} (${att.contentType})] - Customer has provided a file attachment. Please acknowledge receipt and assist accordingly.`,
               });
            }
         } catch (e) {
            console.error("Attachment processing error", e);
            messages.push({
               role: "user",
               content: `Attachment ${att.filename} was received but could not be processed.`,
            });
         }
      }

      // If using Azure OpenAI, the model name is handled through the deployment
      // If using standard OpenAI, specify a model explicitly
      const resp = await openai.chat.completions.create({
         model: azureOpenAIKey ? azureOpenAIDeploymentName : "gpt-4-turbo",
         messages,
         max_tokens: 800,
         temperature: 0.2,
      });

      const assistant = resp.choices?.[0]?.message?.content || resp.choices?.[0]?.delta?.content || "";

      // Include extraction info if PDFs were processed
      const pdfInfo = attachments
         .filter(
            (att) =>
               att.contentType === "application/pdf" || (att.filename && att.filename.toLowerCase().endsWith(".pdf"))
         )
         .map((att) => att.filename);

      return new Response(
         JSON.stringify({
            text: assistant,
            extractedPdfs: pdfInfo.length > 0 ? pdfInfo : undefined,
         }),
         { status: 200 }
      );
   } catch (err) {
      console.error("Chat error", err);
      // Return detailed error in development for debugging
      const body = { error: err?.message || "Chat failed" };
      if (process.env.NODE_ENV !== "production") body.stack = err?.stack;
      return new Response(JSON.stringify(body), { status: 500 });
   }
}
