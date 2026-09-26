import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { TemplatesService } from './templates.service';

@ApiTags('Templates')
@Controller('v1/templates')
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Get()
  @ApiOperation({
    summary: 'List all registered notification templates',
    description: 'Returns versioned Handlebars message templates for Push, Email, SMS, and In-App.',
  })
  @ApiResponse({ status: 200, description: 'List of templates' })
  async getAll() {
    return this.templatesService.getAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get notification template by ID',
    description: 'Returns template details including titleTemplate, bodyTemplate, and htmlTemplate.',
  })
  @ApiParam({ name: 'id', description: 'Template ID (e.g. order_shipped_v1)' })
  @ApiResponse({ status: 200, description: 'Template details' })
  async getById(@Param('id') id: string) {
    return this.templatesService.getById(id);
  }
}
