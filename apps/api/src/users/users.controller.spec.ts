import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UserRole } from 'src/generated/prisma/client';
import { CreateUserDto } from './dto/create-user.dto';

jest.mock('src/prisma.service', () => ({
  PrismaService: jest.fn(),
}));
jest.mock('src/generated/prisma/client', () => ({
  UserRole: { BRAND: 'BRAND' },
}));

const mockUsersService = {
  create: jest.fn(),
  findOne: jest.fn(),
  updateRole: jest.fn(),
};

describe('UsersController', () => {
  let controller: UsersController;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService as unknown as UsersService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  describe('create', () => {
    it('should create a user via the service', async () => {
      const dto: CreateUserDto = { name: 'Ada', email: 'ada@b.com' };
      const expected = { id: 'u1', name: 'Ada', email: 'ada@b.com' };
      mockUsersService.create.mockResolvedValue(expected);

      const result = await controller.create(dto);

      expect(mockUsersService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expected);
    });
  });

  describe('findOne', () => {
    it('should return a user by id', async () => {
      const expected = { id: 'u1', name: 'Ada', email: 'ada@b.com' };
      mockUsersService.findOne.mockResolvedValue(expected);

      const result = await controller.findOne('u1');

      expect(mockUsersService.findOne).toHaveBeenCalledWith('u1');
      expect(result).toEqual(expected);
    });

    it('should propagate NotFoundException when user is missing', async () => {
      mockUsersService.findOne.mockRejectedValue(
        new NotFoundException('User u1 not found'),
      );

      let error: unknown;
      try {
        await controller.findOne('missing');
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(NotFoundException);
    });
  });

  describe('updateRole', () => {
    it('should update the user role', async () => {
      const dto = { role: UserRole.BRAND };
      const expected = { id: 'u1', role: UserRole.BRAND };
      mockUsersService.updateRole.mockResolvedValue(expected);

      const result = await controller.updateRole('u1', dto);

      expect(mockUsersService.updateRole).toHaveBeenCalledWith(
        'u1',
        UserRole.BRAND,
      );
      expect(result).toEqual(expected);
    });
  });
});
