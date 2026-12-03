import { useEffect, useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { Close, Key } from "@mui/icons-material";

interface RateLimit {
  limit: number;
  remaining: number;
  reset: number;
}

export function PatDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [token, setToken] = useState("");
  const [rateLimit, setRateLimit] = useState<RateLimit | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void fetch("https://vantage-ivory-omega.vercel.app/rate-limit")
      .then(async (response) => {
        if (response.ok) {
          setRateLimit((await response.json()) as RateLimit);
        } else {
          setError("Could not load rate limit. Is the server running?");
        }
      })
      .catch(() => setError("Could not load rate limit. Is the server running?"));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const response = await fetch("https://vantage-ivory-omega.vercel.app/pat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      if (response.ok) {
        setRateLimit((await response.json()) as RateLimit);
        setToken("");
      } else {
        const detail = ((await response.json()) as { detail?: unknown }).detail;
        setError(typeof detail === "string" ? detail : "Invalid GitHub token");
      }
    } catch {
      setError("Could not reach the server. Is it running?");
    } finally {
      setSaving(false);
    }
  };

  const resetTime = rateLimit
    ? new Date(rateLimit.reset * 1000).toLocaleTimeString()
    : null;

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/60" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <DialogPanel className="w-full max-w-md rounded-lg bg-gray-900 border border-gray-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-bold text-gray-300 flex items-center space-x-2">
              <Key fontSize="small" />
              <span>GitHub Token</span>
            </DialogTitle>
            <button
              className="cursor-pointer text-gray-400 hover:text-gray-200"
              onClick={onClose}
            >
              <Close fontSize="small" />
            </button>
          </div>

          {rateLimit ? (
            <div className="rounded-lg bg-gray-950 border border-gray-800 p-4 grid grid-cols-2 gap-4">
              <div className="flex flex-col">
                <span className="text-sm text-gray-400">Remaining</span>
                <span className="text-lg font-bold text-gray-300">
                  {rateLimit.remaining} / {rateLimit.limit}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm text-gray-400">Resets at</span>
                <span className="text-lg font-bold text-gray-300">{resetTime}</span>
              </div>
            </div>
          ) : (
            !error && <p className="text-gray-400 text-sm">Loading rate limit...</p>
          )}

          <div className="flex flex-col space-y-1">
            <label htmlFor="pat-input" className="text-sm text-gray-400">
              Personal Access Token
            </label>
            <input
              id="pat-input"
              type="password"
              placeholder="ghp_..."
              className="border border-gray-800 bg-gray-950 rounded-md py-1 px-3 outline-none text-gray-300"
              value={token}
              onChange={(event) => setToken(event.target.value)}
            />
            <a
              href="https://github.com/settings/tokens"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-400 hover:underline self-start"
            >
              Create a token on GitHub
            </a>
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <div className="flex justify-end">
            <button
              className="cursor-pointer text-white bg-gray-800 disabled:text-gray-500 disabled:cursor-default rounded-md border border-gray-700 py-1 px-3"
              onClick={() => void handleSave()}
              disabled={!token || saving}
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
