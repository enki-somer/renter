import { Router, Request, Response } from 'express';
import { ContractHTMLService } from '../services/contract-html.service';
import { ContractPDFService } from '../services/contract-pdf.service';
import { param, body } from 'express-validator';
import { validateRequest } from '../middleware/validation.middleware';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All contract routes require authentication
router.use(authenticate);

/**
 * GET /contracts/:leaseId/html
 * Get contract HTML (edited version by default, or filled)
 */
router.get(
  '/contracts/:leaseId/html',
  [
    param('leaseId').isUUID().withMessage('Invalid lease ID format'),
  ],
  validateRequest,
  async (req: Request, res: Response) => {
    try {
      const { leaseId } = req.params;
      const version = (req.query.version as 'filled' | 'edited') || 'edited';
      const userId = req.user?.id;
      const userRole = req.user?.role;
      
      if (!userId || !userRole) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
          message_ar: 'يجب تسجيل الدخول',
          timestamp: new Date().toISOString(),
        });
      }
      
      const html = await ContractHTMLService.getContractHTML(leaseId, version, userId, userRole);

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    } catch (error) {
      console.error('Error fetching contract HTML:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const statusCode = errorMessage.includes('Lease not found') || errorMessage.includes('not found') ? 404 : 500;
      
      res.status(statusCode).json({
        success: false,
        message: statusCode === 404 ? 'Lease not found' : 'Failed to fetch contract HTML',
        message_ar: statusCode === 404 ? 'عقد الإيجار غير موجود' : 'فشل في جلب HTML العقد',
        error: errorMessage,
        timestamp: new Date().toISOString(),
      });
    }
  }
);

/**
 * GET /contracts/:leaseId/html/filled
 * Get original filled HTML
 */
router.get(
  '/contracts/:leaseId/html/filled',
  [
    param('leaseId').isUUID().withMessage('Invalid lease ID format'),
  ],
  validateRequest,
  async (req: Request, res: Response) => {
    try {
      const { leaseId } = req.params;
      const userId = req.user?.id;
      const userRole = req.user?.role;
      
      if (!userId || !userRole) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
          message_ar: 'يجب تسجيل الدخول',
          timestamp: new Date().toISOString(),
        });
      }
      
      const html = await ContractHTMLService.getContractHTML(leaseId, 'filled', userId, userRole);

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    } catch (error) {
      console.error('Error fetching filled contract HTML:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const statusCode = errorMessage.includes('Lease not found') || errorMessage.includes('not found') ? 404 : 500;
      
      res.status(statusCode).json({
        success: false,
        message: statusCode === 404 ? 'Lease not found' : 'Failed to fetch filled contract HTML',
        message_ar: statusCode === 404 ? 'عقد الإيجار غير موجود' : 'فشل في جلب HTML العقد المملوء',
        error: errorMessage,
        timestamp: new Date().toISOString(),
      });
    }
  }
);

/**
 * GET /contracts/:leaseId/html/edited
 * Get edited HTML snapshot
 */
router.get(
  '/contracts/:leaseId/html/edited',
  [
    param('leaseId').isUUID().withMessage('Invalid lease ID format'),
  ],
  validateRequest,
  async (req: Request, res: Response) => {
    try {
      const { leaseId } = req.params;
      const userId = req.user?.id;
      const userRole = req.user?.role;
      
      if (!userId || !userRole) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
          message_ar: 'يجب تسجيل الدخول',
          timestamp: new Date().toISOString(),
        });
      }
      
      const html = await ContractHTMLService.getContractHTML(leaseId, 'edited', userId, userRole);

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    } catch (error) {
      console.error('Error fetching edited contract HTML:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const statusCode = errorMessage.includes('Lease not found') || errorMessage.includes('not found') ? 404 : 500;
      
      res.status(statusCode).json({
        success: false,
        message: statusCode === 404 ? 'Lease not found' : 'Failed to fetch edited contract HTML',
        message_ar: statusCode === 404 ? 'عقد الإيجار غير موجود' : 'فشل في جلب HTML العقد المحرر',
        error: errorMessage,
        timestamp: new Date().toISOString(),
      });
    }
  }
);

/**
 * PUT /contracts/:leaseId/html
 * Save edited HTML
 */
