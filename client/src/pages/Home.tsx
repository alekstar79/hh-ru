import React, { useState, useEffect } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useInView } from 'react-intersection-observer';
import api from '../services/api';
import type { SearchResponse, SearchFilters } from '../types';
import VacancyCard from '../components/VacancyCard';
import AdvancedFilters from '../components/AdvancedFilters';
import { useDebounce } from '../hooks/useDebounce';
import { Search, Loader2 } from 'lucide-react';

const Home: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 600);
  const { ref, inView } = useInView();

  const [filters, setFilters] = useState<SearchFilters>({
    salary: '',
    experience: '',
    employment: '',
    education: '',
    exclude_words: '',
    only_with_salary: false,
    order_by: 'relevance'
  });

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  const handleFilterChange = (key: keyof SearchFilters, value: string | boolean | string[] | undefined) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters({
      salary: '',
      experience: '',
      employment: '',
      education: '',
      exclude_words: '',
      only_with_salary: false,
      order_by: 'relevance'
    });
    setSearchTerm('');
  };

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<SearchResponse>({
    queryKey: ['vacancies', debouncedSearchTerm, filters],
    queryFn: async ({ pageParam = 0 }) => {
      // Allow empty search to show recommendations or default vacancies
      const params = new URLSearchParams({
        text: debouncedSearchTerm || '', // If empty, HH might return general results
        page: (pageParam as number).toString(),
        per_page: '20',
      });

      // Add order_by if it's not relevance (HH default)
      if (filters.order_by && filters.order_by !== 'relevance') {
        params.append('order', filters.order_by);
      }

      // Add simple filters
      Object.entries(filters).forEach(([key, v]) => {
        if (v !== '' && v !== false && v !== undefined && key !== 'exclude_words' && key !== 'order_by' && !Array.isArray(v)) {
          params.append(key, String(v));
        }
      });

      // Add array filters (label, search_field)
      if (Array.isArray(filters.label)) {
        filters.label.forEach(l => params.append('label', l));
      }
      if (Array.isArray(filters.search_field)) {
        filters.search_field.forEach(s => params.append('search_field', s));
      }

      // Pass exclude_words separately if needed
      if (filters.exclude_words) {
        params.append('exclude_words', filters.exclude_words);
      }

      const response = await api.get(`/vacancies?${params.toString()}`);
      return response.data;
    },
    getNextPageParam: (lastPage) => {
      if (lastPage.page < lastPage.pages - 1) {
        return lastPage.page + 1;
      }
      return undefined;
    },
    initialPageParam: 0,
  });

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage().catch(console.error);
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const totalFound = data?.pages[0]?.found || 0;
  const allVacancies = data?.pages.flatMap(page => page.items) || [];

  return (
    <div className="space-y-8">
      {/* Hero / Search Section */}
      <section className="bg-white p-10 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full -ml-32 -mb-32 blur-3xl"></div>

        <div className="relative z-10">
          <h1 className="text-4xl font-black mb-2 text-center text-gray-900 tracking-tight">Работа найдется для каждого</h1>
          <p className="text-gray-500 text-center mb-10 text-lg">Миллионы вакансий и реальные отзывы о компаниях</p>

          <form onSubmit={handleSearchSubmit} className="max-w-4xl mx-auto flex flex-col sm:flex-row gap-3">
            <div className="relative flex-grow group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors w-5 h-5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Профессия, должность или компания"
                className="w-full pl-14 pr-6 py-4 rounded-2xl border-2 border-gray-100 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-lg bg-gray-50/50 focus:bg-white"
              />
            </div>
            <button
              type="submit"
              className="bg-primary text-white px-10 py-4 rounded-2xl font-black hover:bg-primary-dark shadow-xl shadow-primary/30 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all text-lg active:translate-y-0 uppercase tracking-wider"
            >
              Найти работу
            </button>
          </form>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-1">
          <AdvancedFilters
            filters={filters}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
          />
        </aside>

        {/* Main Content / Vacancy List */}
        <div className="lg:col-span-3 space-y-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
              <Loader2 className="w-10 h-10 animate-spin mb-4" />
              <p>Загрузка вакансий...</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 text-red-600 p-6 rounded-xl border border-red-100 text-center">
              <p>Произошла ошибка при загрузке вакансий. Пожалуйста, попробуйте позже.</p>
            </div>
          ) : allVacancies.length === 0 ? (
            <div className="bg-white p-20 rounded-xl border border-dashed border-gray-200 text-center text-gray-500">
              <p className="text-lg">Ничего не найдено по вашему запросу</p>
              <button
                onClick={handleResetFilters}
                className="mt-4 text-primary hover:underline"
              >
                Сбросить фильтры
              </button>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center mb-4">
                <p className="text-gray-600">Найдено {totalFound} вакансий</p>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">Сортировать:</span>
                  <select
                    value={filters.order_by}
                    onChange={(e) => handleFilterChange('order_by', e.target.value)}
                    className="text-sm border-none bg-transparent font-medium text-primary focus:ring-0 cursor-pointer"
                  >
                    <option value="relevance">По релевантности</option>
                    <option value="publication_time">По дате</option>
                    <option value="salary_desc">По убыванию зарплаты</option>
                    <option value="salary_asc">По возрастанию зарплаты</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                {allVacancies.map((vacancy) => (
                  <VacancyCard key={vacancy.id} vacancy={vacancy} />
                ))}
              </div>

              {/* Infinite Scroll Loader */}
              <div ref={ref} className="py-8 flex justify-center">
                {isFetchingNextPage ? (
                  <div className="flex flex-col items-center text-gray-400 text-sm gap-2">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    <span>Загрузка ещё вакансий...</span>
                  </div>
                ) : hasNextPage ? (
                  <span className="text-gray-400 text-sm">Прокрутите вниз для загрузки</span>
                ) : (
                  <span className="text-gray-400 text-sm">Вы просмотрели все вакансии</span>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
