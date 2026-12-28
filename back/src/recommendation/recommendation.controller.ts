import {
  Controller,
  DefaultValuePipe,
  Get,
  ParseEnumPipe,
  ParseIntPipe,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  RecommendationMode,
  RecommendationService,
} from './recommendation.service';
import { JWTAuthGuard } from '../auth/guards/jwt-auth.guard';

const MODES = { normal: 'normal', challenge: 'challenge' } as const;
const MAX_LIMIT = 20;

@Controller('recommendation')
@UseGuards(JWTAuthGuard)
export class RecommendationController {
  constructor(private readonly recommendations: RecommendationService) {}

  @Get()
  getRecommendations(
    @Req() req,
    @Query('mode', new DefaultValuePipe('normal'), new ParseEnumPipe(MODES))
    mode: RecommendationMode,
    @Query('limit', new DefaultValuePipe(5), ParseIntPipe) limit: number,
  ) {
    return this.recommendations.getRecommendations(
      req.user.userId,
      mode,
      Math.min(Math.max(limit, 1), MAX_LIMIT),
    );
  }

  @Get('weak-areas')
  getWeakAreas(@Req() req) {
    return this.recommendations.getWeakAreas(req.user.userId);
  }
}
