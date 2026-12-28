import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, UserRole } from 'src/generated/prisma/client';
import { PrismaService } from 'src/prisma.service';
import { MailService } from 'src/mail/mail.service';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';

jest.mock('src/prisma.service', () => ({
  PrismaService: jest.fn(),
}));
jest.mock('src/generated/prisma/client', () => ({
  Prisma: { PrismaClientKnownRequestError: class extends Error {} },
  UserRole: {
    UGC_CREATOR: 'UGC_CREATOR',
    BRAND: 'BRAND',
    SUPER_ADMIN: 'SUPER_ADMIN',
  },
}));

const mockPrismaService = {
  user: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
    $transaction: jest.fn(),
  },
  waitlist_entries: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    delete: jest.fn(),
    update: jest.fn(),
  },
};

const mockMailService = {
  sendWelcomeCredentials: jest.fn().mockResolvedValue(undefined),
};

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: mockPrismaService as unknown as PrismaService,
        },
        {
          provide: MailService,
          useValue: mockMailService as unknown as MailService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  describe('create', () => {
    it('should create a user and return it', async () => {
      const dto: CreateUserDto = { name: 'Ada', email: 'ada@b.com' };
      const expected = { id: 'u1', name: 'Ada', email: 'ada@b.com' };
      mockPrismaService.user.create.mockResolvedValue(expected);

      const result = await service.create(dto);

      expect(mockPrismaService.user.create).toHaveBeenCalledWith({ data: dto });
      expect(result).toEqual(expected);
    });
  });

  describe('findOne', () => {
    it('should return a user when found', async () => {
      const expected = { id: 'u1', email: 'a@b.com' };
      mockPrismaService.user.findUnique.mockResolvedValue(expected);

      const result = await service.findOne('u1');

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'u1' },
      });
      expect(result).toEqual(expected);
    });

    it('should return null when not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      const result = await service.findOne('missing');

      expect(result).toBeNull();
    });
  });

  describe('remove', () => {
    it('should delete a user', async () => {
      const expected = { id: 'u1', email: 'a@b.com' };
      mockPrismaService.user.delete.mockResolvedValue(expected);

      const result = await service.remove('u1');

      expect(mockPrismaService.user.delete).toHaveBeenCalledWith({
        where: { id: 'u1' },
        omit: { passwordHash: true },
      });
      expect(result).toEqual(expected);
    });

    it('should throw ConflictException when user has related records (P2003)', async () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-member-access
      const P2003Error = (Prisma as any).PrismaClientKnownRequestError;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-call
      const p2003 = new P2003Error('P2003');
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      p2003.code = 'P2003';
      mockPrismaService.user.delete.mockRejectedValue(p2003);

      let error: unknown;
      try {
        await service.remove('u1');
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(ConflictException);
    });
  });

  describe('updateRole', () => {
    it('should update the role when not demoting the last super admin', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        role: UserRole.UGC_CREATOR,
      });
      mockPrismaService.user.count.mockResolvedValue(2);
      mockPrismaService.user.update.mockResolvedValue({
        id: 'u1',
        role: UserRole.BRAND,
      });

      const result = await service.updateRole('u1', UserRole.BRAND);

      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { id: 'u1' },
        data: { role: UserRole.BRAND },
        omit: { passwordHash: true },
      });
      expect(result).toEqual({ id: 'u1', role: UserRole.BRAND });
    });

    it('should throw BadRequestException when demoting the last super admin', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        role: UserRole.SUPER_ADMIN,
      });
      mockPrismaService.user.count.mockResolvedValue(1);

      let error: unknown;
      try {
        await service.updateRole('u1', UserRole.BRAND);
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(BadRequestException);
    });

    it('should throw NotFoundException when user does not exist', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      let error: unknown;
      try {
        await service.updateRole('u1', UserRole.BRAND);
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(NotFoundException);
    });
  });
});
