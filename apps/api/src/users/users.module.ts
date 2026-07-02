import { Module } from '@nestjs/common';
import { AblyService } from '../ably.service';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis.service';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  controllers: [UsersController],
  providers: [UsersService, PrismaService, RedisService, AblyService],
})
export class UsersModule {}
