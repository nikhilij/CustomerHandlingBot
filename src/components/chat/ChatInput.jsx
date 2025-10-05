import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Paperclip, Send, X } from "lucide-react";

const ChatInput = ({
   effectiveInput,
   setInput,
   setLocalInput,
   handleSendMessage,
   fileInputRef,
   effectiveIsLoading,
   handleFileChange,
   attachments,
   removeAttachment,
}) => (
   <div className="flex-shrink-0 border-t bg-background p-4">
      <div className="relative">
         <Textarea
            value={effectiveInput || ""}
            onChange={(e) => {
               if (setInput && typeof setInput === "function") {
                  setInput(e.target.value);
               } else {
                  setLocalInput(e.target.value);
               }
            }}
            placeholder="Type your message here..."
            className="pr-20"
            onKeyDown={(e) => {
               if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
               }
            }}
            rows={1}
            style={{ minHeight: "40px", resize: "none" }}
         />
         <div className="absolute top-1/2 right-3 transform -translate-y-1/2 flex gap-2">
            <Button
               variant="ghost"
               size="icon"
               onClick={() => fileInputRef.current?.click()}
               disabled={effectiveIsLoading}
            >
               <Paperclip className="w-5 h-5" />
            </Button>
            <Button
               size="icon"
               onClick={handleSendMessage}
               disabled={
                  effectiveIsLoading || ((!effectiveInput || !effectiveInput.trim()) && attachments.length === 0)
               }
            >
               <Send className="w-5 h-5" />
            </Button>
         </div>
      </div>
      <Input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" multiple />
      {attachments.length > 0 && (
         <div className="mt-2 text-sm">
            <strong>Attachments:</strong>
            <div className="flex flex-wrap gap-2 mt-1">
               {attachments.map((file, index) => (
                  <div key={index} className="flex items-center gap-2 bg-muted p-1.5 rounded">
                     <span className="max-w-xs truncate">{file.name}</span>
                     <Button variant="ghost" size="icon" className="w-5 h-5" onClick={() => removeAttachment(index)}>
                        <X className="w-4 h-4" />
                     </Button>
                  </div>
               ))}
            </div>
         </div>
      )}
   </div>
);

export { ChatInput };
