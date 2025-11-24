# WhatsApp Business API Setup Guide

This guide will help you set up WhatsApp Business API integration for sending automated messages to tenants.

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

Add the following to your `.env` file in `apps/backend/`:

```env
# WhatsApp Business API Configuration
WHATSAPP_API_TOKEN=your_access_token_here
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id_here
WHATSAPP_API_VERSION=v21.0
WHATSAPP_RETRY_ATTEMPTS=3
WHATSAPP_RETRY_DELAY_MS=5000
```

## Step 7: Install Dependencies

The integration uses `axios` for HTTP requests. Install it if not already installed:

```bash
cd apps/backend
npm install axios
```

## Step 8: Test the Integration

### Test Lease Welcome Message

1. Create a new lease in your application
2. Ensure the renter has a valid phone number
3. Check the console logs for WhatsApp message status
4. The tenant should receive a welcome message on WhatsApp

### Test Payment Receipt Message

1. Record a payment collection
2. Ensure the renter has a valid phone number
3. Check the console logs for WhatsApp message status
4. The tenant should receive a receipt message on WhatsApp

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

### Messages Not Sending

1. **Check API Token**: Ensure your token is valid and not expired
2. **Check Phone Number ID**: Verify the ID is correct
3. **Check Phone Format**: Phone numbers must be in international format (e.g., +964XXXXXXXXX)
4. **Check Console Logs**: Look for error messages in the backend logs
5. **Verify WhatsApp Business Account**: Ensure your account is active and verified

### Common Error Codes

- **401 Unauthorized**: Invalid or expired access token
- **403 Forbidden**: Insufficient permissions or account not verified
- **429 Too Many Requests**: Rate limit exceeded (free tier: 1,000 conversations/month)
- **400 Bad Request**: Invalid phone number format or missing required fields

### Phone Number Format

Phone numbers must be in international format:
- ✅ Correct: `+9647501234567`
- ❌ Wrong: `07501234567` (missing country code)
- ❌ Wrong: `9647501234567` (missing +)

The service automatically formats phone numbers, but ensure the input is valid.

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

