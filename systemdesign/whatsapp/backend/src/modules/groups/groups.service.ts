import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class GroupsService {
  private readonly logger = new Logger(GroupsService.name);

  // In-memory group membership map mock
  private groupMembers: Map<string, string[]> = new Map([
    ['group-arch-team', ['user-alice', 'user-bob', 'user-charlie']],
  ]);

  async getGroupMembers(groupId: string): Promise<string[]> {
    this.logger.log(`Fetching group members for groupId: ${groupId}`);
    return this.groupMembers.get(groupId) || [];
  }

  async addMemberToGroup(groupId: string, userId: string): Promise<void> {
    const members = this.groupMembers.get(groupId) || [];
    if (!members.includes(userId)) {
      members.push(userId);
      this.groupMembers.set(groupId, members);
    }
  }
}
