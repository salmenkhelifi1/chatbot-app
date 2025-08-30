'use client';

import React, { useState } from 'react';
import { useAuth } from '@/components/auth/hooks/useAuth';
import { useChat } from '@/components/auth/hooks/useChat';
import LoginForm from '@/components/auth/LoginForm';
import SignupForm from '@/components/auth/SignupForm';
import ChatSidebar from '@/components/chat/ChatSidebar';
import ChatWindow from '@/components/chat/ChatWindow';

type AuthMode = 'login' | 'signup';

export default function Home() {
  const { user, isAuthenticated, isLoading, login, signup, logout } = useAuth();
  const chat = useChat(user);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogin = async (credentials: any) => {
    try {
      await login(credentials);
    } catch (error) {
      console.error('Login failed:', error);
      // In a real app, you'd show an error message to the user
    }
  };

  const handleSignup = async (credentials: any) => {
    try {
      await signup(credentials);
    } catch (error) {
      console.error('Signup failed:', error);
      // In a real app, you'd show an error message to the user
    }
  };

  const handleNewChat = () => {
    chat.createNewChat();
    setSidebarOpen(false); // Close sidebar on mobile after creating new chat
  };

  const handleChatSelect = (selectedChat: any) => {
    chat.selectChat(selectedChat);
    setSidebarOpen(false); // Close sidebar on mobile after selecting chat
  };

  const handleSendMessage = (message: string) => {
    chat.sendMessage(message);
  };

  const handleSettings = () => {
    // TODO: Implement settings modal
    console.log('Settings clicked');
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Authentication screens
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        {authMode === 'login' ? (
          <LoginForm
            onSubmit={handleLogin}
            onSwitchToSignup={() => setAuthMode('signup')}
            isLoading={isLoading}
          />
        ) : (
          <SignupForm
            onSubmit={handleSignup}
            onSwitchToLogin={() => setAuthMode('login')}
            isLoading={isLoading}
          />
        )}
      </div>
    );
  }

  // Main chat interface
  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      {/* Sidebar */}
      <ChatSidebar
        chats={chat.chats}
        currentChat={chat.currentChat}
        user={user}
        isOpen={sidebarOpen}
        onToggle={toggleSidebar}
        onChatSelect={handleChatSelect}
        onNewChat={handleNewChat}
        onSettings={handleSettings}
        onLogout={logout}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <ChatWindow
          currentChat={chat.currentChat}
          messages={chat.messages}
          isTyping={chat.isTyping}
          onSendMessage={handleSendMessage}
          onToggleSidebar={toggleSidebar}
          onSettings={handleSettings}
        />
      </div>
    </div>
  );
}


