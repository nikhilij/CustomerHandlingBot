# Azure Static Web App Creation Script
# This script will help you create an Azure Static Web App resource

# Login to Azure (uncomment if needed)
# az login

# Set variables - modify these as needed
$resourceGroupName = "CustomerChatbot-RG"
$location = "eastus2" # Choose a location close to your users
$staticWebAppName = "customer-support-chatbot"

# Create resource group
Write-Host "Creating resource group: $resourceGroupName"
az group create --name $resourceGroupName --location $location

# Create Azure Static Web App
Write-Host "Creating Azure Static Web App: $staticWebAppName"
az staticwebapp create --name $staticWebAppName --resource-group $resourceGroupName --location $location

# Display information about the created Static Web App
Write-Host "Static Web App created successfully. Here are the details:"
az staticwebapp show --name $staticWebAppName --resource-group $resourceGroupName

# Instructions for the next steps
Write-Host ""
Write-Host "Next steps:"
Write-Host "1. Go to the Azure Portal: https://portal.azure.com"
Write-Host "2. Navigate to the Static Web App resource: $staticWebAppName"
Write-Host "3. Click on 'Manage deployment token' to get the deployment token"
Write-Host "4. Add this token as a secret named AZURE_STATIC_WEB_APPS_API_TOKEN in your GitHub repository"
Write-Host "5. Add the following secrets to your GitHub repository:"
Write-Host "   - MONGODB_URI: Your MongoDB connection string"
Write-Host "   - AZURE_OPENAI_API_KEY: Your OpenAI API key"
Write-Host "   - AZURE_OPENAI_ENDPOINT: Your OpenAI endpoint"
Write-Host "   - AZURE_OPENAI_DEPLOYMENT_NAME: Your OpenAI deployment name"
Write-Host "   - AZURE_OPENAI_API_VERSION: Your OpenAI API version"
Write-Host "6. Push a change to your main branch to trigger the GitHub Actions workflow"

# Instructions for configuring environment variables in Azure Portal
Write-Host ""
Write-Host "To configure environment variables in Azure Portal:"
Write-Host "1. Navigate to your Static Web App in Azure Portal"
Write-Host "2. Go to Configuration"
Write-Host "3. Add application settings for:"
Write-Host "   - MONGODB_URI: Your MongoDB connection string"
Write-Host "   - AZURE_OPENAI_API_KEY: Your OpenAI API key"
Write-Host "   - AZURE_OPENAI_ENDPOINT: Your OpenAI endpoint"
Write-Host "   - AZURE_OPENAI_DEPLOYMENT_NAME: Your OpenAI deployment name"
Write-Host "   - AZURE_OPENAI_API_VERSION: Your OpenAI API version"