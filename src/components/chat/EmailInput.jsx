import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Mail, ArrowRight } from "lucide-react";

const EmailInput = ({ emailInput, setEmailInput, setCustomerEmail }) => (
   <div className="flex-shrink-0 p-4 border-b bg-gradient-to-r from-blue-50 to-cyan-50">
      <Card className="m-0 border-blue-200 shadow-md">
         <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
               <Avatar className="h-12 w-12 border-2 border-blue-400">
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
                     <Mail className="h-6 w-6" />
                  </AvatarFallback>
               </Avatar>
               <div>
                  <CardTitle className="text-lg">Welcome to Support</CardTitle>
                  <p className="text-xs text-gray-600 mt-0.5">Please verify your email to continue</p>
               </div>
            </div>
         </CardHeader>
         <CardContent className="pb-4">
            <label className="block text-sm font-medium mb-2 text-gray-700">Your Email Address:</label>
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
                  className="border-blue-200 focus:border-blue-400"
               />
               <Button
                  onClick={() => {
                     if (/\S+@\S+\.\S+/.test(emailInput)) {
                        setCustomerEmail(emailInput);
                     } else {
                        alert("Please enter a valid email address");
                     }
                  }}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
               >
                  Continue
                  <ArrowRight className="w-4 h-4 ml-1" />
               </Button>
            </div>
         </CardContent>
      </Card>
   </div>
);

export { EmailInput };
