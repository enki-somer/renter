# WhatsApp Integration Troubleshooting Guide

## Quick Diagnosis

If your WhatsApp integration isn't working, follow these steps:

### Step 1: Run the Diagnostic Script

```bash
cd apps/backend
npm run test-whatsapp
```

This script will:
- ✓ Check if environment variables are set
- ✓ Validate token and phone number ID format
- ✓ Test API connectivity
- ✓ Send a test message
- ✓ Provide specific error messages and solutions

### Step 2: Check Your .env File

Make sure you have a `.env` file in `apps/backend/` (NOT just `env.example`):

```bash
# Your .env file should look like this:
WHATSAPP_API_TOKEN=EAABsbCS1iHgBO....(very long string, 100+ characters)
WHATSAPP_PHONE_NUMBER_ID=123456789012345
WHATSAPP_API_VERSION=v21.0
WHATSAPP_DEBUG=true
TEST_PHONE_NUMBER=+964XXXXXXXXXX
```

**Important**: 
- The `.env` file must be in the `apps/backend/` directory
- The access token should be 100+ characters long
- Never commit the `.env` file to version control

## Common Issues and Solutions

### Issue 1: "WhatsApp API not configured" Error

**Symptom**: Console shows "WhatsApp API not configured" warning

**Causes**:
1. No `.env` file exists in `apps/backend/`
2. Environment variables are not set correctly
3. Variables are set in `env.example` but not in `.env`

**Solutions**:
1. Copy `env.example` to `.env`:
   ```bash
   cd apps/backend
   cp env.example .env
   ```
2. Edit `.env` and replace placeholder values with your real credentials
3. Restart your backend server after updating `.env`

### Issue 2: 401 Unauthorized Error

**Symptom**: "Authentication failed - Your access token may be invalid or expired"

**Causes**:
1. Using a temporary token that expired (24 hour limit)
2. Token copied incorrectly (missing characters)
3. Wrong token format

**Solutions**:

