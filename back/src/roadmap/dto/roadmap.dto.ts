export class RoadmapProblemDto {
  id: string;
  title: string;
  platform: string;
  difficulty: string;
  url: string;
  isCompleted: boolean;
}

export class RoadmapResourceDto {
  title: string;
  type: string;
  url: string;
}

export class RoadmapTopicDto {
  id: string;
  title: string;
  description: string;
  level: number;
  levelTitle: string;
  estimatedHours: number;
  problems: RoadmapProblemDto[];
  resources: RoadmapResourceDto[];
  progress: number;
  isCompleted: boolean;
  isUnlocked: boolean;
}

export class RoadmapLevelDto {
  level: number;
  title: string;
  description: string;
  emoji: string;
  topics: RoadmapTopicDto[];
}
