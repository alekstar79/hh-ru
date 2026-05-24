import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { z } from 'zod';
import { HHService } from '../services/hhService.js';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters')
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string()
});

const generateToken = (id: string) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
    expiresIn: '30d'
  });
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = registerSchema.parse(req.body);
    const { name, email, password } = validatedData;

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400).json({ message: 'User already exists' });
      return;
    }

    const user = await User.create({
      name,
      email,
      password
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id.toString())
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ errors: error.issues });
    } else {
      next(error);
    }
  }
};

/**
 * @desc    Auth user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = loginSchema.parse(req.body);
    const { email, password } = validatedData;

    const user = await User.findOne({ email }).select('+password');
    if (user && (await (user as any).matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id.toString())
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ errors: error.issues });
    } else {
      next(error);
    }
  }
};

/**
 * @desc    Get user profile
 * @route   GET /api/auth/profile
 * @access  Private
 */
export const getProfile = async (req: any, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        savedVacancies: user.savedVacancies,
        searchInterests: user.searchInterests,
        resume: user.resume
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update simulated resume
 * @route   PUT /api/auth/resume
 * @access  Private
 */
export const updateResume = async (req: any, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    user.resume = {
      ...user.resume,
      ...req.body
    };

    await user.save();
    res.json({ resume: user.resume });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Sync resume from HH.ru
 * @route   POST /api/auth/sync-resume
 * @access  Private
 */
export const syncResume = async (req: any, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || !user.hhAccessToken?.token) {
      res.status(401).json({ message: 'HH.ru account not linked' });
      return;
    }

    const resumesData = await HHService.getUserResumes(user.hhAccessToken.token);
    const mainResume = resumesData.items?.[0]; // Take the first resume as primary

    if (mainResume) {
      user.resume = {
        position: mainResume.title,
        skills: mainResume.skill_set || [],
        experience: mainResume.total_experience?.months?.toString(),
        area: mainResume.area?.id,
        salary: mainResume.salary?.amount
      };
      await user.save();
    }

    res.json({ resume: user.resume });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle saved vacancy
 * @route   POST /api/auth/saved-vacancies/:id
 * @access  Private
 */
export const toggleSavedVacancy = async (req: any, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const vacancyId = req.params.id;
    const isSaved = user.savedVacancies.includes(vacancyId);

    if (isSaved) {
      user.savedVacancies = user.savedVacancies.filter(id => id !== vacancyId);
    } else {
      user.savedVacancies.push(vacancyId);
    }

    await user.save();
    res.json({ savedVacancies: user.savedVacancies });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update search interests
 * @route   PUT /api/auth/interests
 * @access  Private
 */
export const updateInterests = async (req: any, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const { interests } = req.body;
    if (!Array.isArray(interests)) {
      res.status(400).json({ message: 'Interests must be an array' });
      return;
    }

    user.searchInterests = interests;
    await user.save();
    res.json({ searchInterests: user.searchInterests });
  } catch (error) {
    next(error);
  }
};
