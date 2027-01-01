import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UrlRows } from "../components/UrlRows";
import { toast } from "../ez/toast";
import { btn, cx, inputCls, labelCls, PageHeader, Panel } from "../ez/ui";
import { api } from "../lib/api";
import { codeProblem, toBody, urlProblem, useUrlRows } from "../lib/urls";

export default function CreateLink() {
	const navigate = useNavigate();
	const list = useUrlRows();
	const [code, setCode] = useState("");
	const [loading, setLoading] = useState(false);

	const handleSubmit = async (e) => {
		e.preventDefault();
		// An empty code is fine: the server makes one.
		const problem = (code && codeProblem(code)) || urlProblem(list.rows);
		if (problem) return toast.error(problem);
		setLoading(true);
		try {
			await api("/api/links/create", { method: "POST", body: { code, ...toBody(list.rows) } });
			toast.success("Link created");
			navigate("/dashboard/links");
		} catch (err) {
			toast.error(err.message);
			setLoading(false);
		}
	};

	return (
		<>
			<PageHeader title="New link" />
			<form onSubmit={handleSubmit} noValidate className="mt-5 max-w-3xl space-y-4">
				<Panel>
					<label htmlFor="code" className={labelCls}>
						Code (optional)
					</label>
					<input
						id="code"
						value={code}
						onChange={(e) => setCode(e.target.value.replace(/\s/g, ""))}
						className={cx(inputCls, "font-code")}
						autoComplete="off"
						placeholder="mylink"
					/>
					<p className="mt-2 mb-5 text-[12px] text-mute">
						4 to 25 letters and numbers. Leave it empty and pendek makes one.
					</p>
					<UrlRows list={list} />
				</Panel>
				<div className="flex justify-end gap-2">
					<Link to="/dashboard/links" className={cx(btn.base, btn.ghost)}>
						Cancel
					</Link>
					<button type="submit" disabled={loading} className={cx(btn.base, btn.primary)}>
						{loading ? "Creating…" : "Create link"}
					</button>
				</div>
			</form>
		</>
	);
}
