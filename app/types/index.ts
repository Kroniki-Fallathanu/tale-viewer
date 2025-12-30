export interface Tale {
  uuid: string;
  title: string;
  filename: string | null;
  currentStatus: string;
  isExported?: boolean;
}

export interface TaleData {
  tale: {
    title: string;
    type: string;
    status: string;
    currentStatus: string;
    taleDate?: string;
    description?: string;
    tags?: Tag[];
    taleGameMasters?: GameMaster[];
    taleSummary?: string;
  };
  taleMembers?: TaleMember[];
  talePosts?: Post[];
  characterTaleHistories?: CharacterTaleHistory[];
  taleOffTops?: OffTop[];
}

export interface CharacterTaleHistory {
  id: number;
  description: string;
  character: Character;
  influencePoints?: number;
  taleChallenge?: {
    name: string;
    modificator?: number;
  };
  taleDate?: string;
  createdAt: string;
}

export interface OffTop {
  id: number;
  description: string;
  character: Character;
  characterNote?: {
    avatar?: {
      url: string;
    };
  };
  createdAt: string;
}

export interface Tag {
  id: number;
  name: string;
  triggerWarning: boolean;
}

export interface GameMaster {
  id: number;
  username: string;
  fakeId: string;
}

export interface TaleMember {
  id: number;
  character: Character;
  characterNote?: {
    avatar?: {
      url: string;
    };
  };
}

export interface Character {
  id: number;
  name: string;
  familyName?: string;
  avatar?: {
    url: string;
  };
}

export interface Post {
  id: number;
  description: string;
  content?: string;
  createdAt: string;
  character?: Character;
  characterNote?: {
    avatar?: {
      url: string;
    };
  };
  taleDices?: TaleDice[];
}

export interface TaleDice {
  id: number;
  message: string | any;
}

export interface IndexData {
  exportDate: string;
  tales: Array<{
    uuid: string;
    title: string;
    currentStatus: string;
    filename: string | null;
    isExported?: boolean;
  }>;
  allTags?: Tag[];
  allGameMasters?: GameMaster[];
}

