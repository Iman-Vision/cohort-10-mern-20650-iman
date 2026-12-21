import type { Request, Response } from "express";
import { authService, type AuthService } from "../services/authService.js";
import { setAuthCookie, clearAuthCookie } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { logger } from "../logger/index.js";
import type {
  SignupDTO,
  LoginDTO,
  EmailOnlyDTO,
  ResetPasswordDTO,
} from "../validations/authValidation.js";

export class AuthController {
  constructor(private readonly service: AuthService = authService) {}

  public signup = asyncHandler(async (req: Request, res: Response) => {
    const { user, token } = await this.service.signup(req.body as SignupDTO);
    setAuthCookie(res, token);
    res
      .status(201)
      .json({ success: true, message: "Account created successfully", data: { user } });
  });

  public login = asyncHandler(async (req: Request, res: Response) => {
    const { user, token } = await this.service.login(req.body as LoginDTO);
    setAuthCookie(res, token);
    res.json({ success: true, message: "Logged in successfully", data: { user } });
  });

  public checkEmail = asyncHandler(async (req: Request, res: Response) => {
    const exists = await this.service.emailExists((req.body as EmailOnlyDTO).email);
    res.json({ success: true, data: { exists } });
  });

  public forgotPassword = asyncHandler(async (req: Request, res: Response) => {
    await this.service.requestPasswordReset((req.body as EmailOnlyDTO).email);
    res.json({
      success: true,
      message: "If an account exists for that email, a reset link is on its way.",
    });
  });

  public resetPassword = asyncHandler(async (req: Request, res: Response) => {
    const { user, token } = await this.service.resetPassword(req.body as ResetPasswordDTO);
    setAuthCookie(res, token);
    res.json({ success: true, message: "Password updated", data: { user } });
  });

  public logout = (req: Request, res: Response): void => {
    clearAuthCookie(res);
    logger.info({ userId: req.user?.id, event: "user.logout" }, "User logged out");
    res.json({ success: true, message: "Logged out successfully" });
  };

  public getMe = (req: Request, res: Response): void => {
    res.json({ success: true, data: { user: req.user } });
  };
}

export const authController = new AuthController();
