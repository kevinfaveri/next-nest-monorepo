import { Injectable, Logger } from '@nestjs/common';
import { Rest } from 'ably';

@Injectable()
export class AblyService {
  private readonly logger = new Logger(AblyService.name);
  private readonly client = process.env.ABLY_API_KEY
    ? new Rest({ key: process.env.ABLY_API_KEY })
    : null;

  async publish(channel: string, event: string, data: unknown) {
    try {
      await this.client?.channels.get(channel).publish(event, data);
    } catch (error) {
      this.logger.error('Ably publish failed', error);
    }
  }
}
