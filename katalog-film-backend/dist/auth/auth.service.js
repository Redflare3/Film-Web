"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const crypto_1 = require("crypto");
function samaPersis(a, b) {
    const ha = (0, crypto_1.createHash)('sha256').update(a).digest();
    const hb = (0, crypto_1.createHash)('sha256').update(b).digest();
    return (0, crypto_1.timingSafeEqual)(ha, hb);
}
let AuthService = class AuthService {
    jwtService;
    constructor(jwtService) {
        this.jwtService = jwtService;
    }
    async login(username, password) {
        const adminUser = process.env.ADMIN_USERNAME;
        const adminPass = process.env.ADMIN_PASSWORD;
        if (!adminUser || !adminPass || !process.env.JWT_SECRET) {
            throw new common_1.ServiceUnavailableException('Login belum dikonfigurasi di server (ADMIN_USERNAME, ADMIN_PASSWORD, JWT_SECRET).');
        }
        const userOk = samaPersis(username, adminUser);
        const passOk = samaPersis(password, adminPass);
        if (!userOk || !passOk) {
            throw new common_1.UnauthorizedException('Username atau password salah.');
        }
        const accessToken = await this.jwtService.signAsync({ sub: adminUser });
        return { accessToken, berlakuSelama: '1 jam' };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map