import React, { useState, Suspense } from 'react';
import ChatbotWidget from './ChatbotWidget';
import ChatToggleButton from './ChatToggleButton';

const ChatbotContainer: React.FC = () => {
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <Suspense fallback={<div className="w-12 h-12 bg-mate-600 rounded-full animate-pulse"></div>}>
        {isChatbotOpen ? (
          <ChatbotWidget onClose={() => setIsChatbotOpen(false)} />
        ) : (
          <ChatToggleButton onClick={() => setIsChatbotOpen(true)} isOpen={isChatbotOpen} />
        )}
      </Suspense>
    </div>
  );
};

export default ChatbotContainer; 