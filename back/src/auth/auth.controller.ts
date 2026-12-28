/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { UserLoginDto } from './dto/user-login.dto';
import { UserRegisterDto } from './dto/user-register.dto';
import { JWTAuthGuard } from './guards/jwt-auth.guard';
import { Response } from 'express';
import { Res } from '@nestjs/common';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/register')
  signup(
    @Body(ValidationPipe) registerAuthDto: UserRegisterDto,
  ): Promise<void> {
    
    return this.authService.register(registerAuthDto);
  }

@Post('login')
@HttpCode(200)
async login(@Body() userData: UserLoginDto, @Res({ passthrough: true }) res: Response) {
  const { access_token } = await this.authService.login(userData);
  
  // Set the cookie with correct options
  res.cookie('token', access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // false in development
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });

  // Send single response with token
  return {
    message: 'Logged in successfully',
    token: access_token
  };
}
  @Post('logout')
  @HttpCode(200)
  async logout(@Res({ passthrough: true }) res: Response) {
    // Clear the auth cookie
    res.cookie('token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      expires: new Date(0),
    });

    return { message: 'Logged out successfully' };
  }

  @UseGuards(JWTAuthGuard)
  @Get(':id')
  getUser(@Param('id', ParseIntPipe) id: number) {
    return this.authService.getPublicProfile(id);
  }
}
