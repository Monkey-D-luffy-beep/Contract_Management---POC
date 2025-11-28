import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { config } from '../config.js';
import { extractTextFromBuffer } from '../services/pdfService.js';
import { extractSOWFields } from '../services/claudeService.js';
import {
  createSOW,
  getAllSOWs,
  getSOWById,
  updateSOW,
  deleteSOW,
  updateSOWStatus,
  getStatusHistory,
  getExpiringSoon,
  uploadToSupabase,
  getSignatories,
  addSignatory,
  updateSignatoryStatus,
} from '../services/storageService.js';
import { createError } from '../middleware/errorHandler.js';

const router = Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: config.upload.maxFileSize,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

// POST /api/sows/upload - Upload and process a new SOW PDF
router.post('/upload', upload.single('pdf'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      throw createError('No PDF file uploaded', 400);
    }

    console.log('Processing uploaded PDF:', req.file.originalname);

    // Upload file to storage
    const pdfUrl = await uploadToSupabase(req.file.buffer, req.file.originalname);
    console.log('File uploaded to:', pdfUrl);

    // Extract text from PDF
    const pdfResult = await extractTextFromBuffer(req.file.buffer);
    console.log('Extracted', pdfResult.numPages, 'pages from PDF');

    // Extract fields using Claude AI
    const extraction = await extractSOWFields(pdfResult.text);
    console.log('Extraction result:', extraction);

    // Create SOW record
    const sow = await createSOW({
      sow_number: extraction?.sowNumber ? `SOW-${extraction.sowNumber}` : undefined,
      client_name: extraction?.client || 'Unknown',
      status: 'Started',
      effective_start_date: extraction?.effectiveStartDate,
      effective_end_date: extraction?.effectiveEndDate,
      minimum_engagement_months: extraction?.minimumEngagementMonths,
      scope: extraction?.scope?.join('\n') || null,
      hourly_rates: extraction?.hourlyRates,
      pdf_url: pdfUrl,
      extracted_data: extraction as unknown as Record<string, unknown>,
    });

    res.status(201).json({
      success: true,
      sow,
      extraction,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/sows - List all SOWs
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = req.query.status as string | undefined;
    const sows = await getAllSOWs(status);
    res.json(sows);
  } catch (error) {
    next(error);
  }
});

// GET /api/sows/expiring/soon - Get SOWs expiring soon
router.get('/expiring/soon', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const days = parseInt(req.query.days as string) || 30;
    const sows = await getExpiringSoon(days);
    res.json(sows);
  } catch (error) {
    next(error);
  }
});

// GET /api/sows/:id - Get single SOW details
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sow = await getSOWById(req.params.id);
    if (!sow) {
      throw createError('SOW not found', 404);
    }
    res.json(sow);
  } catch (error) {
    next(error);
  }
});

// PUT /api/sows/:id - Update SOW
router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sow = await updateSOW(req.params.id, req.body);
    if (!sow) {
      throw createError('SOW not found', 404);
    }
    res.json(sow);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/sows/:id - Delete SOW
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await deleteSOW(req.params.id);
    if (!deleted) {
      throw createError('SOW not found', 404);
    }
    res.json({ success: true, message: 'SOW deleted' });
  } catch (error) {
    next(error);
  }
});

// PUT /api/sows/:id/status - Update SOW status
router.put('/:id/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { newStatus } = req.body;
    
    const validStatuses = [
      'Started', 'Reviewed', 'Approved', 'Sent for Signature',
      'Signed by Client', 'Signed by BairesDev', 'Completed'
    ];
    
    if (!validStatuses.includes(newStatus)) {
      throw createError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400);
    }
    
    const result = await updateSOWStatus(req.params.id, newStatus);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/sows/:id/history - Get status change history
router.get('/:id/history', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const history = await getStatusHistory(req.params.id);
    res.json(history);
  } catch (error) {
    next(error);
  }
});

// GET /api/sows/:id/signatories - Get signatories for SOW
router.get('/:id/signatories', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const signatories = await getSignatories(req.params.id);
    res.json(signatories);
  } catch (error) {
    next(error);
  }
});

// POST /api/sows/:id/signatories - Add signatory
router.post('/:id/signatories', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { party, name, title, email } = req.body;
    
    if (!party || !name) {
      throw createError('Party and name are required', 400);
    }
    
    const signatory = await addSignatory(req.params.id, { party, name, title, email });
    res.status(201).json(signatory);
  } catch (error) {
    next(error);
  }
});

// PUT /api/sows/:id/signatories/:sigId/sign - Update signatory status
router.put('/:id/signatories/:sigId/sign', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, signature_data } = req.body;
    
    if (!['Signed', 'Declined'].includes(status)) {
      throw createError('Status must be Signed or Declined', 400);
    }
    
    const signatory = await updateSignatoryStatus(req.params.id, req.params.sigId, status, signature_data);
    if (!signatory) {
      throw createError('Signatory not found', 404);
    }
    res.json(signatory);
  } catch (error) {
    next(error);
  }
});

export default router;
