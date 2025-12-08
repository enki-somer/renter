# WhatsApp Business API Setup Guide

This guide will help you set up WhatsApp Business API integration for sending automated messages to tenants.

> 🚨 **Having Issues?** Check [WHATSAPP_TROUBLESHOOTING.md](./WHATSAPP_TROUBLESHOOTING.md) for common problems and solutions.

> 🧪 **Quick Test**: Run `npm run test-whatsapp` to diagnose configuration issues.

## Overview

The WhatsApp integration sends automated messages in two scenarios:
1. **Lease Welcome Message**: Sent when a new lease/contract is created
2. **Payment Receipt Message**: Sent when a payment is collected

Both messages are bilingual (Arabic/English) and use the free tier of Meta's WhatsApp Cloud API.

## Prerequisites

- A Facebook Business Account
- A WhatsApp Business Account
- A phone number (can be your existing WhatsApp number)
- Access to Meta Business Suite

## Step 1: Create a Meta Business Account

1. Go to [business.facebook.com](https://business.facebook.com)
2. Click "Create Account"
3. Enter your business details:
   - Business name
   - Your name
   - Business email
4. Verify your email address
5. Complete the business account setup

## Step 2: Create a WhatsApp Business Account

1. In Meta Business Suite, go to **Accounts** → **WhatsApp Accounts**
2. Click **"Add"** → **"Create new WhatsApp Business Account"**
3. Follow the setup wizard:
   - Enter a display name for your business
   - Choose a category
   - Upload a profile picture (optional)
4. Complete the account creation

## Step 3: Set Up WhatsApp Cloud API

### Option A: Using Meta's Cloud API (Recommended for Free Tier)

1. In Meta Business Suite, go to **WhatsApp** → **API Setup**
2. You'll see your **Phone Number ID** (save this for later)
3. Click **"Get Started"** or **"Add Phone Number"**
4. Follow the steps to add your phone number:
   - Enter your phone number
   - Verify via SMS or call
   - Complete the setup

### Option B: Using a Business Solution Provider (BSP)

If you prefer using a BSP like Twilio or MessageBird:
1. Sign up with your chosen BSP
2. Connect your WhatsApp Business Account
3. Get your API credentials from the BSP dashboard

## Step 4: Get Your Access Token

### For Meta Cloud API:

1. In Meta Business Suite, go to **WhatsApp** → **API Setup**
2. Scroll down to **"Temporary access token"**
3. Click **"Generate token"**
4. Copy the token (you'll need this for `WHATSAPP_API_TOKEN`)

**Important**: Temporary tokens expire in 24 hours. For production, you need a permanent token:

1. Go to **Settings** → **Business Settings** → **System Users**
2. Click **"Add"** → **"Create new system user"**
3. Name it (e.g., "WhatsApp API User")
4. Assign it the role: **"Admin"** or **"Developer"**
5. Go to **WhatsApp** → **API Setup**
6. Click **"Manage tokens"** next to your system user
7. Generate a token with permissions:
   - `whatsapp_business_messaging`
   - `whatsapp_business_management`
8. Copy the permanent token

### For BSP:

Follow your BSP's documentation to get the access token.

## Step 5: Get Your Phone Number ID

1. In Meta Business Suite, go to **WhatsApp** → **API Setup**
2. Find **"Phone number ID"** (it's a long number)
3. Copy this ID (you'll need this for `WHATSAPP_PHONE_NUMBER_ID`)

Alternatively, you can find it in the API URL when testing:
```
https://graph.facebook.com/v21.0/{PHONE_NUMBER_ID}/messages
```

## Step 6: Configure Environment Variables

**Important**: Create a `.env` file (not `env.example`) in `apps/backend/`:

```bash
# Create .env file from template
cd apps/backend
cp env.example .env
```

Edit the `.env` file and add your credentials:

```env
# WhatsApp Business API Configuration
WHATSAPP_API_TOKEN=your_access_token_here_100plus_characters
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id_here
WHATSAPP_API_VERSION=v21.0
WHATSAPP_RETRY_ATTEMPTS=3
WHATSAPP_RETRY_DELAY_MS=5000
WHATSAPP_DEBUG=false

# Optional: For testing
TEST_PHONE_NUMBER=+964XXXXXXXXXX
```

**Critical Notes**:
- ⚠️ Access token should be **100+ characters long**
- ⚠️ Use a **System User token** for production (permanent)
- ⚠️ Temporary tokens expire in **24 hours**
- ⚠️ Never commit the `.env` file to version control

## Step 7: Install Dependencies

The integration uses `axios` for HTTP requests. Install it if not already installed:

```bash
cd apps/backend
npm install axios
```

## Step 8: Test the Integration

### Run Diagnostic Test (Recommended)

Before testing with real leases, run the diagnostic script:

```bash
cd apps/backend

# Set your test phone number in .env
echo "TEST_PHONE_NUMBER=+964XXXXXXXXXX" >> .env

# Run the test
npm run test-whatsapp
```

This will:
- ✓ Validate your configuration
- ✓ Check credential format
- ✓ Test API connectivity
- ✓ Send a test message to your phone
- ✓ Provide detailed error messages if something is wrong

### Test Lease Welcome Message

1. Create a new lease in your application
2. Ensure the renter has a valid phone number in international format (+964...)
3. Check the console logs for WhatsApp message status:
   - Look for `[WhatsApp] ✓ Message sent successfully`
   - Or `[WhatsApp] ✗ Error sending message`
4. The tenant should receive a welcome message on WhatsApp

### Test Payment Receipt Message

1. Record a payment collection
2. Ensure the renter has a valid phone number
3. Check the console logs for WhatsApp message status
4. The tenant should receive a receipt message on WhatsApp

### Enable Debug Mode

For detailed logging during testing:

```env
# In .env file
WHATSAPP_DEBUG=true
```

Then restart your backend server.

## Step 9: Message Templates (Optional)

For production use, you may want to create pre-approved message templates:

1. Go to **WhatsApp** → **Message Templates**
2. Click **"Create Template"**
3. Create templates for:
   - Lease welcome message
   - Payment receipt message
4. Submit for approval (usually takes 24-48 hours)
5. Once approved, update the service to use template names instead of free-form text

**Note**: For the free tier (under 100 messages/month), you can use free-form text messages without templates.

## Troubleshooting

### Quick Diagnosis

If messages aren't sending, run:

```bash
npm run test-whatsapp
```

This will identify the problem and provide specific solutions.

### Common Issues

For detailed troubleshooting, see **[WHATSAPP_TROUBLESHOOTING.md](./WHATSAPP_TROUBLESHOOTING.md)**

Quick checks:
1. **Check API Token**: Should be 100+ characters, not expired
2. **Check Phone Number ID**: Verify it's correct from Meta Business Suite
3. **Check Phone Format**: Must be in international format (+964XXXXXXXXX)
4. **Check .env Location**: Must be in `apps/backend/` directory
5. **Enable Debug Mode**: Set `WHATSAPP_DEBUG=true` in `.env`

### Common Error Codes

- **401 Unauthorized**: Invalid or expired access token → Generate new token
- **403 Forbidden**: Insufficient permissions → Check account verification
- **429 Too Many Requests**: Rate limit exceeded → Wait before retrying
- **400 Bad Request**: Invalid phone number or request format

### Phone Number Format

Phone numbers must be in international format:
- ✅ Correct: `+9647501234567`
- ❌ Wrong: `07501234567` (missing country code)
- ❌ Wrong: `9647501234567` (missing +)

The service automatically formats phone numbers, but ensure the input is valid.

### Getting Help

1. Run the diagnostic script: `npm run test-whatsapp`
2. Enable debug mode: `WHATSAPP_DEBUG=true`
3. Check logs for `[WhatsApp]` messages
4. Review [WHATSAPP_TROUBLESHOOTING.md](./WHATSAPP_TROUBLESHOOTING.md)
5. Check Meta's [API Documentation](https://developers.facebook.com/docs/whatsapp/cloud-api)

## Free Tier Limits

Meta's WhatsApp Cloud API free tier includes:
- **1,000 conversations per month** (refreshed monthly)
- Conversations are 24-hour windows where you can send unlimited messages
- After 24 hours, you need to use a template message to start a new conversation

For your use case (under 100 messages/month), the free tier is sufficient.

## Monitoring

### View Logs

WhatsApp message attempts are logged to the console. Check logs for:
- Success/failure status
- Error messages
- Retry attempts

### Optional: Database Logging

To enable database logging, create a `whatsapp_logs` table:

```sql
CREATE TABLE whatsapp_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone_number VARCHAR(20) NOT NULL,
  message TEXT,
  status VARCHAR(20) NOT NULL CHECK (status IN ('success', 'error', 'pending')),
  error_message TEXT,
  context VARCHAR(50),
  message_id VARCHAR(100),
  attempt_number INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_whatsapp_logs_phone ON whatsapp_logs(phone_number);
CREATE INDEX idx_whatsapp_logs_status ON whatsapp_logs(status);
CREATE INDEX idx_whatsapp_logs_created ON whatsapp_logs(created_at);
```

## Security Best Practices

1. **Never commit tokens**: Keep `.env` file out of version control
2. **Use permanent tokens**: For production, use system user tokens, not temporary tokens
3. **Rotate tokens**: Regularly rotate access tokens
4. **Monitor usage**: Keep track of message volume to stay within free tier
5. **Validate phone numbers**: Ensure phone numbers are valid before sending

## Support

- **Meta Business Support**: [business.facebook.com/help](https://business.facebook.com/help)
- **WhatsApp API Documentation**: [developers.facebook.com/docs/whatsapp](https://developers.facebook.com/docs/whatsapp)
- **API Reference**: [developers.facebook.com/docs/whatsapp/cloud-api](https://developers.facebook.com/docs/whatsapp/cloud-api)

## Next Steps

1. Set up your Meta Business Account
2. Configure environment variables
3. Test with a few messages
4. Monitor usage to stay within free tier limits
5. Consider creating message templates for production use

