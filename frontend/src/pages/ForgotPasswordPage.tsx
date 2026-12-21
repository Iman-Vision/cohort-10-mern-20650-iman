import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { forgotPasswordApi } from '../api/authApi';
import AuthCard, { inputClass, labelClass, primaryButtonClass } from '../components/AuthCard';
import { ApiError } from '../types/api';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ForgotPasswordPage = (): React.JSX.Element => {
  const location = useLocation();
  const [email, setEmail] = useState(
    () => (location.state as { email?: string } | null)?.email ?? '',
  );
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError('Enter a valid email address.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await forgotPasswordApi(trimmed);
      setSent(true);
    } catch (err: unknown) {
      setError(err instanceof ApiError ? err.message : "Couldn't send the email. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      title="Reset password"
      subtitle={
        sent
          ? `If an account exists for ${email.trim()}, we've emailed a link to reset the password. It expires in 30 minutes.`
          : "Enter your email and we'll send you a link to choose a new password."
      }
      error={error}
    >
      {!sent && (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[5px]">
          <label htmlFor="forgot-email" className={labelClass}>
            Email
          </label>
          <input
            id="forgot-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />
          <button type="submit" disabled={submitting} className={primaryButtonClass}>
            {submitting ? 'Sending...' : 'Send reset link'}
          </button>
        </form>
      )}

      <Link
        to="/login"
        className="text-center text-[13px] font-semibold text-[#805626] hover:underline dark:text-[#d6b886]"
      >
        Back to sign in
      </Link>
    </AuthCard>
  );
};

export default ForgotPasswordPage;
