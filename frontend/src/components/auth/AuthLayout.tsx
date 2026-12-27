import { useState, type ReactNode } from 'react';
import { Play } from 'lucide-react';
import { appConfig } from '../../config/appConfig';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

const DOCTORS_PHOTO_URL =
  'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=1200&q=80';

const AuthLayout = ({ title, subtitle, children }: AuthLayoutProps) => {
  const [imgError, setImgError] = useState(false);

  return (
    <main className="flex min-h-screen w-full bg-[#0d2b30]">
      {/* Left panel: Doctors photo with overlay */}
      <div className="relative hidden w-1/2 overflow-hidden bg-[#10383e] lg:block">
        {!imgError && (
          <img
            src={DOCTORS_PHOTO_URL}
            alt="Doctors consulting at Smart Hospital"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-center"
          />
        )}

        {/* Dark gradient & subtle teal diagonal accent */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#07191c]/90 via-[#0d2b30]/35 to-[#0d2b30]/20" />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-[#0d2b30]"
          style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
        />

        {/* Bottom-left hero copy */}
        <div className="absolute bottom-14 left-10 right-16 z-10 text-white">
          <h2 className="text-3xl font-semibold leading-snug tracking-tight">
            We are ready to help you
            <br />
            meet your doctor today!
          </h2>
          <p className="mt-3 flex items-center gap-2 text-sm text-slate-200">
            <Play className="h-3.5 w-3.5 fill-[#67cbb9] text-[#67cbb9]" />
            <span>Bringing quality healthcare delivery to everyone</span>
          </p>
        </div>
      </div>

      {/* Right panel: Dark teal backdrop + white card */}
      <div className="flex w-full flex-col items-center justify-center bg-[#0d2b30] px-6 py-10 lg:w-1/2">
        {/* Brand header */}
        <div className="mb-7 flex items-center gap-2">
          <span className="text-2xl font-bold tracking-tight text-white">
            {appConfig.appName}
          </span>
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-[#4ea8de] text-lg font-extrabold leading-none text-white">
            +
          </span>
        </div>

        {/* White rounded card */}
        <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-2xl">
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>

          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  );
};

export default AuthLayout;
