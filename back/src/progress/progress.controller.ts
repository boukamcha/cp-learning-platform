import { Controller, Post, Req,Get, Param,UseGuards } from '@nestjs/common';
import { UserProgressService } from './progress.service';
import { ParseIntPipe } from '@nestjs/common/pipes';
import { JWTAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('progress')
export class UserProgressController {
    constructor(private readonly userProgressService: UserProgressService) {}

    @UseGuards(JWTAuthGuard)
    @Post('sync/codeforces')
    async syncCodeforces(@Req() req) {
        const userId = req.user.userId; // Assuming the user ID is stored in the request object
        const result = await this.userProgressService.syncWithCodeforces(userId);
        return { message: `${result.newCompletions} new problems marked as completed.` };
    }

    @Get(':userId/solved-count')
    async getSolvedProblemCount(@Param('userId', ParseIntPipe) userId: number) {
        const count = await this.userProgressService.getSolvedProblemCount(userId);
        return { userId, solvedCount: count };
    }

}
