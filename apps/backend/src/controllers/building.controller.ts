import { Request, Response } from 'express';
import { BuildingService } from '../services/building.service';
import { ApiResponse } from '../types';

export class BuildingController {
  // Building endpoints
  static async createBuilding(req: Request, res: Response) {
    try {
      const building = await BuildingService.createBuilding(req.body);
      
      const response: ApiResponse = {
        success: true,
        data: building,
        message: 'Building created successfully',
        message_ar: 'تم إنشاء المبنى بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error creating building:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to create building',
        message_ar: 'فشل في إنشاء المبنى',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async getAllBuildings(req: Request, res: Response) {
    try {
      const buildings = await BuildingService.getAllBuildings();
      
      const response: ApiResponse = {
        success: true,
        data: buildings,
        message: 'Buildings retrieved successfully',
        message_ar: 'تم استرجاع المباني بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error getting buildings:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve buildings',
        message_ar: 'فشل في استرجاع المباني',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async getBuildingById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const building = await BuildingService.getBuildingById(id);
      
      if (!building) {
        const response: ApiResponse = {
          success: false,
          message: 'Building not found',
          message_ar: 'المبنى غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }
      
      const response: ApiResponse = {
        success: true,
        data: building,
        message: 'Building retrieved successfully',
        message_ar: 'تم استرجاع المبنى بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error getting building:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve building',
        message_ar: 'فشل في استرجاع المبنى',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async getBuildingWithFloors(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const building = await BuildingService.getBuildingWithFloors(id);
      
      if (!building) {
        const response: ApiResponse = {
          success: false,
          message: 'Building not found',
          message_ar: 'المبنى غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }
      
      const response: ApiResponse = {
        success: true,
        data: building,
        message: 'Building with floors retrieved successfully',
        message_ar: 'تم استرجاع المبنى مع الطوابق بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error getting building with floors:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve building with floors',
        message_ar: 'فشل في استرجاع المبنى مع الطوابق',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async updateBuilding(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const building = await BuildingService.updateBuilding(id, req.body);
      
      if (!building) {
        const response: ApiResponse = {
          success: false,
          message: 'Building not found',
          message_ar: 'المبنى غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }
      
      const response: ApiResponse = {
        success: true,
        data: building,
        message: 'Building updated successfully',
        message_ar: 'تم تحديث المبنى بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error updating building:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to update building',
        message_ar: 'فشل في تحديث المبنى',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async deleteBuilding(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const deleted = await BuildingService.deleteBuilding(id);
      
      if (!deleted) {
        const response: ApiResponse = {
          success: false,
          message: 'Building not found',
          message_ar: 'المبنى غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }
      
      const response: ApiResponse = {
        success: true,
        message: 'Building deleted successfully',
        message_ar: 'تم حذف المبنى بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error deleting building:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to delete building',
        message_ar: 'فشل في حذف المبنى',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  // Floor endpoints
  static async createFloor(req: Request, res: Response) {
    try {
      const floor = await BuildingService.createFloor(req.body);
      
      const response: ApiResponse = {
        success: true,
        data: floor,
        message: 'Floor created successfully',
        message_ar: 'تم إنشاء الطابق بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error creating floor:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to create floor',
        message_ar: 'فشل في إنشاء الطابق',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async getFloorsByBuildingId(req: Request, res: Response) {
    try {
      const { buildingId } = req.params;
      const floors = await BuildingService.getFloorsByBuildingId(buildingId);
      
      const response: ApiResponse = {
        success: true,
        data: floors,
        message: 'Floors retrieved successfully',
        message_ar: 'تم استرجاع الطوابق بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error getting floors:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve floors',
        message_ar: 'فشل في استرجاع الطوابق',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async updateFloor(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const floor = await BuildingService.updateFloor(id, req.body);
      
      if (!floor) {
        const response: ApiResponse = {
          success: false,
          message: 'Floor not found',
          message_ar: 'الطابق غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }
      
      const response: ApiResponse = {
        success: true,
        data: floor,
        message: 'Floor updated successfully',
        message_ar: 'تم تحديث الطابق بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error updating floor:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to update floor',
        message_ar: 'فشل في تحديث الطابق',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async deleteFloor(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const deleted = await BuildingService.deleteFloor(id);
      
      if (!deleted) {
        const response: ApiResponse = {
          success: false,
          message: 'Floor not found',
          message_ar: 'الطابق غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }
      
      const response: ApiResponse = {
        success: true,
        message: 'Floor deleted successfully',
        message_ar: 'تم حذف الطابق بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error deleting floor:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to delete floor',
        message_ar: 'فشل في حذف الطابق',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  // Unit endpoints
  static async createUnit(req: Request, res: Response) {
    try {
      const unit = await BuildingService.createUnit(req.body);
      
      const response: ApiResponse = {
        success: true,
        data: unit,
        message: 'Unit created successfully',
        message_ar: 'تم إنشاء الوحدة بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error creating unit:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to create unit',
        message_ar: 'فشل في إنشاء الوحدة',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async getUnitsByFloorId(req: Request, res: Response) {
    try {
      const { floorId } = req.params;
      const availableOnly = req.query.available_only === 'true';
      const units = await BuildingService.getUnitsByFloorId(floorId, availableOnly);
      
      const response: ApiResponse = {
        success: true,
        data: units,
        message: 'Units retrieved successfully',
        message_ar: 'تم استرجاع الوحدات بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error getting units:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve units',
        message_ar: 'فشل في استرجاع الوحدات',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async updateUnit(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const unit = await BuildingService.updateUnit(id, req.body);
      
      if (!unit) {
        const response: ApiResponse = {
          success: false,
          message: 'Unit not found',
          message_ar: 'الوحدة غير موجودة',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }
      
      const response: ApiResponse = {
        success: true,
        data: unit,
        message: 'Unit updated successfully',
        message_ar: 'تم تحديث الوحدة بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error updating unit:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to update unit',
        message_ar: 'فشل في تحديث الوحدة',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async deleteUnit(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const deleted = await BuildingService.deleteUnit(id);
      
      if (!deleted) {
        const response: ApiResponse = {
          success: false,
          message: 'Unit not found',
          message_ar: 'الوحدة غير موجودة',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }
      
      const response: ApiResponse = {
        success: true,
        message: 'Unit deleted successfully',
        message_ar: 'تم حذف الوحدة بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error deleting unit:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to delete unit',
        message_ar: 'فشل في حذف الوحدة',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  // Bulk creation endpoint for wizard (owners are now created separately)
  static async createCompleteBuilding(req: Request, res: Response) {
    try {
      const { building, floors } = req.body;
      
      // Validate required fields
      if (!building || !floors || !Array.isArray(floors)) {
        const response: ApiResponse = {
          success: false,
          message: 'Invalid request data',
          message_ar: 'بيانات الطلب غير صحيحة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const result = await BuildingService.createCompleteBuilding(building, floors);
      
      const response: ApiResponse = {
        success: true,
        data: result,
        message: 'Building with floors and units created successfully',
        message_ar: 'تم إنشاء المبنى مع الطوابق والوحدات بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error creating complete building:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to create complete building',
        message_ar: 'فشل في إنشاء المبنى الكامل',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }
}
