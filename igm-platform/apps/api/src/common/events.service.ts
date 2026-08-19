import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqp from 'amqplib';

export type DomainEventName =
  | 'user_registered'
  | 'assessment_completed'
  | 'lead_captured'
  | 'purchase_completed'
  | 'enrollment_created'
  | 'lesson_completed'
  | 'course_completed'
  | 'certificate_issued'
  | 'notification_triggered';

interface DomainEvent {
  eventName: DomainEventName;
  timestamp: string;
  userId?: string;
  entityId: string;
  entityType: string;
  metadata?: Record<string, unknown>;
}

const EXCHANGE = 'igm.events';

@Injectable()
export class EventsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(EventsService.name);
  private connection: amqp.Connection | null = null;
  private channel: amqp.Channel | null = null;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    try {
      const url = this.config.get<string>('RABBITMQ_URL');
      this.connection = await amqp.connect(url);
      this.channel = await this.connection.createChannel();
      await this.channel.assertExchange(EXCHANGE, 'topic', { durable: true });
      this.logger.log('Conectado ao RabbitMQ e exchange "igm.events" declarada.');
    } catch (err) {
      this.logger.warn(`RabbitMQ indisponível no boot (${err.message}). Eventos serão apenas logados.`);
    }
  }

  async onModuleDestroy() {
    await this.channel?.close();
    await this.connection?.close();
  }

  async publish(event: Omit<DomainEvent, 'timestamp'>) {
    const payload: DomainEvent = { ...event, timestamp: new Date().toISOString() };

    if (!this.channel) {
      this.logger.debug(`[fallback-sem-fila] ${JSON.stringify(payload)}`);
      return;
    }

    const routingKey = event.eventName.replace(/_/g, '.');
    this.channel.publish(EXCHANGE, routingKey, Buffer.from(JSON.stringify(payload)), {
      persistent: true,
      contentType: 'application/json',
    });
  }
}
