# Azure Static Web App Deployment Script

# Set your variables
$resourceGroupName = "CustomerHandlingChatbot-RG"
$location = "eastus2" # Change to your preferred region
$staticWebAppName = "customer-handling-chatbot"

Write-Host "Creating Resource Group..."
az group create --name $resourceGroupName --location $location

Write-Host "Creating Azure Static Web App..."
az staticwebapp create --name $staticWebAppName --resource-group $resourceGroupName --location $location --branch main --app-location "/" --api-location "src/app/api" --output-location ".next" --source https://github.com/nikhilij/CustomerHandlingBot

Write-Host "Static Web App creation initiated. Check the Azure Portal for deployment status."
Write-Host "Once deployed, set the following application settings in the Azure Portal:"
Write-Host "- MONGODB_URI: Your MongoDB connection string"
Write-Host "- AZURE_OPENAI_API_KEY: Your Azure OpenAI API key"
Write-Host "- AZURE_OPENAI_ENDPOINT: Your Azure OpenAI endpoint"
Write-Host "- AZURE_OPENAI_DEPLOYMENT_NAME: Your Azure OpenAI deployment name"
Write-Host "- AZURE_OPENAI_API_VERSION: Your Azure OpenAI API version"

# Get the URL of the deployed app
Write-Host "Getting the URL of the deployed app..."
az staticwebapp show --name $staticWebAppName --resource-group $resourceGroupName --query "defaultHostname" -o tsv