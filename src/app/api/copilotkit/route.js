import { CopilotRuntime, OpenAIAdapter } from "@copilotkit/runtime";
import { copilotRuntimeNextJSAppRouterEndpoint } from "@copilotkit/runtime";
import OpenAI from "openai";

// Get Azure OpenAI configuration from environment variables
const apiKey = process.env.AZURE_OPENAI_API_KEY;
const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
const deployment = process.env.AZURE_OPENAI_DEPLOYMENT_NAME;
const apiVersion = process.env.AZURE_OPENAI_API_VERSION || "2024-02-15-preview";

console.log("CopilotKit API Key:", apiKey ? "Set" : "Not set");
console.log("CopilotKit Endpoint:", endpoint);
console.log("CopilotKit Deployment:", deployment);

if (!apiKey || !endpoint || !deployment) {
   throw new Error(
      "Missing required Azure OpenAI environment variables. Make sure AZURE_OPENAI_API_KEY, AZURE_OPENAI_ENDPOINT, and AZURE_OPENAI_DEPLOYMENT_NAME are set in your .env.local file."
   );
}

// Create OpenAI client configured for Azure
const openai = new OpenAI({
   apiKey: apiKey,
   baseURL: `${endpoint}/openai/deployments/${deployment}`,
   defaultQuery: { "api-version": apiVersion },
   defaultHeaders: { "api-key": apiKey },
});

// Create CopilotRuntime with OpenAIAdapter
const runtime = new CopilotRuntime();
const serviceAdapter = new OpenAIAdapter({
   openai,
   model: deployment,
   keepSystemRole: true,
});

// Add debug logs to trace runtime initialization
console.log("Initializing CopilotRuntime with OpenAIAdapter...");
console.log("OpenAI Client Configuration:", {
   apiKey: apiKey ? "Set" : "Not set",
   baseURL: `${endpoint}/openai/deployments/${deployment}`,
   apiVersion,
});

// Add debug logs to trace incoming requests
const { POST, GET, PUT, DELETE, PATCH } = copilotRuntimeNextJSAppRouterEndpoint({
   endpoint: "/api/copilotkit",
   runtime,
   serviceAdapter,
   onRequest: (req) => {
      console.log("Incoming request:", req.method, req.url);
   },
   onResponse: (res) => {
      console.log("Outgoing response:", res.status);
   },
});

export { POST, GET, PUT, DELETE, PATCH };
