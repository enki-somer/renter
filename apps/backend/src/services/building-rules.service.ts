import { DatabaseService } from './database.service';
import {
  BuildingRule,
  CreateBuildingRuleRequest,
  UpdateBuildingRuleRequest,
} from '../types';

export class BuildingRulesService {
  /**
   * Get all rules for a building
   */
  static async getRulesByBuildingId(buildingId: string): Promise<BuildingRule[]> {
    const query = `
      SELECT * FROM building_rules 
      WHERE building_id = $1 
      ORDER BY 
        CASE section
          WHEN 'noise' THEN 1
          WHEN 'visitors' THEN 2
          WHEN 'parking' THEN 3
          WHEN 'pets' THEN 4
          WHEN 'procedures' THEN 5
          WHEN 'penalties' THEN 6
          WHEN 'payment_policy' THEN 7
          ELSE 8
        END
    `;
    const result = await DatabaseService.query<BuildingRule>(query, [buildingId]);
    return result.rows;
  }

  /**
   * Get a specific rule by building and section
   */
  static async getRuleByBuildingAndSection(
    buildingId: string,
    section: string
  ): Promise<BuildingRule | null> {
    const query = `
      SELECT * FROM building_rules 
      WHERE building_id = $1 AND section = $2
    `;
    const result = await DatabaseService.query<BuildingRule>(query, [buildingId, section]);
    return result.rows[0] || null;
  }

  /**
   * Create or update a building rule
   */
  static async upsertRule(data: CreateBuildingRuleRequest): Promise<BuildingRule> {
    const query = `
      INSERT INTO building_rules (building_id, section, title, title_ar, content, content_ar)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (building_id, section)
      DO UPDATE SET
        title = EXCLUDED.title,
        title_ar = EXCLUDED.title_ar,
        content = EXCLUDED.content,
        content_ar = EXCLUDED.content_ar,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `;
    const result = await DatabaseService.query<BuildingRule>(query, [
      data.building_id,
      data.section,
      data.title || null,
      data.title_ar || null,
      data.content || null,
      data.content_ar || null,
    ]);
    return result.rows[0];
  }

  /**
   * Update a building rule
   */
  static async updateRule(
    buildingId: string,
    section: string,
    data: UpdateBuildingRuleRequest
  ): Promise<BuildingRule | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramCount++}`);
        values.push(value);
      }
    });

    if (fields.length === 0) {
      return this.getRuleByBuildingAndSection(buildingId, section);
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(buildingId, section);

    const query = `
      UPDATE building_rules 
      SET ${fields.join(', ')}
      WHERE building_id = $${paramCount++} AND section = $${paramCount}
      RETURNING *
    `;

    const result = await DatabaseService.query<BuildingRule>(query, values);
    return result.rows[0] || null;
  }

  /**
   * Delete a building rule
   */
  static async deleteRule(buildingId: string, section: string): Promise<boolean> {
    const query = `
      DELETE FROM building_rules 
      WHERE building_id = $1 AND section = $2
    `;
    const result = await DatabaseService.query(query, [buildingId, section]);
    return (result.rowCount ?? 0) > 0;
  }
}




