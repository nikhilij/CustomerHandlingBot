# Customer Support Chatbot - Azure Deployment Script

# Set your variables - modify as needed
$resourceGroupName = "CustomerChatbot-RG"
$location = "eastus2"  # Choose a location close to your users
$staticWebAppName = "customer-support-chatbot"

Write-Host "=== Customer Support Chatbot Azure Deployment ==="
Write-Host "This script will deploy your Next.js application to Azure Static Web Apps"

# Step 1: Login to Azure
Write-Host "`n[Step 1] Logging in to Azure..."
Write-Host "If browser doesn't open automatically, visit the login URL shown in the console"
az login

# Step 2: Create resource group
Write-Host "`n[Step 2] Creating resource group '$resourceGroupName'..."
az group create --name $resourceGroupName --location $location

# Step 3: Create Azure Static Web App
Write-Host "`n[Step 3] Creating Azure Static Web App '$staticWebAppName'..."
az staticwebapp create --name $staticWebAppName --resource-group $resourceGroupName --location $location --sku Standard

# Step 4: Get the deployment token
Write-Host "`n[Step 4] Getting deployment token..."
$deploymentToken = az staticwebapp secrets list --name $staticWebAppName --resource-group $resourceGroupName --query "properties.apiKey" -o tsv

Write-Host "`n=== Deployment Information ==="
Write-Host "Resource Group: $resourceGroupName"
Write-Host "Static Web App: $staticWebAppName"
Write-Host "Deployment Token: $deploymentToken"

Write-Host "`n=== Next Steps ==="
Write-Host "1. Add the deployment token to your GitHub repository as a secret named 'AZURE_STATIC_WEB_APPS_API_TOKEN'"
Write-Host "2. Add your environment variables as secrets in your GitHub repository:"
Write-Host "   - MONGODB_URI"
Write-Host "   - AZURE_OPENAI_API_KEY"
Write-Host "   - AZURE_OPENAI_ENDPOINT"
Write-Host "   - AZURE_OPENAI_DEPLOYMENT_NAME"
Write-Host "   - AZURE_OPENAI_API_VERSION"
Write-Host "3. Push your code to the main branch to trigger deployment"
Write-Host "4. Configure the same environment variables in the Azure Static Web App Configuration"

# Offer to configure application settings in Azure
$configureAppSettings = Read-Host "Would you like to configure application settings now? (Y/N)"
if ($configureAppSettings -eq 'Y' -or $configureAppSettings -eq 'y') {
    Write-Host "`n=== Configuring Application Settings ==="
    
    $mongoDbUri = Read-Host "Enter your MongoDB URI"
    $azureOpenAiApiKey = Read-Host "Enter your Azure OpenAI API key"
    $azureOpenAiEndpoint = Read-Host "Enter your Azure OpenAI endpoint"
    $azureOpenAiDeploymentName = Read-Host "Enter your Azure OpenAI deployment name"
    $azureOpenAiApiVersion = Read-Host "Enter your Azure OpenAI API version"
    
    Write-Host "Setting application settings in Azure Static Web App..."
    az staticwebapp appsettings set --name $staticWebAppName --resource-group $resourceGroupName --setting-names MONGODB_URI="$mongoDbUri" AZURE_OPENAI_API_KEY="$azureOpenAiApiKey" AZURE_OPENAI_ENDPOINT="$azureOpenAiEndpoint" AZURE_OPENAI_DEPLOYMENT_NAME="$azureOpenAiDeploymentName" AZURE_OPENAI_API_VERSION="$azureOpenAiApiVersion"
    
    Write-Host "Application settings configured successfully!"
}

Write-Host "`n=== Deployment Complete ==="
Write-Host "Your Azure resources have been created successfully."
Write-Host "You can now add your deployment token to GitHub and push your code to deploy the application."
Write-Host "Visit the Azure Portal to monitor your deployment: https://portal.azure.com"