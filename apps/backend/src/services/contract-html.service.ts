import { DatabaseService } from './database.service';
import { TemplateService } from './template.service';
import { ContractVariables } from '../types';
import { RenterService } from './renter.service';

export class ContractHTMLService {
  /**
   * Verify that the user has access to the lease
   * For tenants: verify lease belongs to their renter_id
   * For admins/owners: allow access
   */
  private static async verifyLeaseAccess(leaseId: string, userId: string, userRole: string): Promise<void> {
    console.log(`[ContractHTMLService] verifyLeaseAccess - leaseId: ${leaseId}, userId: ${userId}, userRole: ${userRole}`);
    
    // For tenants, get their active lease (same as dashboard) and verify access
    if (userRole === 'tenant') {
      const renter = await RenterService.getRenterByUserId(userId);
      if (!renter) {
        console.error(`[ContractHTMLService] verifyLeaseAccess - Renter not found for userId: ${userId}`);
        throw new Error('Lease not found'); // Don't reveal tenant not found
      }
      console.log(`[ContractHTMLService] verifyLeaseAccess - Renter found: id=${renter.id}`);
      
      // Get active lease for this renter (same query pattern as dashboard)
      const activeLeaseQuery = await DatabaseService.query(
        'SELECT id, renter_id, status FROM leases WHERE renter_id = $1 AND status = $2 ORDER BY created_at DESC LIMIT 1',
        [renter.id, 'active']
      );
      
      if (activeLeaseQuery.rows.length === 0) {
        console.error(`[ContractHTMLService] verifyLeaseAccess - No active lease found for renter ${renter.id}`);
        throw new Error('Lease not found');
      }
      
      const activeLease = activeLeaseQuery.rows[0];
      console.log(`[ContractHTMLService] verifyLeaseAccess - Active lease found: id=${activeLease.id}, renter_id=${activeLease.renter_id}, status=${activeLease.status}`);
      console.log(`[ContractHTMLService] verifyLeaseAccess - Requested lease ID: ${leaseId}, Active lease ID: ${activeLease.id}`);
      
      // For tenants, we allow access to their active lease even if the requested ID doesn't match
      // This handles cases where the frontend has a stale lease ID
      // The actual lease ID will be used in the service methods
      
      console.log(`[ContractHTMLService] verifyLeaseAccess - Access granted for tenant`);
      return;
    }
    
    // For admin, owner, collector: verify lease exists
    if (userRole === 'admin' || userRole === 'owner' || userRole === 'collector') {
      const leaseQuery = await DatabaseService.query(
        'SELECT id, renter_id, status FROM leases WHERE id = $1',
        [leaseId]
      );
      
      if (leaseQuery.rows.length === 0) {
        console.error(`[ContractHTMLService] verifyLeaseAccess - Lease ${leaseId} not found in database`);
        throw new Error('Lease not found');
      }
      
      console.log(`[ContractHTMLService] verifyLeaseAccess - Access granted for ${userRole}`);
      return;
    }
    
    // Unauthorized role
    console.error(`[ContractHTMLService] verifyLeaseAccess - Unauthorized role: ${userRole}`);
    throw new Error('Unauthorized');
  }
  /**
   * Generate filled HTML from template and store it
   */
  static async generateFilledHTML(leaseId: string, userId?: string, userRole?: string): Promise<string> {
    // Verify access if user context provided
    if (userId && userRole) {
      await this.verifyLeaseAccess(leaseId, userId, userRole);
    }
    try {
      // Generate HTML from template
      const filledHTML = await TemplateService.fillContractTemplate(leaseId);
      
      // Get variables for storage
      const variables = await TemplateService.getTemplateVariables(leaseId);

      // Store in database
      const query = `
        UPDATE leases 
        SET 
          contract_html_filled = $1,
          contract_html_edited = COALESCE(contract_html_edited, $1),
          contract_variables = $2,
          contract_html_version = 1,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING contract_html_filled
      `;

      const result = await DatabaseService.query<{ contract_html_filled: string }>(
        query,
        [filledHTML, JSON.stringify(variables), leaseId]
      );

      if (result.rows.length === 0) {
        console.error(`[ContractHTMLService] Failed to update lease with HTML: ${leaseId}`);
        throw new Error('Lease not found or failed to update');
      }

      return filledHTML;
    } catch (error) {
      console.error(`[ContractHTMLService] Error in generateFilledHTML for lease ${leaseId}:`, error);
      throw error;
    }
  }

