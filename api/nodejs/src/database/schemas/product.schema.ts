import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ProductDocument = Product & Document;

@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true, unique: true, index: true })
  productId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  price: number;

  @Prop({ required: true, index: true })
  category: string;

  @Prop({ required: true })
  image: string;

  @Prop({ default: 4.5 })
  rating: number;

  @Prop({ type: Object, default: {} })
  specs: Record<string, string>;

  @Prop({ default: 100 })
  stockQuantity: number;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
