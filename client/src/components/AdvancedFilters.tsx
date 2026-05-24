import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import type { SearchFilters, DictionariesResponse, DictionaryItem } from '../types';
import { FALLBACK_DICTIONARIES, FALLBACK_AREAS, FALLBACK_SPECIALIZATIONS, FALLBACK_INDUSTRIES } from '../utils/fallbacks';
import { ChevronDown, ChevronUp, Loader2, Info, X } from 'lucide-react';

interface AdvancedFiltersProps {
  filters: SearchFilters;
  onChange: (key: keyof SearchFilters, value: string | boolean | string[] | undefined) => void;
  onReset: () => void;
}

const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({ filters, onChange, onReset }) => {
  const [isExpanded, setIsExpanded] = React.useState(true);

  const { data: dictData, isLoading: isLoadingDicts } = useQuery<DictionariesResponse>({
    queryKey: ['dictionaries'],
    queryFn: async () => {
      const response = await api.get('/vacancies/dictionaries');
      return response.data;
    },
    staleTime: 24 * 60 * 60 * 1000,
  });

  const flattenList = <T extends { id: string, name: string }>(items: T[], subKey: string): { id: string, name: string }[] => {
    const uniqueMap = new Map<string, { id: string, name: string }>();
    
    const process = (list: T[]) => {
      list.forEach(item => {
        if (!uniqueMap.has(item.id)) {
          uniqueMap.set(item.id, { id: item.id, name: item.name });
        }
        const children = (item as Record<string, unknown>)[subKey];
        if (Array.isArray(children) && children.length > 0) {
          process(children as T[]);
        }
      });
    };
    
    process(items);
    return Array.from(uniqueMap.values());
  };

  const effectiveDicts = React.useMemo(() => {
    const base = FALLBACK_DICTIONARIES;
    if (!dictData?.dictionaries) return base;
    
    // Merge dictionaries field by field to ensure all required fields are present
    return {
      experience: dictData.dictionaries.experience?.length ? dictData.dictionaries.experience : base.experience,
      employment: dictData.dictionaries.employment?.length ? dictData.dictionaries.employment : base.employment,
      schedule: dictData.dictionaries.schedule?.length ? dictData.dictionaries.schedule : base.schedule,
      education_level: dictData.dictionaries.education_level?.length ? dictData.dictionaries.education_level : base.education_level,
      working_time_intervals: dictData.dictionaries.working_time_intervals?.length ? dictData.dictionaries.working_time_intervals : base.working_time_intervals,
      working_time_modes: dictData.dictionaries.working_time_modes?.length ? dictData.dictionaries.working_time_modes : base.working_time_modes,
    };
  }, [dictData?.dictionaries]);

  const effectiveAreas = dictData?.areas?.length ? dictData.areas : FALLBACK_AREAS;
  const effectiveSpecializations = dictData?.specializations?.length ? dictData.specializations : FALLBACK_SPECIALIZATIONS;
  const effectiveIndustries = dictData?.industries?.length ? dictData.industries : FALLBACK_INDUSTRIES;

  const areasList = React.useMemo(() => flattenList(effectiveAreas, 'areas').slice(0, 100), [effectiveAreas]);
  const specializationsList = React.useMemo(() => {
    // HH API changed /specializations to /professional_roles, which returns roles inside categories
    return flattenList(effectiveSpecializations, 'roles').slice(0, 50);
  }, [effectiveSpecializations]);
  const industriesList = React.useMemo(() => flattenList(effectiveIndustries, 'industries').slice(0, 50), [effectiveIndustries]);

  const toggleArrayFilter = (key: 'label' | 'search_field', value: string) => {
    const current = (filters[key] as string[]) || [];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    onChange(key, updated.length > 0 ? updated : undefined);
  };

  if (isLoadingDicts) {
    return (
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary mb-2" />
        <p className="text-xs text-gray-500">Загрузка фильтров...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div 
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h3 className="font-bold flex items-center gap-2 text-gray-800">
          <span>Фильтры</span>
        </h3>
        {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </div>

      {isExpanded && (
        <div className="p-4 pt-0 space-y-6 animate-in slide-in-from-top-2 duration-200 overflow-y-auto max-h-[calc(100vh-160px)] custom-scrollbar">
          
          {/* Keywords scope */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-3">Где искать ключевые слова</label>
            <div className="space-y-2">
              {[
                { id: 'name', name: 'В названии вакансии' },
                { id: 'company_name', name: 'В названии компании' },
                { id: 'description', name: 'В описании вакансии' },
              ].map(opt => (
                <label key={opt.id} className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                    checked={filters.search_field?.includes(opt.id) || false}
                    onChange={() => toggleArrayFilter('search_field', opt.id)}
                  />
                  <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">{opt.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Exclude Words */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Исключить слова</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Напр: менеджер, стажер..."
                className="w-full p-2.5 text-sm rounded-lg border border-gray-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                value={filters.exclude_words || ''}
                onChange={(e) => onChange('exclude_words', e.target.value)}
              />
              <div className="mt-1 flex items-center gap-1 text-[10px] text-gray-400">
                <Info className="w-3 h-3" />
                <span>Слова через запятую</span>
              </div>
            </div>
          </div>

          {/* Region */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Регион</label>
            <select 
              className="w-full p-2.5 text-sm rounded-lg border border-gray-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              value={filters.area || ''}
              onChange={(e) => onChange('area', e.target.value)}
            >
              <option value="">Любой регион</option>
              {areasList.map(area => (
                <option key={area.id} value={area.id}>{area.name}</option>
              ))}
            </select>
          </div>

          {/* Salary */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Уровень дохода</label>
            <div className="relative">
              <input
                type="number"
                placeholder="От..."
                className="w-full p-2.5 text-sm rounded-lg border border-gray-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all pl-8"
                value={filters.salary || ''}
                onChange={(e) => onChange('salary', e.target.value)}
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₽</span>
            </div>
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-primary focus:ring-primary"
                checked={filters.only_with_salary || false}
                onChange={(e) => onChange('only_with_salary', e.target.checked)}
              />
              <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">Указан доход</span>
            </label>
          </div>

          {/* Experience */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Опыт работы</label>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="radio"
                  name="experience"
                  className="border-gray-300 text-primary focus:ring-primary"
                  checked={!filters.experience}
                  onChange={() => onChange('experience', undefined)}
                />
                <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">Не имеет значения</span>
              </label>
              {(effectiveDicts.experience || []).map((opt: DictionaryItem) => (
                <label key={opt.id} className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="radio"
                    name="experience"
                    className="border-gray-300 text-primary focus:ring-primary"
                    checked={filters.experience === opt.id}
                    onChange={() => onChange('experience', opt.id)}
                  />
                  <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">{opt.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Specialization */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Специализация</label>
            <select 
              className="w-full p-2.5 text-sm rounded-lg border border-gray-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              value={filters.specialization || ''}
              onChange={(e) => onChange('specialization', e.target.value)}
            >
              <option value="">Все специализации</option>
              {specializationsList.map(spec => (
                <option key={spec.id} value={spec.id}>{spec.name}</option>
              ))}
            </select>
          </div>

          {/* Industry */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Отрасль компании</label>
            <select 
              className="w-full p-2.5 text-sm rounded-lg border border-gray-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              value={filters.industry || ''}
              onChange={(e) => onChange('industry', e.target.value)}
            >
              <option value="">Все отрасли</option>
              {industriesList.map(ind => (
                <option key={ind.id} value={ind.id}>{ind.name}</option>
              ))}
            </select>
          </div>

          {/* Education */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Образование</label>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="radio"
                  name="education"
                  className="border-gray-300 text-primary focus:ring-primary"
                  checked={!filters.education}
                  onChange={() => onChange('education', undefined)}
                />
                <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">Не требуется или не указано</span>
              </label>
              {(effectiveDicts.education_level || []).map((opt: DictionaryItem) => (
                <label key={opt.id} className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="radio"
                    name="education"
                    className="border-gray-300 text-primary focus:ring-primary"
                    checked={filters.education === opt.id}
                    onChange={() => onChange('education', opt.id)}
                  />
                  <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">{opt.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Employment */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Тип занятости</label>
            <div className="space-y-2">
              {(effectiveDicts.employment || []).map((opt: DictionaryItem) => (
                <label key={opt.id} className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                    checked={filters.employment === opt.id}
                    onChange={() => onChange('employment', filters.employment === opt.id ? undefined : opt.id)}
                  />
                  <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">{opt.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Schedule */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">График работы</label>
            <div className="space-y-2">
              {(effectiveDicts.schedule || []).map((opt: DictionaryItem) => (
                <label key={opt.id} className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                    checked={filters.schedule === opt.id}
                    onChange={() => onChange('schedule', filters.schedule === opt.id ? undefined : opt.id)}
                  />
                  <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">{opt.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Working hours */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Рабочие часы в день</label>
            <select 
              className="w-full p-2.5 text-sm rounded-lg border border-gray-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              value={filters.working_time || ''}
              onChange={(e) => onChange('working_time', e.target.value)}
            >
              <option value="">Любое время</option>
              {(effectiveDicts.working_time_intervals || []).map((opt: DictionaryItem) => (
                <option key={opt.id} value={opt.id}>{opt.name}</option>
              ))}
            </select>
          </div>

          {/* Shifts */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Смены</label>
            <div className="space-y-2">
              {(effectiveDicts.working_time_modes || []).map((opt: DictionaryItem) => (
                <label key={opt.id} className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                    checked={filters.working_days === opt.id}
                    onChange={() => onChange('working_days', filters.working_days === opt.id ? undefined : opt.id)}
                  />
                  <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">{opt.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Other parameters (labels) */}
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Другие параметры</label>
            <div className="space-y-2">
              {[
                { id: 'not_from_agency', name: 'Без вакансий от кадровых агентств' },
                { id: 'with_address', name: 'С адресом' },
                { id: 'accredited_it', name: 'От аккредитованных ИТ-компаний' },
                { id: 'accept_handicapped', name: 'Доступные людям с инвалидностью' },
                { id: 'accept_kids_14', name: 'Доступные с 14 лет' },
                { id: 'accept_kids_16', name: 'Доступные с 16 лет' },
                { id: 'low_performance', name: 'Меньше 10 откликов' },
              ].map(opt => (
                <label key={opt.id} className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                    checked={filters.label?.includes(opt.id) || false}
                    onChange={() => toggleArrayFilter('label', opt.id)}
                  />
                  <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">{opt.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100">
            <button
              onClick={onReset}
              className="w-full py-3 text-sm font-bold text-gray-500 hover:text-primary hover:bg-primary/5 rounded-xl border border-gray-200 hover:border-primary/20 transition-all flex items-center justify-center gap-2"
            >
              <X className="w-4 h-4" />
              <span>Сбросить все фильтры</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedFilters;
