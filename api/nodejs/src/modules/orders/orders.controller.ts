import { Controller, Post, Get, Body, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { OrdersService } from './orders.service';

@ApiTags('Orders & Async Queue Checkout')
@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post('checkout')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'High-throughput checkout (returns 202 Accepted & queues BullMQ worker)' })
  @ApiResponse({ status: 202, description: 'Order accepted for async processing' })
  async checkout(
    @Body() body: { userEmail?: string; items: Array<{ productId: string; name: string; price: number; quantity: number }> }
  ) {
    return this.ordersService.checkout(body.userEmail || 'guest@example.com', body.items);
  }

  @Get()
  @ApiOperation({ summary: 'Get orders placed by user' })
  @ApiQuery({ name: 'userEmail', example: 'trader@example.com' })
  async getOrdersByUser(@Query('userEmail') userEmail: string) {
    return this.ordersService.getOrdersByUser(userEmail || 'guest@example.com');
  }
}
