import axios, { AxiosError } from 'axios';
import { WhatsAppLogService } from './whatsapp-log.service';

interface WhatsAppMessageResponse {
  messaging_product: string;
  contacts: Array<{
    input: string;
    wa_id: string;
  }>;
  messages: Array<{
    id: string;
  }>;
}

interface WhatsAppErrorResponse {
  error: {
    message: string;
    type: string;
    code: number;
    error_subcode?: number;
    fbtrace_id?: string;
  };
}

export class WhatsAppService {
  private static readonly API_VERSION = process.env.WHATSAPP_API_VERSION || 'v21.0';
  private static readonly PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
  private static readonly ACCESS_TOKEN = process.env.WHATSAPP_API_TOKEN;
  private static readonly RETRY_ATTEMPTS = parseInt(process.env.WHATSAPP_RETRY_ATTEMPTS || '3', 10);
  private static readonly RETRY_DELAY_MS = parseInt(process.env.WHATSAPP_RETRY_DELAY_MS || '5000', 10);

  /**
   * Check if WhatsApp API is configured
   */
  private static isConfigured(): boolean {
    return !!(this.PHONE_NUMBER_ID && this.ACCESS_TOKEN);
  }

  /**
   * Format phone number to international format
   * Removes leading zeros, spaces, and ensures + prefix
   */
  private static formatPhoneNumber(phone: string): string {
    if (!phone) {
      throw new Error('Phone number is required');
    }

    // Remove all non-digit characters except +
    let cleaned = phone.replace(/[^\d+]/g, '');

    // Remove leading zeros
    cleaned = cleaned.replace(/^0+/, '');

    // Add + if not present
    if (!cleaned.startsWith('+')) {
      // Assume Iraq country code if no country code present
      cleaned = '+964' + cleaned;
    }

    return cleaned;
  }

  /**
   * Sleep utility for retry delays
   */
  private static sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Send WhatsApp message with retry logic
   */
  private static async sendMessageWithRetry(
    to: string,
    message: string,
    context?: string,
    attempt: number = 1
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.isConfigured()) {
      const error = 'WhatsApp API not configured. Please set WHATSAPP_API_TOKEN and WHATSAPP_PHONE_NUMBER_ID';
      console.warn(`[WhatsApp] ${error}`);
      await WhatsAppLogService.logMessage(to, message, 'error', error, context);
      return { success: false, error };
    }

