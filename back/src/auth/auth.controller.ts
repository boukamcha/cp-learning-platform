/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  ValidationPipe,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { UserLoginDto } from './dto/user-login.dto';
import { UserRegisterDto } from './dto/user-register.dto';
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
async login(@Body() userData: UserLoginDto, @Res() res: Response) {
  const { access_token } = await this.authService.login(userData);
  
  // Set the cookie with correct options
  res.cookie('token', access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // false in development
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  });

  // Send single response with token
  return res.status(200).json({
    message: 'Logged in successfully',
    token: access_token
  });
}
  @Post('logout')
  async logout(@Res() res: Response) {
    // Clear the auth cookie
    res.cookie('token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      expires: new Date(0),
    });

    return res.json({ message: 'Logged out successfully' });
  }

  @Get(':id')
  getUser(@Param('id') id: number) {
    return this.authService.getUserById(id);
  }
}