#### Option A: Generate a New Temporary Token (Quick Test)
1. Go to [Meta Business Suite](https://business.facebook.com)
2. Navigate to **WhatsApp > API Setup**
3. Click **"Generate token"** under "Temporary access token"
4. Copy the FULL token (should be 100+ characters)
5. Paste into your `.env` file as `WHATSAPP_API_TOKEN`

**Note**: Temporary tokens expire in 24 hours. For production, use Option B.

#### Option B: Create a Permanent System User Token (Production)
1. Go to Meta Business Suite > **Business Settings**
2. Click **System Users** > **Add**
3. Create a system user with **Admin** or **Developer** role
4. Go to **WhatsApp > API Setup**
5. Find your system user and click **"Generate token"**
6. Select permissions:
   - ✓ whatsapp_business_messaging
   - ✓ whatsapp_business_management
7. Generate and copy the permanent token
8. Update your `.env` file

### Issue 3: Wrong WHATSAPP_API_TOKEN Format

**Symptom**: Token looks like a phone number (e.g., `1166170922366588`)

**Problem**: You may have copied the wrong value. The access token should be much longer.

**What it should look like**:
- ✅ Correct: `EAABsbCS1iHgBO7L6ZCbxvZBZBDuSz...` (100+ characters)
- ❌ Wrong: `1166170922366588` (looks like a phone number)

**Solution**:
1. Go back to Meta Business Suite
2. Find the **Access Token** section (not Phone Number ID)
3. Copy the full token
4. Update `.env` file

### Issue 4: 403 Forbidden Error

**Symptom**: "Permission denied - Check your WhatsApp Business Account permissions"

**Causes**:
1. WhatsApp Business Account not verified
2. Token missing required permissions
3. Phone Number ID doesn't match the token

**Solutions**:
1. Verify your WhatsApp Business Account:
   - Go to Meta Business Suite
   - Complete business verification if prompted
   
2. Check token permissions:
   - Ensure token has `whatsapp_business_messaging` permission
   - Regenerate token with correct permissions if needed
   
3. Verify Phone Number ID matches:
   - In Meta Business Suite, go to **WhatsApp > API Setup**
   - Copy the **Phone number ID** (not your actual phone number)
   - Should be a long numeric string (e.g., `123456789012345`)

### Issue 5: 400 Bad Request Error

**Symptom**: "Bad request - Check phone number format or message content"

**Causes**:
1. Phone number not in international format
2. Missing country code
3. Phone Number ID is incorrect

**Solutions**:
1. Ensure phone numbers are in international format:
   - ✅ Correct: `+9647501234567`
   - ❌ Wrong: `07501234567` (missing country code)
   - ❌ Wrong: `9647501234567` (missing +)

2. The service auto-formats numbers, but ensure input is valid

3. Double-check your `WHATSAPP_PHONE_NUMBER_ID` in `.env`:
   - Should be numeric (no + or spaces)
   - Found in Meta Business Suite under "Phone number ID"

### Issue 6: Messages Not Sending (No Error)

**Symptom**: No error messages but messages aren't received

**Possible Causes**:
1. WhatsApp integration is disabled (silent failure)
2. Phone numbers in database are incorrect format
3. Logs are not being checked

**Solutions**:
1. Enable debug mode in `.env`:
   ```bash
   WHATSAPP_DEBUG=true
   ```

2. Check console logs when creating a lease or recording payment

3. Run the diagnostic script:
   ```bash
   npm run test-whatsapp
   ```

4. Verify phone numbers in database are in international format

### Issue 7: Rate Limiting (429 Error)

**Symptom**: "Too Many Requests" error

**Cause**: Exceeded Meta's rate limits

**Solutions**:
1. **Free tier limits**: 1,000 conversations/month
2. Wait before sending more messages
3. Implement request throttling if sending many messages
4. Consider upgrading to paid tier if needed

## Enable Debug Mode

For detailed logging, enable debug mode:

```bash
# In apps/backend/.env
WHATSAPP_DEBUG=true
```

This will output:
- Configuration status
- Phone number formatting
- API request details
- Full error responses
- Retry attempts

## Validate Your Setup

Use the test script with your own phone number:

```bash
# 1. Add your phone number to .env
TEST_PHONE_NUMBER=+964XXXXXXXXXX

# 2. Run the test
npm run test-whatsapp

# 3. Check if you receive the test message on WhatsApp
```

## Meta WhatsApp Cloud API Limits

### Free Tier
- **1,000 conversations per month**
- A conversation = 24-hour window with a contact
- Unlimited messages within the 24-hour window
- After 24 hours, need a template message to restart conversation

### Important Notes
- Conversations reset monthly
- Template messages require approval
- Free-form messages allowed within 24-hour window after user initiates

## Still Not Working?

If you've tried everything above:

1. **Check Meta Service Status**: 
   - Visit [Meta Status Page](https://status.fb.com/)
   - Verify WhatsApp Business API is operational

2. **Review Meta Documentation**:
   - [WhatsApp Cloud API Docs](https://developers.facebook.com/docs/whatsapp/cloud-api)
   - [Getting Started Guide](https://developers.facebook.com/docs/whatsapp/cloud-api/get-started)

3. **Check Meta Business Suite**:
   - Look for any notifications or warnings
   - Verify account status
   - Check for any policy violations

4. **Test with cURL**:
   ```bash
   curl -X POST \
     "https://graph.facebook.com/v21.0/YOUR_PHONE_NUMBER_ID/messages" \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "messaging_product": "whatsapp",
       "to": "+964XXXXXXXXXX",
       "type": "text",
       "text": {
         "body": "Test message"
       }
     }'
   ```

5. **Contact Meta Support**:
   - [Meta Business Support](https://business.facebook.com/help)
   - Provide your Phone Number ID and error details

## Security Checklist

- [ ] `.env` file is in `.gitignore`
- [ ] Never commit access tokens to git
- [ ] Use system user tokens for production
- [ ] Rotate tokens periodically
- [ ] Monitor usage to stay within limits
- [ ] Keep credentials secure

## Quick Reference: Where to Find Credentials

### Access Token
1. Go to [Meta Business Suite](https://business.facebook.com)
2. Navigate to **WhatsApp** → **API Setup**
3. Look for **"Temporary access token"** or **"System user token"**
4. Click **"Generate token"** or copy existing token
5. Should be 100+ characters long

### Phone Number ID
1. Same page as above (**WhatsApp** → **API Setup**)
2. Look for **"Phone number ID"** (NOT your actual phone number)
3. Should be a long numeric string
4. Found near the phone number display

### API Version
- Use `v21.0` (current stable version)
- Check [Meta Changelog](https://developers.facebook.com/docs/graph-api/changelog) for updates

## Testing Workflow

1. **Initial Setup**:
   ```bash
   cd apps/backend
   cp env.example .env
   # Edit .env with your credentials
   npm run test-whatsapp
   ```

2. **After Updating Credentials**:
   ```bash
   # Restart backend server
   npm run dev
   # Or in production
   npm run build && npm start
   ```

3. **Test Integration**:
   - Create a lease with a valid phone number
   - Check console for WhatsApp logs
   - Verify message received on WhatsApp

4. **Monitor Logs**:
   - Look for `[WhatsApp]` prefix in console
   - Check for success (✓) or error (✗) indicators
   - Review error codes and messages

## Example: Successful Configuration

```bash
# .env file
WHATSAPP_API_TOKEN=EAABsbCS1iHgBO7L6ZCbxvZBZBDuSz...
WHATSAPP_PHONE_NUMBER_ID=123456789012345
WHATSAPP_API_VERSION=v21.0
WHATSAPP_DEBUG=true
TEST_PHONE_NUMBER=+9647501234567

# Console output when sending message
[WhatsApp] ✓ Message sent successfully to +9647501234567 (Context: lease_welcome)
[WhatsApp Log] [SUCCESS] Phone: +9647501234567 | Context: lease_welcome | Message ID: wamid.XXX...
```

## Related Files

- **Service**: `apps/backend/src/services/whatsapp.service.ts`
- **Diagnostic Script**: `apps/backend/src/scripts/test-whatsapp.ts`
- **Setup Guide**: `apps/backend/WHATSAPP_SETUP.md`
- **Environment**: `apps/backend/.env`





