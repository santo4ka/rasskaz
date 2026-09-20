export interface Paragraph {
  id: string;
  text: string;
  mood?: string;
  approxStartTime?: number; // in seconds for karaoke/reading sync
}

export interface StoryData {
  cycle: string;
  title: string;
  episode: string;
  paragraphs: Paragraph[];
}

export type VoiceOption = 'Charon' | 'Fenrir' | 'Puck';

export interface AmbientTrack {
  id: string;
  name: string;
  icon: string;
  description: string;
}
