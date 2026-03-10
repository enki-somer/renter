import { Router } from 'express';
import { EmployeeController } from '../controllers/employee.controller';
import { body, param, query } from 'express-validator';
import { validateRequest } from '../middleware/validation.middleware';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

// All routes require admin authentication
router.use(authenticate, requireRole('admin'));

router.post(
  '/admin/employees',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('role').isIn(['cleaning', 'security', 'maintenance', 'guard', 'other']).withMessage('Invalid role'),
    body('national_id').optional().isString(),
    body('name_ar').optional().isString(),
    body('phone').optional({ values: 'falsy' }).isMobilePhone('any').withMessage('Invalid phone number'),
    body('role_ar').optional().isString(),
  ],
  validateRequest,
  EmployeeController.createEmployee
);

router.get(
  '/admin/employees',
  [
    query('building_id').optional().isUUID().withMessage('building_id must be a valid UUID'),
    query('archived').optional().isIn(['true', 'false']),
    query('role').optional().isString(),
  ],
  validateRequest,
  EmployeeController.getEmployees
);

router.post(
  '/admin/employees/salary-payment/batch-all',
  [
    body('year').isInt({ min: 2000, max: 2100 }).withMessage('year must be a valid year'),
    body('month').isInt({ min: 1, max: 12 }).withMessage('month must be between 1 and 12'),
    body('notes').optional().isString(),
    body('exclude_employee_ids').optional().isArray(),
    body('exclude_employee_ids.*').optional().isUUID(),
  ],
  validateRequest,
  EmployeeController.payBatchAllSalaries
);

router.get(
  '/admin/employees/:id',
  [param('id').isUUID().withMessage('Invalid employee ID')],
  validateRequest,
  EmployeeController.getEmployee
);

router.put(
  '/admin/employees/:id',
  [
    param('id').isUUID().withMessage('Invalid employee ID'),
    body('name').optional().notEmpty().withMessage('Name cannot be empty'),
    body('role').optional().isIn(['cleaning', 'security', 'maintenance', 'guard', 'other']).withMessage('Invalid role'),
    body('phone').optional({ values: 'falsy' }).isMobilePhone('any').withMessage('Invalid phone number'),
  ],
  validateRequest,
  EmployeeController.updateEmployee
);

router.put(
  '/admin/employees/:id/archive',
  [param('id').isUUID().withMessage('Invalid employee ID')],
  validateRequest,
  EmployeeController.archiveEmployee
);

router.put(
  '/admin/employees/:id/restore',
  [param('id').isUUID().withMessage('Invalid employee ID')],
  validateRequest,
  EmployeeController.restoreEmployee
);

router.post(
  '/admin/employees/:id/assign',
  [
    param('id').isUUID().withMessage('Invalid employee ID'),
    body('building_id').isUUID().withMessage('building_id must be a valid UUID'),
    body('monthly_salary').isFloat({ min: 0.01 }).withMessage('monthly_salary must be a positive number'),
    body('start_date').optional().isISO8601().withMessage('start_date must be a valid date'),
  ],
  validateRequest,
  EmployeeController.assignToBuilding
);

router.put(
  '/admin/employees/:id/assign/:buildingId',
  [
    param('id').isUUID().withMessage('Invalid employee ID'),
    param('buildingId').isUUID().withMessage('Invalid building ID'),
    body('monthly_salary').optional().isFloat({ min: 0.01 }),
    body('is_active').optional().isBoolean(),
  ],
  validateRequest,
  EmployeeController.updateAssignment
);

router.delete(
  '/admin/employees/:id/assign/:buildingId',
  [
    param('id').isUUID().withMessage('Invalid employee ID'),
    param('buildingId').isUUID().withMessage('Invalid building ID'),
  ],
  validateRequest,
  EmployeeController.removeFromBuilding
);

router.get(
  '/admin/employees/:id/salary-payments',
  [
    param('id').isUUID().withMessage('Invalid employee ID'),
    query('building_id').optional().isUUID(),
    query('year').optional().isInt({ min: 2000, max: 2100 }),
    query('month').optional().isInt({ min: 1, max: 12 }),
  ],
  validateRequest,
  EmployeeController.getSalaryPayments
);

router.post(
  '/admin/employees/:id/salary-payment',
  [
    param('id').isUUID().withMessage('Invalid employee ID'),
    body('building_id').isUUID().withMessage('building_id must be a valid UUID'),
    body('year').isInt({ min: 2000, max: 2100 }).withMessage('year must be a valid year'),
    body('month').isInt({ min: 1, max: 12 }).withMessage('month must be between 1 and 12'),
    body('notes').optional().isString(),
  ],
  validateRequest,
  EmployeeController.payEmployeeSalary
);

router.post(
  '/admin/buildings/:id/salary-payment/batch',
  [
    param('id').isUUID().withMessage('Invalid building ID'),
    body('year').isInt({ min: 2000, max: 2100 }).withMessage('year must be a valid year'),
    body('month').isInt({ min: 1, max: 12 }).withMessage('month must be between 1 and 12'),
    body('notes').optional().isString(),
  ],
  validateRequest,
  EmployeeController.payBatchSalaries
);

export default router;
