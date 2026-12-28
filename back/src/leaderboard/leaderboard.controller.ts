import {
  Controller,
  DefaultValuePipe,
  Get,
  ParseEnumPipe,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JWTAuthGuard } from '../auth/guards/jwt-auth.guard';
import { LeaderboardService, Timeframe } from './leaderboard.service';

const TIMEFRAMES = {
  'all-time': 'all-time',
  monthly: 'monthly',
  weekly: 'weekly',
} as const;

@Controller('leaderboard')
@UseGuards(JWTAuthGuard)
export class LeaderboardController {
  constructor(private readonly leaderboard: LeaderboardService) {}

  @Get()
  getLeaderboard(
    @Req() req,
    @Query(
      'timeframe',
      new DefaultValuePipe('all-time'),
      new ParseEnumPipe(TIMEFRAMES),
    )
    timeframe: Timeframe,
  ) {
    return this.leaderboard.getLeaderboard(req.user.userId, timeframe);
  }
}
