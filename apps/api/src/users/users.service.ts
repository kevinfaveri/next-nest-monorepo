import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { AblyService } from '../ably.service';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis.service';
import { CreateUserDto } from './user.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly ably: AblyService,
  ) {}

  async findAll(): Promise<User[]> {
    const cached = await this.redis.client.get('users');
    if (cached) return JSON.parse(cached);
    const users = await this.prisma.user.findMany({ orderBy: { id: 'asc' } });
    await this.redis.client.setex('users', 10, JSON.stringify(users));
    return users;
  }

  async create(dto: CreateUserDto): Promise<User> {
    const user = await this.prisma.user.create({ data: dto });
    await this.redis.client.del('users');
    await this.ably.publish('users', 'user.created', user);
    return user;
  }
}
