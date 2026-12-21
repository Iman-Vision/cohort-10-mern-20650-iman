import { User, type IUser } from "../models/User.js";

export class UserRepository {
  public findByEmail(email: string): Promise<IUser | null> {
    return User.findOne({ email }).exec();
  }

  public findByEmailWithPassword(email: string): Promise<IUser | null> {
    return User.findOne({ email }).select("+passwordHash").exec();
  }

  public findById(id: string): Promise<IUser | null> {
    return User.findById(id).exec();
  }

  public setPasswordResetToken(id: string, tokenHash: string, expires: Date): Promise<unknown> {
    return User.updateOne(
      { _id: id },
      { passwordResetTokenHash: tokenHash, passwordResetExpires: expires },
    ).exec();
  }

  // Clearing the token in the same update makes each reset link single-use
  public resetPasswordByToken(tokenHash: string, passwordHash: string): Promise<IUser | null> {
    return User.findOneAndUpdate(
      { passwordResetTokenHash: tokenHash, passwordResetExpires: { $gt: new Date() } },
      {
        passwordHash,
        passwordChangedAt: new Date(),
        $unset: { passwordResetTokenHash: 1, passwordResetExpires: 1 },
      },
      { new: true },
    ).exec();
  }

  public create(data: Pick<IUser, "name" | "email" | "passwordHash">): Promise<IUser> {
    return User.create(data);
  }
}

export const userRepository = new UserRepository();
