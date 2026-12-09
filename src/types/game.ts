export type ContinentName =
  | 'Asia'
  | 'Europe'
  | 'Africa'
  | 'North America'
  | 'South America'
  | 'Australia and Oceania'
  | 'Antarctica';

export type DifficultyTier = 1 | 2 | 3 | 4 | 5;

export interface DifficultyLevelInfo {
  tier: DifficultyTier;
  name: string;
  subtitle: string;
  unlockPoints: number;
  badgeColor: string;
  description: string;
}

export interface CountryData {
  numericId: string; // Matches world-atlas/countries-110m.json feature.id
  iso2: string; // Lowercase ISO 3166-1 alpha-2 for flag-icons
  name: string;
  capital: string;
  continent: ContinentName;
  coords: [number, number]; // [longitude, latitude]
  tier: DifficultyTier;
  inMap: boolean; // True if polygon exists cleanly in 110m map
  fact: string;
}

export interface ContinentInfo {
  id: ContinentName;
  name: string;
  coords: [number, number]; // [lon, lat] focus point on 3D globe
  cameraDistance: number;
  color: string;
  highlightColor: string;
  countriesCount: number;
  areaSqKm: string;
  keyFact: string;
  landmarks: string[];
}

export type CategoryId =
  | 'countries'
  | 'capitals'
  | 'flags'
  | 'borders-neighbors'
  | 'area-population'
  | 'continents-oceans'
  | 'highest-mountains'
  | 'rivers-lakes'
  | 'deserts-plains-plateaus'
  | 'volcanoes-earthquakes'
  | 'climate-zones'
  | 'vegetation-biomes'
  | 'wildlife-biodiversity'
  | 'natural-disasters'
  | 'population-cities'
  | 'economic-centers'
  | 'natural-resources'
  | 'agriculture-industry'
  | 'coordinates-latlon'
  | 'timezones-scale';

export interface CategoryInfo {
  id: CategoryId;
  order: number;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  accentColor: string;
  group: 'siyosiy' | 'fizik' | 'ekologiya' | 'iqtisodiy' | 'xaritashunoslik';
}

export type QuestionFormat =
  | 'multiple-choice'
  | 'map-select'
  | 'flag-identify'
  | 'match-capital'
  | 'match-feature'
  | 'true-false'
  | 'image-identify'
  | 'drag-drop-map'
  | 'ordering'
  | 'reasoning';

export type GeoDiagramId =
  | 'volcano-cross-section'
  | 'subduction-trench'
  | 'divergent-rift'
  | 'orographic-rain'
  | 'climate-belts'
  | 'altitudinal-zonation'
  | 'lat-lon-grid'
  | 'river-delta'
  | 'tsunami-wave'
  | 'tropical-cyclone'
  | 'monsoon-winds'
  | 'taiga-biome'
  | 'savanna-biome'
  | 'coral-reef'
  | 'map-scale-bar'
  | 'timezone-meridians'
  | 'desert-dune'
  | 'glacier-moraine';

export type QuestionPayload =
  | {
      kind: 'choice';
      options: string[];
      correctIndex: number;
      flagIso2?: string;
      diagramId?: GeoDiagramId;
    }
  | {
      kind: 'true-false';
      correct: boolean;
    }
  | {
      kind: 'map-select';
      targetNumericId?: string;
      targetLabel: string;
      targetPoint?: { label: string; coords: [number, number] };
      hotspotPool?: { id: string; label: string; coords: [number, number] }[];
    }
  | {
      kind: 'match';
      leftHeader: string;
      rightHeader: string;
      pairs: {
        id: string;
        left: string;
        right: string;
        leftIso2?: string;
      }[];
    }
  | {
      kind: 'drag-drop-map';
      targets: {
        id: string;
        label: string;
        coords: [number, number];
      }[];
    }
  | {
      kind: 'ordering';
      directionLabel: string;
      items: {
        id: string;
        label: string;
        revealDetail: string;
      }[];
      correctOrderIds: string[];
    };

export interface QuestionItem {
  id: string;
  categoryId: CategoryId;
  format: QuestionFormat;
  difficulty: DifficultyTier;
  prompt: string;
  hint?: string;
  explanation: string;
  fact: string;
  dataSource?: string;
  coords?: [number, number];
  countryIso2?: string;
  diagramId?: GeoDiagramId;
  payload: QuestionPayload;
}

export type GameModeId =
  | 'menu'
  | 'find-country'
  | 'find-capital'
  | 'flag-quiz'
  | 'continent-challenge'
  | 'time-attack'
  | 'daily-challenge'
  | 'practice-category'
  | 'random-mode'
  | 'marathon'
  | 'olympiad'
  | 'exam'
  | 'progress';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  tierColor: string;
}

export interface ModeBestRecord {
  highScore: number;
  bestAccuracy: number;
  gamesPlayed: number;
  bestStars: number;
}

export interface CategoryStats {
  answered: number;
  correct: number;
}

export interface PlayerProgress {
  totalPoints: number;
  totalQuestionsAnswered: number;
  totalCorrect: number;
  bestStreak: number;
  discoveredCountryIds: string[];
  masteredContinents: ContinentName[];
  flagsIdentifiedCount: number;
  unlockedAchievements: string[];
  modeRecords: Record<string, ModeBestRecord>;
  categoryStats: Partial<Record<CategoryId, CategoryStats>>;
  dailyChallengeCompletedDates: string[];
  dailyStreak: number;
  selectedDifficulty: DifficultyTier;
  soundEnabled: boolean;
}

export interface RoundSummary {
  mode: GameModeId;
  score: number;
  correctCount: number;
  totalQuestions: number;
  maxCombo: number;
  hintsUsed: number;
  stars: number; // 0..3
  medal: 'Bronze' | 'Silver' | 'Gold' | 'Geo Master';
  newlyUnlockedAchievements: AchievementDef[];
  newlyUnlockedTier?: DifficultyLevelInfo | null;
}
