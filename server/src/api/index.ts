import express from 'express';
import { router as chatbotRouter } from './chatbot/index.js';
import { router as adminRouter } from './admin/index.js';

const router = express.Router();

router.use('/chatbot', chatbotRouter);
router.use('/admin', adminRouter);

export { router }; 