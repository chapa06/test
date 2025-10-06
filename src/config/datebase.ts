import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { User } from './../models/user';

export const AppDataSource = new DataSource({
    type: process.env.DB_TYPE as 'postgres', 
    host: process.env.DB_HOST,
    
    port: parseInt(process.env.DB_PORT || '5432', 10), 
    
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: [User], 

    // --- Синхронизация и Миграции ---
    // ВНИМАНИЕ: synchronize: true рекомендуется только для разработки! 
    // На продакшене используйте миграции.
    synchronize: true, 
    logging: false, // Включите 'all' для просмотра SQL-запросов

    subscribers: [],
    migrations: [],
});