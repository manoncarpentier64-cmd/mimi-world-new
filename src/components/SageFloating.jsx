
export default function SageFloating() {
  return (
    <>
      <style>{`
        @keyframes mimiSageFloatNov2026 {
          0% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-70px);
          }
          100% {
            transform: translateY(0);
          }
        }

        .mimi-sage-noel {
          position: fixed !important;
          right: 20px !important;
          bottom: 20px !important;
          width: 190px !important;
          height: auto !important;
          z-index: 999999 !important;
          pointer-events: none;
          animation: mimiSageFloatNov2026 1.6s ease-in-out infinite !important;
          filter: drop-shadow(0 0 15px rgba(147, 197, 253, 0.6));
        }

        @media (max-width: 600px) {
          .mimi-sage-noel {
            width: 125px !important;
            right: 10px !important;
            bottom: 10px !important;
          }
        }
      `}</style>

      <img
        className="mimi-sage-noel"
        src="/sage-noel.png"
        alt="Sage de Noël"
      />
    </>
  )
}
