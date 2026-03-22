import { DatabaseService } from './database.service';
import { ContractData, GenerateContractPDFRequest } from '../types';

export class ContractService {
  /**
   * Generate comprehensive contract data for a lease
   */
  static async generateContractData(leaseId: string): Promise<ContractData> {
    const query = `
      SELECT 
        l.*,
        r.name as renter_name,
        r.phone as renter_phone,
        r.email as renter_email,
        r.national_id as renter_national_id,
        r.address as renter_address,
        r.address_ar as renter_address_ar,
        u.unit_number,
        u.unit_type,
        u.unit_type_ar,
        u.area_sqm,
        f.floor_number,
        b.name as building_name,
        b.name_ar as building_name_ar
      FROM leases l
      JOIN renters r ON l.renter_id = r.id
      JOIN units u ON l.unit_id = u.id
      JOIN floors f ON u.floor_id = f.id
      JOIN buildings b ON u.building_id = b.id
      WHERE l.id = $1
    `;

    const result = await DatabaseService.query(query, [leaseId]);
    
    if (result.rows.length === 0) {
      throw new Error('Lease not found');
    }

    const lease = result.rows[0];
    
    // Generate contract number (format: CONTRACT-YYYY-MM-XXXX)
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const contractNumber = `CONTRACT-${year}-${month}-${leaseId.substring(0, 8).toUpperCase()}`;

    const contractData: ContractData = {
      lease_id: leaseId,
      contract_number: contractNumber,
      generated_date: now.toISOString(),
      renter: {
        name: lease.renter_name,
        phone: lease.renter_phone,
        email: lease.renter_email,
        national_id: lease.renter_national_id,
        address: lease.renter_address,
        address_ar: lease.renter_address_ar,
      },
      unit: {
        unit_number: lease.unit_number,
        unit_type: lease.unit_type,
        unit_type_ar: lease.unit_type_ar,
        building_name: lease.building_name || '',
        building_name_ar: lease.building_name_ar,
        floor_number: lease.floor_number,
        area_sqm: lease.area_sqm,
      },
      financial: {
        rent_amount: lease.rent_amount,
        rent_type: lease.rent_type,
        rent_type_ar: lease.rent_type_ar,
        security_deposit: lease.security_deposit,
        payment_day: lease.payment_day,
        payment_type: lease.payment_type || 'basic',
        promotional_rent_amount: lease.promotional_rent_amount || undefined,
        promotional_period_months: lease.promotional_period_months || undefined,
        regular_rent_amount: lease.regular_rent_amount || lease.rent_amount,
      },
      dates: {
        lease_start_date: lease.lease_start_date,
        lease_end_date: lease.lease_end_date,
        contract_date: now.toISOString().split('T')[0],
      },
      terms: this.getStandardTerms(),
      notes: lease.notes,
      notes_ar: lease.notes_ar,
    };

    return contractData;
  }

  /**
   * Store contract data as JSON in the database
   */
  static async storeContractData(leaseId: string, contractData: ContractData): Promise<void> {
    const query = `
      UPDATE leases 
      SET contract_file = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `;

    await DatabaseService.query(query, [JSON.stringify(contractData), leaseId]);
  }

  /**
   * Retrieve contract data from database
   */
  static async getContractData(leaseId: string): Promise<ContractData | null> {
    const query = `
      SELECT contract_file FROM leases WHERE id = $1
    `;

    const result = await DatabaseService.query(query, [leaseId]);
    
    if (result.rows.length === 0 || !result.rows[0].contract_file) {
      return null;
    }

    try {
      return JSON.parse(result.rows[0].contract_file);
    } catch (error) {
      console.error('Error parsing contract data:', error);
      return null;
    }
  }

