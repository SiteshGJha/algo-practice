import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../../database/schemas/product.schema';

const SEED_PRODUCTS = [
  {
    productId: 'p1',
    name: 'Pro Laptop 15"',
    price: 1299.99,
    category: 'Electronics',
    image: '💻',
    rating: 4.8,
    specs: { RAM: '16 GB', Storage: '512 GB SSD', Battery: '12 Hours', Weight: '1.4 kg' },
    stockQuantity: 50,
  },
  {
    productId: 'p2',
    name: 'Ultra Smartphone 5G',
    price: 899.99,
    category: 'Electronics',
    image: '📱',
    rating: 4.6,
    specs: { RAM: '8 GB', Storage: '256 GB', Battery: '24 Hours', Weight: '180 g' },
    stockQuantity: 100,
  },
  {
    productId: 'p3',
    name: 'Wireless Noise Canceling Headphones',
    price: 249.99,
    category: 'Audio',
    image: '🎧',
    rating: 4.9,
    specs: { Driver: '40mm', Playtime: '30 Hours', Weight: '250 g', Bluetooth: 'v5.3' },
    stockQuantity: 75,
  },
  {
    productId: 'p4',
    name: 'Smart Fitness Watch',
    price: 199.99,
    category: 'Wearables',
    image: '⌚',
    rating: 4.5,
    specs: { Display: 'OLED', Battery: '7 Days', Waterproof: '50m', Sensor: 'Heart Rate + SpO2' },
    stockQuantity: 120,
  },
];

@Injectable()
export class ProductsService implements OnModuleInit {
  constructor(@InjectModel(Product.name) private productModel: Model<ProductDocument>) {}

  async onModuleInit() {
    const count = await this.productModel.countDocuments().exec();
    if (count === 0) {
      await this.productModel.insertMany(SEED_PRODUCTS);
      console.log('[ProductsService] Seeded initial product catalog into MongoDB.');
    }
  }

  async findAll(search?: string, category?: string) {
    const query: any = {};
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    if (category && category !== 'ALL') {
      query.category = category;
    }
    return this.productModel.find(query).exec();
  }

  async findOne(productId: string) {
    return this.productModel.findOne({ productId }).exec();
  }

  async compareProducts(ids: string[]) {
    const products = await this.productModel.find({ productId: { $in: ids } }).exec();
    const allSpecKeys = Array.from(
      new Set(products.flatMap((p) => Object.keys(p.specs || {})))
    );

    return {
      comparedProducts: products,
      specKeys: allSpecKeys,
    };
  }
}
