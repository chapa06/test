// src/index.ts

// 1. Обязательный импорт для работы декораторов TypeORM (должен быть первым)
import 'reflect-metadata'; 

// 2. Загрузка переменных окружения (.env)
import * as dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { AppDataSource } from './config/datebase';

const app = express();
const PORT = process.env.PORT || 3000; 


app.use(cors());
app.use(express.json()); 


app.get('/', (req, res) => {
    res.send('API is running and connected to the database!');
});

async function startApplication() {
    try {
       
        await AppDataSource.initialize();
        console.log('✅ Database connected and schema synchronized successfully!');
        
        app.listen(PORT, () => {
            console.log(`🚀 Server is listening on port ${PORT}`);
            console.log(`Open in browser: http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('❌ FATAL ERROR: Failed to initialize application:', error);
   
        process.exit(1); 
    }
}

startApplication();