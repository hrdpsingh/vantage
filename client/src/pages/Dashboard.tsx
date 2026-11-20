import { useLocation } from "react-router";
import { Overview } from "../sections/Overview";
import { Profile } from "../sections/Profile";
import { Languages } from "../sections/Languages";
import { Contributors } from "../sections/Contributors";
import { CommitActivity } from "../sections/CommitActivity";
import { PunchCard } from "../sections/PunchCard";
import { Header } from "../components/Header";

interface State {
  username: string,
  repository: string
}

export function Dashboard() {
  const location = useLocation();
  const state = location.state as State
  const username = state.username;
  const repository = state.repository;

  return (
    <main className="bg-gray-950 min-h-screen text-white">
      <Header></Header>
      <Overview username={username} repository={repository}></Overview>
      <div className="p-8 space-y-8">
        <Profile username={username} repository={repository}></Profile>
        <div className="flex space-x-8">
          <div className="w-fit">
            <Languages username={username} repository={repository}></Languages>
          </div>
          <div className="w-full">
            <PunchCard username={username} repository={repository}></PunchCard>
          </div>
        </div>
        <Contributors
          username={username}
          repository={repository}
        ></Contributors>
        <CommitActivity
          username={username}
          repository={repository}
        ></CommitActivity>
      </div>
    </main>
  );
}
