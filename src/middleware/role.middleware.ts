import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.middleware';
import { UserRole } from '../models/user';

export const roleMiddleware = (allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !req.user.role || !allowedRoles.includes(req.user.role as UserRole)) {
      return res.status(403).json({ message: 'Доступ запрещен: Недостаточно прав.' });
    }
    next();
  };
};

export const adminOrSelfMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const targetUserId = req.params.id;
  const authenticatedUser = req.user;

  if (!authenticatedUser) {
      return res.status(401).json({ message: 'Требуется аутентификация.' });
  }

  const isAdmin = authenticatedUser.role === UserRole.Admin;
  const isSelf = authenticatedUser.id === targetUserId;

  if (isAdmin || isSelf) {
      next();
  } else {
      return res.status(403).json({ message: 'Доступ запрещен: Вы можете просматривать/блокировать только свой аккаунт, если не являетесь Администратором.' });
  }
};