# Script to push fixes to GitHub repository
Write-Host "🚀 Pushing fixes to GitHub repository..." -ForegroundColor Cyan

# Add all changes
Write-Host "Adding changes..." -ForegroundColor Yellow
git add .

# Commit changes
Write-Host "Committing changes..." -ForegroundColor Yellow
git commit -m "Fix deployment issues: Update OpenAI client, fix workflow, and optimize Next.js config"

# Push to main branch
Write-Host "Pushing to main branch..." -ForegroundColor Yellow
git push origin main

Write-Host "✅ Changes pushed successfully!" -ForegroundColor Green
Write-Host "GitHub Actions workflow should automatically deploy to Azure Static Web App." -ForegroundColor Cyan
Write-Host "Check the deployment status on your GitHub repository's Actions tab." -ForegroundColor Cyan