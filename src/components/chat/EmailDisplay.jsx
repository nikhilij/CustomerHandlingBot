import React from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, CheckCircle2 } from "lucide-react";

const EmailDisplay = ({ customerEmail, setCustomerEmail }) => {
   // Get initials from email
   const getInitials = (email) => {
      if (!email) return "U";
      const parts = email.split("@")[0].split(".");
      if (parts.length >= 2) {
         return (parts[0][0] + parts[1][0]).toUpperCase();
      }
      return email.substring(0, 2).toUpperCase();
   };

   return (
      <div className="flex-shrink-0 p-2 border-b bg-gradient-to-r from-purple-50 to-pink-50">
         <Card className="m-0 border-purple-200">
            <CardContent className="p-3 flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 border-2 border-purple-400">
                     <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white font-semibold">
                        {getInitials(customerEmail)}
                     </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                     <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-600">Signed in as</span>
                        <Badge variant="outline" className="px-1.5 py-0 text-xs">
                           <CheckCircle2 className="w-3 h-3 mr-1 text-green-600" />
                           Verified
                        </Badge>
                     </div>
                     <span className="text-sm font-semibold text-gray-800">{customerEmail}</span>
                  </div>
               </div>
               <Button variant="outline" size="sm" onClick={() => setCustomerEmail("")} className="hover:bg-purple-100">
                  <User className="w-4 h-4 mr-1" />
                  Change
               </Button>
            </CardContent>
         </Card>
      </div>
   );
};

export { EmailDisplay };
