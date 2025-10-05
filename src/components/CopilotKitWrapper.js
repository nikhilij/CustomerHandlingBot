"use client";
import { CopilotKit } from "@copilotkit/react-core";
import CustomerSupportChat from "./CustomerSupportChat";

export default function CopilotKitWrapper() {
   return (
      <CopilotKit runtimeUrl="/api/copilotkit">
         <CustomerSupportChat />
      </CopilotKit>
   );
}
