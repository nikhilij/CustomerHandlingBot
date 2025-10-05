import React, { useEffect, useRef } from "react";

/**
 * Component that injects attachment display into the chat UI
 * This monitors the chat container and adds attachment badges below user messages
 */
export const AttachmentInjector = ({ lastSubmittedAttachments, isVisible }) => {
   const attachmentsRef = useRef(lastSubmittedAttachments);
   const hasInjectedRef = useRef(false);

   // Update ref when attachments change
   useEffect(() => {
      if (lastSubmittedAttachments && lastSubmittedAttachments.length > 0) {
         attachmentsRef.current = lastSubmittedAttachments;
         hasInjectedRef.current = false; // Reset flag when new attachments arrive
      }
   }, [lastSubmittedAttachments]);

   useEffect(() => {
      if (!isVisible || !attachmentsRef.current || attachmentsRef.current.length === 0 || hasInjectedRef.current) {
         return;
      }

      const injectAttachments = () => {
         // Find the chat messages container - try multiple selectors
         const chatContainer =
            document.querySelector('[class*="copilotKitMessages"]') ||
            document.querySelector('[class*="messages"]') ||
            document.querySelector("[data-copilot-chat]") ||
            document.querySelector(".copilot-chat");

         if (!chatContainer) {
            // Retry after a short delay
            setTimeout(injectAttachments, 100);
            return;
         }

         // Find all message elements
         const allMessages =
            chatContainer.querySelectorAll('[class*="copilotKitMessage"]') ||
            chatContainer.querySelectorAll('[class*="message"]');

         if (allMessages.length === 0) {
            setTimeout(injectAttachments, 100);
            return;
         }

         // Find the last user message (not assistant message)
         let lastUserMessage = null;
         for (let i = allMessages.length - 1; i >= 0; i--) {
            const msg = allMessages[i];
            const isUserMessage =
               msg.className.includes("User") ||
               msg.querySelector('[class*="User"]') ||
               !msg.className.includes("Assistant");
            if (isUserMessage) {
               lastUserMessage = msg;
               break;
            }
         }

         if (!lastUserMessage) {
            setTimeout(injectAttachments, 100);
            return;
         }

         // Check if attachment display already exists for this message
         const existingDisplay = lastUserMessage.nextElementSibling?.classList.contains("attachment-display-inline");
         if (existingDisplay) {
            hasInjectedRef.current = true;
            return;
         }

         // Create attachment display element
         const attachmentDisplay = document.createElement("div");
         attachmentDisplay.className = "attachment-display-inline";
         attachmentDisplay.style.cssText = `
            margin-top: 8px;
            margin-bottom: 8px;
            padding: 8px 12px;
            background: linear-gradient(to right, rgb(240 253 244), rgb(204 251 241));
            border-radius: 8px;
            border: 1px solid rgb(187 247 208);
            display: flex;
            flex-direction: column;
            gap: 6px;
         `;

         // Add header
         const header = document.createElement("div");
         header.style.cssText =
            "display: flex; align-items: center; gap: 6px; font-size: 12px; color: rgb(75 85 99); font-weight: 600;";
         header.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: rgb(22 163 74);">
               <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
            </svg>
            <span>${attachmentsRef.current.length} Attachment${attachmentsRef.current.length > 1 ? "s" : ""}</span>
         `;
         attachmentDisplay.appendChild(header);

         // Add attachment badges
         const badgesContainer = document.createElement("div");
         badgesContainer.style.cssText = "display: flex; flex-wrap: wrap; gap: 6px;";

         attachmentsRef.current.forEach((file) => {
            const badge = document.createElement("div");
            badge.style.cssText = `
               display: flex;
               align-items: center;
               gap: 6px;
               padding: 4px 10px;
               background: white;
               border: 1px solid rgb(187 247 208);
               border-radius: 6px;
               font-size: 11px;
               color: rgb(31 41 55);
            `;
            badge.innerHTML = `
               <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: rgb(22 163 74); flex-shrink: 0;">
                  <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
               </svg>
               <span style="font-weight: 500;">${file.name}</span>
               <span style="color: rgb(107 114 128);">(${Math.round(file.size / 1024)} KB)</span>
            `;
            badgesContainer.appendChild(badge);
         });

         attachmentDisplay.appendChild(badgesContainer);

         // Insert after the user message
         lastUserMessage.parentElement.insertBefore(attachmentDisplay, lastUserMessage.nextSibling);

         // Mark as injected
         hasInjectedRef.current = true;
      };

      // Start injection with a small delay to let the message render
      setTimeout(injectAttachments, 500);
   }, [lastSubmittedAttachments, isVisible]);

   return null; // This component doesn't render anything directly
};
