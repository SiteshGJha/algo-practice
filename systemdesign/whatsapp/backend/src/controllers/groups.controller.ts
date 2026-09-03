import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { GroupsService } from '../modules/groups/groups.service';

@Controller('api/v1/groups')
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Post()
  async createGroup(@Body() body: { name: string; memberUserIds: string[] }) {
    if (!body.name || !body.memberUserIds || body.memberUserIds.length === 0) {
      throw new BadRequestException('Group name and memberUserIds are required');
    }

    if (body.memberUserIds.length > 100) {
      throw new BadRequestException('Group participant limit is 100 members');
    }

    const groupId = `group_${Date.now()}`;
    for (const userId of body.memberUserIds) {
      await this.groupsService.addMemberToGroup(groupId, userId);
    }

    return {
      groupId,
      name: body.name,
      members: body.memberUserIds,
      createdAt: new Date().toISOString(),
    };
  }
}
