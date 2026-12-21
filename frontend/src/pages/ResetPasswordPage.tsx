import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AuthCard, { inputClass, labelClass, primaryButtonClass } from '../components/AuthCard';
import { useAuth } from '../hooks/useAuth';
import { ApiError } from '../types/api';

const ResetPasswordPage = (): React.JSX.Element => {
  const { token = '' } = useParams();
  const { resetPassword } = useAuth();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError("The passwords don't match.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await resetPassword(token, password);
      navigate('/', { replace: true });
    } catch (err: unknown) {
      setError(err instanceof ApiError ? err.message : "Couldn't reset the password. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      title="Choose a new password"
      subtitle="You'll be signed in afterwards."
      error={error}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[13px]">
        <div className="flex flex-col gap-[5px]">
          <label htmlFor="reset-password" className={labelClass}>
            New password
          </label>
          <input
            id="reset-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-[5px]">
          <label htmlFor="reset-confirm" className={labelClass}>
            Confirm password
          </label>
          <input
            id="reset-confirm"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={inputClass}
          />
        </div>
        <button type="submit" disabled={submitting} className={primaryButtonClass}>
          {submitting ? 'Saving...' : 'Save and sign in'}
        </button>
      </form>

      <Link
        to="/forgot-password"
        className="text-center text-[13px] font-semibold text-[#805626] hover:underline dark:text-[#d6b886]"
      >
        Need a new link?
      </Link>
    </AuthCard>
  );
};

export default ResetPasswordPage;
