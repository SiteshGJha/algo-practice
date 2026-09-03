import { Controller, Get, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { ProductsService } from './products.service';

@ApiTags('Products & Comparison')
@Controller('products')
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Get products catalog with search & category filters' })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'category', required: false })
  async findAll(@Query('search') search?: string, @Query('category') category?: string) {
    return this.productsService.findAll(search, category);
  }

  @Get('compare')
  @ApiOperation({ summary: 'Compare up to 4 products side-by-side by IDs' })
  @ApiQuery({ name: 'ids', example: 'p1,p2,p3' })
  async compareProducts(@Query('ids') idsString: string) {
    const ids = idsString ? idsString.split(',').map((id) => id.trim()) : [];
    return this.productsService.compareProducts(ids);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product details by Product ID' })
  async findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }
}
