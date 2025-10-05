"use client";
import { CopilotKit } from "@copilotkit/react-core";
import CustomerSupportChatV2 from "./CustomerSupportChatV2";

export default function CopilotKitWrapper() {
   return (
      <CopilotKit runtimeUrl="/api/copilotkit" publicLicenseKey="ck_pub_4c49c80e4baf3de9c8ef7c943a1b74f4">
         <CustomerSupportChatV2 />
      </CopilotKit>
   );
}
