import {
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, timingSafeEqual } from 'crypto';

// Bandingkan dua string dengan waktu konstan (hash dulu agar panjangnya sama)
function samaPersis(a: string, b: string): boolean {
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  async login(username: string, password: string) {
    const adminUser = process.env.ADMIN_USERNAME;
    const adminPass = process.env.ADMIN_PASSWORD;

    if (!adminUser || !adminPass || !process.env.JWT_SECRET) {
      throw new ServiceUnavailableException(
        'Login belum dikonfigurasi di server (ADMIN_USERNAME, ADMIN_PASSWORD, JWT_SECRET).',
      );
    }

    const userOk = samaPersis(username, adminUser);
    const passOk = samaPersis(password, adminPass);
    if (!userOk || !passOk) {
      throw new UnauthorizedException('Username atau password salah.');
    }

    const accessToken = await this.jwtService.signAsync({ sub: adminUser });
    return { accessToken, berlakuSelama: '1 jam' };
  }
}