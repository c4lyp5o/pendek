import { useState } from "react";
import { Link } from "react-router-dom";
import { ShortLink } from "../components/ShortLink";
import { UrlRows } from "../components/UrlRows";
import { useSession } from "../context/session";
import { Brand, Shell } from "../ez/Shell";
import { toast } from "../ez/toast";
import { btn, cx, Panel } from "../ez/ui";
import { api } from "../lib/api";
import { toBody, urlProblem, useUrlRows } from "../lib/urls";

export default function Home() {
	const { session, isLoading } = useSession();
	const list = useUrlRows();
	const [code, setCode] = useState("");
	const [loading, setLoading] = useState(false);

	const handleSubmit = async (e) => {
		e.preventDefault();
		const problem = urlProblem(list.rows);
		if (problem) return toast.error(problem);
		setLoading(true);
		try {
			const link = await api("/api/create", { method: "POST", body: toBody(list.rows) });
			setCode(link.code);
			list.reset();
		} catch (err) {
			toast.error(err.message);
		}
		setLoading(false);
	};

	return (
		<Shell
			brand={<Brand name="pendek" />}
			title="Shorten a link"
			sub="Make URLs small again."
			width="max-w-2xl"
			topbarActions={
				!isLoading && (
					<Link
						to={session.isLoggedIn ? "/dashboard" : "/login"}
						className={cx(btn.base, btn.ghost)}
					>
						{session.isLoggedIn ? "Dashboard" : "Sign in"}
					</Link>
				)
			}
		>
			<div className="space-y-4">
				<Panel>
					<form onSubmit={handleSubmit} noValidate>
						<UrlRows list={list} />
						<div className="mt-5 flex justify-end">
							<button type="submit" disabled={loading} className={cx(btn.base, btn.primary)}>
								{loading ? "Shortening…" : "Shorten"}
							</button>
						</div>
					</form>
				</Panel>
				{code && (
					<Panel title="Your short link">
						<ShortLink code={code} />
					</Panel>
				)}
			</div>
		</Shell>
	);
}