router.put(
  '/contracts/:leaseId/html',
  [
    param('leaseId').isUUID().withMessage('Invalid lease ID format'),
    body('html').isString().notEmpty().withMessage('HTML content is required'),
  ],
  validateRequest,
  async (req: Request, res: Response) => {
    try {
      const { leaseId } = req.params;
      const { html } = req.body;
      const userId = req.user?.id;
      const userRole = req.user?.role;
      
      if (!userId || !userRole) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
          message_ar: 'يجب تسجيل الدخول',
          timestamp: new Date().toISOString(),
        });
      }

      await ContractHTMLService.saveEditedHTML(leaseId, html, userId, userRole);

      res.json({
        success: true,
        message: 'Contract HTML saved successfully',
        message_ar: 'تم حفظ HTML العقد بنجاح',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error saving contract HTML:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const statusCode = errorMessage.includes('Lease not found') || errorMessage.includes('not found') || errorMessage.includes('Unauthorized') ? 
        (errorMessage.includes('Unauthorized') ? 403 : 404) : 500;
      
      res.status(statusCode).json({
        success: false,
        message: statusCode === 404 ? 'Lease not found' : statusCode === 403 ? 'Unauthorized' : 'Failed to save contract HTML',
        message_ar: statusCode === 404 ? 'عقد الإيجار غير موجود' : statusCode === 403 ? 'غير مصرح' : 'فشل في حفظ HTML العقد',
        error: errorMessage,
        timestamp: new Date().toISOString(),
      });
    }
  }
);

/**
 * POST /contracts/:leaseId/generate
 * Generate filled HTML from template
 */
router.post(
  '/contracts/:leaseId/generate',
  [
    param('leaseId').isUUID().withMessage('Invalid lease ID format'),
  ],
  validateRequest,
  async (req: Request, res: Response) => {
    try {
      const { leaseId } = req.params;
      const userId = req.user?.id;
      const userRole = req.user?.role;
      
      if (!userId || !userRole) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
          message_ar: 'يجب تسجيل الدخول',
          timestamp: new Date().toISOString(),
        });
      }
      
      const html = await ContractHTMLService.generateFilledHTML(leaseId, userId, userRole);

      res.json({
        success: true,
        message: 'Contract HTML generated successfully',
        message_ar: 'تم إنشاء HTML العقد بنجاح',
        data: { html },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error generating contract HTML:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const statusCode = errorMessage.includes('Lease not found') || errorMessage.includes('not found') || errorMessage.includes('Unauthorized') ? 
        (errorMessage.includes('Unauthorized') ? 403 : 404) : 500;
      
      res.status(statusCode).json({
        success: false,
        message: statusCode === 404 ? 'Lease not found' : statusCode === 403 ? 'Unauthorized' : 'Failed to generate contract HTML',
        message_ar: statusCode === 404 ? 'عقد الإيجار غير موجود' : statusCode === 403 ? 'غير مصرح' : 'فشل في إنشاء HTML العقد',
        error: errorMessage,
        timestamp: new Date().toISOString(),
      });
    }
  }
);

/**
 * GET /contracts/:leaseId/pdf
 * Generate and download PDF
 */
router.get(
  '/contracts/:leaseId/pdf',
  [
    param('leaseId').isUUID().withMessage('Invalid lease ID format'),
  ],
  validateRequest,
  async (req: Request, res: Response) => {
    try {
      const { leaseId } = req.params;
      const userId = req.user?.id;
      const userRole = req.user?.role;
      
      if (!userId || !userRole) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
          message_ar: 'يجب تسجيل الدخول',
          timestamp: new Date().toISOString(),
        });
      }
      
      const pdfBuffer = await ContractPDFService.generateContractPDF(leaseId, userId, userRole);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="contract-${leaseId}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error('Error generating contract PDF:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const statusCode = errorMessage.includes('Lease not found') || errorMessage.includes('not found') || errorMessage.includes('Unauthorized') ? 
        (errorMessage.includes('Unauthorized') ? 403 : 404) : 500;
      
      res.status(statusCode).json({
        success: false,
        message: statusCode === 404 ? 'Lease not found' : statusCode === 403 ? 'Unauthorized' : 'Failed to generate contract PDF',
        message_ar: statusCode === 404 ? 'عقد الإيجار غير موجود' : statusCode === 403 ? 'غير مصرح' : 'فشل في إنشاء ملف PDF للعقد',
        error: errorMessage,
        timestamp: new Date().toISOString(),
      });
    }
  }
);

