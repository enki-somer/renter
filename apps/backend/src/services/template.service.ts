const Handlebars = require('handlebars');
import * as fs from 'fs';
import * as path from 'path';
import { DatabaseService } from './database.service';
import { ContractVariables } from '../types';

export class TemplateService {
  /**
   * Read contract.html template from project root
   */
  private static getTemplatePath(): string {
    // Get project root (two levels up from src/services)
    const projectRoot = path.resolve(__dirname, '../../../../');
    return path.join(projectRoot, 'contract.html');
  }

  /**
   * Read template file
   */
  private static async readTemplate(): Promise<string> {
    const templatePath = this.getTemplatePath();
    
    if (!fs.existsSync(templatePath)) {
      throw new Error(`Contract template not found at: ${templatePath}`);
    }

    return fs.readFileSync(templatePath, 'utf-8');
  }

  /**
   * Format date in Arabic format (Gregorian calendar, Arabic numerals)
   * Format: YYYY-MM-DD or DD/MM/YYYY
   */
  private static formatDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${day}/${month}/${year}`;
  }

  /**
   * Format number with commas (Arabic/English style)
   */
  private static formatNumber(num: number | string | null | undefined): string {
    if (num === null || num === undefined) return '0';
    const numValue = typeof num === 'string' ? parseFloat(num) : num;
    if (isNaN(numValue)) return '0';
    return numValue.toLocaleString('en-US');
  }

  /**
   * Calculate period in Arabic (e.g., "12 شهر")
   */
  private static calculatePeriod(startDate: Date | string, endDate: Date | string | null | undefined): string {
    if (!endDate) return 'غير محدد';
    
    const start = typeof startDate === 'string' ? new Date(startDate) : startDate;
    const end = typeof endDate === 'string' ? new Date(endDate) : endDate;
    
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const months = Math.round(diffDays / 30);
    
    if (months === 0) {
      return `${diffDays} يوم`;
    } else if (months === 1) {
      return 'شهر واحد';
    } else if (months === 12) {
      return 'سنة واحدة';
    } else if (months > 12) {
      const years = Math.floor(months / 12);
      const remainingMonths = months % 12;
      if (remainingMonths === 0) {
        return years === 1 ? 'سنة واحدة' : `${years} سنة`;
      }
      return `${years} سنة و ${remainingMonths} شهر`;
    }
    
    return `${months} شهر`;
  }

  /**
   * Get template variables from lease data
   */
  static async getTemplateVariables(leaseId: string): Promise<ContractVariables> {
    // Use LEFT JOIN to handle missing relationships gracefully
    const query = `
      SELECT 
        l.*,
        COALESCE(r.name, '') as renter_name,
        COALESCE(r.phone, '') as renter_phone,
        COALESCE(r.national_id, '') as renter_national_id,
        COALESCE(u.unit_number, '') as unit_number,
        COALESCE(f.floor_number, 0) as floor_number,
        COALESCE(b.name_ar, '') as building_name_ar,
        COALESCE(l.insurance_amount, 0) as insurance_amount,
        COALESCE(l.services_fee, 0) as services_fee
      FROM leases l
      LEFT JOIN renters r ON l.renter_id = r.id
      LEFT JOIN units u ON l.unit_id = u.id
      LEFT JOIN floors f ON u.floor_id = f.id
      LEFT JOIN buildings b ON u.building_id = b.id
      WHERE l.id = $1
    `;

    const result = await DatabaseService.query(query, [leaseId]);
    
    if (result.rows.length === 0) {
      console.error(`[TemplateService] Lease not found: ${leaseId}`);
      throw new Error('Lease not found');
    }

    const lease = result.rows[0];
    const now = new Date();
    const nationalId = lease.renter_national_id || '';

    return {
      contract_Date: this.formatDate(now),
      tenant_name: lease.renter_name || '',
      nationaID_number: nationalId,
      ID_number: nationalId, // Alias for template compatibility
      mobile_number: lease.renter_phone || '',
      unit_number: lease.unit_number || '',
      floor_number: lease.floor_number || 0,
      building_name: lease.building_name_ar || '',
      rent_amount: this.formatNumber(lease.rent_amount),
      insurance_amount: this.formatNumber(lease.insurance_amount),
      services_fee: this.formatNumber(lease.services_fee),
      start_lease_date: this.formatDate(lease.lease_start_date),
      end_lease_date: lease.lease_end_date ? this.formatDate(lease.lease_end_date) : 'غير محدد',
      calculated_period: this.calculatePeriod(lease.lease_start_date, lease.lease_end_date),
    };
  }

  /**
   * Fill contract template with variables
   */
  static async fillContractTemplate(leaseId: string): Promise<string> {
    const template = await this.readTemplate();
    const variables = await this.getTemplateVariables(leaseId);

    // Compile Handlebars template
    const compiledTemplate = Handlebars.compile(template);

    // Fill template with variables
    const filledHTML = compiledTemplate(variables);

    return filledHTML;
  }
}

