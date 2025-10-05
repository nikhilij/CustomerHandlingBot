"use client";
import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useCopilotReadable, useCopilotAction } from "@copilotkit/react-core";
import { CopilotChat } from "@copilotkit/react-ui";
import "@copilotkit/react-ui/styles.css";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Paperclip, X, Bot, Shield } from "lucide-react";
import { useCopilotActions } from "../hooks/useCopilotActions";
import { processFiles } from "../utils/attachmentUtils";
import { getCache, setCache } from "../utils/cacheUtils";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { EmailInput } from "./chat/EmailInput";
import { EmailDisplay } from "./chat/EmailDisplay";
import { DebugConsole } from "./chat/DebugConsole";
import { AttachmentInjector } from "./chat/AttachmentInjector";

// Cache configuration
const AUTO_ACTION_COOLDOWN_MS = 1000 * 15;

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

export default function CustomerSupportChatV2() {
   const [customerEmail, setCustomerEmail] = useState("");
   const [emailInput, setEmailInput] = useState("");
   const [isClient, setIsClient] = useState(false);
   const [attachments, setAttachments] = useState([]);
   const lastSubmittedAttachmentsRef = useRef([]);
   const autoActionLastRunRef = useRef({ ticket: 0, warranty: 0, combined: 0 });
   const fileInputRef = useRef(null);

   // Track message-attachment associations
   const [messageAttachments, setMessageAttachments] = useState({});
   const messageCountRef = useRef(0);

   // Debug state
   const [debugLogs, setDebugLogs] = useState([]);
   const [showDebugConsole, setShowDebugConsole] = useState(false);

   const addDebugLog = useCallback((message, type = "info") => {
      setDebugLogs((prev) => [...prev, { message, type, time: new Date().toLocaleTimeString() }]);
   }, []);

   useEffect(() => {
      addDebugLog("CustomerSupportChatV2 component mounted with CopilotChat UI", "success");
   }, [addDebugLog]);

   const resolveCurrentAttachments = useCallback(() => {
      return attachments.length > 0 ? attachments : lastSubmittedAttachmentsRef.current || [];
   }, [attachments]);

   // Initialize client-side
   useEffect(() => {
      setIsClient(true);
      const cachedEmail = getCache();
      if (cachedEmail) {
         setCustomerEmail(cachedEmail);
         setEmailInput(cachedEmail);
      }
   }, []);

   // Cache email
   useEffect(() => {
      if (isClient && customerEmail) {
         setCache(customerEmail);
      }
   }, [customerEmail, isClient]);

   // Make customer context available to Copilot
   useCopilotReadable({
      description: "Customer support context",
      value: JSON.stringify({
         customerEmail: customerEmail || "Not provided",
         hasAttachments: attachments.length > 0,
      }),
   });

   // Use the Copilot actions hook
   const { inferWarrantyFields, createTicketViaApi, createWarrantyFlowViaApi } = useCopilotActions({
      customerEmail,
      messages: [], // CopilotChat manages messages internally
      addDebugLog,
      resolveCurrentAttachments,
   });

   const autoTriggerActionIfNeeded = useCallback(
      async (messageContent) => {
         if (!messageContent) return;

         const lowered = messageContent.toLowerCase();
         const hasWarranty = WARRANTY_KEYWORDS.some((kw) => lowered.includes(kw.toLowerCase()));
         const hasSupport = SUPPORT_KEYWORDS.some((kw) => lowered.includes(kw.toLowerCase()));

         let actionType = null;
         if (hasWarranty && hasSupport) actionType = "combined";
         else if (hasWarranty) actionType = "warranty";
         else if (hasSupport) actionType = "ticket";

         if (!actionType) return;

         if (!customerEmail) {
            addDebugLog(`⚠️ Auto action (${actionType}) skipped - no email`, "warning");
            return;
         }

         const lastRun = autoActionLastRunRef.current[actionType] || 0;
         const now = Date.now();
         if (now - lastRun < AUTO_ACTION_COOLDOWN_MS) {
            addDebugLog(`⏳ Auto action (${actionType}) suppressed (cooldown)`, "debug");
            return;
         }

         try {
            addDebugLog(`🤖 Auto-triggering ${actionType}`, "warning");

            if (actionType === "ticket") {
               const inferred = inferWarrantyFields({ issueDescription: messageContent });
               const { ticket } = await createTicketViaApi({
                  title: inferred.productName ? `${inferred.productName} - Support Issue` : undefined,
                  description: inferred.issueDescription || messageContent,
               });
               autoActionLastRunRef.current.ticket = now;
               toast.success(`✅ Ticket created! ID: ${ticket._id}`);
               addDebugLog(`✅ Ticket created: ${ticket._id}`, "success");
            } else {
               const inferred = inferWarrantyFields({ issueDescription: messageContent });

               if (!inferred.productName || !inferred.serialNumber) {
                  addDebugLog(`⚠️ Auto ${actionType} blocked - missing info`, "warning");
                  toast.warn("Need product name and serial number for warranty claim");
                  return;
               }

               const result = await createWarrantyFlowViaApi(inferred);
               autoActionLastRunRef.current[actionType] = now;
               const claimId = result?.warrantyClaim?._id;
               const ticketId = result?.ticket?._id;
               toast.success(`✅ Warranty flow created! Claim: ${claimId}, Ticket: ${ticketId}`);
               addDebugLog(`✅ Warranty flow created`, "success");
            }
         } catch (error) {
            addDebugLog(`❌ Auto action failed: ${error.message}`, "error");
         }
      },
      [addDebugLog, createTicketViaApi, createWarrantyFlowViaApi, customerEmail, inferWarrantyFields]
   );

   // File handling functions
   const handleFileChange = async (event) => {
      const files = Array.from(event.target.files);
      if (files.length === 0) return;

      addDebugLog(`📎 Processing ${files.length} file(s)...`, "info");
      const processedFiles = await processFiles(files);
      setAttachments((prev) => [...prev, ...processedFiles]);
      addDebugLog(`✅ ${processedFiles.length} file(s) attached`, "success");

      // Clear the file input
      event.target.value = "";
   };

   const removeAttachment = (index) => {
      const removed = attachments[index];
      setAttachments((prev) => prev.filter((_, i) => i !== index));
      addDebugLog(`🗑️ Removed attachment: ${removed.name}`, "info");
   };

   const handleAttachClick = () => {
      fileInputRef.current?.click();
   };

   if (!isClient) return null;

   return (
      <div className="w-full h-screen flex flex-col bg-background">
         {/* Debug Console Button */}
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
            <CardHeader className="border-b flex-shrink-0 bg-gradient-to-r from-blue-50 to-indigo-50">
               <div className="flex items-center justify-center gap-3">
                  <Avatar className="h-10 w-10 border-2 border-blue-500">
                     <AvatarFallback className="bg-blue-500 text-white">
                        <Bot className="h-6 w-6" />
                     </AvatarFallback>
                  </Avatar>
                  <CardTitle className="text-center text-xl">Customer Support Chat</CardTitle>
                  <Badge variant="outline" className="ml-2">
                     <Shield className="w-3 h-3 mr-1" />
                     AI Powered
                  </Badge>
               </div>
            </CardHeader>

            {/* Email Input */}
            {!customerEmail && (
               <EmailInput emailInput={emailInput} setEmailInput={setEmailInput} setCustomerEmail={setCustomerEmail} />
            )}

            {/* Show confirmed email */}
            {customerEmail && <EmailDisplay customerEmail={customerEmail} setCustomerEmail={setCustomerEmail} />}

            {/* Attachments Display - Only shows attachments being prepared for next message */}
            {attachments.length > 0 && (
               <CardContent className="border-b bg-gradient-to-r from-green-50 to-teal-50 py-3">
                  <div className="flex items-center gap-2 mb-2">
                     <Paperclip className="w-4 h-4 text-green-600" />
                     <span className="text-sm font-semibold text-gray-700">
                        Ready to send: {attachments.length} Attachment{attachments.length > 1 ? "s" : ""}
                     </span>
                     <Badge variant="outline" className="text-xs bg-white">
                        Will be sent with next message
                     </Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                     {attachments.map((file, index) => (
                        <Badge
                           key={index}
                           variant="secondary"
                           className="flex items-center gap-2 px-3 py-1.5 bg-white border border-green-200 hover:border-green-400 transition-colors"
                        >
                           <Paperclip className="w-3 h-3 text-green-600" />
                           <span className="text-xs font-medium">{file.name}</span>
                           <span className="text-xs text-gray-500">({Math.round(file.size / 1024)} KB)</span>
                           <button
                              onClick={() => removeAttachment(index)}
                              className="ml-1 hover:text-red-600 transition-colors"
                              aria-label="Remove attachment"
                           >
                              <X className="w-3 h-3" />
                           </button>
                        </Badge>
                     ))}
                  </div>
               </CardContent>
            )}

            {/* CopilotChat UI - This handles all chat functionality */}
            <div className="flex-1 overflow-hidden relative">
               {/* Inject attachments into the chat UI after user messages */}
               <AttachmentInjector
                  lastSubmittedAttachments={lastSubmittedAttachmentsRef.current}
                  isVisible={lastSubmittedAttachmentsRef.current.length > 0}
               />

               <CopilotChat
                  instructions={`You are a helpful customer support assistant for ${customerEmail || "our customer"}.
Help them with:
- Technical issues and troubleshooting
- Warranty claims and product replacements
- General support questions

Be friendly, professional, and ask for necessary details like product names, serial numbers, and issue descriptions when needed for warranty claims.${attachments.length > 0 ? `\n\nThe user has attached ${attachments.length} file(s): ${attachments.map((a) => a.name).join(", ")}` : ""}`}
                  labels={{
                     title: "Customer Support",
                     initial: "Hi! 👋 How can I help you today?",
                     placeholder: "Type your message...",
                  }}
                  onSubmitMessage={(message) => {
                     addDebugLog(`📨 User message: "${message.substring(0, 50)}..."`, "info");

                     // Store current attachments before clearing
                     if (attachments.length > 0) {
                        const messageId = `msg-${messageCountRef.current++}-${Date.now()}`;
                        lastSubmittedAttachmentsRef.current = [...attachments];

                        // Store attachment association with this message
                        setMessageAttachments((prev) => ({
                           ...prev,
                           [messageId]: [...attachments],
                        }));

                        addDebugLog(`📎 Submitted with ${attachments.length} attachment(s) [${messageId}]`, "info");

                        // Clear attachments from staging area after message is sent
                        setAttachments([]);
                     }

                     // Trigger auto-action in the background
                     autoTriggerActionIfNeeded(message).catch((err) => {
                        addDebugLog(`❌ Auto-trigger error: ${err.message}`, "error");
                     });
                  }}
                  className="h-full"
               />

               {/* Floating Attachment Button */}
               <div className="absolute bottom-20 left-4 z-10">
                  <Button
                     onClick={handleAttachClick}
                     variant="outline"
                     size="icon"
                     className="rounded-full shadow-lg bg-gradient-to-br from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white border-0 hover:scale-110 transition-transform"
                     title="Attach files (PDF, Images, Documents)"
                  >
                     <Paperclip className="w-5 h-5" />
                  </Button>
               </div>

               {/* Hidden File Input */}
               <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt"
               />
            </div>
         </Card>
      </div>
   );
}
