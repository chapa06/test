import 'reflect-metadata'; 
import * as dotenv from 'dotenv';
dotenv.config();
import { setupSwagger } from './config/swager';
import express from 'express';
import cors from 'cors';

import { AppDataSource } from './config/database';

import userRoutes from './routes/user.routes'; 

const app = express();
setupSwagger(app);
const PORT = process.env.PORT || 3000; 

app.use(cors());
app.use(express.json());

app.use('/api/users', userRoutes); 

app.get('/', (req, res) => {
    res.send('API is running and connected to the database!');
});


async function startApplication() {
    try {
        
        await AppDataSource.initialize();
        app.listen(PORT, () => {
            console.log(`Server is listening on port ${PORT}`);
            console.log(`Open in browser: http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('Failed to initialize application or connect to database:', error);
        process.exit(1); 
    }
}

startApplication();