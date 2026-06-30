import { IsEmail, IsOptional, IsString } from 'class-validator';

export class SignInYasoonDto {
  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsString()
  accessToken: string;
}
