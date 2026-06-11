import type { CharacterFilters, CharacterGender, CharacterStatus } from '@/types/rickAndMorty';

export interface SelectOption<T> {
   value: T;
   label: string;
}

// Возможные значения из API Rick & Morty. Виды (species) сюда не входят —
// они динамические и собираются из данных (см. fetchSpecies).
export const CHARACTER_STATUSES = ['Alive', 'Dead', 'unknown'] as const satisfies readonly CharacterStatus[];
export const CHARACTER_GENDERS = [
   'Male',
   'Female',
   'Genderless',
   'unknown',
] as const satisfies readonly CharacterGender[];

// Человекочитаемые подписи — один источник для бейджа, деталей и фильтров.
export const STATUS_LABELS: Record<CharacterStatus, string> = {
   Alive: 'Жив',
   Dead: 'Мёртв',
   unknown: 'Неизвестно',
};

export const GENDER_LABELS: Record<CharacterGender, string> = {
   Male: 'Мужской',
   Female: 'Женский',
   Genderless: 'Бесполый',
   unknown: 'Неизвестно',
};

// Опции выпадашек фильтра: «любой» + значения с подписями.
export const STATUS_FILTER_OPTIONS: SelectOption<CharacterFilters['status']>[] = [
   { value: '', label: 'Любой статус' },
   ...CHARACTER_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] })),
];

export const GENDER_FILTER_OPTIONS: SelectOption<CharacterFilters['gender']>[] = [
   { value: '', label: 'Любой пол' },
   ...CHARACTER_GENDERS.map((value) => ({ value, label: GENDER_LABELS[value] })),
];
