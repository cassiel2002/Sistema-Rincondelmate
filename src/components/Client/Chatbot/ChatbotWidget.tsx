import React, { useState } from 'react';
import ChatInput from './ChatInput';
import ChatMessage from './ChatMessage';
import { X } from 'lucide-react';

interface Message {
  text: string;
  sender: 'user' | 'bot';
}

interface ChatbotWidgetProps {
  onClose: () => void;
}

const ChatbotWidget: React.FC<ChatbotWidgetProps> = ({ onClose }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      text: "👋 ¡Bienvenido al asistente virtual de El Rincón del Mate! Estoy aquí para ayudarte a que tu experiencia sea perfecta. 😊\n\nAquí tienes algunas cosas que puedes preguntarme: \n- ⏰ Horarios de atención\n- 💳 Métodos de pago\n- 📍 ¿Dónde estamos ubicados?\n- 📝 Quiero hacer un pedido / reservar una mesa",
      sender: 'bot',
    },
  ]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSendMessage = async () => {
    if (inputMessage.trim() === '') return;

    const newUserMessage: Message = { text: inputMessage, sender: 'user' };
    setMessages((prevMessages) => [...prevMessages, newUserMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chatbot/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: inputMessage, sessionId: 'some-unique-session-id' }),
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }

      const data = await response.json();
      const botResponse: Message = { text: data.response, sender: 'bot' };
      setMessages((prevMessages) => [...prevMessages, botResponse]);
    } catch (error) {
      console.error('Error al enviar mensaje al chatbot:', error);
      const errorMessage: Message = { text: 'Lo siento, no pude procesar tu solicitud en este momento.', sender: 'bot' };
      setMessages((prevMessages) => [...prevMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-96 w-80 bg-white rounded-xl shadow-2xl p-4 border border-mate-100 relative">
      <button
        onClick={onClose}
        className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 transition-colors duration-200 p-1 rounded-full hover:bg-gray-100"
        aria-label="Cerrar Chatbot"
      >
        <X className="w-5 h-5" />
      </button>
      <div className="flex-1 overflow-y-auto mb-4 pr-2 custom-scrollbar">
        {messages.map((msg, index) => (
          <ChatMessage key={index} message={msg} />
        ))}
        {isLoading && <ChatMessage message={{ text: 'Escribiendo...', sender: 'bot' }} />}
      </div>
      <ChatInput
        inputMessage={inputMessage}
        setInputMessage={setInputMessage}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
      />
    </div>
  );
};

export default ChatbotWidget; 