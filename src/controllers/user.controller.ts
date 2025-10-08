import { Response } from 'express';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { validate, ValidationError } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { AppDataSource } from '../config/database';
import { User, UserRole } from '../models/user';
import { CreateUserDto, UserResponseDto, UpdateUserDto } from '../DTO/UserDTO';

const userRepository = AppDataSource.getRepository(User);
const JWT_SECRET = process.env.JWT_SECRET || 'СЕКРЕТНЫЙ_КЛЮЧ';

// 1. Регистрация пользователя (Registration)
export const register = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const dto: CreateUserDto = plainToInstance(CreateUserDto, req.body);
    
    const errors: ValidationError[] = await validate(dto);
    if (errors.length > 0) {
      return res.status(400).json({ message: errors.map((error: ValidationError) => Object.values(error.constraints || {})).flat() });
    }

    const { fullName, dateOfBirth, email, password } = dto;

    const existingUser = await userRepository.findOneBy({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'Пользователь с таким email уже существует.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = userRepository.create({
      fullName,
      dateOfBirth: new Date(dateOfBirth),
      email,
      passwordHash,
      role: UserRole.User,
      isActive: true,
    });

    await userRepository.save(newUser);

    const userResponse = plainToInstance(UserResponseDto, newUser, { excludeExtraneousValues: true });
    return res.status(201).json({ message: 'Пользователь успешно зарегистрирован!', user: userResponse });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка сервера при регистрации.' });
  }
};

// 2. Авторизация пользователя (Login - JWT)
export const login = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await userRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Неверные учетные данные.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Аккаунт заблокирован.' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role }, 
      JWT_SECRET, 
      { expiresIn: '1d' }
    );

    const userResponse = plainToInstance(UserResponseDto, user, { excludeExtraneousValues: true });
    return res.status(200).json({ 
      token, 
      user: userResponse 
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка сервера при авторизации.' });
  }
};

// 3. Получение пользователя по ID (Admin ИЛИ Self)
export const getUserById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await userRepository.findOneBy({ id: req.params.id });

    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден.' });
    }

    const userResponse = plainToInstance(UserResponseDto, user, { excludeExtraneousValues: true });
    return res.status(200).json(userResponse);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка сервера при получении пользователя.' });
  }
};

// 4. Получение списка пользователей (Admin only)
export const getAllUsers = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const users = await userRepository.find({
      order: { createdAt: 'DESC' },
    });
    const userResponses = users.map(user => plainToInstance(UserResponseDto, user, { excludeExtraneousValues: true }));
    return res.status(200).json(userResponses);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка сервера при получении списка пользователей.' });
  }
};

// 5. Блокировка пользователя (Admin ИЛИ Self)
export const toggleBlockUser = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const targetUserId = req.params.id;
    
    const user = await userRepository.findOneBy({ id: targetUserId });
    
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден.' });
    }

    const updateDto: UpdateUserDto = plainToInstance(UpdateUserDto, req.body);
    const errors = await validate(updateDto);
    if (errors.length > 0) {
      return res.status(400).json({ message: errors.map((error: ValidationError) => Object.values(error.constraints || {})).flat() });
    }

    if (updateDto.isActive === undefined) {
      user.isActive = !user.isActive;
    } else {
      user.isActive = updateDto.isActive;
    }
    await userRepository.save(user);

    const userResponse = plainToInstance(UserResponseDto, user, { excludeExtraneousValues: true });
    return res.status(200).json({ 
      message: `Статус пользователя ${targetUserId} изменен. Новый статус: ${user.isActive ? 'Активен' : 'Заблокирован'}.`,
      user: userResponse
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка сервера при изменении статуса пользователя.' });
  }
};
