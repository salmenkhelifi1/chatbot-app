'use client';

import React, { useEffect, useRef } from 'react';
import { Menu, Settings } from 'lucide-react';
import { Chat, Message } from '@/types';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import Button from '@/components/ui/Button';

interface ChatWindowProps {
  currentChat: Chat | null;
  messages: Message[];
  isTyping: boolean;
  onSendMessage: (message: string) => void;
  onToggleSidebar: () => void;
  onSettings: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  currentChat,
  messages,
  isTyping,
  onSendMessage,
  onToggleSidebar,
  onSettings,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const welcomeMessage = {
    id: 'welcome',
    content: 'Hello! I\'m your AI assistant. How can I help you today?',
    sender: 'bot' as const,
    timestamp: new Date(),
    chatId: 'welcome',
  };

  const displayMessages = messages.length === 0 ? [welcomeMessage] : messages;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center space-x-3">
          <Button
            onClick={onToggleSidebar}
            variant="ghost"
            size="sm"
            className="lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          <div>
            <h1 className="text-lg font-semibold text-gray-900">
              {currentChat?.title || 'New Chat'}
            </h1>
            <p className="text-sm text-gray-500">
              AI Assistant • Online
            </p>
          </div>
        </div>

        <Button
          onClick={onSettings}
          variant="ghost"
          size="sm"
          className="text-gray-500 hover:text-gray-700"
        >
          <Settings className="h-5 w-5" />
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-4 space-y-6">
          {displayMessages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          
          {isTyping && (
            <MessageBubble
              message={{
                id: 'typing',
                content: '',
                sender: 'bot',
                timestamp: new Date(),
                chatId: currentChat?.id || '',
              }}
              isTyping={true}
            />
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Empty state */}
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <svg
                className="w-8 h-8 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Start a conversation
            </h3>
            <p className="text-gray-500 max-w-md">
              Ask me anything! I'm here to help with questions, provide information, or just have a friendly chat.
            </p>
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput
        onSendMessage={onSendMessage}
        disabled={isTyping}
        placeholder="Type your message here..."
      />
    </div>
  );
};

export default ChatWindow;
