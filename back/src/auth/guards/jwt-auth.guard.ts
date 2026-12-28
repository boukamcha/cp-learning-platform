/* eslint-disable prettier/prettier */
import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
  } from '@nestjs/common';
  import { JwtService } from '@nestjs/jwt';
  import { Request } from 'express';
import { getJwtSecret } from '../../common/config';
import { AuthService } from '../auth.service'; // Assuming you have an AuthService for user validation
  
  @Injectable()
  export class JWTAuthGuard implements CanActivate {
    constructor(private jwtService: JwtService,
      private authService: AuthService, // Assuming you have an AuthService for user validation
    ) {}
  
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const request = context.switchToHttp().getRequest();
      const token = this.extractTokenFromCookie(request); 
      if (!token) {
        throw new UnauthorizedException();
      }

      try {
        const payload = await this.jwtService.verifyAsync(token, {
          secret: getJwtSecret(),
        });
        const user= await this.authService.getUserById(payload.userId);
        payload.codeforcesHandle = user.codeforcesHandle;
        request['user'] = payload;
      } catch {
        throw new UnauthorizedException();
      }
      return true;
    }

    private extractTokenFromCookie(request: Request): string | undefined {
      return request.cookies?.token;
    }

  }