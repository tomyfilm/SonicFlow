
export type NodeType = 'ANALYSIS' | 'ELEMENT' | 'PROMPT_SYNTHESIS' | 'STYLES' | 'LYRICS';

export interface Position {
  x: number;
  y: number;
}

export interface Viewport {
  x: number;
  y: number;
  zoom: number;
}

export interface NodeData {
  label: string;
  value?: string;
  category?: string; // e.g., 'genre', 'rhythm'
  options?: Array<{ value: string; label: string; zh: string }>;
  
  // Specific to Analysis Node
  songMetadata?: {
    title: string; // New: Song Title
    album: string;
    year: string;
    artist: string;
    lyricist: string;
    composer: string;
    coverColor?: string;
  };
  isLoading?: boolean;

  // Specific to Synthesis Node
  connectedInputs?: Record<string, string>; // { "Genre": "Rock", "Tempo": "Fast" }
  userKeywords?: string;
  selectedLanguage?: string;
  imageData?: string; // Base64 string

  // Specific to Styles/Lyrics Nodes
  textContent?: string;
  targetModel?: string; // For Styles (Suno, Udio, etc.)
  lyricsAdjustment?: string; // For Lyrics refinement
}

export interface Node {
  id: string;
  type: NodeType;
  position: Position;
  data: NodeData;
  selected?: boolean; // New: Selection state
  locked?: boolean;   // New: Lock state
}

export interface Edge {
  id: string;
  source: string;
  target: string;
}

export interface DragState {
  isDragging: boolean;
  // Store initial positions of ALL selected nodes to prevent drift during group drag
  initialPositions: Record<string, Position>; 
  startMousePosition: { x: number; y: number };
}

export interface ConnectionDragState {
  isDragging: boolean;
  sourceNodeId: string | null;
  startPoint: Position;
  currentPoint: Position;
}

export interface AnalysisResult {
  metadata: {
    title: string;
    album: string;
    year: string;
    artist: string;
    lyricist: string;
    composer: string;
  };
  elements: {
    region: string; // Origin/Region
    emotionalProfile: string; // New: Emotional Progression/Profile
    genre: string;
    rhythm: string;
    melody: string;
    harmony: string;
    tempo: string;
    dynamics: string;
    form: string;
    texture: string;
    tonality: string;
    era: string;       
    vocalStyle: string;
    lyricalStyle: string;
  };
}

export interface CreativeResult {
  stylesPrompt: string;
  lyrics: string;
}
