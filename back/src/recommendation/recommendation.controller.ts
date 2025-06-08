import { Controller } from '@nestjs/common';
import { RecommendationService } from './recommendation.service';
import { Get } from '@nestjs/common';

@Controller('recommendation')
export class RecommendationController {
    constructor(private readonly syncService: RecommendationService) {}


    

}
