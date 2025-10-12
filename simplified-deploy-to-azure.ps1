# Simplified Azure Static Web App Deployment Script

# Variables - Edit these to match your desired configuration
$resourceGroupName = "CustomerChatbot-RG"
$location = "eastus2"  # Choose a location close to your users
$staticWebAppName = "customer-support-chatbot"

# Login to Azure (uncomment if needed)
# az login

# Create resource group
Write-Host "Creating resource group: $resourceGroupName"
az group create --name $resourceGroupName --location $location

# Create Azure Static Web App
Write-Host "Creating Azure Static Web App: $staticWebAppName"
az staticwebapp create --name $staticWebAppName --resource-group $resourceGroupName --location $location --sku Standard --branch main --app-location "/" --api-location "src/app/api" --output-location ".next"

# Display the deployment token and instructions
$deploymentToken = az staticwebapp secrets list --name $staticWebAppName --resource-group $resourceGroupName --query "properties.apiKey" -o tsv

Write-Host ""
Write-Host "============================ IMPORTANT ============================" -ForegroundColor Green
Write-Host "Deployment Token: $deploymentToken" -ForegroundColor Yellow
Write-Host ""
Write-Host "Add this token as a GitHub secret named AZURE_STATIC_WEB_APPS_API_TOKEN"
Write-Host "Also add the following secrets to your GitHub repository:"
Write-Host "  - MONGODB_URI: Your MongoDB connection string"
Write-Host "  - AZURE_OPENAI_API_KEY: Your OpenAI API key"
Write-Host "  - AZURE_OPENAI_ENDPOINT: Your OpenAI endpoint"
Write-Host "  - AZURE_OPENAI_DEPLOYMENT_NAME: Your OpenAI deployment name"
Write-Host "  - AZURE_OPENAI_API_VERSION: Your OpenAI API version"
Write-Host "=================================================================="

# Configure Application Settings (uncomment and fill in your values to set them automatically)
<# 
Write-Host "Configuring application settings..."
az staticwebapp appsettings set --name $staticWebAppName --resource-group $resourceGroupName --setting-names MONGODB_URI="your-mongodb-uri" AZURE_OPENAI_API_KEY="your-openai-key" AZURE_OPENAI_ENDPOINT="your-openai-endpoint" AZURE_OPENAI_DEPLOYMENT_NAME="your-deployment-name" AZURE_OPENAI_API_VERSION="your-api-version"
#>

Write-Host ""
Write-Host "Next steps:"
Write-Host "1. Configure the application settings in Azure Portal"
Write-Host "2. Push a change to your main branch to trigger deployment"
Write-Host "3. Visit the Azure Portal to monitor the deployment status"