# Azure Deployment Guide

This repository contains a Next.js Customer Support Chatbot application that can be deployed to Azure Static Web Apps.

## Deployment Options

There are two main ways to deploy this application:

### 1. Using the Azure Portal (Recommended for first-time setup)

Follow the step-by-step guide in [AZURE-DEPLOYMENT.md](./AZURE-DEPLOYMENT.md) to create and configure your Azure Static Web App through the Azure Portal.

### 2. Using the PowerShell Script

1. Ensure you have the Azure CLI installed and you're logged in.
2. Run the PowerShell script `create-azure-resources.ps1` to create the necessary Azure resources.
3. Follow the on-screen instructions to complete the setup.

## Environment Variables

This application requires the following environment variables:

- `MONGODB_URI`: Your MongoDB connection string
- `AZURE_OPENAI_API_KEY`: Your Azure OpenAI API key
- `AZURE_OPENAI_ENDPOINT`: Your Azure OpenAI endpoint
- `AZURE_OPENAI_DEPLOYMENT_NAME`: Your Azure OpenAI deployment name
- `AZURE_OPENAI_API_VERSION`: Your Azure OpenAI API version

These need to be configured:

1. As secrets in your GitHub repository for the GitHub Actions workflow
2. As application settings in your Azure Static Web App Configuration

## GitHub Actions

The included `.github/workflows/azure-static-web-apps.yml` file will automatically handle deployment when changes are pushed to the main branch.

## Additional Resources

For more information, check out these resources:

- [Azure Static Web Apps Documentation](https://learn.microsoft.com/en-us/azure/static-web-apps/)
- [Next.js on Azure Static Web Apps](https://learn.microsoft.com/en-us/azure/static-web-apps/deploy-nextjs-hybrid)
- [Environment Variables in Azure Static Web Apps](https://learn.microsoft.com/en-us/azure/static-web-apps/configuration#environment-variables)
