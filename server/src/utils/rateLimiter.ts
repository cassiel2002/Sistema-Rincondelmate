import rateLimit from 'express-rate-limit';

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
  message: "Too many requests from this IP, please try again after 15 minutes."
});

export const chatbotLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 20, // Limit each sessionId or IP to 20 messages per `window` (here, per 5 minutes)
  keyGenerator: (req) => {
    // Usa sessionId del cuerpo si está disponible, de lo contrario usa la IP
    return (req.body && req.body.sessionId) ? req.body.sessionId : req.ip;
  },
  message: "You have exceeded the message limit for this chatbot session. Please try again later."
}); 