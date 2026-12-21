import type { ReactNode } from 'react';
import alertIcon from '../assets/figma/alert-icon.svg';
import authPattern from '../assets/figma/auth-pattern.svg';
import noteAuthIcon from '../assets/figma/note-auth.svg';
import ThemeToggle from './ThemeToggle';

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
  <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#f7f3ec] px-4 py-[42px] transition-colors dark:bg-[#171614]">
    <img
      src={authPattern}
      alt=""
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-1/2 h-[552px] w-[806px] -translate-x-1/2 -translate-y-1/2 select-none opacity-35 dark:opacity-100"
    />

    <div className="absolute top-6 right-6 z-10">
      <ThemeToggle className="h-[38px] w-[38px] rounded-[9px]" />
    </div>

    <div className="relative z-10 flex w-full max-w-[426px] flex-col gap-5 rounded-[18px] border border-[#d9ccbb] bg-[#fffdf9] px-[34px] py-8 shadow-[0px_12px_38px_0px_rgba(9,8,6,0.09)] transition-colors dark:border-[#413a30] dark:bg-[#22201d]">
      <div className="flex flex-col gap-[5px]">
        <div className="flex items-center gap-[9px] pb-2">
          <span className="flex items-center justify-center rounded-[8px] bg-[#d9b680] p-[7px] dark:bg-[#d6b886]">
            <img src={noteAuthIcon} alt="" width={20} height={20} className="block h-5 w-5" />
          </span>
          <span className="text-[20px] font-semibold leading-[28px] text-[#2c241b] dark:text-[#f0e8db]">
            Notes
          </span>
        </div>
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
    </div>
  </main>
);

export default AuthCard;
