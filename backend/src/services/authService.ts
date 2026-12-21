import { createHash, randomBytes } from "node:crypto";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import { userRepository, type UserRepository } from "../repositories/userRepository.js";
import type { IUser } from "../models/User.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { logger } from "../logger/index.js";
import { sendMail } from "../utils/mailer.js";
import type { SignupDTO, LoginDTO, ResetPasswordDTO } from "../validations/authValidation.js";
import type { AuthenticatedUser, JwtPayload } from "../types/auth.js";

export interface AuthResult {
  user: AuthenticatedUser;
  token: string;
}

const toAuthUser = (user: IUser): AuthenticatedUser => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
});

const JWT_ALGORITHM = "HS256";
const BCRYPT_ROUNDS = 12;

// Compared against when the email is unknown, so a login costs one bcrypt check either way
// and response time does not reveal whether an account exists.
const DUMMY_PASSWORD_HASH = bcryptjs.hashSync("no-such-user", BCRYPT_ROUNDS);

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;

// Only the hash is stored, so a database leak does not expose usable reset links
const hashResetToken = (token: string): string => createHash("sha256").update(token).digest("hex");

const invalidCredentials = (): AppError =>
  new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");

export class AuthService {
  constructor(private readonly userRepo: UserRepository = userRepository) {}

  public signToken(userId: string): string {
    return jwt.sign({ id: userId }, env.jwtSecret, {
      algorithm: JWT_ALGORITHM,
      expiresIn: env.jwtExpiresIn,
    } as jwt.SignOptions);
  }

  public verifyToken(token: string): JwtPayload {
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: [JWT_ALGORITHM] });
    if (typeof payload === "string" || typeof payload.id !== "string") {
      throw new jwt.JsonWebTokenError("Invalid token payload");
    }
    return payload as JwtPayload;
  }

  public async signup(dto: SignupDTO): Promise<AuthResult> {
    if (await this.userRepo.findByEmail(dto.email)) {
      throw new AppError("A user with this email already exists", 409, "USER_ALREADY_EXISTS");
    }

    const passwordHash = await bcryptjs.hash(dto.password, BCRYPT_ROUNDS);
    const user = await this.userRepo.create({ name: dto.name, email: dto.email, passwordHash });

    const authUser = toAuthUser(user);
    logger.info({ userId: authUser.id, event: "user.signup" }, "User signed up");
    return { user: authUser, token: this.signToken(authUser.id) };
  }

  public async login(dto: LoginDTO): Promise<AuthResult> {
    const user = await this.userRepo.findByEmailWithPassword(dto.email);
    const passwordMatches = await bcryptjs.compare(
      dto.password,
      user?.passwordHash ?? DUMMY_PASSWORD_HASH,
    );

    if (!user || !passwordMatches) {
      logger.warn({ email: dto.email, event: "user.login_failed" }, "Failed login attempt");
      throw invalidCredentials();
    }

    const authUser = toAuthUser(user);
    logger.info({ userId: authUser.id, event: "user.login" }, "User logged in");
    return { user: authUser, token: this.signToken(authUser.id) };
  }

  public async emailExists(email: string): Promise<boolean> {
    return Boolean(await this.userRepo.findByEmail(email));
  }

  public async requestPasswordReset(email: string): Promise<void> {
    const user = await this.userRepo.findByEmail(email);
    if (!user) return;

    const token = randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
    await this.userRepo.setPasswordResetToken(user._id.toString(), hashResetToken(token), expires);

    const link = `${env.clientUrl}/reset-password/${token}`;
    await sendMail(
      user.email,
      "Reset your Notes password",
      `Hi ${user.name},\n\nOpen this link to choose a new password:\n${link}\n\n` +
        "It works once and expires in 30 minutes. If you didn't ask for this, ignore this email.",
    );
    logger.info(
      { userId: user._id.toString(), event: "user.password_reset_requested" },
      "Password reset requested",
    );
  }

  public async resetPassword(dto: ResetPasswordDTO): Promise<AuthResult> {
    const passwordHash = await bcryptjs.hash(dto.password, BCRYPT_ROUNDS);
    const user = await this.userRepo.resetPasswordByToken(hashResetToken(dto.token), passwordHash);
    if (!user) {
      throw new AppError("This reset link is invalid or has expired.", 400, "INVALID_RESET_TOKEN");
    }

    const authUser = toAuthUser(user);
    logger.info({ userId: authUser.id, event: "user.password_reset" }, "Password reset");
    return { user: authUser, token: this.signToken(authUser.id) };
  }

  public async getCurrentUser(
    userId: string,
    tokenIssuedAt?: number,
  ): Promise<AuthenticatedUser & { createdAt: Date }> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new AppError(
        "The user belonging to this token no longer exists",
        401,
        "USER_NOT_FOUND",
      );
    }
    // A password reset signs out every session that started before it
    if (
      tokenIssuedAt !== undefined &&
      user.passwordChangedAt &&
      tokenIssuedAt < Math.floor(user.passwordChangedAt.getTime() / 1000)
    ) {
      throw new AppError("Your password was changed. Please log in again.", 401, "INVALID_TOKEN");
    }
    return { ...toAuthUser(user), createdAt: user.createdAt };
  }
}

export const authService = new AuthService();
