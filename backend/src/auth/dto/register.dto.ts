import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Length, Matches, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({
    example: '',
    description: 'Email único del usuario',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: '',
    description: 'Username único (letras, números y guiones bajos)',
  })
  @IsString()
  @Length(3, 20)
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'username solo puede contener letras, números y guiones bajos',
  })
  username: string;

  @ApiProperty({
    example: '',
    description: 'Nombre visible en el perfil',
  })
  @IsString()
  @Length(2, 60)
  displayName: string;

  @ApiProperty({
    example: '',
    description: 'Contraseña (mínimo 8 caracteres)',
    minLength: 8,
  })
  @IsString()
  @MinLength(8, { message: 'la contraseña debe tener al menos 8 caracteres' })
  password: string;
}
