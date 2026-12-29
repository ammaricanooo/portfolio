"use client";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-50 text-black flex flex-col items-center justify-center px-6 antialiased">
        <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 mb-4">
          /Fatal
        </p>
        <h1 className="font-serif text-4xl md:text-6xl uppercase leading-none text-center mb-6">
          Application Error
        </h1>
        <p className="font-mono text-xs md:text-sm text-zinc-600 mb-8 max-w-md text-center leading-relaxed">
          The application encountered a critical error. Please retry to reload the page.
        </p>
        {error.digest && (
          <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 mb-8">
            Ref: {error.digest}
          </p>
        )}
        <button
          type="button"
          onClick={() => reset()}
          className="border border-black bg-black text-white px-8 py-3 font-mono text-xs uppercase tracking-widest cursor-pointer"
        >
          Reload Page
        </button>
      </body>
    </html>
  );
}
