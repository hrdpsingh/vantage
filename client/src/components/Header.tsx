import { useState } from "react";
import logo from "../assets/logo.svg"
import { Input } from "./Input";
import { PatDialog } from "./PatDialog";
import { useNavigate } from "react-router";
import { Key, Search } from "@mui/icons-material";
import { Link } from "react-router"

export function Header() {
  const [repoId, setRepoId] = useState("");
  const [patOpen, setPatOpen] = useState(false);
  const [username, repository] = repoId.split("/")

  const navigate = useNavigate();

  const handleClick = () => {
    void navigate("/dashboard", {
      state: { username: username, repository: repository },
    });
    setRepoId("")
  };

  return (
    <header className="bg-gray-900 border-b border-gray-800 h-14 sticky top-0 z-50 px-4 flex items-center">
      <Link to="/" className="mr-auto">
        <div className="space-x-2 flex items-center">
          <img src={logo} width={24}></img>
          <h1 className="font-bold text-gray-300">Vantage</h1>
        </div>
      </Link>
      <div className="flex items-center space-x-2">
        <button
          className="cursor-pointer text-gray-300 bg-gray-800 rounded-md border border-gray-700 p-1 hover:text-blue-400 flex justify-center"
          onClick={() => setPatOpen(true)}
          title="GitHub token and rate limit"
        >
          <Key fontSize="small"></Key>
        </button>
        <Input placeholder="Example: microsoft/vscode" value={repoId} onChange={(event) => setRepoId(event.target.value)}></Input>
        <button
          className="cursor-pointer text-gray-300 bg-gray-800 disabled:text-gray-500 disabled:cursor-default rounded-r-md py-1 px-2"
          onClick={handleClick}
          disabled={!repoId}
        >
          <Search></Search>
        </button>
      </div>
      {patOpen && <PatDialog open={patOpen} onClose={() => setPatOpen(false)}></PatDialog>}
    </header>
  );
}