import { Router } from 'express';
import { requestGeneration, checkJobStatus } from '../controllers/ai.controller';
import { requireAuthOrKey } from '../middleware/apiKey';
import { batasLaju } from '../middleware/security';

const router = Router();

// Fitur gratis (brainstorming dll.) dapat dipanggil dengan prompt bebas → batasi per pengguna agar tidak jadi proxy AI gratis.
router.post('/generate', requireAuthOrKey, batasLaju({ maks: 30, menit: 1, kunci: 'user' }), requestGeneration);
router.get('/job/:jobId', requireAuthOrKey, checkJobStatus);

export default router;
