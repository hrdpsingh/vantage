import { NearMe } from "@mui/icons-material";
import { useNavigate } from "react-router";

export function Sample({ repoId }: { repoId: string }) {
    const [username, repository] = repoId.split("/")
    const navigate = useNavigate();

    const handleClick = () => {
        void navigate("/dashboard", {
            state: { username: username, repository: repository },
        });
    };

    return (
        <button
            className="cursor-pointer bg-gray-800 rounded-md border border-gray-700 p-2 text-xl flex items-center space-x-2 hover:text-blue-400"
            onClick={handleClick}
        >
            <NearMe></NearMe>
            <p>{repoId}</p>
        </button>
    );
}