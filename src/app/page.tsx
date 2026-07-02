'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Mic, MicOff, Info, AlertCircle, Volume2 } from 'lucide-react';
import Header from '@/components/Header';
import { useSpeech } from '@/hooks/useSpeech';
import type { ChatMessage, ChatResponse } from '@/types/chat';
import ReactMarkdown from 'react-markdown';

const SUGGESTIONS: ReadonlyArray<string> = [
  "What is Ashutosh's primary stack?",
  "Tell me about the AI Personal Assistant project.",
  "What are his technical skills in frontend?",
  "Where is he currently located?",
  "What are his learning goals for this year?"
];

export default function Home() {
  const [messages, setMessages] = useState<ReadonlyArray<ChatMessage>>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  
  const { 
    isListening, 
    transcript, 
    startListening, 
    stopListening, 
    speak, 
    cancelSpeech, 
    isSpeaking,
    supported 
  } = useSpeech();

  // Auto-scroll logic
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Sync transcript to input
  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  const handleSend = useCallback(async (text: string = input) => {
    const trimmedInput = text.trim();
    if (!trimmedInput || isLoading) return;

    setError(null);
    setInput('');
    
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: trimmedInput,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmedInput,
          history: messages.map(m => ({ role: m.role, content: m.content })),
        }),
      });

      const data: ChatResponse = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.reply,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to connect to Jaggu-Dada.';
      setError(message);
      // Remove the failed user message so retry doesn't duplicate it in the UI
      // Wait, if we keep the user message visible as requested, we don't remove it.
      // The retry will just send the same text. But handleSend appends a NEW user message!
      // So if we retry, we should remove the last user message first.
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }, [input, isLoading, messages]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
    cancelSpeech();
  }, [cancelSpeech]);

  return (
    <div className="flex justify-center w-full min-h-screen bg-bg-secondary">
      <div className="app-shell w-full relative shadow-2xl overflow-hidden border-x border-border-color">
        <main className="chat-container w-full h-full">
        <Header 
          onClear={clearChat} 
          isSpeaking={isSpeaking} 
          onCancelSpeech={cancelSpeech}
          ttsSupported={supported.tts}
        />

        <div className="messages-area" ref={scrollRef}>
          {messages.length === 0 ? (
            <div className="welcome-screen">
              <div className="welcome-avatar">JD</div>
              <h1 className="welcome-title">I am Jaggu-Dada</h1>
              <p className="welcome-subtitle">
                The formal digital representative for Ashutosh Tripathi. 
                I can provide precise details regarding his technical skills, 
                experience, and ongoing projects.
              </p>
              
              <div className="quick-suggestions">
                {SUGGESTIONS.map((s) => (
                  <button 
                    key={s} 
                    className="suggestion-chip"
                    onClick={() => handleSend(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <div key={msg.id} className={`message-row ${msg.role}`}>
                  <div className={`message-avatar ${msg.role}`}>
                    {msg.role === 'assistant' ? 'JD' : 'U'}
                  </div>
                  <div className="flex flex-col">
                    <div className={`bubble ${msg.role} prose-p:my-1 prose-ul:my-1 prose-ul:pl-4 prose-ul:list-disc`}>
                      {msg.role === 'assistant' ? (
                        <ReactMarkdown>
                          {msg.content}
                        </ReactMarkdown>
                      ) : (
                        msg.content
                      )}
                    </div>
                    <div className="bubble-meta flex items-center justify-end gap-2 mt-1">
                      <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {supported.tts && (
                        <button 
                          onClick={() => speak(msg.content)} 
                          className="hover:text-blue-500 transition-colors" 
                          title="Read aloud"
                          aria-label="Read message aloud"
                        >
                           <Volume2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="message-row assistant">
                  <div className="message-avatar bot">JD</div>
                  <div className="bubble bot">
                    <div className="typing-indicator">
                      <div className="typing-dot" />
                      <div className="typing-dot" />
                      <div className="typing-dot" />
                    </div>
                  </div>
                </div>
              )}
              {error && (
                <div className="message-row assistant">
                  <div className="message-avatar bot !bg-orange-100 !text-orange-600 dark:!bg-orange-900/30 dark:!text-orange-400">!</div>
                  <div className="flex flex-col gap-2 max-w-[80%]">
                    <div className="bg-orange-50/80 border border-orange-200/60 dark:bg-orange-950/20 dark:border-orange-900/50 px-4 py-3 rounded-2xl rounded-bl-sm text-sm shadow-sm">
                      <div className="flex items-center gap-2 mb-1 font-medium text-orange-800 dark:text-orange-400">
                        <AlertCircle size={15} />
                        {(error.includes('429') || error.includes('TooManyRequests')) ? 'Rate Limit Reached' : 'AI is busy right now'}
                      </div>
                      <p className="text-orange-700/80 dark:text-orange-500/80 mb-3 text-xs leading-relaxed">
                        {(error.includes('429') || error.includes('TooManyRequests')) 
                          ? "You've sent too many requests in a short time. Please wait a minute or two before trying again."
                          : "The assistant is currently experiencing high demand or a temporary connection issue."}
                      </p>
                      <button 
                        onClick={() => {
                          // Remove the last message from UI before retrying to prevent duplicates
                          const lastMsg = messages[messages.length - 1];
                          setMessages(prev => prev.slice(0, -1));
                          handleSend(lastMsg?.content);
                        }}
                        className="text-xs font-medium bg-white hover:bg-orange-100 border border-orange-200 dark:bg-orange-900/40 dark:border-orange-800 dark:hover:bg-orange-900/60 text-orange-700 dark:text-orange-300 px-4 py-1.5 rounded-full transition-colors cursor-pointer"
                      >
                        Try Again
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="input-area">
          <div className="input-wrapper">
            <textarea
              ref={inputRef}
              className="chat-input"
              placeholder="Inquire about Ashutosh's profile..."
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            
            <div className="flex items-center gap-1">
              {supported.stt && (
                <button
                  type="button"
                  className={`icon-btn ${isListening ? 'active danger' : ''}`}
                  onClick={isListening ? stopListening : startListening}
                  aria-label={isListening ? "Stop listening" : "Start voice input"}
                >
                  {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
              )}
              
              <button
                type="button"
                className="send-btn"
                disabled={!input.trim() || isLoading}
                onClick={() => handleSend()}
                aria-label="Send message"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
          
          <div className="input-footer">
            {/* <div className="flex items-center gap-2">
              <Info size={12} />
              <span>Grounded in structured JSON data</span>
            </div> */}
            {isListening && (
              <div className="listening-badge" aria-live="polite">
                <div className="waveform">
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                </div>
                <span>Listening...</span>
              </div>
            )}
            {isSpeaking && <span className="speaking-badge" aria-live="polite">Speaking...</span>}
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}
