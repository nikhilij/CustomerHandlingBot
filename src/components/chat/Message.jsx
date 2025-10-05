import React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import ReactMarkdown from "react-markdown";

const Message = ({ msg }) => {
   const isUser = msg.role === "user";
   return (
      <div className={`flex items-start gap-3 my-4 ${isUser ? "justify-end" : ""}`}>
         {!isUser && (
            <Avatar className="w-8 h-8 border">
               <AvatarFallback>AI</AvatarFallback>
            </Avatar>
         )}
         <div className={`p-3 rounded-lg max-w-lg ${isUser ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
            <div className="prose prose-sm max-w-full">
               <ReactMarkdown
                  components={{
                     p: ({ children }) => <p className="mb-0">{children}</p>,
                  }}
               >
                  {msg.content}
               </ReactMarkdown>
            </div>
         </div>
         {isUser && (
            <Avatar className="w-8 h-8 border">
               <AvatarFallback>U</AvatarFallback>
            </Avatar>
         )}
      </div>
   );
};

export { Message };