  /**
   * Generate PDF from contract data
   */
  static async generateContractPDF(request: GenerateContractPDFRequest): Promise<Buffer> {
    try {
      // For now, return a text-based PDF with proper Arabic support
      // This is a fallback until we can properly configure Arabic fonts
      const contractText = this.formatContractAsText(request.contract_data);
      
      // Create a simple PDF with basic text
      const PDFDocument = require('pdfkit');
      const doc = new PDFDocument({
        size: 'A4',
        margins: {
          top: 50,
          bottom: 50,
          left: 50,
          right: 50
        }
      });

      const buffers: Buffer[] = [];
      doc.on('data', buffers.push.bind(buffers));
      
      return new Promise((resolve, reject) => {
        doc.on('end', () => {
          const pdfData = Buffer.concat(buffers);
          resolve(pdfData);
        });

        try {
          const contractData = request.contract_data;

          // Simple header with English only to avoid font issues
          doc.fontSize(20)
             .text('AL-MALAKYA', 50, 50, { align: 'center' });
          
          doc.fontSize(14)
             .text('Legal Consulting and Services Co', 50, 80, { align: 'center' });

          // Contract Title
          doc.fontSize(18)
             .text('Lease Contract', 50, 120, { align: 'center' });

          doc.fontSize(12)
             .text(`Contract Number: ${contractData.contract_number}`, 50, 150, { align: 'center' });

          doc.fontSize(10)
             .text(`Generated Date: ${new Date(contractData.generated_date).toLocaleDateString('en-GB')}`, 50, 170, { align: 'center' });

          // Add line separator
          doc.moveTo(50, 190)
             .lineTo(545, 190)
             .stroke('#000000');

          let currentY = 210;

          // Renter Information Section
          doc.fontSize(16)
             .text('Renter Information', 50, currentY);
          
          currentY += 30;
          
          doc.fontSize(12)
             .text(`Name: ${contractData.renter.name}`, 50, currentY);
          
          currentY += 20;
          doc.text(`Phone: ${contractData.renter.phone || 'Not specified'}`, 50, currentY);
          
          currentY += 20;
          doc.text(`Email: ${contractData.renter.email || 'Not specified'}`, 50, currentY);
          
          currentY += 20;
          doc.text(`National ID: ${contractData.renter.national_id || 'Not specified'}`, 50, currentY);
          
          currentY += 20;
          doc.text(`Address: ${contractData.renter.address || 'Not specified'}`, 50, currentY);

          currentY += 40;

          // Unit Information Section
          doc.fontSize(16)
             .text('Unit Information', 50, currentY);
          
          currentY += 30;
          
          doc.fontSize(12)
             .text(`Unit Number: ${contractData.unit.unit_number}`, 50, currentY);
          
          currentY += 20;
          doc.text(`Unit Type: ${contractData.unit.unit_type}`, 50, currentY);
          
          currentY += 20;
          doc.text(`Building: ${contractData.unit.building_name}`, 50, currentY);
          
          currentY += 20;
          doc.text(`Floor: ${contractData.unit.floor_number}`, 50, currentY);
          
          currentY += 20;
          doc.text(`Area: ${contractData.unit.area_sqm} sqm`, 50, currentY);

          currentY += 40;

          // Financial Terms Section
          doc.fontSize(16)
             .text('Financial Terms', 50, currentY);
          
          currentY += 30;
          
          doc.fontSize(12)
             .text(`Rent Amount: ${contractData.financial.rent_amount.toLocaleString()} IQD`, 50, currentY);
          
          currentY += 20;
          doc.text(`Rent Type: ${contractData.financial.rent_type}`, 50, currentY);
          
          currentY += 20;
          doc.text(`Security Deposit: ${contractData.financial.security_deposit?.toLocaleString() || 0} IQD`, 50, currentY);
          
          currentY += 20;
          doc.text(`Payment Day: ${contractData.financial.payment_day}`, 50, currentY);

          currentY += 40;

          // Contract Dates Section
          doc.fontSize(16)
             .text('Contract Dates', 50, currentY);
          
          currentY += 30;
          
          doc.fontSize(12)
             .text(`Lease Start: ${new Date(contractData.dates.lease_start_date).toLocaleDateString('en-GB')}`, 50, currentY);
          
          currentY += 20;
          doc.text(`Lease End: ${contractData.dates.lease_end_date ? new Date(contractData.dates.lease_end_date).toLocaleDateString('en-GB') : 'Not specified'}`, 50, currentY);
          
          currentY += 20;
          doc.text(`Contract Date: ${new Date(contractData.dates.contract_date).toLocaleDateString('en-GB')}`, 50, currentY);

          currentY += 40;

          // Terms and Conditions
          doc.fontSize(16)
             .text('Terms and Conditions', 50, currentY);
          
          currentY += 30;
          
          doc.fontSize(11)
             .text('Standard rental terms apply as per local regulations.', 50, currentY, {
               width: 495,
               align: 'left'
             });

          // Add notes if available
          if (contractData.notes || contractData.notes_ar) {
            currentY += 100;
            
            doc.fontSize(16)
               .text('Notes', 50, currentY);
            
            currentY += 30;
            
            doc.fontSize(11);
            
            if (contractData.notes) {
              doc.text(`English: ${contractData.notes}`, 50, currentY);
              currentY += 30;
            }
            
            if (contractData.notes_ar) {
              doc.text(`Arabic: ${contractData.notes_ar}`, 50, currentY);
            }
          }

          // Signature Section
          const signatureY = Math.max(currentY + 100, 700);
          
          doc.fontSize(14)
             .text('Signatures', 50, signatureY);
          
          const signatureLineY = signatureY + 40;
          
          // Renter signature
          doc.fontSize(10)
             .text('Renter Signature', 50, signatureLineY);
          
          doc.moveTo(50, signatureLineY + 20)
             .lineTo(250, signatureLineY + 20)
             .stroke('#000000');
          
          doc.text('Date: _______________', 50, signatureLineY + 30);
          
          // Company signature
          doc.text('Company Signature', 350, signatureLineY);
          
          doc.moveTo(350, signatureLineY + 20)
             .lineTo(550, signatureLineY + 20)
             .stroke('#000000');
          
          doc.text('Date: _______________', 350, signatureLineY + 30);

          // Footer
          doc.fontSize(8)
             .text('AL-MALAKYA - Legal Consulting and Services Co', 50, 750, { align: 'center' });

          doc.end();
        } catch (error) {
          reject(error);
        }
      });
    } catch (error) {
      console.error('Error in generateContractPDF:', error);
      throw new Error(`Failed to generate PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Format contract data as plain text (fallback for PDF generation)
   */
  private static formatContractAsText(contractData: ContractData): string {
    return `
عقد إيجار رقم: ${contractData.contract_number}
تاريخ العقد: ${contractData.dates.contract_date}

المستأجر:
الاسم: ${contractData.renter.name}
الهاتف: ${contractData.renter.phone || 'غير محدد'}
البريد الإلكتروني: ${contractData.renter.email || 'غير محدد'}
الهوية الوطنية: ${contractData.renter.national_id || 'غير محدد'}
العنوان: ${contractData.renter.address || 'غير محدد'}

الوحدة المستأجرة:
رقم الوحدة: ${contractData.unit.unit_number}
نوع الوحدة: ${contractData.unit.unit_type_ar}
المبنى: ${contractData.unit.building_name_ar}
الطابق: ${contractData.unit.floor_number}
المساحة: ${contractData.unit.area_sqm ? `${contractData.unit.area_sqm} متر مربع` : 'غير محدد'}

الشروط المالية:
مبلغ الإيجار: ${contractData.financial.rent_amount} دينار
نوع الإيجار: ${contractData.financial.rent_type_ar}
مبلغ التأمين: ${contractData.financial.security_deposit || 0} دينار
يوم الدفع: ${contractData.financial.payment_day} من كل شهر

التواريخ:
تاريخ بداية العقد: ${contractData.dates.lease_start_date}
تاريخ نهاية العقد: ${contractData.dates.lease_end_date || 'غير محدد'}

الشروط والأحكام:
${contractData.terms}

ملاحظات:
${contractData.notes || 'لا توجد ملاحظات'}
${contractData.notes_ar || ''}
    `.trim();
  }

  /**
   * Get standard rental terms in Arabic
   */
  private static getStandardTerms(): string {
    return `
1. يلتزم المستأجر بدفع الإيجار في الموعد المحدد شهرياً.
2. يلتزم المستأجر بالمحافظة على الوحدة المستأجرة وعدم إلحاق أي ضرر بها.
3. لا يجوز للمستأجر تأجير الوحدة أو التنازل عنها للغير دون موافقة خطية من المؤجر.
4. يلتزم المستأجر بإشعار المؤجر قبل شهر واحد على الأقل من انتهاء مدة العقد إذا أراد عدم التجديد.
5. في حالة عدم دفع الإيجار لمدة شهرين متتاليين، يحق للمؤجر فسخ العقد.
6. يلتزم المستأجر بدفع جميع فواتير الكهرباء والماء والخدمات الأخرى.
7. لا يجوز للمستأجر إجراء أي تعديلات على الوحدة دون موافقة خطية من المؤجر.
8. يلتزم المستأجر بإعادة الوحدة في نفس الحالة التي تسلمها بها عدا البلى العادي.
    `.trim();
  }
}
