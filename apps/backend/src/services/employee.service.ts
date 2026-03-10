import { DatabaseService } from './database.service';
import { FCMService } from './fcm.service';
import {
  Employee,
  EmployeeWithAssignments,
  BuildingEmployeeAssignment,
  EmployeeSalaryPayment,
  CreateEmployeeRequest,
  UpdateEmployeeRequest,
  AssignEmployeeToBuildingRequest,
  UpdateEmployeeAssignmentRequest,
  PayEmployeeSalaryRequest,
} from '../types';

export class EmployeeService {
  static async createEmployee(data: CreateEmployeeRequest): Promise<Employee> {
    const result = await DatabaseService.query<Employee>(
      `INSERT INTO employees (name, name_ar, national_id, phone, documents, role, role_ar)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        data.name,
        data.name_ar || null,
        data.national_id || null,
        data.phone || null,
        JSON.stringify(data.documents || []),
        data.role,
        data.role_ar || null,
      ]
    );
    return result.rows[0];
  }

  static async getEmployees(filters: {
    building_id?: string;
    archived?: boolean;
    role?: string;
  } = {}): Promise<EmployeeWithAssignments[]> {
    let whereConditions: string[] = [];
    const params: any[] = [];
    let paramIdx = 1;

    if (filters.archived === true) {
      whereConditions.push(`e.deleted_at IS NOT NULL`);
    } else {
      whereConditions.push(`e.deleted_at IS NULL`);
    }

    if (filters.role) {
      whereConditions.push(`e.role = $${paramIdx++}`);
      params.push(filters.role);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const result = await DatabaseService.query<any>(
      `SELECT
        e.*,
        COALESCE(
          json_agg(
            CASE WHEN bea.id IS NOT NULL THEN
              json_build_object(
                'id', bea.id,
                'building_id', bea.building_id,
                'monthly_salary', bea.monthly_salary,
                'is_active', bea.is_active,
                'start_date', bea.start_date,
                'created_at', bea.created_at,
                'building', json_build_object('id', b.id, 'name_ar', b.name_ar, 'name', b.name),
                'salary_payments', (
                  SELECT COALESCE(json_agg(esp ORDER BY esp.payment_year DESC, esp.payment_month DESC), '[]')
                  FROM employee_salary_payments esp
                  WHERE esp.assignment_id = bea.id
                )
              )
            ELSE NULL END
          ) FILTER (WHERE bea.id IS NOT NULL),
          '[]'
        ) AS assignments
       FROM employees e
       LEFT JOIN building_employee_assignments bea ON bea.employee_id = e.id
       LEFT JOIN buildings b ON b.id = bea.building_id
       ${whereClause}
       GROUP BY e.id
       ORDER BY e.created_at DESC`,
      params
    );

    let employees = result.rows;

    if (filters.building_id) {
      employees = employees.filter((emp: any) =>
        emp.assignments.some((a: any) => a.building_id === filters.building_id)
      );
    }

    return employees;
  }

  static async getEmployee(id: string): Promise<EmployeeWithAssignments | null> {
    const result = await DatabaseService.query<any>(
      `SELECT
        e.*,
        COALESCE(
          json_agg(
            CASE WHEN bea.id IS NOT NULL THEN
              json_build_object(
                'id', bea.id,
                'building_id', bea.building_id,
                'monthly_salary', bea.monthly_salary,
                'is_active', bea.is_active,
                'start_date', bea.start_date,
                'created_at', bea.created_at,
                'building', json_build_object('id', b.id, 'name_ar', b.name_ar, 'name', b.name),
                'salary_payments', (
                  SELECT COALESCE(json_agg(esp ORDER BY esp.payment_year DESC, esp.payment_month DESC), '[]')
                  FROM employee_salary_payments esp
                  WHERE esp.assignment_id = bea.id
                )
              )
            ELSE NULL END
          ) FILTER (WHERE bea.id IS NOT NULL),
          '[]'
        ) AS assignments
       FROM employees e
       LEFT JOIN building_employee_assignments bea ON bea.employee_id = e.id
       LEFT JOIN buildings b ON b.id = bea.building_id
       WHERE e.id = $1
       GROUP BY e.id`,
      [id]
    );

    return result.rows[0] || null;
  }

  static async updateEmployee(id: string, data: UpdateEmployeeRequest): Promise<Employee | null> {
    const fields: string[] = [];
    const params: any[] = [];
    let paramIdx = 1;

    if (data.name !== undefined) { fields.push(`name = $${paramIdx++}`); params.push(data.name); }
    if (data.name_ar !== undefined) { fields.push(`name_ar = $${paramIdx++}`); params.push(data.name_ar); }
    if (data.national_id !== undefined) { fields.push(`national_id = $${paramIdx++}`); params.push(data.national_id); }
    if (data.phone !== undefined) { fields.push(`phone = $${paramIdx++}`); params.push(data.phone || null); }
    if (data.documents !== undefined) { fields.push(`documents = $${paramIdx++}`); params.push(JSON.stringify(data.documents)); }
    if (data.role !== undefined) { fields.push(`role = $${paramIdx++}`); params.push(data.role); }
    if (data.role_ar !== undefined) { fields.push(`role_ar = $${paramIdx++}`); params.push(data.role_ar); }

    if (fields.length === 0) return null;

    fields.push(`updated_at = NOW()`);
    params.push(id);

    const result = await DatabaseService.query<Employee>(
      `UPDATE employees SET ${fields.join(', ')} WHERE id = $${paramIdx} RETURNING *`,
      params
    );
    return result.rows[0] || null;
  }

  static async archiveEmployee(id: string): Promise<Employee | null> {
    const result = await DatabaseService.query<Employee>(
      `UPDATE employees SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND deleted_at IS NULL RETURNING *`,
      [id]
    );
    return result.rows[0] || null;
  }

  static async restoreEmployee(id: string): Promise<Employee | null> {
    const result = await DatabaseService.query<Employee>(
      `UPDATE employees SET deleted_at = NULL, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id]
    );
    return result.rows[0] || null;
  }

  static async assignToBuilding(
    employeeId: string,
    data: AssignEmployeeToBuildingRequest
  ): Promise<BuildingEmployeeAssignment> {
    const result = await DatabaseService.query<BuildingEmployeeAssignment>(
      `INSERT INTO building_employee_assignments (employee_id, building_id, monthly_salary, start_date)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (employee_id, building_id) DO UPDATE
         SET monthly_salary = EXCLUDED.monthly_salary,
             is_active = TRUE,
             updated_at = NOW()
       RETURNING *`,
      [
        employeeId,
        data.building_id,
        data.monthly_salary,
        data.start_date || new Date().toISOString().split('T')[0],
      ]
    );
    return result.rows[0];
  }

  static async updateAssignment(
    employeeId: string,
    buildingId: string,
    data: UpdateEmployeeAssignmentRequest
  ): Promise<BuildingEmployeeAssignment | null> {
    const fields: string[] = [];
    const params: any[] = [];
    let paramIdx = 1;

    if (data.monthly_salary !== undefined) { fields.push(`monthly_salary = $${paramIdx++}`); params.push(data.monthly_salary); }
    if (data.is_active !== undefined) { fields.push(`is_active = $${paramIdx++}`); params.push(data.is_active); }

    if (fields.length === 0) return null;

    fields.push(`updated_at = NOW()`);
    params.push(employeeId, buildingId);

    const result = await DatabaseService.query<BuildingEmployeeAssignment>(
      `UPDATE building_employee_assignments
       SET ${fields.join(', ')}
       WHERE employee_id = $${paramIdx} AND building_id = $${paramIdx + 1}
       RETURNING *`,
      params
    );
    return result.rows[0] || null;
  }

  static async removeFromBuilding(employeeId: string, buildingId: string): Promise<boolean> {
    const result = await DatabaseService.query(
      `DELETE FROM building_employee_assignments WHERE employee_id = $1 AND building_id = $2`,
      [employeeId, buildingId]
    );
    return (result.rowCount ?? 0) > 0;
  }

  static async payEmployeeSalary(
    employeeId: string,
    data: PayEmployeeSalaryRequest,
    paidByAdminId: string,
    options?: { skipOwnerNotification?: boolean }
  ): Promise<EmployeeSalaryPayment> {
    // Get the assignment to know the salary amount
    const assignmentResult = await DatabaseService.query<BuildingEmployeeAssignment>(
      `SELECT * FROM building_employee_assignments
       WHERE employee_id = $1 AND building_id = $2 AND is_active = TRUE`,
      [employeeId, data.building_id]
    );

    if (!assignmentResult.rows[0]) {
      throw new Error('No active assignment found for this employee in the specified building');
    }

    const assignment = assignmentResult.rows[0];

    const result = await DatabaseService.query<EmployeeSalaryPayment>(
      `INSERT INTO employee_salary_payments
         (employee_id, building_id, assignment_id, amount, payment_year, payment_month, paid_by, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        employeeId,
        data.building_id,
        assignment.id,
        assignment.monthly_salary,
        data.year,
        data.month,
        paidByAdminId,
        data.notes || null,
      ]
    );
    const payment = result.rows[0];

    const infoResult = await DatabaseService.query<{ employee_name: string; building_name_ar: string; role: string }>(
      `SELECT e.name AS employee_name, b.name_ar AS building_name_ar, e.role
       FROM employees e, buildings b
       WHERE e.id = $1 AND b.id = $2`,
      [employeeId, data.building_id]
    );
    const info = infoResult.rows[0];
    const amount = Number(assignment.monthly_salary);
    const formattedAmount = amount.toLocaleString('en-IQ');
    if (!options?.skipOwnerNotification) {
    FCMService.sendNotificationToOwnersWithShare(data.building_id, amount, (ownerShare, sharePct) => {
      const formattedShare = ownerShare.toLocaleString('en-IQ');
      return {
        type: 'salary_paid',
        title: 'Salary Paid',
        title_ar: 'تم صرف راتب',
        body: `Salary paid in building ${info?.building_name_ar || 'Building'} amount ${formattedAmount} IQD your share ${formattedShare} IQD`,
        body_ar: `تم صرف راتب في البناية ${info?.building_name_ar || 'المبنى'} بقيمة ${formattedAmount} دينار حصتك ${formattedShare} دينار`,
        data: {
          building_id: data.building_id,
          building_name_ar: info?.building_name_ar || '',
          amount: amount.toString(),
          owner_share: ownerShare.toString(),
          share_percentage: sharePct.toString(),
          payment_year: data.year.toString(),
          payment_month: data.month.toString(),
          employee_name: info?.employee_name || '',
        },
      };
    }).catch((err) => console.error('[EmployeeService] Failed to notify owners:', err));
    }

    return payment;
  }

  static async payAllBuildingSalaries(
    buildingId: string,
    year: number,
    month: number,
    paidByAdminId: string,
    notes?: string
  ): Promise<{ paid: number; skipped: number; payments: EmployeeSalaryPayment[] }> {
    const assignmentsResult = await DatabaseService.query<BuildingEmployeeAssignment & { employee_id: string }>(
      `SELECT bea.* FROM building_employee_assignments bea
       JOIN employees e ON e.id = bea.employee_id
       WHERE bea.building_id = $1 AND bea.is_active = TRUE AND e.deleted_at IS NULL`,
      [buildingId]
    );

    const assignments = assignmentsResult.rows;
    const payments: EmployeeSalaryPayment[] = [];
    let paid = 0;
    let skipped = 0;

    for (const assignment of assignments) {
      try {
        const result = await DatabaseService.query<EmployeeSalaryPayment>(
          `INSERT INTO employee_salary_payments
             (employee_id, building_id, assignment_id, amount, payment_year, payment_month, paid_by, notes)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (assignment_id, payment_year, payment_month) DO NOTHING
           RETURNING *`,
          [
            assignment.employee_id,
            buildingId,
            assignment.id,
            assignment.monthly_salary,
            year,
            month,
            paidByAdminId,
            notes || null,
          ]
        );
        if (result.rows[0]) {
          payments.push(result.rows[0]);
          paid++;
        } else {
          skipped++;
        }
      } catch {
        skipped++;
      }
    }

    if (paid > 0 && payments.length > 0) {
      const totalAmount = payments.reduce((s, p) => s + Number(p.amount), 0);
      const buildingResult = await DatabaseService.query<{ name_ar: string }>(
        `SELECT name_ar FROM buildings WHERE id = $1`,
        [buildingId]
      );
      const buildingNameAr = buildingResult.rows[0]?.name_ar || '';
      const formattedTotal = totalAmount.toLocaleString('en-IQ');
      FCMService.sendNotificationToOwnersWithShare(buildingId, totalAmount, (ownerShare, sharePct) => {
        const formattedShare = ownerShare.toLocaleString('en-IQ');
        return {
          type: 'salary_batch_paid',
          title: 'Salaries Paid',
          title_ar: 'تم صرف رواتب',
          body: `Total salaries paid: ${formattedTotal} IQD. Your share: ${formattedShare} IQD. Check individual payments for details.`,
          body_ar: `تم صرف إجمالي رواتب: ${formattedTotal} دينار. حصتك: ${formattedShare} دينار. راجع المدفوعات الفردية للتفاصيل.`,
          data: {
            building_id: buildingId,
            building_name_ar: buildingNameAr,
            amount: totalAmount.toString(),
            owner_share: ownerShare.toString(),
            share_percentage: sharePct.toString(),
            payment_year: year.toString(),
            payment_month: month.toString(),
            batch_total: totalAmount.toString(),
          },
        };
      }).catch((err) => console.error('[EmployeeService] Failed to notify owners:', err));
    }

    return { paid, skipped, payments };
  }

  /**
   * Batch pay all employees (uses same payEmployeeSalary per assignment)
   */
  static async payBatchAllEmployees(
    year: number,
    month: number,
    excludeEmployeeIds: string[],
    paidByAdminId: string,
    notes?: string
  ): Promise<{ paid: number; skipped: number; payments: (EmployeeSalaryPayment & { employee_name: string; building_name_ar: string })[] }> {
    const excludeClause = excludeEmployeeIds.length > 0 ? `AND bea.employee_id != ALL($1::uuid[])` : '';
    const params = excludeEmployeeIds.length > 0 ? [excludeEmployeeIds] : [];
    const assignmentsResult = await DatabaseService.query<{
      id: string;
      employee_id: string;
      building_id: string;
      monthly_salary: number;
      employee_name: string;
      building_name_ar: string;
    }>(
      `SELECT bea.id, bea.employee_id, bea.building_id, bea.monthly_salary,
              e.name AS employee_name, b.name_ar AS building_name_ar
       FROM building_employee_assignments bea
       JOIN employees e ON e.id = bea.employee_id
       JOIN buildings b ON b.id = bea.building_id
       WHERE bea.is_active = TRUE AND e.deleted_at IS NULL ${excludeClause}`,
      params
    );

    const assignments = assignmentsResult.rows;
    const payments: (EmployeeSalaryPayment & { employee_name: string; building_name_ar: string })[] = [];
    let paid = 0;
    let skipped = 0;

    for (const a of assignments) {
      try {
        const payment = await this.payEmployeeSalary(
          a.employee_id,
          { building_id: a.building_id, year, month, notes },
          paidByAdminId,
          { skipOwnerNotification: true }
        );
        payments.push({ ...payment, employee_name: a.employee_name, building_name_ar: a.building_name_ar || '' });
        paid++;
      } catch (err: any) {
        if (err?.code === '23505' || err?.message?.includes('duplicate')) {
          skipped++;
        } else {
          throw err;
        }
      }
    }

    if (payments.length > 0) {
      const byBuilding = new Map<string, { total: number; building_name_ar: string }>();
      for (const p of payments) {
        const bid = p.building_id;
        const existing = byBuilding.get(bid);
        const amount = Number(p.amount);
        if (existing) {
          existing.total += amount;
        } else {
          byBuilding.set(bid, { total: amount, building_name_ar: p.building_name_ar || '' });
        }
      }
      for (const [buildingId, { total, building_name_ar }] of byBuilding) {
        const formattedTotal = total.toLocaleString('en-IQ');
        FCMService.sendNotificationToOwnersWithShare(buildingId, total, (ownerShare, sharePct) => {
          const formattedShare = ownerShare.toLocaleString('en-IQ');
          return {
            type: 'salary_batch_paid',
            title: 'Salaries Paid',
            title_ar: 'تم صرف رواتب',
            body: `Total salaries paid: ${formattedTotal} IQD. Your share: ${formattedShare} IQD. Check individual payments for details.`,
            body_ar: `تم صرف إجمالي رواتب: ${formattedTotal} دينار. حصتك: ${formattedShare} دينار. راجع المدفوعات الفردية للتفاصيل.`,
            data: {
              building_id: buildingId,
              building_name_ar,
              amount: total.toString(),
              owner_share: ownerShare.toString(),
              share_percentage: sharePct.toString(),
              payment_year: year.toString(),
              payment_month: month.toString(),
              batch_total: total.toString(),
            },
          };
        }).catch((err) => console.error('[EmployeeService] Failed to notify owners:', err));
      }
    }

    return { paid, skipped, payments };
  }

  static async getSalaryPayments(filters: {
    employee_id?: string;
    building_id?: string;
    year?: number;
    month?: number;
  } = {}): Promise<EmployeeSalaryPayment[]> {
    const conditions: string[] = [];
    const params: any[] = [];
    let paramIdx = 1;

    if (filters.employee_id) { conditions.push(`esp.employee_id = $${paramIdx++}`); params.push(filters.employee_id); }
    if (filters.building_id) { conditions.push(`esp.building_id = $${paramIdx++}`); params.push(filters.building_id); }
    if (filters.year) { conditions.push(`esp.payment_year = $${paramIdx++}`); params.push(filters.year); }
    if (filters.month) { conditions.push(`esp.payment_month = $${paramIdx++}`); params.push(filters.month); }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await DatabaseService.query<EmployeeSalaryPayment>(
      `SELECT esp.*, e.name AS employee_name, b.name_ar AS building_name_ar
       FROM employee_salary_payments esp
       JOIN employees e ON e.id = esp.employee_id
       JOIN buildings b ON b.id = esp.building_id
       ${whereClause}
       ORDER BY esp.payment_year DESC, esp.payment_month DESC`,
      params
    );
    return result.rows;
  }

  /**
   * Get total salary expenses for a building (used in owner financial calculation)
   */
  static async getTotalSalaryExpensesForBuilding(buildingId: string): Promise<number> {
    const result = await DatabaseService.query<{ total: string }>(
      `SELECT COALESCE(SUM(amount), 0) AS total
       FROM employee_salary_payments
       WHERE building_id = $1`,
      [buildingId]
    );
    return parseFloat(result.rows[0]?.total || '0');
  }
}
