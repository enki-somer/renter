import { Request, Response } from 'express';
import { EmployeeService } from '../services/employee.service';

export class EmployeeController {
  static async createEmployee(req: Request, res: Response): Promise<void> {
    try {
      const employee = await EmployeeService.createEmployee(req.body);
      res.status(201).json({ success: true, data: employee });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async getEmployees(req: Request, res: Response): Promise<void> {
    try {
      const { building_id, archived, role } = req.query;
      const employees = await EmployeeService.getEmployees({
        building_id: building_id as string | undefined,
        archived: archived === 'true',
        role: role as string | undefined,
      });
      res.json({ success: true, data: employees });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async getEmployee(req: Request, res: Response): Promise<void> {
    try {
      const employee = await EmployeeService.getEmployee(req.params.id);
      if (!employee) {
        res.status(404).json({ success: false, error: 'Employee not found' });
        return;
      }
      res.json({ success: true, data: employee });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async updateEmployee(req: Request, res: Response): Promise<void> {
    try {
      const employee = await EmployeeService.updateEmployee(req.params.id, req.body);
      if (!employee) {
        res.status(404).json({ success: false, error: 'Employee not found' });
        return;
      }
      res.json({ success: true, data: employee });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async archiveEmployee(req: Request, res: Response): Promise<void> {
    try {
      const employee = await EmployeeService.archiveEmployee(req.params.id);
      if (!employee) {
        res.status(404).json({ success: false, error: 'Employee not found or already archived' });
        return;
      }
      res.json({ success: true, data: employee });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async restoreEmployee(req: Request, res: Response): Promise<void> {
    try {
      const employee = await EmployeeService.restoreEmployee(req.params.id);
      if (!employee) {
        res.status(404).json({ success: false, error: 'Employee not found' });
        return;
      }
      res.json({ success: true, data: employee });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async assignToBuilding(req: Request, res: Response): Promise<void> {
    try {
      const assignment = await EmployeeService.assignToBuilding(req.params.id, req.body);
      res.status(201).json({ success: true, data: assignment });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async updateAssignment(req: Request, res: Response): Promise<void> {
    try {
      const assignment = await EmployeeService.updateAssignment(
        req.params.id,
        req.params.buildingId,
        req.body
      );
      if (!assignment) {
        res.status(404).json({ success: false, error: 'Assignment not found' });
        return;
      }
      res.json({ success: true, data: assignment });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async removeFromBuilding(req: Request, res: Response): Promise<void> {
    try {
      const removed = await EmployeeService.removeFromBuilding(req.params.id, req.params.buildingId);
      if (!removed) {
        res.status(404).json({ success: false, error: 'Assignment not found' });
        return;
      }
      res.json({ success: true, message: 'Employee removed from building' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async payEmployeeSalary(req: Request, res: Response): Promise<void> {
    try {
      const adminId = (req as any).user?.id;
      const payment = await EmployeeService.payEmployeeSalary(req.params.id, req.body, adminId);
      res.status(201).json({ success: true, data: payment });
    } catch (error: any) {
      if (error.message?.includes('duplicate key') || error.code === '23505') {
        res.status(409).json({ success: false, error: 'Salary for this month is already paid' });
        return;
      }
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async payBatchSalaries(req: Request, res: Response): Promise<void> {
    try {
      const adminId = (req as any).user?.id;
      const { year, month, notes } = req.body;
      const result = await EmployeeService.payAllBuildingSalaries(
        req.params.id,
        year,
        month,
        adminId,
        notes
      );
      res.status(201).json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async payBatchAllSalaries(req: Request, res: Response): Promise<void> {
    try {
      const adminId = (req as any).user?.id;
      const { year, month, notes, exclude_employee_ids } = req.body;
      const result = await EmployeeService.payBatchAllEmployees(
        year,
        month,
        Array.isArray(exclude_employee_ids) ? exclude_employee_ids : [],
        adminId,
        notes
      );
      res.status(201).json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async getSalaryPayments(req: Request, res: Response): Promise<void> {
    try {
      const { building_id, year, month } = req.query;
      const payments = await EmployeeService.getSalaryPayments({
        employee_id: req.params.id,
        building_id: building_id as string | undefined,
        year: year ? parseInt(year as string) : undefined,
        month: month ? parseInt(month as string) : undefined,
      });
      res.json({ success: true, data: payments });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
}
