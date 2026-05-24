export interface User {
  _id: string;
  name: string;
  email: string;
  token: string;
  savedVacancies?: string[];
  searchInterests?: string[];
  resume?: {
    position?: string;
    skills?: string[];
    experience?: string;
    area?: string;
    salary?: number;
  };
  hhAccessToken?: {
    token: string;
    expiresAt: string;
  };
}

export interface Application {
  _id: string;
  vacancyId: string;
  vacancyName: string;
  employerName: string;
  status: 'sent' | 'viewed' | 'rejected' | 'invitation';
  appliedAt: string;
}

export interface Interaction {
  _id: string;
  vacancyId: string;
  vacancyName: string;
  employerName: string;
  type: 'view' | 'favorite' | 'application';
  timestamp: string;
}

export interface Vacancy {
  id: string;
  name: string;
  area: {
    name: string;
  };
  salary: {
    from: number | null;
    to: number | null;
    currency: string;
    gross: boolean;
  } | null;
  employer: {
    name: string;
    logo_urls?: {
      90: string;
      240: string;
      original: string;
    };
  };
  snippet: {
    requirement: string;
    responsibility: string;
  };
  published_at: string;
  alternate_url: string;
}

export interface VacancyDetails extends Vacancy {
  description: string;
  key_skills: { name: string }[];
  schedule: { name: string };
  employment: { name: string };
  experience: { name: string };
}

export interface Area {
  id: string;
  name: string;
  areas: Area[];
}

export interface Specialization {
  id: string;
  name: string;
  specializations?: Specialization[];
  roles?: Specialization[];
}

export interface DictionaryItem {
  id: string;
  name: string;
}

export interface Industry {
  id: string;
  name: string;
  industries?: Industry[];
}

export interface DictionariesResponse {
  dictionaries: {
    employment: DictionaryItem[];
    experience: DictionaryItem[];
    schedule: DictionaryItem[];
    education_level: DictionaryItem[];
    working_days: DictionaryItem[];
    working_time_intervals: DictionaryItem[];
    working_time_modes: DictionaryItem[];
  };
  areas: Area[];
  specializations: Specialization[];
  industries: Industry[];
}

export interface SearchFilters {
  text?: string;
  exclude_words?: string;
  salary?: string;
  only_with_salary?: boolean;
  area?: string;
  specialization?: string;
  industry?: string;
  education?: string;
  experience?: string;
  employment?: string;
  schedule?: string;
  working_days?: string;
  working_time?: string;
  part_time?: string;
  label?: string[];
  search_field?: string[];
  order_by?: 'publication_time' | 'salary_desc' | 'salary_asc' | 'relevance';
}

export interface SearchResponse {
  items: Vacancy[];
  found: number;
  pages: number;
  page: number;
  per_page: number;
}