/**
 * GET /contracts/:leaseId/pdf/preview
 * Generate PDF for preview (base64)
 */
router.get(
  '/contracts/:leaseId/pdf/preview',
  [
    param('leaseId').isUUID().withMessage('Invalid lease ID format'),
  ],
  validateRequest,
  async (req: Request, res: Response) => {
    try {
      const { leaseId } = req.params;
      const userId = req.user?.id;
      const userRole = req.user?.role;
      
      if (!userId || !userRole) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
          message_ar: 'يجب تسجيل الدخول',
          timestamp: new Date().toISOString(),
        });
      }
      
      console.log(`[ContractRoutes] PDF preview request for lease: ${leaseId}, user: ${userId}, role: ${userRole}`);
      
      const pdfBuffer = await ContractPDFService.generateContractPDF(leaseId, userId, userRole);
      const base64PDF = pdfBuffer.toString('base64');

      res.json({
        success: true,
        data: {
          pdf: `data:application/pdf;base64,${base64PDF}`,
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('[ContractRoutes] Error generating contract PDF preview:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      // Return 404 if lease not found, 403 for unauthorized, 500 for other errors
      const statusCode = errorMessage.includes('Lease not found') || errorMessage.includes('not found') ? 404 :
        errorMessage.includes('Unauthorized') ? 403 : 500;
      
      res.status(statusCode).json({
        success: false,
        message: statusCode === 404 ? 'Lease not found' : statusCode === 403 ? 'Unauthorized' : 'Failed to generate contract PDF preview',
        message_ar: statusCode === 404 ? 'عقد الإيجار غير موجود' : statusCode === 403 ? 'غير مصرح' : 'فشل في إنشاء معاينة PDF للعقد',
        error: errorMessage,
        timestamp: new Date().toISOString(),
      });
    }
  }
);

/**
 * GET /contracts/building/:buildingId/preview
 * Generate a building-level contract preview with placeholder tenant data (dev use)
 */
router.get(
  '/contracts/building/:buildingId/preview',
  [
    param('buildingId').isUUID().withMessage('Invalid building ID format'),
  ],
  validateRequest,
  async (req: Request, res: Response) => {
    try {
      const { buildingId } = req.params;
      const html = await ContractHTMLService.generateBuildingPreviewHTML(buildingId);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const statusCode = errorMessage.includes('not found') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: statusCode === 404 ? 'Building not found' : 'Failed to generate building preview',
        error: errorMessage,
        timestamp: new Date().toISOString(),
      });
    }
  }
);

/**
 * GET /contracts/:leaseId/variables
 * Get contract variables
 */
router.get(
  '/contracts/:leaseId/variables',
  [
    param('leaseId').isUUID().withMessage('Invalid lease ID format'),
  ],
  validateRequest,
  async (req: Request, res: Response) => {
    try {
      const { leaseId } = req.params;
      const userId = req.user?.id;
      const userRole = req.user?.role;
      
      if (!userId || !userRole) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
          message_ar: 'يجب تسجيل الدخول',
          timestamp: new Date().toISOString(),
        });
      }
      
      const variables = await ContractHTMLService.getContractVariables(leaseId, userId, userRole);

      res.json({
        success: true,
        data: variables,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error fetching contract variables:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const statusCode = errorMessage.includes('Lease not found') || errorMessage.includes('not found') || errorMessage.includes('Unauthorized') ? 
        (errorMessage.includes('Unauthorized') ? 403 : 404) : 500;
      
      res.status(statusCode).json({
        success: false,
        message: statusCode === 404 ? 'Lease not found' : statusCode === 403 ? 'Unauthorized' : 'Failed to fetch contract variables',
        message_ar: statusCode === 404 ? 'عقد الإيجار غير موجود' : statusCode === 403 ? 'غير مصرح' : 'فشل في جلب متغيرات العقد',
        error: errorMessage,
        timestamp: new Date().toISOString(),
      });
    }
  }
);

export default router;

