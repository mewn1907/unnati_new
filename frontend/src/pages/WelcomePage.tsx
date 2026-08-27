import { useNavigate } from "react-router-dom";

import { setRole } from "@/services/role";

const CHOICES = [
  {
    role: "farmer" as const,
    icon: "agriculture",
    title: "I'm a Farmer",
    subtitle: "Sell smarter — pool loads, find return trucks, maximise mandi profit.",
    points: ["List your produce in seconds", "AI finds the best mandi & truck", "Split transport cost by pooling"],
  },
  {
    role: "driver" as const,
    icon: "local_shipping",
    title: "I'm a Truck Driver",
    subtitle: "Haul fuller — discover ready farmer loads along your route.",
    points: ["See loads waiting near you", "Fill your truck before you roll", "Earn more on every trip"],
  },
];

export default function WelcomePage() {
  const navigate = useNavigate();

  return (
    <div className="relative w-full min-h-[calc(100vh-5rem)] py-16 px-container-padding flex flex-col items-center justify-center overflow-hidden">
      {/* Ambient background FX — same treatment as farmer hero */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] mix-blend-screen opacity-50"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[80px] mix-blend-screen opacity-50"></div>
      </div>

      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center text-center gap-10">
        <img
          src="/unnati_logo.png"
          alt="Unnati logo"
          className="h-20 w-20 rounded-full object-cover ring-1 ring-primary/30 shadow-glow"
        />
        <div className="flex flex-col gap-3">
          <div className="inline-flex items-center self-center px-3 py-1.5 rounded-full bg-tertiary/20 text-tertiary font-label-mono text-label-mono shadow-sm shadow-tertiary/10 ring-1 ring-tertiary/30">
            <span className="w-1.5 h-1.5 rounded-full bg-tertiary mr-2 animate-pulse"></span>
            WELCOME TO UNNATI
          </div>
          <h1 className="font-display-hero text-display-hero md:text-[56px] md:leading-[64px] text-on-surface tracking-tighter">
            WHO ARE
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary-fixed to-primary">
              YOU?
            </span>
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl mx-auto">
            One copilot, two superpowers. Choose how you want to use Unnati — you can
            always switch later.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-card-gap w-full">
          {CHOICES.map((choice) => (
            <button
              key={choice.role}
              onClick={() => {
                setRole(choice.role);
                navigate(choice.role === "farmer" ? "/" : "/driver");
              }}
              className="group relative text-left bg-[rgba(16,24,20,0.6)] backdrop-blur-xl rounded-2xl p-8 ring-1 ring-primary/15 shadow-xl shadow-surface-container-lowest flex flex-col gap-6 transition-all duration-300 hover:-translate-y-1 hover:ring-primary/50 hover:bg-[rgba(16,24,20,0.8)]"
            >
              <div className="absolute inset-0 pointer-events-none rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity bg-[radial-gradient(circle_at_50%_0%,rgba(78,222,163,0.12)_0%,transparent_70%)]"></div>
              <div className="relative z-10 flex items-center justify-between">
                <div className="w-14 h-14 rounded-xl bg-primary/15 ring-1 ring-outline/20 flex items-center justify-center group-hover:bg-primary/25 group-hover:ring-primary/40 transition-colors">
                  <span className="material-symbols-outlined text-primary text-[28px]">
                    {choice.icon}
                  </span>
                </div>
                <span className="font-label-mono text-label-mono text-on-surface-variant group-hover:text-primary transition-colors uppercase tracking-widest flex items-center gap-1">
                  Continue
                  <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </span>
              </div>
              <div className="relative z-10 flex flex-col gap-2">
                <h2 className="font-headline-md text-headline-md text-on-surface text-2xl">
                  {choice.title}
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant text-sm">
                  {choice.subtitle}
                </p>
              </div>
              <ul className="relative z-10 flex flex-col gap-2 pt-4 border-t border-outline-variant/20">
                {choice.points.map((point) => (
                  <li key={point} className="flex items-center gap-2.5 text-sm text-on-surface-variant">
                    <span className="material-symbols-outlined text-primary text-[18px]">
                      check_circle
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </button>
          ))}
        </div>

        <p className="font-label-mono text-label-mono text-on-surface-variant/60 uppercase tracking-widest text-xs">
          Demo build · seeded prototype data · sign-in coming soon
        </p>
      </div>
    </div>
  );
}
