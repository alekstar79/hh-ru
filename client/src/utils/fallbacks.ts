import type { Area, Specialization, Industry } from '../types';

export const FALLBACK_DICTIONARIES = {
  experience: [
    { id: 'noExperience', name: 'Нет опыта' },
    { id: 'between1And3', name: 'От 1 года до 3 лет' },
    { id: 'between3And6', name: 'От 3 до 6 лет' },
    { id: 'moreThan6', name: 'Более 6 лет' },
  ],
  employment: [
    { id: 'full', name: 'Полная занятость' },
    { id: 'part', name: 'Частичная занятость' },
    { id: 'project', name: 'Проектная работа' },
    { id: 'volunteer', name: 'Волонтерство' },
    { id: 'probation', name: 'Стажировка' },
  ],
  schedule: [
    { id: 'fullDay', name: 'Полный день' },
    { id: 'shift', name: 'Сменный график' },
    { id: 'flexible', name: 'Гибкий график' },
    { id: 'remote', name: 'Удаленная работа' },
    { id: 'flyInFlyOut', name: 'Вахтовый метод' },
  ],
  education_level: [
    { id: 'not_required_or_not_specified', name: 'Не требуется или не указано' },
    { id: 'higher', name: 'Высшее' },
    { id: 'special_secondary', name: 'Среднее профессиональное' },
  ],
  working_time_intervals: [
    { id: 'from_4_to_6_hours_in_a_day', name: 'От 4 до 6 часов в день' },
    { id: 'from_10_to_12_hours_in_a_day', name: 'От 10 до 12 часов в день' },
  ],
  working_time_modes: [
    { id: 'start_after_sixteen', name: 'Можно с 16 лет' },
    { id: 'start_after_fourteen', name: 'Можно с 14 лет' },
  ]
};

export const FALLBACK_AREAS: Area[] = [
  { id: '1', name: 'Москва', areas: [] },
  { id: '2', name: 'Санкт-Петербург', areas: [] },
  { id: '3', name: 'Екатеринбург', areas: [] },
  { id: '4', name: 'Новосибирск', areas: [] },
  { id: '88', name: 'Казань', areas: [] },
  { id: '113', name: 'Россия', areas: [] },
  { id: '5', name: 'Тбилиси', areas: [] },
];

export const FALLBACK_SPECIALIZATIONS: Specialization[] = [
  {
    id: '1', name: 'Информационные технологии', roles: [
      { id: '1.221', name: 'Программист, разработчик' },
      { id: '1.475', name: 'Системный администратор' },
      { id: '1.395', name: 'Тестировщик' },
      { id: '1.161', name: 'Менеджер проектов' },
      { id: '1.117', name: 'Аналитик' },
      { id: '1.272', name: 'Дизайнер, художник' },
    ]
  },
  {
    id: '2', name: 'Продажи', roles: [
      { id: '2.189', name: 'Менеджер по продажам' },
      { id: '2.243', name: 'Продавец-консультант' },
      { id: '2.147', name: 'Торговый представитель' },
    ]
  },
  {
    id: '3', name: 'Маркетинг, реклама, PR', roles: [
      { id: '3.189', name: 'Маркетолог' },
      { id: '3.42', name: 'SMM-менеджер' },
      { id: '3.134', name: 'PR-менеджер' },
    ]
  },
];

export const FALLBACK_INDUSTRIES: Industry[] = [
  { id: '7', name: 'Информационные технологии, системная интеграция, интернет', industries: [] },
  { id: '5', name: 'Розничная торговля', industries: [] },
  { id: '11', name: 'Финансовый сектор', industries: [] },
  { id: '1', name: 'Сельское хозяйство', industries: [] },
  { id: '2', name: 'Добывающая отрасль', industries: [] },
  { id: '3', name: 'Энергетика', industries: [] },
];
