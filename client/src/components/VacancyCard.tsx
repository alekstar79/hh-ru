import React from 'react';
import { Link } from 'react-router-dom';
import type { Vacancy } from '../types/index';
import { MapPin, Building2, Banknote, Calendar, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

interface VacancyCardProps {
  vacancy: Vacancy;
}

const VacancyCard: React.FC<VacancyCardProps> = ({ vacancy }) => {
  const { user, updateUser } = useAuth();
  const isSaved = user?.savedVacancies?.includes(vacancy.id);

  const formatSalary = (salary: Vacancy['salary']) => {
    if (!salary) return 'Зарплата не указана';
    const from = salary.from ? `от ${salary.from}` : '';
    const to = salary.to ? `до ${salary.to}` : '';
    return `${from} ${to} ${salary.currency}`.trim();
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const toggleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      alert('Пожалуйста, войдите, чтобы сохранять вакансии');
      return;
    }

    try {
      const response = await api.post(`/auth/saved-vacancies/${vacancy.id}`);
      updateUser({ savedVacancies: response.data.savedVacancies });
    } catch (error) {
      console.error('Failed to toggle saved vacancy:', error);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:border-primary/30 hover:shadow-xl hover:shadow-gray-200/50 transition-all group relative overflow-hidden">
      <div className="absolute top-0 left-0 w-1 h-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
      
      <button
        onClick={toggleSave}
        className={`absolute top-6 right-6 p-2.5 rounded-xl transition-all z-20 ${
          isSaved 
            ? 'text-red-500 bg-red-50 shadow-sm' 
            : 'text-gray-300 hover:text-red-500 hover:bg-red-50 bg-gray-50/50'
        }`}
        title={isSaved ? 'Удалить из избранного' : 'Добавить в избранное'}
      >
        <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
      </button>

      <div className="flex justify-between items-start gap-6 pr-12">
        <div className="flex-grow">
          <Link 
            to={`/vacancy/${vacancy.id}`}
            className="text-xl font-black text-slate-900 group-hover:text-primary transition-colors block mb-3 leading-snug"
          >
            {vacancy.name}
          </Link>
          
          <div className="flex flex-wrap gap-y-2 gap-x-5 text-sm text-slate-600 mb-5 font-bold">
            <div className="flex items-center gap-2 group/employer cursor-pointer">
              <div className="p-1 rounded-md bg-slate-100 group-hover/employer:bg-primary/5 transition-colors">
                <Building2 className="w-4 h-4 text-slate-600 group-hover/employer:text-primary" />
              </div>
              <span className="group-hover/employer:text-slate-900 transition-colors">{vacancy.employer.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="p-1 rounded-md bg-slate-100">
                <MapPin className="w-4 h-4 text-slate-600" />
              </div>
              <span>{vacancy.area.name}</span>
            </div>
            <div className="flex items-center gap-2 text-green-700 font-black bg-green-100 px-3 py-1 rounded-lg">
              <Banknote className="w-4 h-4" />
              <span>{formatSalary(vacancy.salary)}</span>
            </div>
          </div>

          <div className="text-sm text-slate-800 mb-5 line-clamp-2 leading-relaxed font-medium">
            {vacancy.snippet.requirement && (
              <p dangerouslySetInnerHTML={{ __html: vacancy.snippet.requirement.replace(/<highlight>/g, '<span class="text-primary font-black">').replace(/<\/highlight>/g, '</span>') }} />
            )}
          </div>
        </div>

        {vacancy.employer.logo_urls && (
          <div className="flex-shrink-0 relative z-10">
            <div className="w-20 h-20 bg-white rounded-2xl border-2 border-gray-50 p-2 flex items-center justify-center shadow-sm group-hover:border-primary/10 transition-colors">
              <img 
                src={vacancy.employer.logo_urls[240] || vacancy.employer.logo_urls[90]} 
                alt={vacancy.employer.name}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-5 pt-5 border-t border-gray-50">
        <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
          <Calendar className="w-3.5 h-3.5" />
          <span>
            {formatDate(vacancy.published_at)}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link 
            to={`/vacancy/${vacancy.id}`}
            className="text-sm font-bold text-primary hover:text-primary-dark px-4 py-2 rounded-xl hover:bg-primary/5 transition-all"
          >
            Подробнее
          </Link>
          <button className="bg-primary text-white text-sm font-bold px-6 py-2 rounded-xl hover:bg-primary-dark shadow-md shadow-primary/20 transition-all active:scale-95">
            Откликнуться
          </button>
        </div>
      </div>
    </div>
  );
};

export default VacancyCard;
