export type MessageRole = 'user' | 'assistant';

export interface ChatMessage {
  readonly id: string;
  readonly role: MessageRole;
  readonly content: string;
  readonly timestamp: Date;
}

export interface ChatRequest {
  readonly message: string;
  readonly history: ReadonlyArray<{ 
    readonly role: MessageRole; 
    readonly content: string; 
  }>;
}

export interface ChatResponse {
  readonly reply: string;
  readonly error?: string;
}
