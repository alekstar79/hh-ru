import express from 'express';
import { register, login, getProfile, toggleSavedVacancy, updateInterests, updateResume, syncResume } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.post('/saved-vacancies/:id', protect, toggleSavedVacancy);
router.put('/interests', protect, updateInterests);
router.put('/resume', protect, updateResume);
router.post('/sync-resume', protect, syncResume);

export default router;
