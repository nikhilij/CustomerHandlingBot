# Deploying CustomerHandlingChatbot to Azure Static Web Apps

This guide outlines the steps to deploy your Next.js Customer Support Chatbot application to Azure Static Web Apps while keeping your existing MongoDB configuration.

## Prerequisites

1. **Azure Account**: You need an active Azure subscription.
2. **GitHub Repository**: Your code should be in a GitHub repository.
3. **MongoDB Cluster**: Your existing MongoDB cluster should be accessible from the internet.
4. **Azure OpenAI API**: You need valid Azure OpenAI API credentials.
5. **PowerShell**: Required if you're using the deployment script.

## Step 1: Create an Azure Static Web App

1. Go to the [Azure Portal](https://portal.azure.com).
2. Search for "Static Web Apps" in the search bar and select it.
3. Click "Create" to create a new static web app.
4. Fill in the following details:
   - **Subscription**: Select your Azure subscription.
   - **Resource Group**: Create a new one or select an existing one.
   - **Name**: CustomerHandlingChatbot (or your preferred name)
   - **Plan type**: Standard
   - **Region**: Choose the region closest to your users.
   - **Source**: GitHub
   - **Organization**: Your GitHub organization or username
   - **Repository**: CustomerHandlingBot
   - **Branch**: main

5. Under "Build Details":
   - **Build Preset**: Next.js
   - **App location**: /
   - **Api location**: src/app/api
   - **Output location**: .next

6. Click "Review + create" and then "Create" to create the Azure Static Web App.

## Step 2: Configure Application Settings

After your Static Web App is created, you'll need to add application settings for your environment variables:

1. Navigate to your Static Web App in the Azure Portal.
2. Go to "Configuration" from the left menu.
3. Add the following application settings:
   - **MONGODB_URI**: Your existing MongoDB connection string
   - **AZURE_OPENAI_API_KEY**: Your Azure OpenAI API key
   - **AZURE_OPENAI_ENDPOINT**: Your Azure OpenAI endpoint
   - **AZURE_OPENAI_DEPLOYMENT_NAME**: Your Azure OpenAI deployment name
   - **AZURE_OPENAI_API_VERSION**: Your Azure OpenAI API version (e.g., "2024-02-15-preview")

4. Click "Save" to apply the changes.

## Step 3: Set Up Deployment

Azure Static Web Apps automatically creates a GitHub Actions workflow file in your repository when you link it during creation. However, you can also use the workflow file we've created:

1. Make sure the `.github/workflows/azure-static-web-apps-updated.yml` file is in your repository.
2. Add the following secrets to your GitHub repository:
   - **AZURE_STATIC_WEB_APPS_API_TOKEN**: You'll get this from the Azure Portal after creating the Static Web App.
   - **MONGODB_URI**: Your existing MongoDB connection string
   - **AZURE_OPENAI_API_KEY**: Your Azure OpenAI API key
   - **AZURE_OPENAI_ENDPOINT**: Your Azure OpenAI endpoint
   - **AZURE_OPENAI_DEPLOYMENT_NAME**: Your Azure OpenAI deployment name
   - **AZURE_OPENAI_API_VERSION**: Your Azure OpenAI API version

## Step 4: Deploy Your Application

1. Push your changes to the `main` branch of your GitHub repository.
2. GitHub Actions will automatically build and deploy your application to Azure Static Web Apps.
3. You can monitor the deployment status in the "Actions" tab of your GitHub repository.

## Step 5: Verify Deployment

1. Once the deployment is complete, navigate to your Azure Static Web App in the Azure Portal.
2. Find the URL of your application (it will be shown on the Overview page).
3. Visit the URL to verify that your application is running correctly.
4. Test the chat functionality, ticket creation, and warranty claims to ensure everything is working as expected.

## Troubleshooting

- If your application can't connect to MongoDB, ensure that your MongoDB cluster is accessible from the internet and that the connection string in your application settings is correct.
- Check the GitHub Actions logs for any build or deployment errors.
- Verify that all required environment variables are correctly set in the application settings.

## Next Steps

- Set up Azure Monitor to track the performance and usage of your application.
- Configure custom domains for your Azure Static Web App.
- Set up staging environments for testing changes before deploying to production.
