export type MessageRole = 'user' | 'ai';

export type ResponseLength = 'short' | 'medium' | 'long';
export type Tone = 'formal' | 'friendly' | 'sarcastic';
export type Model = 'gpt-3.5' | 'gpt-4' | 'gpt-5';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  files?: AttachedFile[];
}

export interface AttachedFile {
  id: string;
  name: string;
  size: number;
}

export interface RequestOptions {
  length: ResponseLength;
  tone: Tone;
  model: Model;
  fileAttached: boolean;
}
