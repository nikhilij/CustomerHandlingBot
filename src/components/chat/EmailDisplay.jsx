import React from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";

const EmailDisplay = ({ customerEmail, setCustomerEmail }) => (
   <div className="flex-shrink-0 p-2 border-b bg-background">
      <Card className="m-0">
         <CardContent className="p-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
               <Avatar>
                  <AvatarFallback>U</AvatarFallback>
               </Avatar>
               <span className="text-sm">
                  Signed in as: <strong>{customerEmail}</strong>
               </span>
            </div>
            <Button variant="outline" size="sm" onClick={() => setCustomerEmail("")}>
               Change
            </Button>
         </CardContent>
      </Card>
   </div>
);

export { EmailDisplay };
