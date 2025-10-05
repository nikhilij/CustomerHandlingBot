import { useCopilotAction } from "@copilotkit/react-core";
import { useCallback, useMemo } from "react";

const WARRANTY_KEYWORDS = [
   "warranty",
   "claim",
   "rma",
   "replacement",
   "malfunction",
   "not working",
   "defective",
   "broken",
   "faulty",
   "doesn't work",
   "stopped working",
   "damaged",
];

const SUPPORT_KEYWORDS = ["help", "support", "issue", "problem", "technical support", "assistance", "trouble"];

const toCamelCase = (value = "") =>
   value
      .toLowerCase()
      .replace(/[^a-z0-9]+(.)?/g, (_, chr) => (chr ? chr.toUpperCase() : ""))
      .replace(/^[A-Z]/, (chr) => chr.toLowerCase());

const cleanLabelValue = (value = "") =>
   value
      .replace(/\*\*/g, "")
      .replace(/\r/g, "")
      .replace(/^[-•\s]+/, "")
      .trim();

const parseFlexibleDate = (input) => {
   if (!input) return null;
   const normalized = input.trim();
   const iso = Date.parse(normalized);
   if (!Number.isNaN(iso)) return new Date(iso);
   const dotFormat = normalized.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/);
   if (dotFormat) {
      const [, day, month, year] = dotFormat;
      const fullYear = year.length === 2 ? `20${year}` : year;
      return new Date(`${fullYear.padStart(4, "0")}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`);
   }
   return null;
};

const parseInvoiceSummaryMarkdown = (markdown) => {
   if (!markdown) return null;
   const result = {};
   const lines = markdown.split(/\r?\n/);
   const keyValueRegex = /^[-•\s]*\*{0,2}([^*:]+?)\*{0,2}[:：]\s*(.+)$/i;

   for (const line of lines) {
      const match = line.match(keyValueRegex);
      if (!match) continue;
      const key = toCamelCase(match[1].trim());
      if (!key) continue;
      const value = cleanLabelValue(match[2]);
      if (!value) continue;

      if (result[key] === undefined) result[key] = value;
      else if (Array.isArray(result[key])) result[key].push(value);
      else result[key] = [result[key], value];
   }

   if (Object.keys(result).length === 0) {
      return { rawText: cleanLabelValue(markdown) };
   }

   return { ...result, rawText: cleanLabelValue(markdown) };
};

const normalizeAttachmentsForApi = (attachments = []) =>
   attachments.map(({ name, content, type }) => ({ filename: name, data: content, contentType: type }));

