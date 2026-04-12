import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Spinner from "../components/ui/Spinner";
import { useAuthStore } from "../store/authStore";

export default function AuthCallback() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const params = new URLSearchParams(window.location.search);
    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");
    const serializedUser = params.get("user");

    if (!accessToken || !refreshToken || !serializedUser) {
      toast.error("Login failed. Please try again.");
      navigate("/login", { replace: true });
      return;
    }

    try {
      const user = JSON.parse(serializedUser);
      login(accessToken, user, refreshToken);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      toast.error("Login failed. Please try again.");
      navigate("/login", { replace: true });
    }
  }, [login, navigate]);

  return (
    <div className="page-shell flex min-h-screen items-center justify-center px-4">
      <div className="glass-panel flex w-full max-w-sm flex-col items-center gap-4 p-8 text-center">
        <Spinner className="h-6 w-6" />
        <div>
          <p className="font-display text-2xl font-semibold text-ink">Logging you in...</p>
          <p className="mt-2 text-sm text-slate-500">We are securely finishing your sign-in.</p>
        </div>
      </div>
    </div>
  );
}
