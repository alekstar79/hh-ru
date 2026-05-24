import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import type { User, SearchResponse, DictionariesResponse, Application, Interaction } from '../types/index';
import VacancyCard from '../components/VacancyCard';
import { 
  User as UserIcon, Settings, Heart, Briefcase, 
  Loader2, Star, Plus, X, Save, RefreshCw,
  Send, History, CheckCircle2, Eye, ExternalLink,
  Building2
} from 'lucide-react';
import { Navigate, Link } from 'react-router-dom';

const Profile: React.FC = () => {
  const { user, loading: authLoading, updateUser } = useAuth();
  const queryClient = useQueryClient();
  const [isEditingResume, setIsEditingResume] = useState(false);
  const [activeTab, setActiveTab] = useState<'recommendations' | 'resume' | 'applications' | 'history'>('recommendations');

  // Form state for simulated resume
  const [resumeForm, setResumeForm] = useState({
    position: user?.resume?.position || '',
    skills: user?.resume?.skills || [],
    experience: user?.resume?.experience || '',
    area: user?.resume?.area || '',
    salary: user?.resume?.salary || ''
  });
  const [newSkill, setNewSkill] = useState('');

  const { data: dictData } = useQuery<DictionariesResponse>({
    queryKey: ['dictionaries'],
    queryFn: async () => {
      const response = await api.get('/vacancies/dictionaries');
      return response.data;
    }
  });

  const { data: recommendations, isLoading: isLoadingRecs } = useQuery<SearchResponse>({
    queryKey: ['recommended-vacancies'],
    queryFn: async () => {
      const response = await api.get('/vacancies/recommended');
      return response.data;
    },
    enabled: !!user,
  });

  const { data: applications, isLoading: isLoadingApps } = useQuery<Application[]>({
    queryKey: ['my-applications'],
    queryFn: async () => {
      const response = await api.get('/vacancies/my-applications');
      return response.data;
    },
    enabled: !!user && activeTab === 'applications',
  });

  const { data: interactionHistory, isLoading: isLoadingHistory } = useQuery<Interaction[]>({
    queryKey: ['interaction-history'],
    queryFn: async () => {
      const response = await api.get('/vacancies/history');
      return response.data;
    },
    enabled: !!user && activeTab === 'history',
  });

  const updateResumeMutation = useMutation({
    mutationFn: async (resumeData: NonNullable<User['resume']>) => {
      const response = await api.put('/auth/resume', resumeData);
      return response.data;
    },
    onSuccess: (data) => {
      updateUser({ resume: data.resume });
      setIsEditingResume(false);
      queryClient.invalidateQueries({ queryKey: ['recommended-vacancies'] });
    }
  });

  const syncResumeMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/auth/sync-resume');
      return response.data;
    },
    onSuccess: (data) => {
      updateUser({ resume: data.resume });
      setResumeForm({
        position: data.resume?.position || '',
        skills: data.resume?.skills || [],
        experience: data.resume?.experience || '',
        area: data.resume?.area || '',
        salary: data.resume?.salary || ''
      });
      queryClient.invalidateQueries({ queryKey: ['recommended-vacancies'] });
    }
  });

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" />;

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSkill.trim() && !resumeForm.skills.includes(newSkill.trim())) {
      setResumeForm(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setResumeForm(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skillToRemove)
    }));
  };

  const handleSaveResume = () => {
    updateResumeMutation.mutate(resumeForm as NonNullable<User['resume']>);
  };

  const handleSyncResume = () => {
    if (!user.hhAccessToken) {
      alert('Для синхронизации необходимо войти через HH.ru (OAuth)');
      return;
    }
    syncResumeMutation.mutate();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-64 space-y-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserIcon className="w-10 h-10 text-primary" />
            </div>
            <h2 className="font-bold text-lg">{user.name}</h2>
            <p className="text-gray-500 text-sm mb-6">{user.email}</p>
            <button className="w-full flex items-center justify-center gap-2 text-sm text-gray-600 hover:text-primary transition-colors py-2 border rounded-lg">
              <Settings className="w-4 h-4" />
              <span>Настройки</span>
            </button>
          </div>

          <nav className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <Link 
              to="/favorites"
              className="w-full flex items-center gap-3 px-6 py-4 text-left hover:bg-gray-50 border-b border-gray-50 transition-colors"
            >
              <Heart className="w-5 h-5 text-gray-400" />
              <span className="font-medium">Избранное</span>
            </Link>
            <button 
              onClick={() => setActiveTab('recommendations')}
              className={`w-full flex items-center gap-3 px-6 py-4 text-left hover:bg-gray-50 border-b border-gray-50 transition-colors ${activeTab === 'recommendations' ? 'bg-primary/5 text-primary' : 'text-slate-900'}`}
            >
              <Star className={`w-5 h-5 ${activeTab === 'recommendations' ? 'text-primary' : 'text-slate-600'}`} />
              <span className="font-black text-sm uppercase tracking-tight">Рекомендации</span>
            </button>
            <button 
              onClick={() => setActiveTab('applications')}
              className={`w-full flex items-center gap-3 px-6 py-4 text-left hover:bg-gray-50 border-b border-gray-50 transition-colors ${activeTab === 'applications' ? 'bg-primary/5 text-primary' : 'text-slate-900'}`}
            >
              <Send className={`w-5 h-5 ${activeTab === 'applications' ? 'text-primary' : 'text-slate-600'}`} />
              <span className="font-black text-sm uppercase tracking-tight">Мои отклики</span>
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`w-full flex items-center gap-3 px-6 py-4 text-left hover:bg-gray-50 border-b border-gray-50 transition-colors ${activeTab === 'history' ? 'bg-primary/5 text-primary' : 'text-slate-900'}`}
            >
              <History className={`w-5 h-5 ${activeTab === 'history' ? 'text-primary' : 'text-slate-600'}`} />
              <span className="font-black text-sm uppercase tracking-tight">История</span>
            </button>
            <button 
              onClick={() => setActiveTab('resume')}
              className={`w-full flex items-center gap-3 px-6 py-4 text-left hover:bg-gray-50 transition-colors ${activeTab === 'resume' ? 'bg-primary/5 text-primary' : 'text-slate-900'}`}
            >
              <Briefcase className={`w-5 h-5 ${activeTab === 'resume' ? 'text-primary' : 'text-slate-600'}`} />
              <span className="font-black text-sm uppercase tracking-tight">Моё резюме</span>
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <div className="flex-grow space-y-6">
          {activeTab === 'recommendations' && (
            <section className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h1 className="text-3xl font-black text-slate-900 mb-2">Рекомендации для вас</h1>
                  <p className="text-slate-500 font-medium">Вакансии, подобранные на основе вашего профиля</p>
                </div>
                {!user.resume?.position && (
                  <button 
                    onClick={() => setActiveTab('resume')}
                    className="text-xs bg-amber-50 text-amber-700 px-4 py-2 rounded-xl border border-amber-200 hover:bg-amber-100 transition-colors font-black uppercase tracking-tighter"
                  >
                    Заполните резюме для лучших рекомендаций
                  </button>
                )}
              </div>

              {isLoadingRecs ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                  <Loader2 className="w-12 h-12 animate-spin mb-4 text-primary/30" />
                  <p className="font-bold">Подбираем лучшие вакансии...</p>
                </div>
              ) : recommendations?.items.length === 0 ? (
                <div className="text-center py-20 border-2 border-dashed rounded-3xl border-slate-100">
                  <p className="text-slate-500 font-bold text-lg mb-2">У нас пока нет рекомендаций для вас.</p>
                  <p className="text-slate-400 font-medium">Заполните данные в разделе "Моё резюме", чтобы мы могли подобрать вакансии.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  {recommendations?.items.map((vacancy) => (
                    <VacancyCard key={vacancy.id} vacancy={vacancy} />
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'applications' && (
            <section className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100">
              <div className="mb-8">
                <h1 className="text-3xl font-black text-slate-900 mb-2">Мои отклики</h1>
                <p className="text-slate-500 font-medium">История ваших откликов на вакансии</p>
              </div>

              {isLoadingApps ? (
                <div className="flex justify-center py-20">
                  <Loader2 className="w-12 h-12 animate-spin text-primary/30" />
                </div>
              ) : !applications || applications.length === 0 ? (
                <div className="text-center py-20 border-2 border-dashed rounded-3xl border-slate-100">
                  <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Send className="w-10 h-10 text-slate-300" />
                  </div>
                  <p className="text-slate-500 font-bold text-lg mb-2">Вы еще не откликались на вакансии</p>
                  <Link to="/" className="text-primary font-black uppercase tracking-widest text-sm hover:underline">Найти подходящую работу</Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.map((app: Application) => (
                    <div key={app._id} className="p-6 rounded-2xl border-2 border-slate-50 hover:border-primary/20 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 group">
                      <div>
                        <Link to={`/vacancy/${app.vacancyId}`} className="text-xl font-black text-slate-900 group-hover:text-primary transition-colors block mb-1">{app.vacancyName}</Link>
                        <p className="text-slate-500 font-bold flex items-center gap-2">
                          <Building2 className="w-4 h-4" />
                          {app.employerName}
                        </p>
                        <p className="text-xs text-slate-400 mt-2 font-bold uppercase tracking-widest">Отправлено: {new Date(app.appliedAt).toLocaleDateString('ru-RU')}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-4 py-2 rounded-xl bg-green-50 text-green-600 text-xs font-black uppercase tracking-widest border border-green-100 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" />
                          Отправлено
                        </span>
                        <Link to={`/vacancy/${app.vacancyId}`} className="p-2.5 rounded-xl bg-slate-50 text-slate-400 hover:text-primary hover:bg-primary/5 transition-all border border-slate-100">
                          <ExternalLink className="w-5 h-5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'history' && (
            <section className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100">
              <div className="mb-8">
                <h1 className="text-3xl font-black text-slate-900 mb-2">История просмотров</h1>
                <p className="text-slate-500 font-medium">Последние вакансии, которые вы смотрели</p>
              </div>

              {isLoadingHistory ? (
                <div className="flex justify-center py-20">
                  <Loader2 className="w-12 h-12 animate-spin text-primary/30" />
                </div>
              ) : !interactionHistory || interactionHistory.length === 0 ? (
                <div className="text-center py-20 border-2 border-dashed rounded-3xl border-slate-100">
                  <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Eye className="w-10 h-10 text-slate-300" />
                  </div>
                  <p className="text-slate-500 font-bold text-lg mb-2">История пуста</p>
                  <Link to="/" className="text-primary font-black uppercase tracking-widest text-sm hover:underline">Начать поиск</Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {interactionHistory.map((item: Interaction) => (
                    <div key={item._id} className="p-6 rounded-2xl border border-slate-100 hover:bg-slate-50 transition-all flex justify-between items-center group">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-2xl ${item.type === 'application' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
                          {item.type === 'application' ? <Send className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
                        </div>
                        <div>
                          <Link to={`/vacancy/${item.vacancyId}`} className="font-black text-slate-900 group-hover:text-primary transition-colors block">{item.vacancyName}</Link>
                          <p className="text-sm text-slate-500 font-medium">{item.employerName}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{new Date(item.timestamp).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</p>
                        <p className="text-[10px] text-slate-300 font-bold uppercase tracking-tighter">{new Date(item.timestamp).toLocaleDateString('ru-RU')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'resume' && (
            <section className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h1 className="text-3xl font-black text-slate-900 mb-2">Моё резюме</h1>
                  <p className="text-slate-500 font-medium">Заполните данные, чтобы мы могли лучше подбирать вакансии</p>
                </div>
                {!isEditingResume ? (
                  <div className="flex gap-2">
                    <button 
                      onClick={handleSyncResume}
                      disabled={syncResumeMutation.isPending}
                      className="flex items-center gap-2 text-primary hover:bg-primary/5 px-4 py-2 rounded-xl border border-primary/20 transition-all text-sm font-black uppercase tracking-widest shadow-sm"
                      title="Загрузить резюме из HH.ru"
                    >
                      {syncResumeMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4 stroke-[2.5px]" />}
                      <span className="hidden sm:inline">Синхронизировать</span>
                    </button>
                    <button 
                      onClick={() => setIsEditingResume(true)}
                      className="flex items-center gap-2 text-slate-600 hover:bg-slate-100 px-4 py-2 rounded-xl border border-slate-200 transition-all text-sm font-black uppercase tracking-widest shadow-sm"
                    >
                      <Settings className="w-4 h-4 stroke-[2.5px]" />
                      <span>Изменить</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setIsEditingResume(false)}
                      className="px-6 py-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-all font-black uppercase tracking-widest text-xs"
                    >
                      Отмена
                    </button>
                    <button 
                      onClick={handleSaveResume}
                      disabled={updateResumeMutation.isPending}
                      className="flex items-center gap-2 bg-primary text-white px-6 py-2 rounded-xl hover:bg-primary-dark shadow-lg shadow-primary/20 transition-all disabled:opacity-50 font-black uppercase tracking-widest text-xs"
                    >
                      {updateResumeMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      <span>Сохранить</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Желаемая должность</label>
                    {isEditingResume ? (
                      <input 
                        type="text"
                        className="w-full p-4 rounded-2xl border-2 border-slate-100 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-lg font-bold"
                        placeholder="Напр: Frontend разработчик"
                        value={resumeForm.position}
                        onChange={(e) => setResumeForm(prev => ({ ...prev, position: e.target.value }))}
                      />
                    ) : (
                      <p className="text-slate-900 bg-slate-50 p-4 rounded-2xl min-h-[60px] flex items-center font-black text-xl">{user.resume?.position || 'Не указана'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Желаемая зарплата (₽)</label>
                    {isEditingResume ? (
                      <input 
                        type="number"
                        className="w-full p-4 rounded-2xl border-2 border-slate-100 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-lg font-bold"
                        placeholder="От..."
                        value={resumeForm.salary}
                        onChange={(e) => setResumeForm(prev => ({ ...prev, salary: Number(e.target.value) || '' }))}
                      />
                    ) : (
                      <p className="text-slate-900 bg-slate-50 p-4 rounded-2xl min-h-[60px] flex items-center font-black text-xl text-green-600">
                        {user.resume?.salary ? `${user.resume.salary.toLocaleString()} ₽` : 'Не указана'}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Опыт работы</label>
                    {isEditingResume ? (
                      <select 
                        className="w-full p-4 rounded-2xl border-2 border-slate-100 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-lg font-bold appearance-none bg-white"
                        value={resumeForm.experience}
                        onChange={(e) => setResumeForm(prev => ({ ...prev, experience: e.target.value }))}
                      >
                        <option value="">Не выбрано</option>
                        {dictData?.dictionaries?.experience?.map((exp) => (
                          <option key={exp.id} value={exp.id}>{exp.name}</option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-slate-900 bg-slate-50 p-4 rounded-2xl min-h-[60px] flex items-center font-bold">{dictData?.dictionaries?.experience?.find((e) => e.id === user.resume?.experience)?.name || 'Не указан'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Город / Регион</label>
                    {isEditingResume ? (
                      <select 
                        className="w-full p-4 rounded-2xl border-2 border-slate-100 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-lg font-bold appearance-none bg-white"
                        value={resumeForm.area}
                        onChange={(e) => setResumeForm(prev => ({ ...prev, area: e.target.value }))}
                      >
                        <option value="">Не выбрано</option>
                        {dictData?.areas?.map((area) => (
                          <option key={area.id} value={area.id}>{area.name}</option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-slate-900 bg-slate-50 p-4 rounded-2xl min-h-[60px] flex items-center font-bold">{dictData?.areas?.find((a) => a.id === user.resume?.area)?.name || 'Не указан'}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Ключевые навыки</label>
                  <div className="space-y-6">
                    {isEditingResume && (
                      <form onSubmit={handleAddSkill} className="flex gap-3">
                        <input 
                          type="text"
                          className="flex-grow p-4 rounded-2xl border-2 border-slate-100 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-lg font-bold"
                          placeholder="Добавьте навык (напр: React, Node.js...)"
                          value={newSkill}
                          onChange={(e) => setNewSkill(e.target.value)}
                        />
                        <button 
                          type="submit"
                          className="bg-slate-100 p-4 rounded-2xl hover:bg-slate-200 transition-all text-slate-600"
                        >
                          <Plus className="w-8 h-8" />
                        </button>
                      </form>
                    )}
                    <div className="flex flex-wrap gap-3">
                      {(isEditingResume ? resumeForm.skills : (user.resume?.skills || [])).map(skill => (
                        <span 
                          key={skill}
                          className="flex items-center gap-3 bg-primary/10 text-primary px-5 py-2.5 rounded-2xl text-base font-black border border-primary/10"
                        >
                          <span>{skill}</span>
                          {isEditingResume && (
                            <button 
                              onClick={() => handleRemoveSkill(skill)}
                              className="hover:text-primary-dark transition-colors"
                            >
                              <X className="w-4 h-4 stroke-[3px]" />
                            </button>
                          )}
                        </span>
                      ))}
                      {(!isEditingResume && (!user.resume?.skills || user.resume.skills.length === 0)) && (
                        <p className="text-slate-400 italic font-medium">Навыки не указаны</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
