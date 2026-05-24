import express from 'express';
import {
  searchVacancies,
  getVacancyDetails,
  getSimilarVacancies,
  getRecommendedVacancies,
  getDictionaries
} from '../controllers/vacancyController.js';
import {
  applyToVacancy,
  getMyApplications,
  logVacancyView,
  getInteractionHistory
} from '../controllers/applicationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', searchVacancies);
router.get('/dictionaries', getDictionaries);
router.get('/recommended', protect, getRecommendedVacancies);
router.get('/my-applications', protect, getMyApplications);
router.get('/history', protect, getInteractionHistory);
router.get('/:id', getVacancyDetails);
router.get('/:id/similar', getSimilarVacancies);
router.post('/:id/apply', protect, applyToVacancy);
router.post('/:id/view', protect, logVacancyView);

export default router;
