import React from 'react';

interface ChatMessageProps {
  message: {
    text: string;
    sender: 'user' | 'bot';
  };
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.sender === 'user';
  const messageClasses = isUser
    ? 'bg-mate-600 text-white self-end rounded-br-none'
    : 'bg-mate-100 text-mate-800 self-start rounded-bl-none';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-2`}>
      <div className={`p-3 rounded-lg max-w-[75%] shadow-md text-sm ${messageClasses}`}>
        <p className="whitespace-pre-wrap">{message.text}</p>
      </div>
    </div>
  );
};

export default ChatMessage; 