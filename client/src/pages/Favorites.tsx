import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import type { Vacancy } from '../types/index';
import VacancyCard from '../components/VacancyCard';
import { useAuth } from '../context/AuthContext';
import { Heart, Loader2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const Favorites: React.FC = () => {
  const { user } = useAuth();

  const { data: vacancies, isLoading, error } = useQuery<Vacancy[]>({
    queryKey: ['favorites', user?.savedVacancies],
    queryFn: async () => {
      if (!user?.savedVacancies || user.savedVacancies.length === 0) {
        return [];
      }
      
      // Fetch details for each saved vacancy
      // Note: In a real app, you might want a bulk API endpoint
      const promises = user.savedVacancies.map(id => 
        api.get(`/vacancies/${id}`).then(res => res.data)
      );
      
      const results = await Promise.allSettled(promises);
      return results
        .filter((r): r is PromiseFulfilledResult<Vacancy> => r.status === 'fulfilled')
        .map(r => r.value);
    },
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto text-center py-20">
        <Heart className="w-16 h-16 text-gray-200 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Избранные вакансии</h2>
        <p className="text-gray-500 mb-8">Пожалуйста, войдите в аккаунт, чтобы просматривать избранное</p>
        <Link to="/login" className="bg-primary text-white px-8 py-3 rounded-xl font-semibold hover:bg-primary-dark transition-colors inline-block">
          Войти
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link to="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </Link>
        <h1 className="text-3xl font-bold">Избранное</h1>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-500">
          <Loader2 className="w-10 h-10 animate-spin mb-4" />
          <p>Загрузка избранных вакансий...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-600 p-6 rounded-xl border border-red-100 text-center">
          <p>Произошла ошибка при загрузке. Пожалуйста, попробуйте позже.</p>
        </div>
      ) : vacancies?.length === 0 ? (
        <div className="bg-white p-20 rounded-xl border border-dashed border-gray-200 text-center text-gray-500">
          <Heart className="w-12 h-12 text-gray-200 mx-auto mb-4" />
          <p className="text-lg mb-2">У вас пока нет избранных вакансий</p>
          <p className="text-sm">Сохраняйте интересные вакансии, чтобы не потерять их</p>
          <Link to="/" className="mt-6 text-primary font-medium hover:underline inline-block">
            Перейти к поиску
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-gray-600 mb-4">Сохранено {vacancies?.length} вакансий</p>
          {vacancies?.map((vacancy) => (
            <VacancyCard key={vacancy.id} vacancy={vacancy} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;