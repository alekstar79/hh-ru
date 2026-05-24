import type { Request, Response, NextFunction } from 'express';
import { HHService } from '../services/hhService.js';
import User from '../models/User.js';

/**
 * @desc    Search vacancies
 * @route   GET /api/vacancies
 * @access  Public
 */
export const searchVacancies = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { text } = req.query;

    // Do not send request to HH if search text is empty
    if (!text || (typeof text === 'string' && text.trim() === '')) {
      res.json({
        items: [],
        found: 0,
        pages: 0,
        page: 0,
        per_page: 20
      });
      return;
    }

    const vacancies = await HHService.searchVacancies(req.query);

    // Client-side filtering: Exclude words
    const excludeWordsStr = req.query['exclude_words'] as string;
    if (excludeWordsStr && vacancies.items.length > 0) {
      const excludeWords = excludeWordsStr.split(',').map(w => w.trim().toLowerCase()).filter(w => w !== '');
      if (excludeWords.length > 0) {
        vacancies.items = vacancies.items.filter((item: any) => {
          const content = `${item.name} ${item.snippet?.requirement || ''} ${item.snippet?.responsibility || ''}`.toLowerCase();
          return !excludeWords.some(word => content.includes(word));
        });
        // Update found count if we filtered some out locally
        // (Note: this is an approximation since we only filter the current page)
      }
    }

    res.json(vacancies);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get vacancy details
 * @route   GET /api/vacancies/:id
 * @access  Public
 */
export const getVacancyDetails = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params['id'] as string;
    if (!id) {
      res.status(400).json({ message: 'Vacancy ID is required' });
      return;
    }
    const vacancy = await HHService.getVacancyDetails(id);
    res.json(vacancy);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get similar vacancies
 * @route   GET /api/vacancies/:id/similar
 * @access  Public
 */
export const getSimilarVacancies = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params['id'] as string;
    if (!id) {
      res.status(400).json({ message: 'Vacancy ID is required' });
      return;
    }
    const vacancies = await HHService.getSimilarVacancies(id);
    res.json(vacancies);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get recommended vacancies for user
 * @route   GET /api/vacancies/recommended
 * @access  Private
 */
export const getRecommendedVacancies = async (req: any, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    // Try to get real recommendations from HH if we have a token
    if ((user as any).hhAccessToken) {
      try {
        // Use official HH recommendations if we have an OAuth token
        const vacancies = await HHService.getRecommendedVacancies((user as any).hhAccessToken);
        res.json(vacancies);
        return;
      } catch (error) {
        console.warn('Failed to fetch real HH recommendations, falling back to simulation');
      }
    }

    // Fallback: Custom recommendation logic (Anonymous mode / Simulation)
    const searchParams: any = {
      per_page: 20,
      page: req.query.page || 0
    };

    if (user.resume && user.resume.position) {
      // Build query from simulated resume
      searchParams.text = user.resume.position;

      if (user.resume.skills && user.resume.skills.length > 0) {
        searchParams.text += ' ' + user.resume.skills.join(' ');
      }

      if (user.resume.experience) searchParams.experience = user.resume.experience;
      if (user.resume.area) searchParams.area = user.resume.area;
      if (user.resume.salary) searchParams.salary = user.resume.salary;

    } else if (user.searchInterests && user.searchInterests.length > 0) {
      // Fallback to interests
      searchParams.text = user.searchInterests.join(' ');
    } else {
      // Default fallback
      searchParams.text = 'разработчик';
    }

    const vacancies = await HHService.searchVacancies(searchParams);

    res.json(vacancies);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get dictionaries
 * @route   GET /api/vacancies/dictionaries
 * @access  Public
 */
export const getDictionaries = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const results = await Promise.allSettled([
      HHService.getDictionaries(),
      HHService.getAreas(),
      HHService.getSpecializations(),
      HHService.getIndustries()
    ]);

    const data = {
      dictionaries: results[0].status === 'fulfilled' ? results[0].value : {},
      areas: results[1].status === 'fulfilled' ? results[1].value : [],
      specializations: results[2].status === 'fulfilled' ? results[2].value : [],
      industries: results[3].status === 'fulfilled' ? results[3].value : []
    };

    // Log failures for debugging
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        console.error(`Dictionary fetch failed at index ${index}:`, result.reason);
      }
    });

    res.json(data);
  } catch (error) {
    next(error);
  }
};