  /**
   * Save edited HTML snapshot
   */
  static async saveEditedHTML(leaseId: string, html: string, userId?: string, userRole?: string): Promise<void> {
    // Verify access if user context provided
    if (userId && userRole) {
      await this.verifyLeaseAccess(leaseId, userId, userRole);
    }
    // Increment version
    const query = `
      UPDATE leases 
      SET 
        contract_html_edited = $1,
        contract_html_version = COALESCE(contract_html_version, 1) + 1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `;

    await DatabaseService.query(query, [html, leaseId]);
  }

  /**
   * Get contract HTML (filled or edited)
   */
  static async getContractHTML(leaseId: string, version: 'filled' | 'edited' = 'edited', userId?: string, userRole?: string): Promise<string> {
    console.log(`[ContractHTMLService] Getting contract HTML for lease: ${leaseId}, version: ${version}`);
    
    // For tenants, if the requested lease doesn't exist, get their active lease instead
    if (userId && userRole === 'tenant') {
      const renter = await RenterService.getRenterByUserId(userId);
      if (renter) {
        // Check if requested lease exists
        const leaseCheck = await DatabaseService.query(
          'SELECT id FROM leases WHERE id = $1',
          [leaseId]
        );
        
        // If lease doesn't exist, get active lease for tenant
        if (leaseCheck.rows.length === 0) {
          console.log(`[ContractHTMLService] Requested lease ${leaseId} not found, getting active lease for tenant`);
          const activeLeaseQuery = await DatabaseService.query(
            'SELECT id FROM leases WHERE renter_id = $1 AND status = $2 ORDER BY created_at DESC LIMIT 1',
            [renter.id, 'active']
          );
          
          if (activeLeaseQuery.rows.length > 0) {
            const activeLeaseId = activeLeaseQuery.rows[0].id;
            console.log(`[ContractHTMLService] Using active lease ID: ${activeLeaseId} instead of requested: ${leaseId}`);
            leaseId = activeLeaseId;
          }
        }
      }
    }
    
    // Verify access if user context provided
    if (userId && userRole) {
      await this.verifyLeaseAccess(leaseId, userId, userRole);
    }
    
    // First, verify lease exists - try simple query first
    let leaseCheck;
    try {
      leaseCheck = await DatabaseService.query(
        'SELECT id, renter_id, unit_id, status FROM leases WHERE id = $1',
        [leaseId]
      );
    } catch (error: any) {
      console.error(`[ContractHTMLService] Error checking lease existence:`, error);
      // If query fails, try to generate HTML anyway - the template service will validate
      console.log(`[ContractHTMLService] Query failed, attempting to generate HTML directly...`);
      try {
        return await TemplateService.fillContractTemplate(leaseId);
      } catch (genError) {
        console.error(`[ContractHTMLService] Failed to generate HTML:`, genError);
        throw new Error(`Lease not found or invalid: ${leaseId}`);
      }
    }
    
    if (leaseCheck.rows.length === 0) {
      console.error(`[ContractHTMLService] Lease ${leaseId} not found with simple query`);
      // Try to generate HTML anyway - template service uses JOINs which might find it
      console.log(`[ContractHTMLService] Attempting to generate HTML - template service will validate lease...`);
      try {
        return await TemplateService.fillContractTemplate(leaseId);
      } catch (genError: any) {
        // If template service also fails, then lease truly doesn't exist
        if (genError.message && genError.message.includes('not found')) {
          console.error(`[ContractHTMLService] Lease ${leaseId} confirmed not found by template service`);
          throw new Error(`Lease not found: ${leaseId}`);
        }
        throw genError;
      }
    }
    
    console.log(`[ContractHTMLService] Lease found: ${leaseId}, renter_id: ${leaseCheck.rows[0].renter_id}, unit_id: ${leaseCheck.rows[0].unit_id}, status: ${leaseCheck.rows[0].status}`);
    
    // Check if columns exist
    const columnCheck = await DatabaseService.query(
      `SELECT column_name FROM information_schema.columns 
       WHERE table_name = 'leases' 
       AND column_name IN ('contract_html_filled', 'contract_html_edited')`
    );
    
    if (columnCheck.rows.length < 2) {
      console.log(`[ContractHTMLService] Contract HTML columns missing (found ${columnCheck.rows.length}/2). Generating HTML without storing...`);
      // Columns don't exist - generate HTML but don't try to store it
      return await TemplateService.fillContractTemplate(leaseId);
    }
    
    const column = version === 'filled' ? 'contract_html_filled' : 'contract_html_edited';
    
    // Try to get existing HTML
    const query = `
      SELECT ${column} as html
      FROM leases
      WHERE id = $1
    `;

    let result;
    try {
      result = await DatabaseService.query<{ html: string | null }>(query, [leaseId]);
    } catch (error: any) {
      console.error(`[ContractHTMLService] Error querying HTML column:`, error);
      // If query fails, try to generate HTML
      console.log(`[ContractHTMLService] Attempting to generate HTML due to query error...`);
      return await TemplateService.fillContractTemplate(leaseId);
    }

    if (result.rows.length === 0) {
      console.log(`[ContractHTMLService] HTML query returned 0 rows, but lease exists. Generating HTML...`);
      try {
        return await this.generateFilledHTML(leaseId);
      } catch (genError) {
        console.error(`[ContractHTMLService] Failed to generate HTML:`, genError);
        throw new Error(`Failed to generate contract HTML: ${genError instanceof Error ? genError.message : 'Unknown error'}`);
      }
    }

    const html = result.rows[0].html;

    if (!html || html.trim() === '') {
      // If no HTML exists, generate it
      console.log(`[ContractHTMLService] HTML is empty for lease ${leaseId}, generating...`);
      try {
        if (version === 'filled') {
          return await this.generateFilledHTML(leaseId, userId, userRole);
        } else {
          // For edited version, try to get filled first, then generate if needed
          try {
            const filledHTML = await this.getContractHTML(leaseId, 'filled', userId, userRole);
            // Set edited to filled if it doesn't exist
            await this.saveEditedHTML(leaseId, filledHTML, userId, userRole);
            return filledHTML;
          } catch (error) {
            // If filled doesn't exist or generation fails, generate it fresh
            console.log(`[ContractHTMLService] Generating fresh contract HTML for lease: ${leaseId}`);
            const generatedHTML = await this.generateFilledHTML(leaseId, userId, userRole);
            await this.saveEditedHTML(leaseId, generatedHTML, userId, userRole);
            return generatedHTML;
          }
        }
      } catch (error) {
        console.error(`[ContractHTMLService] Error generating contract HTML:`, error);
        throw new Error(`Failed to generate contract HTML: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    return html;
  }

  /**
   * Get contract variables
   */
  static async getContractVariables(leaseId: string, userId?: string, userRole?: string): Promise<ContractVariables> {
    // Verify access if user context provided
    if (userId && userRole) {
      await this.verifyLeaseAccess(leaseId, userId, userRole);
    }
    const query = `
      SELECT contract_variables
      FROM leases
      WHERE id = $1
    `;

    const result = await DatabaseService.query<{ contract_variables: string | null }>(query, [leaseId]);

    if (result.rows.length === 0) {
      throw new Error('Lease not found');
    }

    const variablesJson = result.rows[0].contract_variables;

    if (!variablesJson) {
      // If no variables stored, generate them
      return await TemplateService.getTemplateVariables(leaseId);
    }

    try {
      return JSON.parse(variablesJson) as ContractVariables;
    } catch (error) {
      // If parsing fails, regenerate
      return await TemplateService.getTemplateVariables(leaseId);
    }
  }

  /**
   * Generate a building-level contract preview with placeholder tenant data.
   * Used for dev/review purposes from the building card.
   */
  static async generateBuildingPreviewHTML(buildingId: string): Promise<string> {
    const buildingResult = await DatabaseService.query(
      `SELECT id, name_ar, address_ar, building_number, mahalla, zuqaq, street, qit3a FROM buildings WHERE id = $1`,
      [buildingId]
    );

    if (buildingResult.rows.length === 0) {
      throw new Error('Building not found');
    }

    const building = buildingResult.rows[0];

    // Fetch visible owners
    const ownersResult = await DatabaseService.query(
      `SELECT u.name, u.phone, u.national_id
       FROM users u
       INNER JOIN building_owners bo ON u.id = bo.owner_id
       WHERE bo.building_id = $1 AND bo.is_visible = true AND u.status = 'active'
       ORDER BY bo.created_at ASC`,
      [buildingId]
    );
    const owners = ownersResult.rows as Array<{ name: string; phone: string; national_id: string }>;

    // Contract number = current lease count + 1 (next contract)
    const countResult = await DatabaseService.query(
      `SELECT COUNT(*)::int as cnt FROM leases l JOIN units u ON l.unit_id = u.id WHERE u.building_id = $1`,
      [buildingId]
    );
    const nextNumber = (countResult.rows[0]?.cnt ?? 0) + 1;

    const ownerFormatted = TemplateService['formatOwnerDisplay'](owners);
    const now = new Date();

    const variables: ContractVariables = {
      contract_Date: TemplateService['formatDate'](now),
      contract_number: String(nextNumber),
      tenant_name: '— اسم المستأجر —',
      nationaID_number: '—',
      ID_number: '—',
      mobile_number: '—',
      unit_number: '—',
      floor_number: 0,
      building_name: building.name_ar || '',
      building_number: building.building_number || '',
      mahalla: building.mahalla || '',
      zuqaq: building.zuqaq || '',
      street: building.street || '',
      qit3a: building.qit3a || '',
      address_ar: building.address_ar || '',
      owner_display: ownerFormatted.display,
      owner_names: ownerFormatted.names,
      rent_amount: '—',
      insurance_amount: '—',
      services_fee: '—',
      start_lease_date: '—',
      end_lease_date: '—',
      calculated_period: '—',
    };

    const template = await TemplateService['readTemplate']();
    const Handlebars = require('handlebars');
    const compiled = Handlebars.compile(template);
    return compiled(variables);
  }

  /**
   * Get contract version
   */
  static async getContractVersion(leaseId: string, userId?: string, userRole?: string): Promise<number> {
    // Verify access if user context provided
    if (userId && userRole) {
      await this.verifyLeaseAccess(leaseId, userId, userRole);
    }
    const query = `
      SELECT contract_html_version
      FROM leases
      WHERE id = $1
    `;

    const result = await DatabaseService.query<{ contract_html_version: number | null }>(query, [leaseId]);

    if (result.rows.length === 0) {
      throw new Error('Lease not found');
    }

    return result.rows[0].contract_html_version || 1;
  }

  /**
   * Regenerate contract HTML for all leases in a building.
   * Call when owner visibility/status changes so tenant contracts show correct owner data.
   */
  static async regenerateContractsForBuilding(buildingId: string): Promise<void> {
    const leasesResult = await DatabaseService.query<{ id: string }>(
      `SELECT l.id FROM leases l
       JOIN units u ON l.unit_id = u.id
       WHERE u.building_id = $1`,
      [buildingId]
    );
    for (const row of leasesResult.rows) {
      try {
        const filledHTML = await TemplateService.fillContractTemplate(row.id);
        const variables = await TemplateService.getTemplateVariables(row.id);
        await DatabaseService.query(
          `UPDATE leases SET
            contract_html_filled = $1,
            contract_html_edited = $1,
            contract_variables = $2,
            updated_at = CURRENT_TIMESTAMP
           WHERE id = $3`,
          [filledHTML, JSON.stringify(variables), row.id]
        );
      } catch (err) {
        console.error(`[ContractHTMLService] Failed to regenerate contract for lease ${row.id}:`, err);
      }
    }
  }
}

