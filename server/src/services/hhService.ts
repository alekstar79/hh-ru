import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const HH_API_BASE = 'https://api.hh.ru';
const USER_AGENT = process.env.HH_USER_AGENT || 'HH-RU-App/1.0.0 (alekstar79@yandex.ru)';

let appAccessToken: string | null = null;
let tokenExpiresAt: number | null = null;

const getAppAccessToken = async () => {
  const clientId = process.env.HH_CLIENT_ID;
  const clientSecret = process.env.HH_CLIENT_SECRET;

  if (!clientId || !clientSecret || clientId === 'your_hh_client_id') {
    return null;
  }

  // If token is still valid, return it
  if (appAccessToken && tokenExpiresAt && Date.now() < tokenExpiresAt) {
    return appAccessToken;
  }

  try {
    const response = await axios.post('https://hh.ru/oauth/token',
      new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret
      }), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': USER_AGENT
      }
    });

    appAccessToken = response.data.access_token;
    // Set expiry with 1 minute buffer (HH tokens usually last 24h)
    tokenExpiresAt = Date.now() + (response.data.expires_in * 1000) - 60000;

    console.log('HH App Access Token renewed');
    return appAccessToken;
  } catch (error) {
    console.error('Failed to get HH App Access Token:', axios.isAxiosError(error) ? error.response?.data : error);
    return null;
  }
};

const createHhClient = async (userAccessToken?: string) => {
  const appToken = await getAppAccessToken();
  const token = userAccessToken || appToken;

  return axios.create({
    baseURL: HH_API_BASE,
    proxy: false,
    headers: {
      'User-Agent': USER_AGENT,
      'HH-User-Agent': USER_AGENT,
      'Accept': 'application/json',
      'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
      ...(token && { Authorization: `Bearer ${token}` })
    }
  });
};

/**
 * Service for interacting with hh.ru API
 */
export class HHService {
  /**
   * Search for vacancies
   */
  static async searchVacancies(params: any, accessToken?: string) {
    try {
      const client = await createHhClient(accessToken);
      const response = await client.get('/vacancies', { params });
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Get detailed information about a vacancy
   */
  static async getVacancyDetails(id: string, accessToken?: string) {
    try {
      const client = await createHhClient(accessToken);
      const response = await client.get(`/vacancies/${id}`);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Get similar vacancies
   */
  static async getSimilarVacancies(id: string, accessToken?: string) {
    try {
      const client = await createHhClient(accessToken);
      const response = await client.get(`/vacancies/${id}/similar_vacancies`);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Get recommended vacancies
   */
  static async getRecommendedVacancies(accessToken: string) {
    try {
      const client = await createHhClient(accessToken);
      const response = await client.get('/vacancies/recommended');
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Get dictionaries (areas, employment, schedule, etc.)
   */
  static async getDictionaries() {
    try {
      const client = await createHhClient();
      const response = await client.get('/dictionaries');
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Get areas (cities, countries)
   */
  static async getAreas() {
    try {
      const client = await createHhClient();
      const response = await client.get('/areas');
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Get professional roles (previously specializations)
   */
  static async getSpecializations() {
    try {
      const client = await createHhClient();
      const response = await client.get('/professional_roles');
      return response.data.categories || [];
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Get industries
   */
  static async getIndustries() {
    try {
      const client = await createHhClient();
      const response = await client.get('/industries');
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Get user resumes
   */
  static async getUserResumes(accessToken: string) {
    try {
      const client = await createHhClient(accessToken);
      const response = await client.get('/resumes/mine');
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  private static handleError(error: any) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const data = error.response?.data;

      // Log 403 as a warning but still throw to trigger fallbacks in controller
      if (status === 403) {
        console.warn('HH API Warning [403]: Access Forbidden for this resource. Some filters might be empty.');
      }

      console.error(`HH API Error [${status}]:`, JSON.stringify(data || error.message, null, 2));

      const message = data?.description || data?.message || error.message || 'Failed to fetch data from HH.ru';
      throw new Error(message);
    }
    console.error('Unexpected Error:', error);
    throw error;
  }
}
