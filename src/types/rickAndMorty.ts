export type CharacterStatus = 'Alive' | 'Dead' | 'unknown';
export type CharacterGender = 'Female' | 'Male' | 'Genderless' | 'unknown';

export interface CharacterLocationRef {
   name: string;
   url: string;
}

export interface Character {
   id: number;
   name: string;
   status: CharacterStatus;
   species: string;
   type: string;
   gender: CharacterGender;
   origin: CharacterLocationRef;
   location: CharacterLocationRef;
   image: string;
   episode: string[];
   url: string;
   created: string;
}

export interface ApiInfo {
   count: number;
   pages: number;
   next: string | null;
   prev: string | null;
}

export interface Paginated<T> {
   info: ApiInfo;
   results: T[];
}

export interface Episode {
   id: number;
   name: string;
   air_date: string;
   episode: string;
   characters: string[];
   url: string;
   created: string;
}

export interface CharacterFilters {
   page: number;
   name: string;
   status: '' | CharacterStatus;
   gender: '' | CharacterGender;
   species: string;
}
