import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

const EmailInput = ({ emailInput, setEmailInput, setCustomerEmail }) => (
   <div className="flex-shrink-0 p-4 border-b bg-background">
      <Card className="m-0">
         <CardContent className="p-4">
            <label className="block text-sm font-medium mb-2">Please enter your email to get started:</label>
            <div className="flex gap-2">
               <Input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  onKeyDown={(e) => {
                     if (e.key === "Enter" && /\S+@\S+\.\S+/.test(emailInput)) {
                        setCustomerEmail(emailInput);
                     }
                  }}
                  placeholder="your.email@example.com"
               />
               <Button
                  onClick={() => {
                     if (/\S+@\S+\.\S+/.test(emailInput)) {
                        setCustomerEmail(emailInput);
                     } else {
                        alert("Please enter a valid email address");
                     }
                  }}
               >
                  Set Email
               </Button>
            </div>
         </CardContent>
      </Card>
   </div>
);

export { EmailInput };
