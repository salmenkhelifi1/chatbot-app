'use client';

import { useState, useEffect, useCallback } from 'react';
import { Chat, Message, ChatState, User } from '@/types';
import { storageService } from '@/lib/storage';
import { apiService } from '@/lib/api';
import { generateId } from '@/lib/utils';

export const useChat = (user: User | null) => {
  const [chatState, setChatState] = useState<ChatState>({
    chats: [],
    currentChat: null,
    isLoading: false,
    isTyping: false,
  });

  // Load chats from storage on mount
  useEffect(() => {
    if (user) {
      const chats = storageService.getChats().filter(chat => chat.userId === user.id);
      const currentChatId = storageService.getCurrentChatId();
      const currentChat = chats.find(chat => chat.id === currentChatId) || null;
      
      setChatState(prev => ({
        ...prev,
        chats,
        currentChat,
      }));
    }
  }, [user]);

  // Save chats to storage whenever they change
  useEffect(() => {
    if (user && chatState.chats.length > 0) {
      storageService.saveChats(chatState.chats);
    }
  }, [chatState.chats, user]);

  // Save current chat ID whenever it changes
  useEffect(() => {
    storageService.saveCurrentChatId(chatState.currentChat?.id || null);
  }, [chatState.currentChat]);

  const createNewChat = useCallback((title?: string): Chat => {
    if (!user) throw new Error('User must be authenticated to create a chat');
    
    const newChat: Chat = {
      id: generateId(),
      title: title || 'New Chat',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: user.id,
    };
    
    setChatState(prev => ({
      ...prev,
      chats: [newChat, ...prev.chats],
      currentChat: newChat,
    }));
    
    return newChat;
  }, [user]);

  const selectChat = useCallback((chat: Chat) => {
    setChatState(prev => ({
      ...prev,
      currentChat: chat,
    }));
  }, []);

  const addMessage = useCallback((chatId: string, message: Message) => {
    setChatState(prev => {
      const updatedChats = prev.chats.map(chat => {
        if (chat.id === chatId) {
          const updatedChat = {
            ...chat,
            messages: [...chat.messages, message],
            updatedAt: new Date(),
          };
          
          // Update title if it's the first user message
          if (chat.messages.length === 0 && message.sender === 'user') {
            updatedChat.title = message.content.slice(0, 50) + (message.content.length > 50 ? '...' : '');
          }
          
          return updatedChat;
        }
        return chat;
      });
      
      const currentChat = prev.currentChat?.id === chatId 
        ? updatedChats.find(chat => chat.id === chatId) || prev.currentChat
        : prev.currentChat;
      
      return {
        ...prev,
        chats: updatedChats,
        currentChat,
      };
    });
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!user) throw new Error('User must be authenticated to send messages');
    
    let currentChat = chatState.currentChat;
    
    // Create new chat if none exists
    if (!currentChat) {
      currentChat = createNewChat();
    }
    
    // Add user message
    const userMessage: Message = {
      id: generateId(),
      content,
      sender: 'user',
      timestamp: new Date(),
      chatId: currentChat.id,
    };
    
    addMessage(currentChat.id, userMessage);
    
    // Set typing indicator
    setChatState(prev => ({ ...prev, isTyping: true }));
    
    try {
      // Send to n8n webhook
      const response = await apiService.sendMessage(content, user.id, currentChat.id);
      
      // Add bot response
      const botMessage: Message = {
        id: generateId(),
        content: response.response,
        sender: 'bot',
        timestamp: new Date(),
        chatId: currentChat.id,
      };
      
      addMessage(currentChat.id, botMessage);
    } catch (error) {
      console.error('Error sending message:', error);
      
      // Add error message
      const errorMessage: Message = {
        id: generateId(),
        content: 'Sorry, I encountered an error while processing your message. Please try again.',
        sender: 'bot',
        timestamp: new Date(),
        chatId: currentChat.id,
      };
      
      addMessage(currentChat.id, errorMessage);
    } finally {
      setChatState(prev => ({ ...prev, isTyping: false }));
    }
  }, [user, chatState.currentChat, createNewChat, addMessage]);

  const deleteChat = useCallback((chatId: string) => {
    setChatState(prev => {
      const updatedChats = prev.chats.filter(chat => chat.id !== chatId);
      const currentChat = prev.currentChat?.id === chatId ? null : prev.currentChat;
      
      return {
        ...prev,
        chats: updatedChats,
        currentChat,
      };
    });
  }, []);

  const clearAllChats = useCallback(() => {
    setChatState(prev => ({
      ...prev,
      chats: [],
      currentChat: null,
    }));
    
    if (user) {
      storageService.saveChats([]);
      storageService.saveCurrentChatId(null);
    }
  }, [user]);

  const renameChat = useCallback((chatId: string, newTitle: string) => {
    setChatState(prev => {
      const updatedChats = prev.chats.map(chat =>
        chat.id === chatId ? { ...chat, title: newTitle, updatedAt: new Date() } : chat
      );
      
      const currentChat = prev.currentChat?.id === chatId
        ? updatedChats.find(chat => chat.id === chatId) || prev.currentChat
        : prev.currentChat;
      
      return {
        ...prev,
        chats: updatedChats,
        currentChat,
      };
    });
  }, []);

  return {
    ...chatState,
    createNewChat,
    selectChat,
    sendMessage,
    deleteChat,
    clearAllChats,
    renameChat,
    messages: chatState.currentChat?.messages || [],
  };
};
