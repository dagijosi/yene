'use client';

import React from 'react';
import { useAuthStore } from '@/store/useAuthStore';

interface AuthPromptProps {
  onClose: () => void;
  onSuccess: () => void;
}

export const AuthPrompt: React.FC<AuthPromptProps> = ({ onClose, onSuccess }) => {
  const { loginAsGuest } = useAuthStore();

  const handleGuestLogin = () => {
    console.log('AuthPrompt: Guest login clicked');
    loginAsGuest();
    onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-sm">
        <h2 className="text-xl font-bold mb-4">Authentication Required</h2>
        <p className="mb-6 text-zinc-600">Please login to continue or continue as a guest.</p>
        <div className="flex gap-4">
          <button 
            onClick={onClose}
            className="flex-1 py-2 border rounded-lg"
          >
            Cancel
          </button>
          <button 
            onClick={handleGuestLogin}
            className="flex-1 py-2 bg-[#428A83] text-white rounded-lg"
          >
            Login as Guest
          </button>
        </div>
      </div>
    </div>
  );
};
