import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ArrowRight, FolderKanban, Layers, LogOut, Users } from "lucide-react";
import { auth, signOut } from "./auth";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default async function Home() {
  const session = await auth();
  if (!session) redirect("/login");

  const initials = (session.user?.name || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
              <Layers className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold leading-tight tracking-tight text-slate-900">
                Super Rater Tool
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                Core Machine Learning Group
              </span>
            </div>
          </div>

          {session.user && (
            <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white py-1.5 pl-2 pr-2 shadow-sm">
              {session.user.image ? (
                <Image
                  src={session.user.image}
                  alt="profile picture"
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded-full object-cover ring-1 ring-slate-200"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">
                  {initials}
                </div>
              )}
              <div className="hidden pr-1 sm:block">
                <div className="text-xs font-semibold leading-tight text-slate-800">
                  {session.user.name}
                </div>
                {session.user.email && (
                  <div className="text-[11px] leading-tight text-slate-500">
                    {session.user.email}
                  </div>
                )}
              </div>
              <form
                action={async () => {
                  "use server";
                  await signOut();
                }}
              >
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="submit"
                        aria-label="Sign out"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                      >
                        <LogOut className="h-4 w-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Sign out</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </form>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-20">
        <div className="text-center">
          <span className="inline-flex items-center rounded-full bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/15">
            Operations Workspace
          </span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Core Machine Learning Group
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600">
            Centralized roster management, role assignments, and active project
            tracking synchronized with Google Sheets.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          <Link
            href="/srroster"
            className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-500/5"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                <Users className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-semibold text-slate-900">
                Super Rater Roster
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Browse, filter, bulk-edit, and export super rater profiles,
                onboarding milestones, roles, and project assignments.
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600">
              <span>Open Roster</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>

          <Link
            href="/activeprojects"
            className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-500/5"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                <FolderKanban className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-semibold text-slate-900">
                Active Projects
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Track active evaluation workflows, question types, review
                completion counts, and average handling times across projects.
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
              <span>Open Active Projects</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}
