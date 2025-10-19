import { Router } from 'express';
import { BuildingController } from '../controllers/building.controller';
import { body, param } from 'express-validator';
import { validateRequest } from '../middleware/validation.middleware';

const router = Router();

// Building routes
router.post(
  '/buildings',
  [
    body('name').notEmpty().withMessage('Building name is required'),
    body('name_ar').notEmpty().withMessage('Arabic building name is required'),
    body('total_floors').isInt({ min: 1 }).withMessage('Total floors must be at least 1'),
  ],
  validateRequest,
  BuildingController.createBuilding
);

router.post(
  '/buildings/create-complete',
  [
    body('building.name').notEmpty().withMessage('Building name is required'),
    body('building.name_ar').notEmpty().withMessage('Arabic building name is required'),
    body('building.total_floors').isInt({ min: 1 }).withMessage('Total floors must be at least 1'),
    body('floors').isArray({ min: 1 }).withMessage('At least one floor is required'),
  ],
  validateRequest,
  BuildingController.createCompleteBuilding
);

router.get('/buildings', BuildingController.getAllBuildings);

router.get(
  '/buildings/:id',
  [param('id').isUUID().withMessage('Invalid building ID')],
  validateRequest,
  BuildingController.getBuildingById
);

router.get(
  '/buildings/:id/details',
  [param('id').isUUID().withMessage('Invalid building ID')],
  validateRequest,
  BuildingController.getBuildingWithFloors
);

router.put(
  '/buildings/:id',
  [param('id').isUUID().withMessage('Invalid building ID')],
  validateRequest,
  BuildingController.updateBuilding
);

router.delete(
  '/buildings/:id',
  [param('id').isUUID().withMessage('Invalid building ID')],
  validateRequest,
  BuildingController.deleteBuilding
);

// Floor routes
router.post(
  '/floors',
  [
    body('building_id').isUUID().withMessage('Invalid building ID'),
    body('floor_number').isInt({ min: 0 }).withMessage('Floor number must be a non-negative integer'),
    body('total_units').isInt({ min: 1 }).withMessage('Total units must be at least 1'),
  ],
  validateRequest,
  BuildingController.createFloor
);

router.get(
  '/buildings/:buildingId/floors',
  [param('buildingId').isUUID().withMessage('Invalid building ID')],
  validateRequest,
  BuildingController.getFloorsByBuildingId
);

router.put(
  '/floors/:id',
  [param('id').isUUID().withMessage('Invalid floor ID')],
  validateRequest,
  BuildingController.updateFloor
);

router.delete(
  '/floors/:id',
  [param('id').isUUID().withMessage('Invalid floor ID')],
  validateRequest,
  BuildingController.deleteFloor
);

// Unit routes
router.post(
  '/units',
  [
    body('floor_id').isUUID().withMessage('Invalid floor ID'),
    body('building_id').isUUID().withMessage('Invalid building ID'),
    body('unit_number').notEmpty().withMessage('Unit number is required'),
    body('unit_type').isIn(['apartment', 'shop', 'office']).withMessage('Invalid unit type'),
    body('unit_type_ar').notEmpty().withMessage('Arabic unit type is required'),
  ],
  validateRequest,
  BuildingController.createUnit
);

router.get(
  '/floors/:floorId/units',
  [param('floorId').isUUID().withMessage('Invalid floor ID')],
  validateRequest,
  BuildingController.getUnitsByFloorId
);

router.put(
  '/units/:id',
  [param('id').isUUID().withMessage('Invalid unit ID')],
  validateRequest,
  BuildingController.updateUnit
);

router.delete(
  '/units/:id',
  [param('id').isUUID().withMessage('Invalid unit ID')],
  validateRequest,
  BuildingController.deleteUnit
);

export default router;
