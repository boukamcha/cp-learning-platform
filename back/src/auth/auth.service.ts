/* eslint-disable prettier/prettier */
import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { UserLoginDto } from './dto/user-login.dto';
import { UserRegisterDto } from './dto/user-register.dto';
import {
  CodeforcesClient,
  CodeforcesRequestError,
} from '../codeforces/codeforces.client';
import { BadRequestException, BadGatewayException } from '@nestjs/common';
import { getLevelFromXp } from '../common/levels';
import { PublicUserDto } from './dto/public-user.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private codeforces: CodeforcesClient,
  ) {}

  async register(registerAuthDto: UserRegisterDto): Promise<void> {
    const { username, password, email,codeforcesHandle } = registerAuthDto;
    let rating=800;

    if (codeforcesHandle) {
      try {
        const userInfo = await this.codeforces.getUser(codeforcesHandle);
        rating = userInfo.rating || 800; // Default to 800 if unrated
      } catch (err) {
        if (err instanceof CodeforcesRequestError) {
          throw new BadRequestException('Invalid Codeforces handle');
        }
        throw new BadGatewayException('Codeforces is unavailable, try again later');
      }
    }

    const user = new User();
    user.username = username;
    user.email = email;
    user.salt = await bcrypt.genSalt();
    user.password = await this.hashPassword(password, user.salt!);
    user.codeforcesHandle = codeforcesHandle;
    user.xp = 0; 
    user.level = 1;
    user.rating = rating; 
    try {
      await this.userRepository.save(user);
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('Username already taken');
      } else {
        throw new InternalServerErrorException(error.message);

      }
    }
  }

  async login(credentials: UserLoginDto) {
    const { username, password } = credentials;
    // We can log in via username or email
    const user = await this.userRepository
      .createQueryBuilder('user')
      .where('user.username = :username or user.email = :username', {
        username: username,
      })
      .getOne();
    if (!user) throw new NotFoundException('Wrong username or password');

    // Check password if user exists
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (isPasswordValid) {
      const payload = {
        userId: user.id,
        username: user.username,
        email: user.email,
      };
      const jwt = await this.jwtService.sign(payload);
      return {
        access_token: jwt,
      };
    } else {
      // If password is wrong
      throw new NotFoundException('Wrong username or password');
    }
  }
  private async hashPassword(password: string, salt: string): Promise<string> {
    return bcrypt.hash(password, salt);
  }

  async getUserById(id: number): Promise<User> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
        throw new Error(`User with id ${id} not found`);
    }
    return user;
  }

  async getUserLevel(userId: number): Promise<number> {
    const user = await this.getUserById(userId);
    const level =user.level;
    return level;
  }

  /** What any signed-in user may see about another user. */
  async getPublicProfile(id: number): Promise<PublicUserDto> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) throw new NotFoundException('User not found');
    return {
      id: user.id,
      username: user.username,
      codeforcesHandle: user.codeforcesHandle,
      rating: user.rating,
      level: user.level,
      xp: user.xp,
    };
  }

  async addXpToUser(userId: number, xpToAdd: number): Promise<User> {
    const user = await this.getUserById(userId);
    user.xp = user.xp + xpToAdd;
    user.level = getLevelFromXp(user.xp);
    return this.userRepository.save(user);
  }
}
