'use client';

import React from 'react';
import { Sun, Moon, Trash2, Volume2, VolumeX } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

interface HeaderProps {
  readonly onClear: () => void;
  readonly isSpeaking: boolean;
  readonly onCancelSpeech: () => void;
  readonly ttsSupported: boolean;
}

export default function Header(props: Readonly<HeaderProps>) {
  const { onClear, isSpeaking, onCancelSpeech, ttsSupported } = props;
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="header" role="banner">
      <div className="header-brand">
        <div className="header-avatar max-w-xl" aria-hidden="true">JD</div>
        <div>
          <div className="header-title">Jaggu-Dada</div>
          <div className="header-subtitle">
            <span className="status-dot" aria-hidden="true" />
            AI Portfolio Assistant · Ashutosh Tripathi
          </div>
        </div>
      </div>

      <div className="header-actions" role="toolbar" aria-label="Assistant controls">
        {ttsSupported && (
          <button
            id="tts-toggle-btn"
            className={`icon-btn ${isSpeaking ? 'active danger' : ''}`}
            onClick={onCancelSpeech}
            aria-label={isSpeaking ? 'Stop speaking' : 'Text-to-speech idle'}
            title={isSpeaking ? 'Stop speaking' : 'Text-to-speech idle'}
            disabled={!isSpeaking}
          >
            {isSpeaking ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
        )}

        <button
          id="clear-chat-btn"
          className="icon-btn"
          onClick={onClear}
          aria-label="Clear conversation"
          title="Clear conversation"
        >
          <Trash2 size={15} />
        </button>

        <button
          id="theme-toggle-btn"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </header>
  );
}
