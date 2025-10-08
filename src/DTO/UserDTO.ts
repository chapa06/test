import { IsString, IsEmail, IsDate, MinLength, Matches, IsBoolean } from 'class-validator';
import { UserRole } from '../models/user';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ description: 'Полное имя пользователя', minLength: 2 })
  @IsString()
  @MinLength(2, { message: 'Имя должно содержать минимум 2 символа' })
  fullName: string;

  @ApiProperty({ description: 'Дата рождения', example: '1990-01-01' })
  @IsDate({ message: 'Дата рождения должна быть корректной' })
  dateOfBirth: Date;

  @ApiProperty({ description: 'Email пользователя', format: 'email' })
  @IsEmail({}, { message: 'Некорректный формат email' })
  email: string;

  @ApiProperty({ description: 'Пароль пользователя', minLength: 6 })
  @IsString()
  @MinLength(6, { message: 'Пароль должен содержать минимум 6 символов' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/, {
    message: 'Пароль должен содержать буквы и цифры',
  })
  password: string;
  constructor(fullName: string, dateOfBirth: Date, email: string, password: string) {
    this.fullName = fullName;
    this.dateOfBirth = dateOfBirth;
    this.email = email;
    this.password = password;
  }
}


export class UserResponseDto {
  @ApiProperty({ description: 'Уникальный идентификатор' })
  id: string;

  @ApiProperty({ description: 'Полное имя пользователя' })
  @IsString()
  fullName: string;

  @ApiProperty({ description: 'Email пользователя', format: 'email' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'Роль пользователя', enum: UserRole })
  role: UserRole;

  @ApiProperty({ description: 'Активен ли пользователь' })
  @IsBoolean()
  isActive: boolean;

  @ApiProperty({ description: 'Дата создания', format: 'date-time' })
  @IsDate()
  createdAt: Date;

  @ApiProperty({ description: 'Дата последнего обновления', format: 'date-time' })
  @IsDate()
  updatedAt: Date;

  constructor(
    id: string,
    fullName: string,
    email: string,
    role: UserRole,
    isActive: boolean,
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id;
    this.fullName = fullName;
    this.email = email;
    this.role = role;
    this.isActive = isActive;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}

export class UpdateUserDto {
  @ApiProperty({ description: 'Полное имя пользователя', minLength: 2, required: false })
  @IsString()
  @MinLength(2, { message: 'Имя должно содержать минимум 2 символа' })
  fullName?: string;

  @ApiProperty({ description: 'Дата рождения', example: '1990-01-01', required: false })
  @IsDate({ message: 'Дата рождения должна быть корректной' })
  dateOfBirth?: Date;

  @ApiProperty({ description: 'Email пользователя', format: 'email', required: false })
  @IsEmail({}, { message: 'Некорректный формат email' })
  email?: string;

  @ApiProperty({ description: 'Активен ли пользователь', required: false })
  @IsBoolean()
  isActive?: boolean;
}