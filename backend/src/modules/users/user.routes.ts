import { Router } from 'express';
import { authGuard } from '../../middlewares/authGuard';
import { validateRequest } from '../../middlewares/validateRequest';
import { getMeController, updateMeController } from './user.controller';
import { updateProfileSchema } from './user.schema';

const router = Router();

router.use(authGuard);

router.get('/me', getMeController);
router.patch('/me', validateRequest(updateProfileSchema), updateMeController);

export default router;
