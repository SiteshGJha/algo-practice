import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cart, CartDocument } from '../../database/schemas/cart.schema';

@Injectable()
export class CartService {
  constructor(@InjectModel(Cart.name) private cartModel: Model<CartDocument>) {}

  async getCart(userEmail: string) {
    let cart = await this.cartModel.findOne({ userEmail }).exec();
    if (!cart) {
      cart = new this.cartModel({ userEmail, items: [] });
      await cart.save();
    }
    return cart;
  }

  async addItem(userEmail: string, item: { productId: string; name: string; price: number; quantity: number }) {
    const cart = await this.getCart(userEmail);
    const existingIndex = cart.items.findIndex((i) => i.productId === item.productId);

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity += item.quantity;
    } else {
      cart.items.push(item);
    }

    await cart.save();
    return cart;
  }

  async updateQuantity(userEmail: string, productId: string, delta: number) {
    const cart = await this.getCart(userEmail);
    const itemIndex = cart.items.findIndex((i) => i.productId === productId);

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += delta;
      if (cart.items[itemIndex].quantity <= 0) {
        cart.items.splice(itemIndex, 1);
      }
      await cart.save();
    }

    return cart;
  }

  async clearCart(userEmail: string) {
    const cart = await this.getCart(userEmail);
    cart.items = [];
    await cart.save();
    return cart;
  }
}
