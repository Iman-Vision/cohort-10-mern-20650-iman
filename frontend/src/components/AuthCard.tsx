import type { ReactNode } from 'react';
import alertIcon from '../assets/figma/alert-icon.svg';
import AuthLayout from './AuthLayout';

interface AuthCardProps {
  title: string;
  subtitle: string;
  error?: string | null;
  children: ReactNode;
}

export const inputClass =
  'h-[43px] w-full rounded-[8px] border border-[#d9ccbb] bg-[#fffcf7] px-3 text-[13px] leading-[18px] text-[#2c241b] placeholder-[#8c7d6b] transition focus:border-[#805626] focus:outline-none dark:border-[#79705f] dark:bg-[#191816] dark:text-[#f0e8db] dark:placeholder-[#aa9f8e] dark:focus:border-[#d6b886]';

export const labelClass =
  'text-[13px] font-semibold leading-[18px] text-[#2c241b] dark:text-[#f0e8db]';

export const primaryButtonClass =
  'mt-2 flex w-full cursor-pointer items-center justify-center rounded-[8px] bg-[#d9b680] px-[13px] py-3 text-[14px] font-semibold leading-[20px] text-[#241b11] transition hover:bg-[#cca66c] disabled:cursor-not-allowed disabled:bg-[#c7a26b] dark:bg-[#d6b886] dark:hover:bg-[#c8a875]';

const AuthCard = ({ title, subtitle, error, children }: AuthCardProps): React.JSX.Element => (
  <AuthLayout>
    <div className="flex flex-col gap-[5px]">
      <h1 className="font-display text-[36px] font-normal leading-[40px] tracking-[-0.5px] text-[#2c241b] dark:text-[#f0e8db]">
        {title}
      </h1>
      <p className="text-[14px] leading-[21px] text-[#5e5144] dark:text-[#c3b9a8]">{subtitle}</p>
    </div>

    {error && (
      <div
        role="alert"
        className="flex items-start gap-[9px] rounded-[8px] bg-[#fcedea] px-3 py-2.5 text-[12px] leading-[17px] text-[#8f382f] dark:bg-[#352321] dark:text-[#f1aca3]"
      >
        <img
          src={alertIcon}
          alt=""
          width={17}
          height={17}
          className="mt-0.5 block h-[17px] w-[17px] shrink-0"
        />
        <p className="font-semibold">{error}</p>
      </div>
    )}

    {children}
  </AuthLayout>
);

export default AuthCard;
