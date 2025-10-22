'use client';

import { useState, useEffect } from 'react';

interface StreamingTextProps {
  content: string;
  isStreaming: boolean;
  className?: string;
}

export default function StreamingText({ content, isStreaming, className = '' }: StreamingTextProps) {
  const [displayedContent, setDisplayedContent] = useState('');

  useEffect(() => {
    setDisplayedContent(content);
  }, [content]);

  return (
    <div className={`${className} ${isStreaming ? 'streaming' : ''}`}>
      <div className="whitespace-pre-wrap">{displayedContent}</div>
      {isStreaming && (
        <span className="inline-block w-2 h-4 ml-1 bg-purple-600 dark:bg-purple-400 animate-pulse">
          |
        </span>
      )}
    </div>
  );
}
