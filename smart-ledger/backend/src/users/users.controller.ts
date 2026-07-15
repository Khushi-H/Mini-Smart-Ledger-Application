import { Body, Controller, Get, NotFoundException, Patch, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async me(@CurrentUser() user: { userId: string }) {
    const u = await this.usersService.findById(user.userId);
    if (!u) throw new NotFoundException('User not found');
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      monthlySafetyBuffer: u.monthlySafetyBuffer,
    };
  }

  @Patch('me')
  async updateMe(
    @CurrentUser() user: { userId: string },
    @Body() dto: UpdateProfileDto,
  ) {
    const u = await this.usersService.update(user.userId, dto);
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      monthlySafetyBuffer: u.monthlySafetyBuffer,
    };
  }
}
