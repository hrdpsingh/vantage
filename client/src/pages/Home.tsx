import { Pageview } from "@mui/icons-material";
import { Header } from "../components/Header";
import { Sample } from "../components/Sample";

export function Home() {

  return (
    <main className="bg-gray-950 min-h-screen text-gray-300">
      <Header></Header>
      <div className="bg-gray-900 m-6 md:m-20 rounded-md border border-gray-800 flex p-8 flex-col items-center text-8xl space-y-3">
        <span className="text-blue-500"><Pageview fontSize="inherit" color="inherit"></Pageview></span>
        <h2 className="font-bold text-xl text-center">Search for a repository or try the examples below:</h2>
        <div className="flex flex-wrap justify-center gap-4 sm:gap-8 mt-4">
          <Sample repoId="microsoft/vscode"></Sample>
          <Sample repoId="astral-sh/uv"></Sample>
          <Sample repoId="vercel/next.js"></Sample>
          <Sample repoId="rust-lang/rust"></Sample>
        </div>
      </div>
    </main>
  );
}
