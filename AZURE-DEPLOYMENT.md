# Deploying Next.js Customer Support Chatbot to Azure Static Web Apps

This guide will walk you through deploying your Next.js Customer Support Chatbot application to Azure Static Web Apps while maintaining your existing MongoDB cluster configuration.

## Prerequisites

1. An Azure account with an active subscription
2. Your existing MongoDB cluster (already configured)
3. The Next.js Customer Support Chatbot code in a GitHub repository

## Step 1: Create an Azure Static Web App

1. Go to the [Azure Portal](https://portal.azure.com)
2. Click on "Create a resource"
3. Search for "Static Web App" and select it
4. Click "Create"
5. Fill in the basic details:
   - **Subscription**: Select your Azure subscription
   - **Resource Group**: Create a new one (e.g., "CustomerSupportChatbot-RG")
   - **Name**: "customer-support-chatbot"
   - **Plan type**: Standard (required for backend API routes)
   - **Region**: Choose the region closest to your users
   - **Source**: GitHub
   - **Organization**: Your GitHub organization or username
   - **Repository**: Select your repository
   - **Branch**: main

6. Under the Build section:
   - **Build Preset**: Next.js
   - **App location**: /
   - **Api location**: src/app/api
   - **Output location**: .next

7. Click "Review + create" and then "Create"

## Step 2: Configure Environment Variables

After your Static Web App is created, you need to configure the environment variables for your MongoDB connection and other settings:

1. Navigate to your Static Web App in the Azure Portal
2. Go to "Configuration" in the left menu
3. Add the following application settings:
   - **MONGODB_URI**: Your existing MongoDB connection string
   - **AZURE_OPENAI_API_KEY**: Your Azure OpenAI API key
   - **AZURE_OPENAI_ENDPOINT**: Your Azure OpenAI endpoint
   - **AZURE_OPENAI_DEPLOYMENT_NAME**: Your Azure OpenAI deployment name
   - **AZURE_OPENAI_API_VERSION**: Your Azure OpenAI API version

4. Click "Save"

## Step 3: GitHub Actions Workflow Configuration

Azure Static Web Apps will automatically create a GitHub Actions workflow file in your repository. However, you may need to modify it to ensure it works correctly with your Next.js application:

1. Locate the `.github/workflows/azure-static-web-apps-*.yml` file in your repository
2. Make sure it has the following configuration:

```yaml
name: Azure Static Web Apps CI/CD

on:
   push:
      branches:
         - main
   pull_request:
      types: [opened, synchronize, reopened, closed]
      branches:
         - main

jobs:
   build_and_deploy_job:
      if: github.event_name == 'push' || (github.event_name == 'pull_request' && github.event.action != 'closed')
      runs-on: ubuntu-latest
      name: Build and Deploy Job
      steps:
         - uses: actions/checkout@v3
           with:
              submodules: true

         - name: Setup Node.js
           uses: actions/setup-node@v3
           with:
              node-version: "22"

         - name: Install dependencies
           run: npm ci

         - name: Build And Deploy
           id: builddeploy
           uses: Azure/static-web-apps-deploy@v1
           with:
              azure_static_web_apps_api_token: ${{ secrets.AZURE_STATIC_WEB_APPS_API_TOKEN }}
              repo_token: ${{ secrets.GITHUB_TOKEN }}
              action: "upload"
              app_location: "/"
              api_location: "src/app/api"
              output_location: ".next"
              app_build_command: "npm run build"
           env:
              MONGODB_URI: ${{ secrets.MONGODB_URI }}
              AZURE_OPENAI_API_KEY: ${{ secrets.AZURE_OPENAI_API_KEY }}
              AZURE_OPENAI_ENDPOINT: ${{ secrets.AZURE_OPENAI_ENDPOINT }}
              AZURE_OPENAI_DEPLOYMENT_NAME: ${{ secrets.AZURE_OPENAI_DEPLOYMENT_NAME }}
              AZURE_OPENAI_API_VERSION: ${{ secrets.AZURE_OPENAI_API_VERSION }}

   close_pull_request_job:
      if: github.event_name == 'pull_request' && github.event.action == 'closed'
      runs-on: ubuntu-latest
      name: Close Pull Request Job
      steps:
         - name: Close Pull Request
           id: closepullrequest
           uses: Azure/static-web-apps-deploy@v1
           with:
              azure_static_web_apps_api_token: ${{ secrets.AZURE_STATIC_WEB_APPS_API_TOKEN }}
              action: "close"
```

3. Add these secrets to your GitHub repository:
   - **MONGODB_URI**: Your existing MongoDB connection string
   - **AZURE_OPENAI_API_KEY**: Your Azure OpenAI API key
   - **AZURE_OPENAI_ENDPOINT**: Your Azure OpenAI endpoint
   - **AZURE_OPENAI_DEPLOYMENT_NAME**: Your Azure OpenAI deployment name
   - **AZURE_OPENAI_API_VERSION**: Your Azure OpenAI API version

## Step 4: Deploy Your Application

The GitHub Actions workflow will automatically deploy your application when you push to the main branch.

1. Push any change to your main branch to trigger the deployment
2. You can monitor the deployment status in the GitHub Actions tab of your repository
3. Once deployed, you can access your application at the URL provided by Azure Static Web Apps

## Step 5: Verify Your Application

1. Visit the URL provided by Azure Static Web Apps
2. Test the customer chat interface
3. Verify connections to MongoDB by testing ticket creation, warranty claims, and feedback submission
4. Check that the chat functions correctly with Azure OpenAI integration

## Troubleshooting

If you encounter issues with your deployment, check the following:

1. **MongoDB Connection**: Ensure your MongoDB cluster is accessible from Azure. You may need to whitelist Azure IP ranges in your MongoDB configuration.

2. **Environment Variables**: Verify all environment variables are correctly set in both Azure Static Web Apps Configuration and GitHub secrets.

3. **Build Errors**: Check the GitHub Actions logs for any build errors.

4. **API Routes**: If API routes aren't working, make sure the `api_location` is correctly set to "src/app/api" in your workflow file.

5. **Next.js Version**: Azure Static Web Apps works best with recent versions of Next.js. Your app uses Next.js 15.5.4, which should be compatible.

## Additional Resources

- [Azure Static Web Apps Documentation](https://learn.microsoft.com/en-us/azure/static-web-apps/)
- [Next.js on Azure Static Web Apps](https://learn.microsoft.com/en-us/azure/static-web-apps/deploy-nextjs-hybrid)
- [Environment Variables in Azure Static Web Apps](https://learn.microsoft.com/en-us/azure/static-web-apps/configuration#environment-variables)
