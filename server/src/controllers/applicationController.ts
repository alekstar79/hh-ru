import { Request, Response, NextFunction } from 'express';
import Application from '../models/Application.js';
import Interaction from '../models/Interaction.js';
import { HHService } from '../services/hhService.js';

/**
 * @desc    Apply for a vacancy
 * @route   POST /api/vacancies/:id/apply
 * @access  Private
 */
export const applyToVacancy = async (req: any, res: Response, next: NextFunction) => {
  try {
    const vacancyId = req.params.id;
    const { coverLetter } = req.body;

    // 1. Get vacancy details to store name/employer for history
    const vacancy = await HHService.getVacancyDetails(vacancyId);
    if (!vacancy) {
      res.status(404).json({ message: 'Vacancy not found on HH.ru' });
      return;
    }

    // 2. Create application in our DB
    const application = await Application.create({
      user: req.user._id,
      vacancyId,
      vacancyName: vacancy.name,
      employerName: vacancy.employer.name,
      coverLetter
    });

    // 3. Log interaction
    await Interaction.create({
      user: req.user._id,
      vacancyId,
      type: 'application',
      vacancyName: vacancy.name,
      employerName: vacancy.employer.name
    });

    res.status(201).json(application);
  } catch (error: any) {
    if (error.code === 11000) {
      res.status(400).json({ message: 'You have already applied for this vacancy' });
    } else {
      next(error);
    }
  }
};

/**
 * @desc    Get user applications
 * @route   GET /api/vacancies/my-applications
 * @access  Private
 */
export const getMyApplications = async (req: any, res: Response, next: NextFunction) => {
  try {
    const applications = await Application.find({ user: req.user._id })
      .sort({ appliedAt: -1 });
    res.json(applications);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log vacancy view
 * @route   POST /api/vacancies/:id/view
 * @access  Private
 */
export const logVacancyView = async (req: any, res: Response, next: NextFunction) => {
  try {
    const vacancyId = req.params.id;
    const { vacancyName, employerName } = req.body;

    await Interaction.create({
      user: req.user._id,
      vacancyId,
      type: 'view',
      vacancyName,
      employerName
    });

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user interaction history
 * @route   GET /api/vacancies/history
 * @access  Private
 */
export const getInteractionHistory = async (req: any, res: Response, next: NextFunction) => {
  try {
    const history = await Interaction.find({ user: req.user._id })
      .sort({ timestamp: -1 })
      .limit(50);
    res.json(history);
  } catch (error) {
    next(error);
  }
};
