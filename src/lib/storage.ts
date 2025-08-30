import { User, Chat, Message } from '@/types';

const STORAGE_KEYS = {
  USER: 'chatbot_user',
  CHATS: 'chatbot_chats',
  CURRENT_CHAT: 'chatbot_current_chat',
} as const;

export class StorageService {
  private static instance: StorageService;

  private constructor() {}

  public static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  // User management
  saveUser(user: User): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    }
  }

  getUser(): User | null {
    if (typeof window === 'undefined') return null;
    
    const userData = localStorage.getItem(STORAGE_KEYS.USER);
    if (!userData) return null;
    
    try {
      return JSON.parse(userData);
    } catch (error) {
      console.error('Error parsing user data:', error);
      return null;
    }
  }

  removeUser(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  }

  // Chat management
  saveChats(chats: Chat[]): void {
    if (typeof window !== 'undefined') {
      const serializedChats = chats.map(chat => ({
        ...chat,
        createdAt: chat.createdAt.toISOString(),
        updatedAt: chat.updatedAt.toISOString(),
        messages: chat.messages.map(message => ({
          ...message,
          timestamp: message.timestamp.toISOString(),
        })),
      }));
      localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(serializedChats));
    }
  }

  getChats(): Chat[] {
    if (typeof window === 'undefined') return [];
    
    const chatsData = localStorage.getItem(STORAGE_KEYS.CHATS);
    if (!chatsData) return [];
    
    try {
      const parsedChats = JSON.parse(chatsData);
      return parsedChats.map((chat: any) => ({
        ...chat,
        createdAt: new Date(chat.createdAt),
        updatedAt: new Date(chat.updatedAt),
        messages: chat.messages.map((message: any) => ({
          ...message,
          timestamp: new Date(message.timestamp),
        })),
      }));
    } catch (error) {
      console.error('Error parsing chats data:', error);
      return [];
    }
  }

  saveCurrentChatId(chatId: string | null): void {
    if (typeof window !== 'undefined') {
      if (chatId) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_CHAT, chatId);
      } else {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_CHAT);
      }
    }
  }

  getCurrentChatId(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(STORAGE_KEYS.CURRENT_CHAT);
  }

  // Clear all data
  clearAll(): void {
    if (typeof window !== 'undefined') {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
    }
  }

  // Export data for backup
  exportData(): string {
    if (typeof window === 'undefined') return '{}';
    
    const data = {
      user: this.getUser(),
      chats: this.getChats(),
      currentChatId: this.getCurrentChatId(),
      exportDate: new Date().toISOString(),
    };
    
    return JSON.stringify(data, null, 2);
  }

  // Import data from backup
  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      
      if (data.user) {
        this.saveUser(data.user);
      }
      
      if (data.chats) {
        this.saveChats(data.chats);
      }
      
      if (data.currentChatId) {
        this.saveCurrentChatId(data.currentChatId);
      }
      
      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }
}

export const storageService = StorageService.getInstance();
