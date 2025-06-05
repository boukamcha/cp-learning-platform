import { Controller, Post, Req,Get, Param,UseGuards } from '@nestjs/common';
import { UserProgressService } from './progress.service';
import { ParseIntPipe } from '@nestjs/common/pipes';

@Controller('progress')
export class UserProgressController {
    constructor(private readonly userProgressService: UserProgressService) {}

    @Post('sync/codeforces')
    async syncCodeforces(@Req() req) {
        const userId = req.user.id;
        const result = await this.userProgressService.syncWithCodeforces(userId);
        return { message: `${result.newCompletions} new problems marked as completed.` };
    }

    @Get(':userId/solved-count')
    async getSolvedProblemCount(@Param('userId', ParseIntPipe) userId: number) {
        const count = await this.userProgressService.getSolvedProblemCount(userId);
        return { userId, solvedCount: count };
    }

}
