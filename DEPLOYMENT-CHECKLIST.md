# Customer Support Chatbot Deployment Checklist

Use this checklist to ensure all steps are completed for successful deployment of your Next.js Customer Support Chatbot to Azure Static Web Apps.

## Pre-Deployment Tasks

- [ ] Review application code in GitHub repository
- [ ] Ensure the MongoDB connection code is working properly
- [ ] Update the build script in `package.json` to remove turbopack flag (`"build": "next build"`)
- [ ] Test the application locally with MongoDB connection
- [ ] Collect all required environment variables and API keys

## Azure Resource Creation

- [ ] Create a resource group in Azure
- [ ] Create an Azure Static Web App (Standard SKU)
- [ ] Configure build settings:
   - [ ] App location: /
   - [ ] API location: src/app/api
   - [ ] Output location: .next
   - [ ] Build preset: Next.js

## GitHub Configuration

- [ ] Get the deployment token from Azure Static Web App
- [ ] Add the following secrets to GitHub repository:
   - [ ] `AZURE_STATIC_WEB_APPS_API_TOKEN`: The deployment token from Azure
   - [ ] `MONGODB_URI`: Your MongoDB connection string
   - [ ] `AZURE_OPENAI_API_KEY`: Your Azure OpenAI API key
   - [ ] `AZURE_OPENAI_ENDPOINT`: Your Azure OpenAI endpoint
   - [ ] `AZURE_OPENAI_DEPLOYMENT_NAME`: Your Azure OpenAI deployment name
   - [ ] `AZURE_OPENAI_API_VERSION`: Your Azure OpenAI API version

## Azure Configuration

- [ ] Add application settings in Azure Static Web App:
   - [ ] `MONGODB_URI`: Your MongoDB connection string
   - [ ] `AZURE_OPENAI_API_KEY`: Your Azure OpenAI API key
   - [ ] `AZURE_OPENAI_ENDPOINT`: Your Azure OpenAI endpoint
   - [ ] `AZURE_OPENAI_DEPLOYMENT_NAME`: Your Azure OpenAI deployment name
   - [ ] `AZURE_OPENAI_API_VERSION`: Your Azure OpenAI API version

## MongoDB Configuration

- [ ] Ensure MongoDB cluster is accessible from Azure
- [ ] Verify that the database user has appropriate permissions
- [ ] Set up IP whitelisting if needed

## Deployment

- [ ] Push changes to the main branch to trigger GitHub Actions workflow
- [ ] Monitor the GitHub Actions workflow execution
- [ ] Check Azure Portal for deployment status

## Post-Deployment Testing

- [ ] Verify that the application is accessible via the Azure URL
- [ ] Test the customer chat functionality
- [ ] Verify MongoDB connections work (create tickets, warranty claims, etc.)
- [ ] Test all API endpoints
- [ ] Verify OpenAI integration works correctly

## Troubleshooting Common Issues

- [ ] Check logs in GitHub Actions if build fails
- [ ] Verify all environment variables are correctly set
- [ ] Check MongoDB connection logs for any issues
- [ ] Verify API routes are correctly configured
- [ ] Check browser console for frontend errors

## Monitoring and Maintenance

- [ ] Set up monitoring in Azure Portal
- [ ] Configure alerts for application issues
- [ ] Document deployment process for future updates
- [ ] Schedule regular backups of MongoDB data
