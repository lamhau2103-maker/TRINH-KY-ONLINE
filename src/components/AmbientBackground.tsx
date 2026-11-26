export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-[#E0F2FE] via-[#F0F9FF] to-[#F8FAFC] pointer-events-none"
    >
      {/* Sky Cyan Orb */}
      <div className="sky-orb-animate absolute -top-24 -left-20 w-[460px] h-[460px] rounded-full bg-[#38BDF8] opacity-35 blur-[110px]" />

      {/* Ocean Blue Orb */}
      <div className="sky-orb-animate-delayed absolute top-[18%] -right-24 w-[500px] h-[500px] rounded-full bg-[#60A5FA] opacity-35 blur-[110px]" />

      {/* Soft Indigo Orb */}
      <div className="sky-orb-animate absolute -bottom-28 left-[30%] w-[520px] h-[520px] rounded-full bg-[#818CF8] opacity-35 blur-[110px]" />
    </div>
  );
}