export const useCopilotActions = ({ customerEmail, messages, addDebugLog, resolveCurrentAttachments }) => {
   const messagesToRender = useMemo(() => messages || [], [messages]);
   const inferWarrantyFields = useCallback(
      (params = {}) => {
         const text = messagesToRender.map((m) => m.content).join("\n");
         const latestAssistantContent =
            messagesToRender.filter((m) => m.role === "assistant").slice(-1)[0]?.content || "";
         const invoiceSummary = parseInvoiceSummaryMarkdown(latestAssistantContent);

         const out = { ...params };
         const sanitizedText = text.replace(/\r/g, "\n").replace(/\*\*/g, "").replace(/[•\t]/g, " ");

         const assignIfEmpty = (key, value) => {
            if (!out[key] && value) {
               out[key] = typeof value === "string" ? value.trim() : value;
            }
         };

         if (invoiceSummary) {
            assignIfEmpty("invoiceNumber", invoiceSummary.invoiceNumber);
            assignIfEmpty(
               "productName",
               invoiceSummary.productDescription || invoiceSummary.productName || invoiceSummary.product
            );
            assignIfEmpty("customerName", invoiceSummary.customer || invoiceSummary.customerName);

            if (!out.purchaseDate) {
               const dateCandidate =
                  invoiceSummary.purchaseDate || invoiceSummary.invoiceDate || invoiceSummary.orderDate;
               const parsedDate = parseFlexibleDate(dateCandidate);
               if (parsedDate) out.purchaseDate = parsedDate;
            }
         }

         if (!out.invoiceNumber) {
            const inv = sanitizedText.match(/invoice(?: number)?[:\s-]*['"]?([A-Z0-9-/]+)['"]?/i);
            const candidate = inv?.[1]?.trim();
            if (candidate && !/\.pdf$/i.test(candidate)) {
               out.invoiceNumber = candidate;
            }
         }

         if (!out.serialNumber) {
            const serialRegexes = [
               /serial\s*(?:number|no\.?|#)?(?:\s*of[^:]*?)?\s*(?:is|:)?\s*['"]?([A-Z0-9-]{2,})['"]?/i,
               /\bs\/?n[:\s#-]*['"]?([A-Z0-9-]{2,})['"]?/i,
            ];
            for (const regex of serialRegexes) {
               const match = sanitizedText.match(regex);
               if (match) {
                  out.serialNumber = match[1].replace(/['"]/g, "").toUpperCase();
                  break;
               }
            }
         }

         if (!out.purchaseDate) {
            const d = sanitizedText.match(/(\d{4}-\d{2}-\d{2})/);
            if (d) out.purchaseDate = new Date(d[1]);
            else {
               const euDate = sanitizedText.match(/(\d{1,2}[./-]\d{1,2}[./-]\d{2,4})/);
               const parsedEu = parseFlexibleDate(euDate?.[1]);
               if (parsedEu) out.purchaseDate = parsedEu;
            }
         }

         if (!out.productName) {
            const productMatch = sanitizedText.match(/product(?: description| name)?[:\s-]+([^\n]+)/i);
            if (productMatch) {
               out.productName = cleanLabelValue(productMatch[1]);
            } else {
               const productLine = sanitizedText
                  .split("\n")
                  .find((l) => /keyboard|mouse|headset|monitor|laptop|asus|logitech|kw100/i.test(l));
               if (productLine) {
                  out.productName = cleanLabelValue(productLine.replace(/invoice.*|amount.*|date.*/i, ""));
               }
            }
         }

         if (!out.issueDescription) {
            out.issueDescription = "Customer reported product malfunction.";
         }
         if (!out.customerName) {
            out.customerName = "Customer";
         }

         if (out.invoiceNumber) {
            out.invoiceNumber = out.invoiceNumber.replace(/['"]/g, "").trim();
         }
         if (out.productName) {
            out.productName = cleanLabelValue(out.productName)
               .replace(/^product\s*(?:description|name)[:：]?/i, "")
               .trim();
         }
         if (out.serialNumber) {
            out.serialNumber = out.serialNumber.replace(/['"]/g, "").toUpperCase();
         }

         return out;
      },
      [messagesToRender]
   );

   const createTicketViaApi = useCallback(
      async ({ title, description, priority } = {}) => {
         if (!customerEmail) {
            throw new Error("Please provide your email address first.");
         }

         const inferred = inferWarrantyFields();
         const finalTitle =
            title || (inferred.productName ? `${inferred.productName} - Support Issue` : "Support Request");
         const finalDescription =
            description ||
            `Customer: ${customerEmail}\nProduct: ${inferred.productName || "Unknown"}\nSerial: ${
               inferred.serialNumber || "Unknown"
            }\n\nIssue: ${inferred.issueDescription}`;
         const finalPriority = priority || "medium";
         const sourceAttachments = resolveCurrentAttachments();
         const normalizedAttachments = normalizeAttachmentsForApi(sourceAttachments);

         const response = await fetch("/api/tickets", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
               title: finalTitle,
               description: finalDescription,
               priority: finalPriority,
               customerEmail,
               attachments: normalizedAttachments,
            }),
         });

         const data = await response.json();
         if (!response.ok) {
            throw new Error(data?.details || data?.error || `Failed to create ticket (status ${response.status})`);
         }

         addDebugLog(`✅ Ticket created with ID: ${data._id}`, "success");
         return { ticket: data, finalTitle, finalDescription, finalPriority };
      },
      [customerEmail, inferWarrantyFields, addDebugLog, resolveCurrentAttachments]
   );

   const createWarrantyFlowViaApi = useCallback(
      async (params = {}) => {
         if (!customerEmail) {
            throw new Error("Please provide your email address first.");
         }

         const inferred = inferWarrantyFields(params);
         if (!inferred.productName || !inferred.serialNumber) {
            throw new Error(
               !inferred.productName && !inferred.serialNumber
                  ? "Product name and serial number are required before creating a warranty claim."
                  : !inferred.productName
                    ? "Product name is required before creating a warranty claim."
                    : "Serial number is required before creating a warranty claim."
            );
         }
         const sourceAttachments = resolveCurrentAttachments();
         const normalizedAttachments = normalizeAttachmentsForApi(sourceAttachments);
         const latestAssistantContent =
            messagesToRender.filter((m) => m.role === "assistant").slice(-1)[0]?.content || null;
         const parsedInvoiceSummary = parseInvoiceSummaryMarkdown(latestAssistantContent);
         const extractedInvoiceData =
            parsedInvoiceSummary ||
            (latestAssistantContent ? { rawText: cleanLabelValue(latestAssistantContent) } : null);

         const payload = {
            customerName: inferred.customerName || "Customer",
            customerEmail,
            productName: inferred.productName,
            serialNumber: inferred.serialNumber,
            invoiceNumber: inferred.invoiceNumber,
            purchaseDate: inferred.purchaseDate ? new Date(inferred.purchaseDate) : null,
            issueDescription: inferred.issueDescription,
            priority: params.priority || "high",
            attachments: normalizedAttachments,
            extractedInvoiceData,
            claimAmount: params.claimAmount,
         };

         const response = await fetch("/api/warranty", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
         });

         const data = await response.json();
         if (!response.ok) {
            throw new Error(
               data?.details || data?.error || `Failed to create warranty claim (status ${response.status})`
            );
         }

         addDebugLog(
            `✅ Warranty flow success - Claim: ${data?.warrantyClaim?._id}, Ticket: ${data?.ticket?._id}`,
            "success"
         );

         return { ...data, payload };
      },
      [customerEmail, inferWarrantyFields, messagesToRender, addDebugLog, resolveCurrentAttachments]
   );

   // Action to create a support ticket
   useCopilotAction({
      name: "createTicket",
      description: "Create a new support ticket for the customer.",
      parameters: [
         {
            name: "title",
            type: "string",
            description: "Brief title for the support ticket",
            required: true,
         },
         {
            name: "description",
            type: "string",
            description: "Detailed description of the issue",
            required: true,
         },
         {
            name: "priority",
            type: "string",
            enum: ["low", "medium", "high", "urgent"],
            description: "Urgency level for the request",
            required: false,
         },
      ],
      handler: async ({ title, description, priority }) => {
         const logMessage = `🎫 CREATE TICKET ACTION CALLED! Title: ${title}, Priority: ${priority}`;
         console.log(logMessage, { title, description, priority, customerEmail });
         addDebugLog(logMessage, "info");

         try {
            const { ticket, finalTitle } = await createTicketViaApi({ title, description, priority });
            return `TICKET CREATED! ID: ${ticket._id}. Title: "${finalTitle}".`;
         } catch (error) {
            console.error("❌ Error creating ticket:", error);
            addDebugLog(`❌ Ticket creation failed: ${error.message}`, "error");
            return `Failed to create ticket: ${error.message}`;
         }
      },
   });

   // Action to create a warranty claim
   useCopilotAction({
      name: "createWarrantyClaim",
      description: "Create a warranty claim for a product.",
      parameters: [
         { name: "productName", type: "string", description: "Name of the product", required: true },
         { name: "serialNumber", type: "string", description: "Device serial number", required: true },
         {
            name: "issueDescription",
            type: "string",
            description: "Customer reported malfunction details",
            required: true,
         },
      ],
      handler: async (params) => {
         const logMessage = `🛡️ CREATE WARRANTY CLAIM ACTION CALLED! Product: ${params.productName}, Serial: ${params.serialNumber}`;
         console.log(logMessage, { params, customerEmail });
         addDebugLog(logMessage, "info");

         try {
            const result = await createWarrantyFlowViaApi(params);
            return `WARRANTY CLAIM CREATED! Claim ID: ${result.warrantyClaim._id}, Ticket ID: ${result.ticket._id}.`;
         } catch (error) {
            console.error("❌ Error creating warranty claim:", error);
            addDebugLog(`❌ Warranty claim failed: ${error.message}`, "error");
            return `Failed to create warranty claim: ${error.message}`;
         }
      },
   });

   // Action to create both ticket and warranty claim
   useCopilotAction({
      name: "createTicketAndWarrantyClaim",
      description:
         "Create both a support ticket and warranty claim when customer needs both. Use this when customer explicitly asks for both ticket and warranty claim.",
      parameters: [
         {
            name: "productName",
            type: "string",
            description: "Name of the product",
            required: true,
         },
         {
            name: "serialNumber",
            type: "string",
            description: "Product serial number",
            required: true,
         },
         {
            name: "issueDescription",
            type: "string",
            description: "Detailed description of the product issue/malfunction",
            required: true,
         },
         {
            name: "invoiceNumber",
            type: "string",
            description: "Invoice number if available",
            required: false,
         },
         {
            name: "purchaseDate",
            type: "string",
            description: "Purchase date if known (YYYY-MM-DD format)",
            required: false,
         },
      ],
      handler: async ({ productName, serialNumber, issueDescription, invoiceNumber, purchaseDate }) => {
         const logMessage = `🚀 CREATE TICKET AND WARRANTY CLAIM ACTION CALLED! Product: ${productName}, Serial: ${serialNumber}`;
         console.log(logMessage, {
            productName,
            serialNumber,
            issueDescription,
            invoiceNumber,
            purchaseDate,
            customerEmail,
         });
         addDebugLog(logMessage, "info");

         try {
            const result = await createWarrantyFlowViaApi({
               productName,
               serialNumber,
               issueDescription,
               invoiceNumber,
               purchaseDate,
            });

            return `TICKET AND WARRANTY CLAIM CREATED SUCCESSFULLY! Warranty Claim ID: ${result.warrantyClaim._id}, Ticket ID: ${result.ticket._id}. Both have been saved to the database.`;
         } catch (error) {
            console.error("❌ Error creating warranty claim and ticket:", error);
            addDebugLog(`❌ Combined action error: ${error.message}`, "error");
            return `Failed to create warranty claim and ticket: ${error.message}`;
         }
      },
   });

   // Action to submit feedback
   useCopilotAction({
      name: "submitFeedback",
      description: "Submit customer feedback with rating and comment",
      parameters: [
         { name: "rating", type: "number" },
         { name: "comment", type: "string" },
         { name: "category", type: "string", enum: ["support", "product", "service", "general"] },
      ],
      handler: async ({ rating, comment, category }) => {
         if (!customerEmail) return "Please provide your email address first.";
         await fetch("/api/feedback", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ customerEmail, rating, comment, category: category || "general" }),
         });
         return `Feedback submitted successfully with ${rating} stars`;
      },
   });

   return {
      inferWarrantyFields,
      createTicketViaApi,
      createWarrantyFlowViaApi,
   };
};
