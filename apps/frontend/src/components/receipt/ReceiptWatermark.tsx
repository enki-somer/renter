'use client';

export default function ReceiptWatermark() {
  return (
    <div
      className="receipt-watermark absolute inset-0 flex items-center justify-center pointer-events-none z-0"
      aria-hidden
    >
      <img
        src="/logo/queen.svg"
        alt=""
        className="w-[35%] h-auto object-contain opacity-[0.08] receipt-watermark-img"
      />
    </div>
  );
}
