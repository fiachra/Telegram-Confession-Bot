# Telegram Confession Bot - Serverless AWS Lambda

A serverless Telegram bot that enables anonymous confession submission with admin moderation. Built with Node.js, Telegraf, and deployed on AWS Lambda using the Serverless Framework.

## 🏗️ System Architecture

This application consists of:

- **Telegram Bot**: Built with Telegraf library for handling user interactions
- **AWS Lambda**: Serverless function hosting the bot logic
- **API Gateway**: HTTP endpoint for Telegram webhook integration
- **Admin Moderation System**: Private group for confession review and approval
- **Public Channel**: Where approved confessions are posted

### Workflow

1. **Submission**: Users interact with the bot privately to submit confessions
2. **Review**: Confessions are forwarded to an admin group for moderation
3. **Approval**: Admins can either directly approve or review/edit before posting
4. **Publication**: Approved confessions are posted to a public channel/supergroup

## 📋 Requirements

### Prerequisites

- **Node.js** (v18+ recommended)
- **npm** or **yarn** package manager
- **AWS Account** with appropriate permissions
- **Telegram Bot Token** from @BotFather
- **Serverless Framework** installed globally

### AWS Services Used

- AWS Lambda (serverless function execution)
- API Gateway (HTTP endpoints)
- CloudFormation (infrastructure as code)
- IAM (permissions management)

## 🚀 Setup Instructions

### 1. AWS Account Setup

#### Create an AWS Account
1. Go to [aws.amazon.com](https://aws.amazon.com)
2. Click "Create an AWS Account"
3. Follow the registration process (requires credit card for verification)
4. Complete identity verification

#### Setup AWS CLI (Recommended)
```bash
# Install AWS CLI
# For macOS:
brew install awscli
# For Windows: Download from AWS website
# For Linux: Use your package manager

# Configure AWS credentials
aws configure
```

Enter your:
- AWS Access Key ID
- AWS Secret Access Key
- Default region (e.g., `us-east-1`)
- Default output format (e.g., `json`)

#### Create IAM User for Serverless (Alternative to AWS CLI)
1. Go to AWS IAM Console
2. Create new user with programmatic access
3. Attach policy: `AdministratorAccess` (for development) or custom policy
4. Save Access Key ID and Secret Access Key

### 2. Serverless Framework Setup

#### Install Serverless Framework
```bash
# Install globally
npm install -g serverless

# Verify installation
serverless --version
```

#### Configure Serverless with AWS
```bash
# Option 1: Using AWS CLI (if configured)
serverless config credentials --provider aws --key YOUR_ACCESS_KEY --secret YOUR_SECRET_KEY

# Option 2: Set environment variables
export AWS_ACCESS_KEY_ID=your_access_key
export AWS_SECRET_ACCESS_KEY=your_secret_key
```

### 3. Telegram Bot Setup

#### Create Telegram Bot
1. Message @BotFather on Telegram
2. Send `/newbot` command
3. Choose a name and username for your bot
4. Save the bot token provided

#### Create Required Groups/Channels
1. **Admin Group**: Create a private group for confession moderation
2. **Public Channel/Supergroup**: Where approved confessions will be posted
3. Add your bot to both with appropriate permissions
4. Get the chat IDs (use @userinfobot or check bot logs)

### 4. Project Setup

#### Clone and Install Dependencies
```bash
# Clone the repository
git clone <your-repo-url>
cd serverless-telegram-bot-02

# Install dependencies
npm install
```

#### Environment Configuration
```bash
# Copy environment example
cp .env_example .env

# Edit .env with your values
BOT_TOKEN=your_bot_token_from_botfather
ADMIN_GROUP=your_admin_group_chat_id
DEST_CHAN=your_destination_channel_id
SUPER_GROUP=your_supergroup_id
CONFESSIONS_TOPIC_THREAD_ID=topic_thread_id_for_confessions
ADMIN_TOPIC_THREAD_ID=topic_thread_id_for_admin
```

#### Configure Serverless Parameters
Edit `serverless.yml` and update the organization and app values:
```yaml
org: your-serverless-org
app: your-app-name
service: your-service-name
```

## 🛠️ Development

### Local Development
```bash
# Run bot locally (polling mode)
node localRunner.js

# Or with nodemon for auto-restart
npx nodemon localRunner.js
```

### Local Testing with Serverless
```bash
# Start local development server
serverless dev

# This creates a tunnel to AWS Lambda for testing webhooks
```

## 🚀 Deployment

### Deploy to AWS
```bash
# Deploy with parameters
serverless deploy --param="BOT_TOKEN=your_bot_token" \
                 --param="ADMIN_GROUP=your_admin_group_id" \
                 --param="DEST_CHAN=your_channel_id" \
                 --param="SUPER_GROUP=your_supergroup_id" \
                 --param="CONFESSIONS_TOPIC_THREAD_ID=your_confessions_thread_id" \
                 --param="ADMIN_TOPIC_THREAD_ID=your_admin_thread_id"
```

### Set Webhook
After deployment, set the webhook URL:
```bash
# Replace with your actual endpoint URL
curl -X POST "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook" \
     -H "Content-Type: application/json" \
     -d '{"url": "https://your-api-gateway-url.amazonaws.com/telegraf"}'
```

## 🔧 Configuration Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `BOT_TOKEN` | Telegram bot token from @BotFather | `123456:ABC-DEF...` |
| `ADMIN_GROUP` | Chat ID of admin moderation group | `-1001234567890` |
| `DEST_CHAN` | Chat ID of destination channel | `-1001234567890` |
| `SUPER_GROUP` | Chat ID of supergroup for topics | `-1001234567890` |
| `CONFESSIONS_TOPIC_THREAD_ID` | Thread ID for confessions topic | `2` |
| `ADMIN_TOPIC_THREAD_ID` | Thread ID for admin topic | `19` |

## 🎯 Usage

### For Users
1. Find your bot on Telegram
2. Send `/confess` command in a group (if added) or start private chat
3. Send confession message privately to the bot
4. Wait for admin approval

### For Admins
1. Monitor the admin group for new confessions
2. Click "📝 Review" to edit before posting
3. Click "✅ Approve" to post directly
4. Reply to review messages with edited content

## 📁 Project Structure

```
serverless-telegram-bot-02/
├── confession-bot.js      # Main bot logic and handlers
├── handler.js             # AWS Lambda handler
├── localRunner.js         # Local development runner
├── serverless.yml         # Serverless Framework configuration
├── package.json           # Node.js dependencies
├── .env_example           # Environment variables template
└── README.md              # Project documentation
```

## 🔍 Troubleshooting

### Common Issues

1. **Bot not responding**: Check webhook URL and bot token
2. **Permission errors**: Ensure bot has proper permissions in groups
3. **AWS deployment fails**: Verify AWS credentials and permissions
4. **Environment variables**: Double-check all required variables are set

### Debugging

```bash
# Check AWS logs
serverless logs -f confessionalsBot

# Local debugging
node localRunner.js
```

### Webhook Management
```bash
# Check current webhook
curl "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getWebhookInfo"

# Delete webhook (for local development)
curl "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/deleteWebhook"
```

## 📝 License

[Add your license information here]

## 🤝 Contributing

[Add contributing guidelines here]

## 📞 Support

[Add support contact information here]