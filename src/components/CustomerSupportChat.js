"use client";
import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useCopilotReadable, useCopilotChat } from "@copilotkit/react-core";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Star } from "lucide-react";
import { Textarea } from "./ui/textarea";
import { Message } from "./chat/Message";
import { LoadingIndicator } from "./chat/LoadingIndicator";
import { EmailInput } from "./chat/EmailInput";
import { EmailDisplay } from "./chat/EmailDisplay";
import { ChatInput } from "./chat/ChatInput";
import { DebugConsole } from "./chat/DebugConsole";
import { useCopilotActions } from "../hooks/useCopilotActions";
import { processFiles } from "../utils/attachmentUtils";
import { getCache, setCache } from "../utils/cacheUtils";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Cache configuration
const AUTO_ACTION_COOLDOWN_MS = 1000 * 15; // 15 seconds between auto triggers per action type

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

export default function CustomerSupportChat() {
   const [customerEmail, setCustomerEmail] = useState("");
   const [emailInput, setEmailInput] = useState("");
   const [isClient, setIsClient] = useState(false);
   const [rating, setRating] = useState(0);
   const [showFeedback, setShowFeedback] = useState(false);
   const [feedbackComment, setFeedbackComment] = useState("");
   const fileInputRef = useRef(null);
   const [attachments, setAttachments] = useState([]);
   const lastSubmittedAttachmentsRef = useRef([]);
   const autoActionLastRunRef = useRef({ ticket: 0, warranty: 0, combined: 0 });

   // Debug state for console
   const [debugLogs, setDebugLogs] = useState([]);
   const [showDebugConsole, setShowDebugConsole] = useState(false);

   // Add debug logging function
   const addDebugLog = useCallback((message, type = "info") => {
      setDebugLogs((prev) => [...prev, { message, type, time: new Date().toLocaleTimeString() }]);
   }, []);

   useEffect(() => {
      addDebugLog("CustomerSupportChat component mounted.");
   }, [addDebugLog]);

   const resolveCurrentAttachments = useCallback(() => {
      const active = attachments && attachments.length > 0 ? attachments : lastSubmittedAttachmentsRef.current || [];
      return active;
   }, [attachments]);

   // Use CopilotKit for AI responses and actions with better error handling
   const copilotHook = useCopilotChat({
      instructions: `You are the AI support concierge for Nimbus Devices. Follow this workflow on every turn:

1. Greet the customer with empathy and restate their issue in plain language.
2. If any attachments or extracted invoice data are present, acknowledge them and summarise the key facts (invoice number, product, customer, amount) before doing anything else.
3. Collect or confirm the minimum information required:
   • Support ticket → issue summary.
   • Warranty claim → product name + serial number + issue description (invoice number/date when available).
   Ask concise follow-up questions when details are missing; reference what you already know.
4. Decide which Copilot action to call (required fields must be present before executing):
   • createTicket(title, description, priority) → Priority defaults to medium if you omit it.
   • createWarrantyClaim(productName, serialNumber, issueDescription).
   • createTicketAndWarrantyClaim(productName, serialNumber, issueDescription, invoiceNumber?, purchaseDate?).
   If any required field is missing, ask a brief follow-up question, then call the action as soon as the information is available.
   Never claim something has been created unless you actually call the corresponding action.
5. After an action returns, quote the IDs you received and outline next steps for the customer.
6. Offer further assistance or the feedback form once their main request is handled.

Style guardrails:
• Keep responses structured with short paragraphs or bullet points.
• Confirm receipt of attachments explicitly.
• Do not repeat the same question; use the information already captured.
• Be proactive but never invent data.

Available Copilot actions:
- createTicket(title, description, priority)
- createWarrantyClaim(productName, serialNumber, issueDescription)
- createTicketAndWarrantyClaim(productName, serialNumber, issueDescription)
- submitFeedback(rating, comment, category)`,
      // When a new message is added, scroll to the bottom of the chat
      onNewMessage: () => {
         addDebugLog("📨 New message received from AI", "info");
         setTimeout(() => {
            const chatContainer = document.getElementById("chat-container");
            if (chatContainer) {
               chatContainer.scrollTop = chatContainer.scrollHeight;
            }
         }, 100);
      },
   });

   const { messages, sendMessage, input, setInput, isLoading, visibleMessages } = copilotHook || {};

   const previousCopilotStateRef = useRef({ messageCount: 0, loading: false });

   // Debug CopilotKit state without causing render loops
   useEffect(() => {
      const messageCount = messages?.length ?? 0;
      const loading = Boolean(isLoading);
      const prev = previousCopilotStateRef.current;

      if (prev.messageCount === messageCount && prev.loading === loading) {
         return;
      }

      previousCopilotStateRef.current = { messageCount, loading };
      addDebugLog(`CopilotKit state updated → messages: ${messageCount}, loading: ${loading}`, "debug");
   }, [messages, isLoading, addDebugLog]);

   const messagesToRender = useMemo(() => {
      const copilotMessages = (visibleMessages && visibleMessages.length > 0 ? visibleMessages : messages) ?? [];
      return copilotMessages;
   }, [messages, visibleMessages]);
   const effectiveInput = input;
   const effectiveIsLoading = typeof isLoading === "boolean" ? isLoading : false;

   // Initialize client-side rendering flag and load cache
   useEffect(() => {
      setIsClient(true);
      const cachedEmail = getCache();
      if (cachedEmail) {
         setCustomerEmail(cachedEmail);
         setEmailInput(cachedEmail);
      }
   }, []);

   // Cache email whenever it changes
   useEffect(() => {
      if (isClient && customerEmail) {
         setCache(customerEmail);
      }
   }, [customerEmail, isClient]);

   const readableValue = useMemo(
      () => messagesToRender.map((msg) => `${msg.role}: ${msg.content}`).join("\n"),
      [messagesToRender]
   );

   // Make current conversation available to Copilot
   useCopilotReadable({
      description: "Current customer support conversation",
      value: readableValue,
   });

   // Use the Copilot actions hook
   const { inferWarrantyFields, createTicketViaApi, createWarrantyFlowViaApi } = useCopilotActions({
      customerEmail,
      messages: messagesToRender,
      addDebugLog,
      resolveCurrentAttachments,
   });

   const autoTriggerActionIfNeeded = useCallback(
      async (messageContent) => {
         if (!messageContent) return;

         const lowered = messageContent.toLowerCase();
         const hasWarranty = WARRANTY_KEYWORDS.some((keyword) => lowered.includes(keyword.toLowerCase()));
         const hasSupport = SUPPORT_KEYWORDS.some((keyword) => lowered.includes(keyword.toLowerCase()));

         let actionType = null;
         if (hasWarranty && hasSupport) actionType = "combined";
         else if (hasWarranty) actionType = "warranty";
         else if (hasSupport) actionType = "ticket";

         if (!actionType) {
            return;
         }

         if (!customerEmail) {
            addDebugLog(
               `⚠️ Auto action (${actionType}) skipped because customer email is missing. Prompt user to provide email first.`,
               "warning"
            );
            return;
         }

         const lastRun = autoActionLastRunRef.current[actionType] || 0;
         const now = Date.now();
         if (now - lastRun < AUTO_ACTION_COOLDOWN_MS) {
            addDebugLog(
               `⏳ Auto action (${actionType}) suppressed to prevent duplicates (last run ${Math.round(
                  (now - lastRun) / 1000
               )}s ago).`,
               "debug"
            );
            return;
         }

         try {
            addDebugLog(
               `🤖 Auto-triggering ${
                  actionType === "combined" ? "support ticket + warranty claim" : `${actionType} creation`
               } based on user message keywords.`,
               "warning"
            );

            if (actionType === "ticket") {
               const inferred = inferWarrantyFields({ issueDescription: messageContent });
               const { ticket, finalTitle } = await createTicketViaApi({
                  title: inferred.productName ? `${inferred.productName} - Support Issue` : undefined,
                  description: inferred.issueDescription || messageContent,
               });
               autoActionLastRunRef.current.ticket = now;
               toast.success(`✅ AUTO: Ticket created! ID: ${ticket._id}`);
               addDebugLog(`✅ AUTO ticket created with ID: ${ticket._id} ("${finalTitle}")`, "success");
            } else {
               const inferred = inferWarrantyFields({ issueDescription: messageContent });

               if (!inferred.productName || !inferred.serialNumber) {
                  addDebugLog(
                     `⚠️ Auto ${actionType} blocked — missing ${
                        !inferred.productName && !inferred.serialNumber
                           ? "product name and serial number"
                           : !inferred.productName
                             ? "product name"
                             : "serial number"
                     }. Waiting for more info before creating records.`,
                     "warning"
                  );
                  toast.warn(
                     "Need more details to create your warranty claim. Please share the product name and serial number."
                  );
                  return;
               }

               const result = await createWarrantyFlowViaApi(inferred);
               autoActionLastRunRef.current[actionType] = now;
               autoActionLastRunRef.current.ticket = now;
               autoActionLastRunRef.current.warranty = now;
               const claimId = result?.warrantyClaim?._id;
               const ticketId = result?.ticket?._id;
               toast.success(
                  `✅ AUTO: Warranty flow executed! Claim ID: ${claimId || "-"}, Ticket ID: ${ticketId || "-"}`
               );
               addDebugLog(
                  `✅ AUTO warranty flow created - Claim ID: ${claimId || "unknown"}, Ticket ID: ${ticketId || "unknown"}`,
                  "success"
               );
            }
         } catch (error) {
            console.error("Auto action error", error);
            addDebugLog(`❌ Auto action (${actionType}) failed: ${error.message}`, "error");
         }
      },
      [addDebugLog, createTicketViaApi, createWarrantyFlowViaApi, customerEmail, inferWarrantyFields]
   );

   const submitFeedback = async () => {
      if (rating > 0 && feedbackComment.trim()) {
         try {
            await fetch("/api/feedback", {
               method: "POST",
               headers: { "Content-Type": "application/json" },
               body: JSON.stringify({ customerEmail, rating, comment: feedbackComment, category: "support" }),
            });
            setShowFeedback(false);
            setRating(0);
            setFeedbackComment("");
            alert("Thank you for your feedback!");
         } catch (error) {
            console.error("Error submitting feedback:", error);
         }
      }
   };

   const handleFileChange = async (event) => {
      const files = Array.from(event.target.files);
      const processedFiles = await processFiles(files);
      setAttachments((prev) => [...prev, ...processedFiles]);
      // Clear the file input so the same file can be selected again
      event.target.value = "";
   };

   const removeAttachment = (index) => {
      setAttachments((prev) => prev.filter((_, i) => i !== index));
   };

   // Adjust the handleSendMessage function
   const handleSendMessage = () => {
      if (effectiveIsLoading || ((!effectiveInput || !effectiveInput.trim()) && attachments.length === 0)) return;

      let messageContent = effectiveInput || "";
      if (attachments.length > 0) {
         messageContent += `\n\n---\nAttachments:\n${attachments.map((att) => `- ${att.name} (${Math.round(att.size / 1024)} KB)`).join("\n")}`;
      }

      if (sendMessage && typeof sendMessage === "function") {
         addDebugLog(`📤 Sending message via CopilotKit: \"${messageContent.substring(0, 50)}...\"`, "info");
         sendMessage(messageContent);
      } else {
         addDebugLog("⚠️ CopilotKit not available, message not sent.", "error");
         toast.error("Could not send message. CopilotKit is not connected.");
      }

      autoTriggerActionIfNeeded(messageContent);

      if (setInput && typeof setInput === "function") {
         setInput("");
      }
      setAttachments([]);
   };
   return (
      <div className="w-full h-screen flex flex-col bg-background">
         {/* Debug Console Button - Fixed position */}
         <div className="fixed top-4 right-4 z-50">
            <Button
               onClick={() => setShowDebugConsole(!showDebugConsole)}
               variant="outline"
               size="sm"
               className="bg-white shadow-lg border-2"
            >
               🔍 Debug Console ({debugLogs.length})
            </Button>
         </div>

         {/* Debug Console Modal */}
         <DebugConsole
            showDebugConsole={showDebugConsole}
            setShowDebugConsole={setShowDebugConsole}
            debugLogs={debugLogs}
            setDebugLogs={setDebugLogs}
            addDebugLog={addDebugLog}
         />

         <Card className="flex-1 flex flex-col m-0 rounded-none border-0 overflow-hidden">
            <CardHeader className="border-b flex-shrink-0">
               <CardTitle className="text-center">Customer Support Chat</CardTitle>
            </CardHeader>

            {/* Email Input - Fixed at top */}
            {!customerEmail && (
               <EmailInput emailInput={emailInput} setEmailInput={setEmailInput} setCustomerEmail={setCustomerEmail} />
            )}

            {/* Show confirmed email with option to change */}
            {customerEmail && <EmailDisplay customerEmail={customerEmail} setCustomerEmail={setCustomerEmail} />}

            {/* Chat Messages - Scrollable area */}
            <div id="chat-container" className="flex-1 overflow-y-auto p-4">
               {messagesToRender && messagesToRender.map((msg, index) => <Message key={index} msg={msg} />)}
               {effectiveIsLoading && messagesToRender && messagesToRender.length > 0 && <LoadingIndicator />}
            </div>

            {/* Input Area - Fixed at bottom */}
            <ChatInput
               effectiveInput={effectiveInput}
               setInput={setInput}
               handleSendMessage={handleSendMessage}
               fileInputRef={fileInputRef}
               effectiveIsLoading={effectiveIsLoading}
               handleFileChange={handleFileChange}
               attachments={attachments}
               removeAttachment={removeAttachment}
            />
         </Card>

         {/* Feedback Dialog */}
         <Dialog open={showFeedback} onOpenChange={setShowFeedback}>
            <DialogContent>
               <DialogHeader>
                  <DialogTitle>Provide Feedback</DialogTitle>
               </DialogHeader>
               <div className="flex justify-center my-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                     <Star
                        key={star}
                        className={`w-8 h-8 cursor-pointer ${
                           rating >= star ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
                        }`}
                        onClick={() => setRating(star)}
                     />
                  ))}
               </div>
               <Textarea
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder="Tell us more about your experience..."
               />
               <Button onClick={submitFeedback} className="mt-4">
                  Submit
               </Button>
            </DialogContent>
         </Dialog>
      </div>
   );
}
