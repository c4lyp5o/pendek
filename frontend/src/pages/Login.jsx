import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSession } from "../context/session";
import { Brand } from "../ez/Shell";
import { btn, cx, inputCls, labelCls, panelPad } from "../ez/ui";

export default function Login() {
	const navigate = useNavigate();
	const { session, isLoading, login } = useSession();
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");

	useEffect(() => {
		if (session.isLoggedIn) navigate("/dashboard");
	}, [session, navigate]);

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");
		try {
			await login({ username, password });
		} catch (err) {
			setError(err.message);
		}
	};

	return (
		<div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 py-10">
			<Link to="/">
				<Brand name="pendek" scope="Sign in" />
			</Link>
			<form onSubmit={handleSubmit} className={cx(panelPad, "w-full max-w-sm space-y-4")}>
				<h1 className="text-[15px] font-semibold">Sign in</h1>
				<div>
					<label htmlFor="username" className={labelCls}>
						Username
					</label>
					<input
						id="username"
						value={username}
						onChange={(e) => setUsername(e.target.value)}
						className={inputCls}
						autoComplete="username"
						required
					/>
				</div>
				<div>
					<label htmlFor="password" className={labelCls}>
						Password
					</label>
					<input
						id="password"
						type="password"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						className={inputCls}
						autoComplete="current-password"
						required
					/>
				</div>
				{error && (
					<p role="alert" className="text-[13px] text-bad">
						{error}
					</p>
				)}
				<button type="submit" disabled={isLoading} className={cx(btn.base, btn.primary, "w-full")}>
					{isLoading ? "Signing in…" : "Sign in"}
				</button>
				<p className="text-[12px] text-mute">An administrator creates accounts.</p>
			</form>
		</div>
	);
}
