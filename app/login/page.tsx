import { Layers } from "lucide-react";
import { signIn } from "../auth";
import google from "../../public/Googlelogo.svg";

const LoginPage = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-200/60">
        <div className="flex flex-col items-center text-center">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
            <Layers className="h-6 w-6" />
          </div>
          <span className="mb-2 inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-600/15">
            Core Machine Learning Group
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Super Rater Tool
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Sign in with your Google account to manage rater rosters and active
            ML evaluation projects.
          </p>
        </div>

        <div className="mt-8">
          <form
            action={async () => {
              "use server";
              await signIn("google");
            }}
          >
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-slate-400 hover:bg-slate-50 active:scale-[0.99]"
            >
              <img className="h-5 w-5" src={google.src} alt="" />
              <span>Continue with Google</span>
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Authorized team members only
        </p>
      </div>
    </main>
  );
};

export default LoginPage;
