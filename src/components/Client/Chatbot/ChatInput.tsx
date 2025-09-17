import React from 'react';

interface ChatInputProps {
  inputMessage: string;
  setInputMessage: (message: string) => void;
  onSendMessage: () => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({
  inputMessage,
  setInputMessage,
  onSendMessage,
  isLoading,
}) => {
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isLoading) {
      onSendMessage();
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <input
        type="text"
        className="flex-1 border border-mate-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-yerba-500 text-gray-800 bg-mate-50"
        placeholder="Escribe tu mensaje..."
        value={inputMessage}
        onChange={(e) => setInputMessage(e.target.value)}
        onKeyPress={handleKeyPress}
        disabled={isLoading}
        autoComplete="off"
      />
      <button
        className={`bg-yerba-500 text-white rounded-lg px-4 py-2 font-semibold transition-colors duration-200 ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-yerba-600'}`}
        onClick={onSendMessage}
        disabled={isLoading}
      >
        {isLoading ? 'Enviando...' : 'Enviar'}
      </button>
    </div>
  );
};

export default ChatInput; 