import { Router, Request, Response, NextFunction } from 'express';
import { getSOWById, createComparison, getComparisonById } from '../services/storageService.js';
import { compareSOWs, SOWExtraction } from '../services/claudeService.js';
import { createError } from '../middleware/errorHandler.js';

const router = Router();

// POST /api/compare - Compare two SOWs
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { sowId1, sowId2 } = req.body;
    
    if (!sowId1 || !sowId2) {
      throw createError('Both sowId1 and sowId2 are required', 400);
    }
    
    if (sowId1 === sowId2) {
      throw createError('Cannot compare a SOW with itself', 400);
    }
    
    // Fetch both SOWs
    const [sow1, sow2] = await Promise.all([
      getSOWById(sowId1),
      getSOWById(sowId2),
    ]);
    
    if (!sow1) {
      throw createError(`SOW ${sowId1} not found`, 404);
    }
    if (!sow2) {
      throw createError(`SOW ${sowId2} not found`, 404);
    }
    
    // Get extracted data
    const extraction1 = sow1.extracted_data as unknown as SOWExtraction;
    const extraction2 = sow2.extracted_data as unknown as SOWExtraction;
    
    if (!extraction1 || !extraction2) {
      throw createError('Both SOWs must have extracted data for comparison', 400);
    }
    
    // Compare using Claude or local comparison
    const result = await compareSOWs(extraction1, extraction2);
    
    // Store comparison result
    const comparison = await createComparison(sowId1, sowId2, {
      has_changes: result.hasChanges,
      changes: result.changes,
    });
    
    res.json({
      id: comparison.id,
      sow_1_id: sowId1,
      sow_2_id: sowId2,
      has_changes: result.hasChanges,
      changes: result.changes,
      created_at: comparison.created_at,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/compare/:id - Get comparison result
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const comparison = await getComparisonById(req.params.id);
    
    if (!comparison) {
      throw createError('Comparison not found', 404);
    }
    
    res.json({
      id: comparison.id,
      sow_1_id: comparison.sow_1_id,
      sow_2_id: comparison.sow_2_id,
      has_changes: (comparison.changes as { has_changes?: boolean }).has_changes,
      changes: (comparison.changes as { changes?: unknown[] }).changes || [],
      created_at: comparison.created_at,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
