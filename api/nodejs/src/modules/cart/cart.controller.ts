import { Controller, Get, Post, Patch, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { CartService } from './cart.service';

@ApiTags('Shopping Cart')
@Controller('cart')
export class CartController {
  constructor(private cartService: CartService) {}

  @Get()
  @ApiOperation({ summary: 'Get user shopping cart' })
  @ApiQuery({ name: 'userEmail', example: 'trader@example.com' })
  async getCart(@Query('userEmail') userEmail: string) {
    return this.cartService.getCart(userEmail || 'guest@example.com');
  }

  @Post('items')
  @ApiOperation({ summary: 'Add item to shopping cart' })
  async addItem(
    @Body() body: { userEmail?: string; productId: string; name: string; price: number; quantity: number }
  ) {
    return this.cartService.addItem(body.userEmail || 'guest@example.com', body);
  }

  @Patch('items')
  @ApiOperation({ summary: 'Update item quantity in shopping cart (+1 / -1)' })
  async updateQuantity(
    @Body() body: { userEmail?: string; productId: string; delta: number }
  ) {
    return this.cartService.updateQuantity(
      body.userEmail || 'guest@example.com',
      body.productId,
      body.delta
    );
  }
}
