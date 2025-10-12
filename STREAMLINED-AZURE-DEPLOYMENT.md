# Streamlined Deployment Guide for Customer Support Chatbot to Azure Static Web Apps

This guide provides a streamlined approach to deploying your Next.js Customer Support Chatbot to Azure Static Web Apps while maintaining your existing MongoDB configuration.

## Prerequisites

1. Azure account with an active subscription
2. Your existing MongoDB cluster (already configured)
3. GitHub repository with your application code
4. GitHub Personal Access Token (if deploying from a private repository)

## Option 1: Deploy via Azure Portal (Recommended for First-Time Setup)

### Step 1: Create Azure Static Web App Resource

1. Log in to the [Azure Portal](https://portal.azure.com)
2. Click "Create a resource" and search for "Static Web App"
3. Complete the basic details:
   - **Resource Group**: Create new or use existing (e.g., "CustomerChatbot-RG")
   - **Name**: "customer-support-chatbot" (or your preferred name)
   - **Plan**: Standard (required for API routes)
   - **Region**: Choose closest to your users
   - **Source**: GitHub
   - **GitHub Account**: Connect and authorize your GitHub account
   - **Repository**: Select your repository
   - **Branch**: main

4. Configure the build details:
   - **Build Preset**: Next.js
   - **App location**: /
   - **API location**: src/app/api
   - **Output location**: .next

5. Click "Review + create" and then "Create"

### Step 2: Configure Environment Variables

After deployment is complete:

1. Go to your Static Web App in Azure Portal
2. Navigate to "Configuration" in the left menu
3. Add the following application settings:
   - **MONGODB_URI**: Your existing MongoDB connection string
   - **AZURE_OPENAI_API_KEY**: Your Azure OpenAI API key
   - **AZURE_OPENAI_ENDPOINT**: Your Azure OpenAI endpoint
   - **AZURE_OPENAI_DEPLOYMENT_NAME**: Your Azure OpenAI deployment name
   - **AZURE_OPENAI_API_VERSION**: Your Azure OpenAI API version
4. Click "Save"

## Option 2: Deploy via PowerShell Script

### Step 1: Run the Resource Creation Script

```powershell
# Make sure you're logged into Azure CLI
az login

# Run the resource creation script
.\create-azure-resources.ps1
```

Follow the on-screen instructions to complete setup.

### Step 2: Add Deployment Token to GitHub

1. In Azure Portal, navigate to your Static Web App
2. Click on "Manage deployment token"
3. Copy the token
4. Go to your GitHub repository
5. Navigate to Settings > Secrets > Actions
6. Add a new secret named `AZURE_STATIC_WEB_APPS_API_TOKEN` with the token value
7. Add the following additional secrets:
   - **MONGODB_URI**: Your existing MongoDB connection string
   - **AZURE_OPENAI_API_KEY**: Your Azure OpenAI API key
   - **AZURE_OPENAI_ENDPOINT**: Your Azure OpenAI endpoint
   - **AZURE_OPENAI_DEPLOYMENT_NAME**: Your Azure OpenAI deployment name
   - **AZURE_OPENAI_API_VERSION**: Your Azure OpenAI API version

## GitHub Actions Workflow

The workflow file `.github/workflows/azure-static-web-apps.yml` has been configured to:

1. Run on pushes to the main branch
2. Set up Node.js v22
3. Install dependencies
4. Build and deploy the Next.js application
5. Pass all required environment variables during build

## Verify MongoDB Connection

1. The application is configured to use your existing MongoDB cluster through the `MONGODB_URI` environment variable
2. No additional configuration is needed for MongoDB as long as:
   - Your MongoDB URI is correctly set in both GitHub secrets and Azure configuration
   - Your MongoDB cluster allows connections from Azure (check IP whitelisting if needed)
   - Your database user has appropriate permissions

## Common Issues and Solutions

1. **Error: Cannot find module 'next'**
   - Make sure the workflow is installing dependencies correctly with `npm ci`
2. **Error: swcMinify option is not valid in Next.js 15.5.4**
   - Remove the `swcMinify` option from `next.config.mjs` as it's no longer supported
3. **Error: Missing OpenAI API key**
   - Ensure both `AZURE_OPENAI_API_KEY` and `OPENAI_API_KEY` environment variables are set
   - Verify the chat/route.js handles both Azure OpenAI and standard OpenAI configurations
4. **Error: Build failing with environment variable errors**
   - Check that all environment variables are correctly set in GitHub secrets
   - Verify that Azure Static Web App configuration contains all necessary environment variables
5. **Next.js application not rendering correctly after deployment**
   - Ensure `output: "standalone"` is set in next.config.mjs
   - Make sure that `app_artifact_location` is set to `.next` in the workflow file

## Deployment Troubleshooting Checklist

1. **Next.js Configuration**
   - Ensure `output: "standalone"` is set in next.config.mjs
   - Remove any incompatible options (like swcMinify) for Next.js 15.5.4
2. **Environment Variables**
   - Set all required variables in both GitHub secrets and Azure config
   - Double-check for typos or missing variables
3. **API Routes**
   - Verify your chat API route correctly initializes OpenAI client
   - Ensure API routes can access environment variables
4. **GitHub Workflow**
   - Check that the workflow file has correct build commands
   - Ensure environment variables are passed correctly to the build process

5. **MongoDB Connection**
   - Verify your MongoDB URI is correctly formatted
   - Ensure your MongoDB cluster allows connections from Azure
6. **Local Testing Before Deployment**
   - Test locally with production build: `npm run build && npm start`
   - Verify all APIs work correctly

7. **API Routes Not Working**
   - Verify API location is set to `src/app/api` in your Static Web App configuration

8. **MongoDB Connection Errors**
   - Check if your MongoDB cluster allows connections from Azure
   - Verify the connection string format is correct

9. **Build Errors with Turbopack**
   - If you encounter issues with turbopack in the build script, modify package.json to use `"build": "next build"` without the turbopack flag

## Monitoring and Logs

1. In Azure Portal, navigate to your Static Web App
2. Go to "Monitor" section to view logs and metrics
3. For detailed logs, check GitHub Actions workflow runs in your repository

## Resources

- [Azure Static Web Apps Documentation](https://learn.microsoft.com/en-us/azure/static-web-apps/)
- [Next.js on Azure Static Web Apps](https://learn.microsoft.com/en-us/azure/static-web-apps/deploy-nextjs-hybrid)
- [Environment Variables in Azure Static Web Apps](https://learn.microsoft.com/en-us/azure/static-web-apps/configuration#environment-variables)
- [Connecting to MongoDB Atlas](https://www.mongodb.com/docs/atlas/security/ip-access-list/)
