"use client";
import { useState } from "react";
import type { Period } from "@/types";
import { AlertCircle } from "lucide-react";

const periods: Period[] = [
  "1 month",
  "3 months",
  "6 months",
  "1 year",
  "All time",
];


export default function Home() {

  const [githubURL, setGithubURL] = useState<string>("");
  const [period, setPeriod] = useState<Period | "">("");
  const [urlError, setUrlError] = useState<string>("");
  const [periodError, setPeriodError] = useState<string>("");


  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setUrlError("");
    setPeriodError("");

    if (!period) {
      setPeriodError("Please select a time period.");
      return;
    }

    try {
      const url = new URL(githubURL);

      if (url.protocol !== "https:") {
        setUrlError("Please use an HTTPS GitHub profile URL.");
        return;
      }
      if (url.hostname !== "github.com") {
        setUrlError("Please enter a valid GitHub profile URL.");
        return;
      }
      const pathParts = url.pathname.split("/").filter(Boolean);

      if (pathParts.length !== 1) {
        setUrlError("Please enter a GitHub profile URL, not a repository URL.");
        return;
      }

      console.log("GitHub URL:", githubURL);
      console.log("GitHub username:", pathParts[0]);
      console.log("Selected period:", period);

    } catch {
      setUrlError("Please enter a valid GitHub profile URL.");
      return;
    }
  };

  return (
    <>
      <div className="font-sans flex min-h-screen flex-col items-center justify-center px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
        <div className="flex flex-col items-center mb-10 gap-3">
          <h1 className="font-heading text-5xl sm:text-7xl lg:text-8xl bg-linear-to-b from-red-500 via-accent-secondary to-highlight bg-clip-text text-transparent [-webkit-text-stroke:1.5px_var(--accent)]">Git Back</h1>
          <p className="max-w-xl text-center text-sm leading-relaxed tracking-wide sm:text-base lg:text-lg">Look back at your GitHub journey and see how far you've come.</p>
        </div>
        <div className="w-full max-w-xl rounded-2xl border border-border bg-surface p-5 sm:p-8 shadow-[0_0_30px_rgba(66,189,245,0.08)]">
          <form className="flex flex-col items-center gap-6" onSubmit={handleSubmit}>
            <div className="flex w-full max-w-md flex-col gap-2">

              <label htmlFor="github-url" className="font-sans text-sm tracking-wider text-muted">
                GitHub profile URL:

              </label>
              <input
                id="github-url"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 font-sans text-sm text-foreground placeholder:text-muted outline-none transition duration-200 focus:border-accent focus:ring-2 focus:ring-accent/30"
                type="url"
                required
                placeholder="https://github.com/username"
                value={githubURL}
                onChange={(e) => {
                  setGithubURL(e.target.value);
                  setUrlError("");
                }}
              />
              <div className="flex min-h-5 items-center gap-2">
                <div className="flex min-h-5 items-center gap-2">
                  {urlError && (
                    <>
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-highlight" />
                      <p className="text-xs text-highlight">{urlError}</p>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 font-sans text-sm tracking-wide">
              {periods.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`rounded-xl border px-3 py-2 sm:px-4 transition-all duration-200 active:scale-95 ${period === option
                    ? "border-accent-secondary bg-accent-secondary/15 text-highlight shadow-[0_0_10px_rgba(232,91,50,0.15)]"
                    : "border-accent bg-transparent text-accent hover:-translate-y-1 hover:bg-accent/10 hover:shadow-[0_0_12px_rgba(66,189,245,0.2)]"
                    }`}
                  onClick={() => {
                    setPeriod(option);
                    setPeriodError("");
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
            <div className="flex min-h-5 items-center gap-2">
              {periodError && (
                <>
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-highlight" />
                  <p className="text-xs text-highlight">{periodError}</p>
                </>
              )}
            </div>

            <button
              type="submit"
              className="rounded-xl bg-accent px-8 py-3 font-sans text-sm font-bold tracking-wider text-background shadow-[0_0_15px_rgba(66,189,245,0.2)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_0_24px_rgba(66,189,245,0.45)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              Let's Go Back
            </button>
          </form>
        </div>

      </div>

    </>
  );
}
