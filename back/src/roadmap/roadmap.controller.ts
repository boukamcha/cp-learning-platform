import { Controller, Get } from '@nestjs/common';
import { RoadmapService } from './roadmap.service';
import { RoadmapLevelDto } from './dto/roadmap.dto';
import { Req, UseGuards } from '@nestjs/common';
import { JWTAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('roadmap')
export class RoadmapController {
  constructor(private readonly roadmapService: RoadmapService) {}

  @Get()
  @UseGuards(JWTAuthGuard)
  getRoadmap(@Req() req): Promise<RoadmapLevelDto[]> {
    return this.roadmapService.getRoadmapForUser(req.user.userId);
  }
}
