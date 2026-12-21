"use client";
import { useEffect, useState } from "react";
import type { Period, GitHubUser, GitHubRepo, ProjectAnalysis, GitHubTreeResponse, SourceFile, ExploredConcept } from "@/types";
import { AlertCircle } from "lucide-react";
import getStartDate from "@/utils/date";
import analyzeRepository, {
  type RepositoryInput,
} from "@/utils/analyzeRepository";
import confetti from "canvas-confetti";
import getScanToken from "@/lib/getScanToken";

const periods: Period[] = [
  "1 month",
  "3 months",
  "6 months",
  "1 year",
  "All time",
];

const STORAGE_KEY = "git-back-data";

export default function Home() {

  const [username, setUsername] = useState<string>("");
  const [period, setPeriod] = useState<Period>("6 months");
  const [usernameError, setUsernameError] = useState<string>("");
  const [githubUser, setGithubUser] = useState<GitHubUser | null>(null);
  const [projectAnalyses, setProjectAnalyses] = useState<ProjectAnalysis[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingGithub, setIsLoadingGithub] = useState(false);
  const [isStorageLoaded, setIsStorageLoaded] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  useEffect(() => {
    document.body.style.overflow =
      isLoadingGithub || isAnalyzing ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isLoadingGithub, isAnalyzing]);

  useEffect(() => {//Restore saved data when Git Back opens
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData) {
      try {
        const data = JSON.parse(savedData);

        setUsername(data.username ?? "");
        setPeriod(data.period ?? "6 months");
        setGithubUser(data.githubUser ?? null);
        setProjectAnalyses(data.projectAnalyses ?? []);
      } catch (error) {
        console.error("Error restoring saved data:", error);
      }
    }

    setIsStorageLoaded(true);
  }, []);

  useEffect(() => {//Save data whenever it changes
    if (!isStorageLoaded) return;

    const dataToSave = {
      username,
      period,
      githubUser,
      projectAnalyses: projectAnalyses.map((project) => ({
        ...project,
        sourceFiles: [],
      })),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  }, [username, period, githubUser, projectAnalyses, isStorageLoaded]);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoadingGithub) return;
    setUsernameError("");

    const trimmedUsername = username.trim();

    if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(trimmedUsername)) {
      setUsernameError("Please enter a valid GitHub username.");
      return;
    }

    setIsLoadingGithub(true);

    const scanToken = await getScanToken();

    try {
      const userResponse = await fetch(
        `/api/github?username=${encodeURIComponent(trimmedUsername)}`,
        {
          headers: {
            "x-git-back-scan-token": scanToken,
          },
        }
      );

      if (!userResponse.ok) {
        const errorData = await userResponse.json();
        throw new Error(errorData.error || "Failed to fetch GitHub user.");
      }

      const githubUser: GitHubUser = await userResponse.json();


      const reposResponse = await fetch(
        `/api/github?username=${encodeURIComponent(trimmedUsername)}&resource=repos`,
        {
          headers: {
            "x-git-back-scan-token": scanToken,
          },
        }
      );

      if (!reposResponse.ok) {
        const errorData = await reposResponse.json();
        throw new Error(errorData.error || "Failed to fetch repositories.");
      }

      const githubUserRepo: GitHubRepo[] = await reposResponse.json();

      const startDate = getStartDate(period);

      const reposInPeriod = githubUserRepo.filter((repo) => {
        if (repo.fork) {
          return false;
        }

        if (!startDate) {
          return true;
        }

        return new Date(repo.created_at) >= startDate;


      });

      const analyses = await Promise.all(
        reposInPeriod.map((repo) =>
          analyzeRepository(trimmedUsername, {
            id: repo.id,
            name: repo.name,
            htmlUrl: repo.html_url,
            description: repo.description,
            createdAt: repo.created_at,
            defaultBranch: repo.default_branch,
          }, scanToken)
        )
      );

      setProjectAnalyses(analyses);
      setGithubUser(githubUser);

    } catch (error) {
      if (error instanceof Error) {
        setUsernameError(error.message);
      }
    } finally {
      setIsLoadingGithub(false);
    }


  };

  const handleProjectClick = async (project: ProjectAnalysis) => {
    if (isAnalyzing) return;

    setSelectedProject(project);
    setAnalysisError(null);

    if (project.concepts.length > 0) {
      return;
    }

    setIsAnalyzing(true);

    try {
      const repositoryInput: RepositoryInput = {
        id: project.repoId,
        name: project.name,
        htmlUrl: project.htmlUrl,
        description: project.description,
        createdAt: project.createdAt,
        defaultBranch: project.defaultBranch,
      };

      let refreshedProject = project;

      if (project.sourceFiles.length === 0) {
        const scanToken = await getScanToken();

        refreshedProject = await analyzeRepository(
          username,
          repositoryInput,
          scanToken
        );
      }

      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(refreshedProject),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error?.message ||
          "Something went wrong. Please try again."
        );
      }

      const updatedProject = {
        ...refreshedProject,
        concepts: data.concepts,
      };

      setSelectedProject(updatedProject);

      setProjectAnalyses((prev) =>
        prev.map((item) =>
          item.repoId === project.repoId ? updatedProject : item
        )
      );

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#42BDF5", "#E85B32", "#F7C65B", "#F7F3EB"],
      });
    } catch (error) {
      console.error("AI analysis error:", error);

      setAnalysisError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  const groupedProjects = Object.groupBy(
    [...projectAnalyses].sort(
      (a, b) =>
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime()
    ),
    (project) =>
      new Date(project.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
  );

  return (
    <div className="flex min-h-screen flex-col">
      {!githubUser ? (
        // Landing page
        <main className="font-sans flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          {/* this is the heading  */}
          <div className="flex flex-col items-center mb-10 gap-3">
            <h1 className="font-heading text-5xl sm:text-7xl lg:text-8xl bg-linear-to-b from-red-500 via-accent-secondary to-highlight bg-clip-text text-transparent [-webkit-text-stroke:1.5px_var(--accent)]">Git Back</h1>
            <p className="max-w-xl text-center text-sm leading-relaxed tracking-wide sm:text-base lg:text-lg">Look back at your GitHub journey and see how far you've come.</p>
          </div>
          {/* this is the input form  */}
          <div className="w-full max-w-xl rounded-2xl border border-border bg-surface p-5 sm:p-8 shadow-[0_0_30px_rgba(66,189,245,0.08)]">
            <form className="flex flex-col items-center gap-6" onSubmit={handleSubmit}>
              <div className="flex w-full max-w-md flex-col gap-2">

                <label htmlFor="github-username" className="font-sans text-sm tracking-wider text-muted">
                  GitHub username:

                </label>
                <input
                  id="github-username"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 font-sans text-sm text-foreground placeholder:text-muted outline-none transition duration-200 focus:border-accent focus:ring-2 focus:ring-accent/30"
                  type="text"
                  required
                  placeholder="e.g. purrgrammer"
                  value={username}
                  disabled={isLoadingGithub}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setUsernameError("");
                  }}
                />
                <div className="flex min-h-5 items-center gap-2">
                  {usernameError && (
                    <>
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-highlight" />
                      <p className="text-xs text-highlight">{usernameError}</p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3 font-sans text-sm tracking-wide">
                {periods.map((option) => (
                  <button
                    key={option}
                    type="button"
                    disabled={isLoadingGithub}
                    className={`rounded-xl border px-3 py-2 sm:px-4 transition-all duration-200 active:scale-95 ${period === option
                      ? "border-accent-secondary bg-accent-secondary/15 text-highlight shadow-[0_0_10px_rgba(232,91,50,0.15)]"
                      : "border-accent bg-transparent text-accent hover:-translate-y-1 hover:bg-accent/10 hover:shadow-[0_0_12px_rgba(66,189,245,0.2)]"
                      }`}
                    onClick={() => {
                      setPeriod(option);
                    }}
                  >
                    {option}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={isLoadingGithub}
                className="rounded-xl bg-accent px-8 py-3 font-sans text-sm font-bold tracking-wider text-background shadow-[0_0_15px_rgba(66,189,245,0.2)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_0_24px_rgba(66,189,245,0.45)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                {isLoadingGithub ? "Looking Back..." : "Let's Go Back"}
              </button>
            </form>
          </div>
        </main>
      ) : (
        // Results page
        <main className="font-sans  w-full max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <header className="flex items-center justify-between gap-4">
            <h1 className="font-heading text-3xl sm:text-4xl bg-linear-to-b from-red-500 via-accent-secondary to-highlight bg-clip-text text-transparent [-webkit-text-stroke:0.7px_var(--accent)]">
              Git Back
            </h1>

            <button
              type="button"
              onClick={() => {
                setGithubUser(null);
                setSelectedProject(null);
              }}
              className="rounded-xl border border-accent px-5 py-2.5 font-sans text-sm font-bold tracking-wider text-accent shadow-[0_0_15px_rgba(66,189,245,0.1)] transition-all duration-200 hover:-translate-y-1 hover:bg-accent hover:text-background hover:shadow-[0_0_24px_rgba(66,189,245,0.45)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              New Search
            </button>
          </header>
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-[320px_1fr] md:items-start">

            {githubUser && (
              <aside className="w-full md:sticky md:top-8">
                <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-5 sm:p-6">
                  <div className="flex items-center gap-4">
                    <img
                      src={githubUser.avatar_url}
                      alt={`${githubUser.login}'s profile`}
                      className="h-16 w-16 rounded-full border-2 border-accent object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <h2 className="truncate font-heading text-lg text-foreground sm:text-xl">
                        {githubUser.name || githubUser.login}
                      </h2>

                      <p className="mt-1 text-sm text-muted">
                        @{githubUser.login}
                      </p>

                      <a
                        href={githubUser.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block text-xs tracking-wide text-accent transition-colors hover:text-highlight"
                      >
                        VIEW GITHUB PROFILE ↗
                      </a>
                    </div>
                  </div>
                </div>
              </aside>

            )}

            {projectAnalyses.length > 0 ? (
              <div className="mt-0 w-full min-w-0 max-w-5xl space-y-4 md:h-[calc(100vh-8rem)] md:overflow-y-auto md:pr-3 custom-scrollbar">
                <h2 className="font-heading text-xl text-foreground">
                  Your Repositories
                </h2>

                {Object.entries(groupedProjects).map(([month, projects]) => (
                  <div key={month} className="relative pl-8">
                    <div className="absolute left-2 top-2 h-full w-0.5 bg-border" />

                    <div className="absolute left-0 top-1 h-4 w-4 rounded-full border-2 border-accent bg-background" />

                    <h3 className="mb-4 font-heading text-sm text-highlight">
                      {month}
                    </h3>

                    <div className="space-y-3">
                      {(projects ?? []).map((project) => (
                        <div
                          key={project.repoId}
                          onClick={() => handleProjectClick(project)}
                          className="cursor-pointer rounded-xl border border-border bg-surface p-5 transition-colors hover:border-accent"
                        >
                          <h4 className="font-heading text-base text-accent">
                            {project.name}
                          </h4>

                          <p className="mt-2 text-sm text-muted">
                            {project.description || "No description available."}
                          </p>

                          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                            <span className="text-xs text-highlight">
                              {project.languages.join(", ") || "Language not specified"}
                            </span>

                            <span className="self-end text-xs font-bold text-accent sm:self-auto">
                              {project.concepts.length > 0
                                ? "VIEW ANALYSIS →"
                                : "ANALYSE PROJECT →"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-8 text-center text-sm text-muted">
                No repositories found for this time period.
              </p>
            )}
          </div>

          {selectedProject && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
              <div className="relative max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
                <div className="max-h-[85vh] overflow-y-auto p-5 sm:p-8 custom-scrollbar">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-muted transition-colors hover:border-accent hover:text-accent"
                    aria-label="Close analysis"
                  >
                    ✕
                  </button>
                  <h2 className="font-heading text-xl text-accent">
                    {selectedProject.name}
                  </h2>

                  <div className="mt-5">
                    <h3 className="font-heading text-sm text-highlight">
                      Languages
                    </h3>
                    <p className="mt-2 text-sm text-muted">
                      {selectedProject.languages.join(", ") || "None detected"}
                    </p>
                  </div>

                  <div className="mt-5">
                    <h3 className="font-heading text-sm text-highlight">Frameworks</h3>
                    <p className="mt-2 text-sm text-muted">
                      {selectedProject.frameworks.join(", ") || "None detected"}
                    </p>
                  </div>

                  <div className="mt-5">
                    <h3 className="font-heading text-sm text-highlight">Tools</h3>
                    <p className="mt-2 text-sm text-muted">
                      {selectedProject.tools.join(", ") || "None detected"}
                    </p>
                  </div>

                  <div className="mt-5">
                    <h3 className="font-heading text-sm text-highlight">
                      Concepts explored
                    </h3>

                    {selectedProject.concepts.length > 0 ? (
                      <div className="mt-3 space-y-4">
                        {selectedProject.concepts.map((concept) => (
                          <div key={concept.name}>
                            <h4 className="text-sm font-semibold text-accent">
                              {concept.name}
                            </h4>
                            <p className="mt-1 text-sm text-muted">
                              {concept.description}
                            </p>
                            <p className="mt-1 text-xs text-muted">
                              Evidence: {concept.evidence.join(", ")}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : analysisError ? (
                      <div className="mt-3 rounded-xl border border-border bg-background/50 p-4">
                        <p className="text-sm text-muted">
                          {analysisError}
                        </p>

                        <button
                          type="button"
                          onClick={() => handleProjectClick(selectedProject)}
                          disabled={isAnalyzing}
                          className="mt-4 rounded-lg border border-accent px-4 py-2 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-background disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Try again
                        </button>
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-muted">
                        No concepts identified.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      )}
      <footer className="mt-auto w-full py-4 text-center text-xs text-muted">
        <span>Had an itch. Scratched it.</span>
        {" · "}
        <a
          href="https://github.com/sameeksha-dalvi"
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-accent"
        >
          GitHub
        </a>
      </footer>
      {(isLoadingGithub || isAnalyzing) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 px-6 py-8 backdrop-blur-sm animate-loading-in">
          <div className="flex w-full max-w-sm flex-col items-center text-center">
            <div className="h-12 w-12 shrink-0 animate-spin rounded-full border-4 border-border border-t-accent shadow-[0_0_20px_rgba(66,189,245,0.2)]" />

            {isLoadingGithub ? (
              <>
                <p className="mt-6 font-heading text-base leading-relaxed text-accent sm:text-lg">
                  Travelling back through your GitHub history...
                </p>

                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Gathering your repositories and exploring their contents.
                </p>

                <p className="mt-4 text-xs leading-relaxed text-muted">
                  This may take a little while, especially if you have many repositories.
                </p>
              </>
            ) : (
              <>
                <p className="mt-6 font-heading text-base leading-relaxed text-accent sm:text-lg">
                  Analysing your project...
                </p>

                <p className="mt-3 text-sm leading-relaxed text-muted">
                  We're examining your code to discover the concepts you've explored.
                </p>

                <p className="mt-4 text-xs leading-relaxed text-muted">
                  This may take up to a minute. Thanks for your patience!
                </p>
              </>
            )}
          </div>
        </div>
      )}
      {/* {process.env.NODE_ENV === "development" && (
        <button
          type="button"
          onClick={() => {
            confetti({
              particleCount: 100,
              spread: 70,
              origin: { y: 0.6 },
              colors: ["#42BDF5", "#E85B32", "#F7C65B", "#F7F3EB"],
            });
          }}
          className="rounded-xl border border-accent px-4 py-2 text-accent"
        >
          Test Confetti
        </button>
      )} */}
    </div>
  );
}
