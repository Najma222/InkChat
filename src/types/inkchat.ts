export type GenreMode = "fiction" | "non-fiction" | "textbook" | "history" | "article";
export type VibeMode = "editorial" | "chaotic";
export type LanguageCode = "en-IN" | "hi-IN" | "kn-IN" | "ta-IN";

export const ARCHETYPES = [
  "scribble-thinker",
  "crown-blob",
  "detective-specs",
  "lightning-twist",
  "skeptical-cat",
  "trophy-mic",
  "book-buddy",
  "brain-flex",
  "chai-glass",
  "auto-rickshaw",
  "plot-ghost",
  "bright-bulb",
  "owl-scholar",
  "samosa-snack",
  "rocket-idea",
  "alarm-clock",
  "heart-reader",
  "pencil-pal",
] as const;
export type StickerArchetype = (typeof ARCHETYPES)[number];

export const EXPRESSIONS = ["shocked", "smug", "panicked", "genius", "dramatic", "laughing", "sleepy", "lovestruck"] as const;
export type StickerExpression = (typeof EXPRESSIONS)[number];

export const ACCENTS = ["#FFE066", "#FF6B6B", "#4ECDC4", "#A78BFA"] as const;

export interface Character {
  id: string;
  name: string;
  role: string;
  avatarBg: string;
  avatar: StickerArchetype;
  /** Bulbul speaker used when this character is read aloud. */
  speaker: string;
}

export interface DoodleStickerData {
  id: string;
  archetype: StickerArchetype;
  expression: StickerExpression;
  caption: string;
  accentColor: string;
  tilt: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  sticker?: DoodleStickerData;
  /** Set on follow-up messages, which are written directly in the reader's language. */
  lang?: LanguageCode;
}

export interface QuizItem {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface InkChatSession {
  title: string;
  genreMode: GenreMode;
  characters: Character[];
  messages: ChatMessage[];
  takeaways: string[];
  quiz: QuizItem[];
}

/** The character who speaks for the person reading; shown on the right of the chat. */
export const READER_ID = "reader";
