import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { VacancyDetails, SearchResponse, Application } from '../types/index';
import {
  MapPin, Building2, Banknote,
  ChevronLeft, Loader2, ExternalLink,
  Briefcase, Clock, GraduationCap, Send,
  CheckCircle2, AlertCircle
} from 'lucide-react';
import VacancyCard from '../components/VacancyCard';

const VacancyDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');

  const { data: vacancy, isLoading: isLoadingVacancy, error: vacancyError } = useQuery<VacancyDetails>({
    queryKey: ['vacancy', id],
    queryFn: async () => {
      const response = await api.get(`/vacancies/${id}`);
      return response.data;
    },
    enabled: !!id,
  });

  // Log view interaction
  useEffect(() => {
    if (user && vacancy && id) {
      api.post(`/vacancies/${id}/view`, {
        vacancyName: vacancy.name,
        employerName: vacancy.employer.name
      }).catch(err => console.error('Failed to log view:', err));
    }
  }, [user, vacancy, id]);

  const { data: similarVacancies, isLoading: isLoadingSimilar } = useQuery<SearchResponse>({
    queryKey: ['similar-vacancies', id],
    queryFn: async () => {
      const response = await api.get(`/vacancies/${id}/similar`);
      return response.data;
    },
    enabled: !!id,
  });

  const { data: myApplications } = useQuery<Application[]>({
    queryKey: ['my-applications'],
    queryFn: async () => {
      const response = await api.get('/vacancies/my-applications');
      return response.data;
    },
    enabled: !!user,
  });

  const applyMutation = useMutation({
    mutationFn: async (data: { coverLetter: string }) => {
      const response = await api.post(`/vacancies/${id}/apply`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-applications'] });
      setShowApplyModal(false);
    }
  });

  const isApplied = myApplications?.some(app => app.vacancyId === id);

  if (isLoadingVacancy) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500">
        <Loader2 className="w-10 h-10 animate-spin mb-4" />
        <p>Загрузка информации о вакансии...</p>
      </div>
    );
  }

  if (vacancyError || !vacancy) {
    return (
      <div className="bg-red-50 text-red-600 p-8 rounded-2xl border border-red-100 text-center max-w-2xl mx-auto shadow-sm">
        <AlertCircle className="w-12 h-12 mx-auto mb-4" />
        <p className="text-lg font-bold">Не удалось загрузить информацию о вакансии.</p>
        <Link to="/" className="text-primary hover:underline mt-4 inline-block font-bold">Вернуться к поиску</Link>
      </div>
    );
  }

  const formatSalary = (salary: VacancyDetails['salary']) => {
    if (!salary) return 'Зарплата не указана';
    const from = salary.from ? `от ${salary.from}` : '';
    const to = salary.to ? `до ${salary.to}` : '';
    return `${from} ${to} ${salary.currency}`.trim();
  };

  const handleApply = () => {
    if (!user) {
      alert('Пожалуйста, войдите в аккаунт, чтобы откликнуться');
      return;
    }
    setShowApplyModal(true);
  };

  const submitApplication = () => {
    applyMutation.mutate({ coverLetter });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      <Link to="/" className="inline-flex items-center text-slate-500 hover:text-primary transition-colors gap-2 font-bold group">
        <div className="p-1.5 rounded-lg group-hover:bg-primary/5">
          <ChevronLeft className="w-5 h-5" />
        </div>
        <span>Назад к поиску</span>
      </Link>

      <div className="bg-white p-10 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>

        <div className="relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start gap-8 mb-10">
            <div className="flex-grow space-y-4">
              <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-tight">{vacancy.name}</h1>
              <div className="flex flex-wrap gap-8">
                <div className="flex items-center gap-3 bg-green-50 px-4 py-2 rounded-2xl border border-green-100">
                  <Banknote className="w-6 h-6 text-green-600" />
                  <span className="text-2xl font-black text-green-600">{formatSalary(vacancy.salary)}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500 font-bold">
                  <MapPin className="w-6 h-6 text-slate-400" />
                  <span className="text-lg">{vacancy.area.name}</span>
                </div>
              </div>
            </div>
            {vacancy.employer.logo_urls && (
              <div className="flex-shrink-0 p-4 bg-white rounded-3xl border-2 border-slate-50 shadow-sm">
                <img 
                  src={vacancy.employer.logo_urls.original} 
                  alt={vacancy.employer.name}
                  className="w-32 h-32 object-contain"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10 p-8 bg-slate-50/50 rounded-3xl border border-slate-100">
            <div className="flex items-center gap-4">
              <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
                <Briefcase className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Опыт работы</p>
                <p className="font-bold text-slate-900">{vacancy.experience.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Занятость</p>
                <p className="font-bold text-slate-900">{vacancy.employment.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
                <GraduationCap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">График</p>
                <p className="font-bold text-slate-900">{vacancy.schedule.name}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-6 mb-12 p-6 rounded-3xl border-2 border-slate-50 bg-slate-50/30">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100">
                <Building2 className="w-8 h-8 text-primary" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900">{vacancy.employer.name}</span>
                <div className="mt-1">
                  <a 
                    href={vacancy.alternate_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:text-primary-dark font-bold flex items-center gap-1.5 text-sm transition-colors"
                  >
                    Смотреть на hh.ru <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            <div className="w-full sm:w-auto">
              {isApplied ? (
                <div className="flex items-center gap-3 bg-green-600 text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-green-200 uppercase tracking-wide">
                  <CheckCircle2 className="w-6 h-6" />
                  <span>Отклик отправлен</span>
                </div>
              ) : (
                <button 
                  onClick={handleApply}
                  className="w-full sm:w-auto bg-primary text-white px-12 py-4 rounded-2xl font-black hover:bg-primary-dark shadow-xl shadow-primary/30 hover:shadow-primary/40 transition-all hover:-translate-y-1 active:translate-y-0 uppercase tracking-widest flex items-center justify-center gap-3"
                >
                  <Send className="w-6 h-6" />
                  <span>Откликнуться</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-10">
            <div>
              <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-3">
                <div className="w-2 h-8 bg-primary rounded-full"></div>
                Описание вакансии
              </h3>
              <div 
                className="text-slate-700 leading-relaxed text-lg vacancy-description bg-slate-50/30 p-8 rounded-3xl border border-slate-100" 
                dangerouslySetInnerHTML={{ __html: vacancy.description }} 
              />
            </div>

            {vacancy.key_skills.length > 0 && (
              <div>
                <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-3">
                  <div className="w-2 h-8 bg-primary rounded-full"></div>
                  Ключевые навыки
                </h3>
                <div className="flex flex-wrap gap-3">
                  {vacancy.key_skills.map((skill, index) => (
                    <span 
                      key={index}
                      className="bg-white text-slate-700 px-5 py-2.5 rounded-2xl text-base font-bold border border-slate-200 shadow-sm hover:border-primary/30 transition-colors"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Similar Vacancies */}
      <section className="space-y-8 pt-8">
        <div className="flex items-center gap-4">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Похожие вакансии</h2>
          <div className="h-px bg-slate-200 flex-grow"></div>
        </div>
        
        {isLoadingSimilar ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-12 h-12 animate-spin text-primary/30" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {similarVacancies?.items.slice(0, 4).map((v) => (
              <VacancyCard key={v.id} vacancy={v} />
            ))}
          </div>
        )}
      </section>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowApplyModal(false)}></div>
          <div className="bg-white rounded-[2.5rem] p-10 w-full max-w-2xl relative z-10 shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-3xl font-black text-slate-900 mb-2">Откликнуться на вакансию</h2>
            <p className="text-slate-500 mb-8 font-medium">Работодатель увидит ваше резюме. Вы можете добавить сопроводительное письмо.</p>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-3">Сопроводительное письмо (необязательно)</label>
                <textarea 
                  className="w-full p-6 rounded-3xl border-2 border-slate-100 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-lg min-h-[200px] resize-none"
                  placeholder="Расскажите, почему вы подходите на эту роль..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                />
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button 
                  onClick={() => setShowApplyModal(false)}
                  className="flex-grow py-4 rounded-2xl font-black text-slate-500 hover:bg-slate-50 transition-all uppercase tracking-widest"
                >
                  Отмена
                </button>
                <button 
                  onClick={submitApplication}
                  disabled={applyMutation.isPending}
                  className="flex-grow bg-primary text-white py-4 rounded-2xl font-black hover:bg-primary-dark shadow-xl shadow-primary/30 hover:shadow-primary/40 transition-all uppercase tracking-widest flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {applyMutation.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6" />}
                  <span>Отправить отклик</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VacancyDetailsPage;
