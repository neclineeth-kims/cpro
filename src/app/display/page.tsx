import Image from "next/image";

export default function DisplayPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-4xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <div className="mb-6">
          <a
            href="/"
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
          >
            ← Back to Home
          </a>
        </div>
        <Image
          className="dark:invert"
          src="/next.svg"
          alt="Next.js logo"
          width={100}
          height={20}
          priority
        />
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            Display Values
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            View labor rates, material costs, equipment analysis, and unit rate analysis.
          </p>
        </div>
        <div className="flex flex-col gap-8 text-base font-medium w-full">
          {/* First Part: Labor Rates, Material Rates, Equipment Rates */}
          <div className="w-full">
            <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
              Part 1: Rates
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
              <a
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-6 text-white transition-colors hover:bg-blue-700"
                href="/display/labor"
              >
                Labor Rates Display
              </a>
              <a
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-green-600 px-6 text-white transition-colors hover:bg-green-700"
                href="/display/material"
              >
                Material Rates Display
              </a>
              <a
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-purple-600 px-6 text-white transition-colors hover:bg-purple-700"
                href="/display/equipment"
              >
                Equipment Rates Display
              </a>
            </div>
          </div>

          {/* Second Part: Analysis Rates */}
          <div className="w-full">
            <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
              Part 2: Analysis
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-1 gap-4 w-full">
              <a
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-orange-600 px-6 text-white transition-colors hover:bg-orange-700"
                href="/display/analysis"
              >
                Analysis Rates Display
              </a>
            </div>
          </div>

          {/* Third Part: Unit Rate Analysis, Bill of Quantity Totals, Labor Total, Material Total */}
          <div className="w-full">
            <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
              Part 3: Totals & Analysis
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
              <a
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-teal-600 px-6 text-white transition-colors hover:bg-teal-700"
                href="/display/unit-rate-analysis"
              >
                Unit Rate Analysis Per Unit
              </a>
              <a
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-indigo-500 px-6 text-white transition-colors hover:bg-indigo-600"
                href="/display/bill-of-quantity-totals"
              >
                Bill of Quantity Totals
              </a>
              <a
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-cyan-600 px-6 text-white transition-colors hover:bg-cyan-700"
                href="/display/labor-total"
              >
                Labor Total
              </a>
              <a
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 text-white transition-colors hover:bg-emerald-700"
                href="/display/material-total"
              >
                Material Total
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
