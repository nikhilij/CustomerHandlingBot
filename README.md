# Customer Support Chatbot with CopilotKit and Azure OpenAI

[![Azure Static Web Apps CI/CD](https://github.com/nikhilij/CustomerHandlingBot/actions/workflows/azure-static-web-apps.yml/badge.svg)](https://github.com/nikhilij/CustomerHandlingBot/actions/workflows/azure-static-web-apps.yml)

## Project Overview

This is a comprehensive customer support web application built with **Next.js** that provides an AI-powered chatbot for handling customer inquiries. The chatbot can create support tickets, collect feedback, handle file attachments, and provide intelligent responses using **CopilotKit** and **Azure OpenAI**.

**Key Technologies:**

- **Next.js 15**: A React framework for building web applications with server-side rendering and API routes
- **CopilotKit**: An open-source framework for adding AI assistants to applications
- **Azure OpenAI**: Microsoft's cloud-based AI service for secure, scalable language model access
- **MongoDB**: NoSQL database for storing tickets, feedback, and attachments
- **Tailwind CSS**: A utility-first CSS framework for styling
- **React**: A JavaScript library for building user interfaces

The app allows customers to:

- Chat with an AI support assistant
- Create support tickets with file attachments
- Submit feedback with star ratings
- Upload images and documents
- Experience real-time AI responses powered by Azure OpenAI

## Features

### 🤖 AI-Powered Chat

- Natural language conversation with support assistant
- Context-aware responses
- Intelligent ticket creation and feedback collection

### 🎫 Ticket Management

- Create support tickets with priority levels
- Attach files and images to tickets
- Track ticket status and updates

### ⭐ Feedback System

- Submit feedback with 1-5 star ratings
- Categorize feedback (support, product, service, general)
- Comment on experiences

### 📎 File Attachments

- Upload images, PDFs, and documents
- Store attachments securely in database
- Preview attachments in chat

### 💾 Data Storage

- MongoDB for persistent data storage
- Secure handling of customer information
- Efficient querying and retrieval

## Prerequisites

Before running this project, you need:

1. **Node.js** (version 18 or higher) - Download from [nodejs.org](https://nodejs.org/)
2. **npm** (comes with Node.js) - Package manager for JavaScript
3. **Azure OpenAI Account** - You'll need:
   - An Azure subscription
   - An Azure OpenAI resource created in the Azure portal
   - A deployed model (like GPT-4)
   - API key and endpoint URL
4. **MongoDB Database** - Either:
   - MongoDB Atlas (cloud) - Free tier available
   - Local MongoDB installation

## Installation and Setup

1. **Clone or download this project** to your computer

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a file named `.env.local` in the root directory and add your credentials:

   ```
   AZURE_OPENAI_API_KEY=your_azure_openai_api_key_here
   AZURE_OPENAI_ENDPOINT=https://your-resource-name.openai.azure.com
   AZURE_OPENAI_DEPLOYMENT_NAME=your_model_deployment_name
   OPENAI_API_KEY=your_azure_openai_api_key_here
   MONGODB_URI=your_mongodb_connection_string
   ```

   **Note:** The `OPENAI_API_KEY` should be the same as `AZURE_OPENAI_API_KEY` for compatibility.

4. **Start the development server:**

   ```bash
   npm run dev
   ```

5. **Open your browser** and go to `http://localhost:3000` (or the port shown in the terminal)

## Features in Detail

### 🤖 AI Chat Assistant

- Powered by Azure OpenAI GPT models
- Context-aware conversations
- Natural language understanding for customer support

### 🎫 Ticket Creation

- Automated ticket creation through chat commands
- Priority levels: low, medium, high, urgent
- File attachment support
- Status tracking

### ⭐ Feedback Collection

- Star rating system (1-5 stars)
- Categorized feedback (support, product, service, general)
- Comment collection
- Data stored in MongoDB

### 📎 File Attachments

- Support for images, PDFs, documents
- Base64 encoding for database storage
- Preview in chat interface
- Secure handling

### 💾 Database Integration

- MongoDB for data persistence
- Separate collections for tickets and feedback
- Efficient querying and data retrieval

## Project Structure and File Explanations

### New Files Added

#### `src/lib/mongodb.js`

**What it is:** Database connection utility for MongoDB.

**Why it's needed:** Manages MongoDB connections with caching for performance.

#### `src/models/Ticket.js`

**What it is:** Mongoose schema for support tickets.

**Fields:** title, description, status, priority, customerEmail, attachments, timestamps.

#### `src/models/Feedback.js`

**What it is:** Mongoose schema for customer feedback.

**Fields:** ticketId, customerEmail, rating, comment, category, timestamp.

#### `src/components/CustomerSupportChat.js`

**What it is:** Main chat component replacing the todo app.

**Features:** Chat interface, file uploads, feedback modal, ticket creation actions.

#### `src/app/api/tickets/route.js`

**What it is:** API endpoint for ticket CRUD operations.

**Methods:** POST (create), GET (list).

#### `src/app/api/feedback/route.js`

**What it is:** API endpoint for feedback operations.

**Methods:** POST (create), GET (list).

### Updated Files

#### `src/app/page.js`

- Changed from TodoApp to CustomerSupportChat
- Updated CopilotKit instructions for customer support
- Modified labels and initial message

#### `package.json`

- Added mongoose dependency
- Updated project name

#### `.env`

- Added MONGODB_URI

## How the Application Works

1. **Customer Interaction:** Customer enters email and starts chatting

2. **AI Processing:** CopilotKit processes messages using Azure OpenAI

3. **Action Execution:** AI can trigger ticket creation or feedback collection

4. **Data Storage:** Tickets and feedback stored in MongoDB

5. **File Handling:** Attachments converted to base64 and stored in database

## Database Schema

### Tickets Collection

```javascript
{
  title: String,
  description: String,
  status: ['open', 'in-progress', 'closed'],
  priority: ['low', 'medium', 'high', 'urgent'],
  customerEmail: String,
  attachments: [{
    filename: String,
    data: String, // base64
    contentType: String
  }],
  createdAt: Date,
  updatedAt: Date
}
```

### Feedback Collection

```javascript
{
  ticketId: ObjectId, // optional
  customerEmail: String,
  rating: Number, // 1-5
  comment: String,
  category: ['support', 'product', 'service', 'general'],
  createdAt: Date
}
```

## API Endpoints

### POST /api/tickets

Creates a new support ticket.

**Request Body:**

```json
{
  "title": "Login Issue",
  "description": "Cannot access account",
  "priority": "high",
  "customerEmail": "user@example.com",
  "attachments": [...]
}
```

### GET /api/tickets

Retrieves all tickets.

### POST /api/feedback

Submits customer feedback.

**Request Body:**

```json
{
   "customerEmail": "user@example.com",
   "rating": 5,
   "comment": "Great support!",
   "category": "support"
}
```

### GET /api/feedback

Retrieves all feedback.

## Usage Examples

### Creating a Ticket via Chat

Customer: "I need help with my account login"
AI: Triggers createTicket action
Result: Ticket created and stored in database

### Submitting Feedback

Customer clicks "Give Feedback" button
Selects 4 stars and writes comment
Feedback stored in database

### File Attachments

Customer clicks "Attach Files"
Selects image or document
File converted to base64 and attached to message

## Security Considerations

- Environment variables for sensitive data
- Input validation on API endpoints
- File type restrictions for attachments
- Email validation for customer identification

## Future Enhancements

- Real-time notifications for ticket updates
- Admin dashboard for ticket management
- Integration with email service for notifications
- Advanced analytics for feedback insights
- Multi-language support

## Troubleshooting

### Common Issues

1. **"Missing Azure OpenAI environment variables"**
   - Check your `.env.local` file has all three variables
   - Restart the dev server after adding variables

2. **API errors in console**
   - Verify your Azure OpenAI credentials are correct
   - Check if your deployment is active in Azure portal

3. **Port already in use**
   - Next.js will automatically use the next available port
   - Or kill the process using the port

4. **CopilotKit not responding**
   - Ensure the dev server is running
   - Check browser console for errors
   - Verify Azure OpenAI service is accessible

### Getting Help

- Check the [Next.js documentation](https://nextjs.org/docs)
- Visit [CopilotKit docs](https://docs.copilotkit.ai)
- Review [Azure OpenAI documentation](https://learn.microsoft.com/en-us/azure/ai-services/openai/)

## Next Steps

- Add persistence (save todos to a database)
- Implement user authentication
- Add more AI actions (edit, delete, mark complete)
- Deploy to Vercel or another hosting platform

---

This README provides a comprehensive guide for beginners. Each file and concept is explained with basics in mind. Happy coding!