    try {
      const formattedPhone = this.formatPhoneNumber(to);
      const url = `https://graph.facebook.com/${this.API_VERSION}/${this.PHONE_NUMBER_ID}/messages`;

      const payload = {
        messaging_product: 'whatsapp',
        to: formattedPhone,
        type: 'text',
        text: {
          body: message,
        },
      };

      const response = await axios.post<WhatsAppMessageResponse>(url, payload, {
        headers: {
          'Authorization': `Bearer ${this.ACCESS_TOKEN}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000, // 10 second timeout
      });

      const messageId = response.data.messages?.[0]?.id;
      await WhatsAppLogService.logMessage(to, message, 'success', undefined, context, messageId);

      return { success: true, messageId };
    } catch (error: any) {
      const axiosError = error as AxiosError<WhatsAppErrorResponse>;
      const errorMessage = axiosError.response?.data?.error?.message || error.message || 'Unknown error';
      const errorCode = axiosError.response?.data?.error?.code || axiosError.response?.status || 0;

      // Log the attempt
      await WhatsAppLogService.logMessage(
        to,
        message,
        'error',
        `Attempt ${attempt}: ${errorMessage} (Code: ${errorCode})`,
        context
      );

      // Retry logic for certain error codes
      const retryableErrors = [429, 500, 502, 503, 504]; // Rate limit and server errors
      const shouldRetry = attempt < this.RETRY_ATTEMPTS && 
                         (retryableErrors.includes(errorCode) || !axiosError.response);

      if (shouldRetry) {
        const delay = this.RETRY_DELAY_MS * attempt; // Exponential backoff
        console.warn(`[WhatsApp] Retry attempt ${attempt + 1}/${this.RETRY_ATTEMPTS} after ${delay}ms`);
        await this.sleep(delay);
        return this.sendMessageWithRetry(to, message, context, attempt + 1);
      }

      console.error(`[WhatsApp] Failed to send message after ${attempt} attempts:`, errorMessage);
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Send lease welcome message
   */
  static async sendLeaseWelcomeMessage(
    renterPhone: string,
    renterName: string,
    unitNumber: string,
    buildingName: string,
    buildingNameAr: string,
    leaseStartDate: string,
    leaseEndDate: string | null,
    rentAmount: number,
    paymentDay: number,
    securityDeposit: number,
    rentType: string,
    rentTypeAr: string
  ): Promise<void> {
    if (!renterPhone) {
      console.warn('[WhatsApp] Cannot send lease welcome: No phone number provided');
      return;
    }

    // Format dates
    const startDate = new Date(leaseStartDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const endDate = leaseEndDate
      ? new Date(leaseEndDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : 'Open-ended';

    // Bilingual message template
    const message = `🎉 *Welcome! مرحباً*

*Lease Contract Created / تم إنشاء عقد الإيجار*

*Tenant / المستأجر:* ${renterName}

*Unit / الوحدة:* ${unitNumber}
*Building / المبنى:* ${buildingName} / ${buildingNameAr}

*Lease Details / تفاصيل العقد:*
• Start Date / تاريخ البدء: ${startDate}
• End Date / تاريخ الانتهاء: ${endDate}
• Rent Amount / مبلغ الإيجار: ${rentAmount.toLocaleString()} IQD / دينار
• Payment Type / نوع الدفع: ${rentType} / ${rentTypeAr}
• Payment Day / يوم الدفع: ${paymentDay}
• Security Deposit / الضمان: ${securityDeposit.toLocaleString()} IQD / دينار

Thank you for choosing us! / شكراً لاختيارك لنا!

---
*This is an automated message. Please do not reply.*
*هذه رسالة آلية. يرجى عدم الرد.*`;

    await this.sendMessageWithRetry(renterPhone, message, 'lease_welcome');
  }

  /**
   * Send payment receipt message
   */
  static async sendPaymentReceiptMessage(
    renterPhone: string,
    renterName: string,
    receiptNumber: string,
    amount: number,
    paymentMethod: string,
    paymentMethodAr: string,
    periodMonth: number,
    periodYear: number,
    collectorName: string,
    unitNumber: string,
    buildingName: string,
    buildingNameAr: string,
    balance?: number,
    status?: string,
    statusAr?: string,
    promotionInfo?: string | null
  ): Promise<void> {
    if (!renterPhone) {
      console.warn('[WhatsApp] Cannot send payment receipt: No phone number provided');
      return;
    }

    // Format month name
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const monthNamesAr = [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];
    const monthName = monthNames[periodMonth - 1];
    const monthNameAr = monthNamesAr[periodMonth - 1];

    // Bilingual message template
    let message = `✅ *Payment Receipt / إيصال الدفع*

*Receipt Number / رقم الإيصال:* ${receiptNumber}

*Tenant / المستأجر:* ${renterName}
*Unit / الوحدة:* ${unitNumber}
*Building / المبنى:* ${buildingName} / ${buildingNameAr}

*Payment Details / تفاصيل الدفع:*
• Amount Paid / المبلغ المدفوع: ${amount.toLocaleString()} IQD / دينار
• Payment Method / طريقة الدفع: ${paymentMethod} / ${paymentMethodAr}
• Period / الفترة: ${monthName} ${periodYear} / ${monthNameAr} ${periodYear}
• Collector / المحصل: ${collectorName}`;

    if (promotionInfo) {
      message += `\n• ${promotionInfo}`;
    }

    if (balance !== undefined) {
      message += `\n• Balance / الرصيد: ${balance.toLocaleString()} IQD / دينار`;
    }

    if (status && statusAr) {
      message += `\n• Status / الحالة: ${status} / ${statusAr}`;
    }

    message += `\n\nThank you! / شكراً لك!`;

    message += `\n\n---\n*This is an automated message. Please do not reply.*\n*هذه رسالة آلية. يرجى عدم الرد.*`;

    await this.sendMessageWithRetry(renterPhone, message, 'payment_receipt');
  }
}

