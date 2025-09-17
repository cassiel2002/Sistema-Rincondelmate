import React from 'react';
import { MessageSquare } from 'lucide-react';

interface ChatToggleButtonProps {
  onClick: () => void;
  isOpen: boolean;
}

const ChatToggleButton: React.FC<ChatToggleButtonProps> = ({ onClick, isOpen }) => {
  return (
    <button
      onClick={onClick}
      className="bg-mate-600 hover:bg-mate-700 text-white p-4 rounded-full shadow-lg transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-mate-500 focus:ring-opacity-75"
      aria-label={isOpen ? "Cerrar Chatbot" : "Abrir Chatbot"}
    >
      <MessageSquare className="w-6 h-6" />
    </button>
  );
};

export default ChatToggleButton; 