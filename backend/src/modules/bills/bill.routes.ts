import { Router } from 'express';
import { authGuard } from '../../middlewares/authGuard';
import { validateRequest } from '../../middlewares/validateRequest';
import {
  createBillController,
  deleteBillController,
  getSummaryController,
  listBillsController,
  payBillController,
  unpayBillController,
  updateBillController,
} from './bill.controller';
import {
  billIdParamSchema,
  billSummaryQuerySchema,
  createBillSchema,
  getBillsQuerySchema,
  updateBillSchema,
} from './bill.schema';

const router = Router();

router.use(authGuard);

// Register /summary before /:id parameterized routes
router.get('/summary', validateRequest(billSummaryQuerySchema), getSummaryController);

router.get('/', validateRequest(getBillsQuerySchema), listBillsController);
router.post('/', validateRequest(createBillSchema), createBillController);
router.patch('/:id', validateRequest(updateBillSchema), updateBillController);
router.delete('/:id', validateRequest(billIdParamSchema), deleteBillController);
router.patch('/:id/pay', validateRequest(billIdParamSchema), payBillController);
router.patch('/:id/unpay', validateRequest(billIdParamSchema), unpayBillController);

export default router;
