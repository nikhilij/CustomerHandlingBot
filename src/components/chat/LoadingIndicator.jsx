import React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const LoadingIndicator = () => (
   <div className="flex items-start gap-3 my-4">
      <Avatar className="w-8 h-8 border">
         <AvatarFallback>AI</AvatarFallback>
      </Avatar>
      <div className="p-3 rounded-lg bg-muted">
         <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-foreground rounded-full animate-pulse delay-0"></div>
            <div className="w-2 h-2 bg-foreground rounded-full animate-pulse delay-150"></div>
            <div className="w-2 h-2 bg-foreground rounded-full animate-pulse delay-300"></div>
         </div>
      </div>
   </div>
);

export { LoadingIndicator };
