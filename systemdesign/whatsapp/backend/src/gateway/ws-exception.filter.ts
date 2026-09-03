import { Catch, ArgumentsHost } from '@nestjs/common';
import { BaseWsExceptionFilter, WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@Catch()
export class WsExceptionFilter extends BaseWsExceptionFilter {
  private readonly logger = new Logger(WsExceptionFilter.name);

  catch(exception: any, host: ArgumentsHost) {
    const client = host.switchToWs().getClient<Socket>();
    const errorDetails =
      exception instanceof WsException
        ? exception.getError()
        : { message: exception.message || 'Internal server error', code: 'GATEWAY_ERROR' };

    this.logger.error(`WebSocket Exception on Socket ${client.id}:`, JSON.stringify(errorDetails));

    // Emit structured ERROR event back to client for UI notification handling
    client.emit('ERROR', {
      event: 'ERROR',
      timestamp: Date.now(),
      error: typeof errorDetails === 'string' ? { message: errorDetails, code: 'GATEWAY_ERROR' } : errorDetails,
    });
  }
}
