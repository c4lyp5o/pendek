import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ShortLink } from "../components/ShortLink";
import { UrlRows } from "../components/UrlRows";
import { toast } from "../ez/toast";
import { btn, cx, EmptyState, inputCls, Loading, labelCls, Modal, PageHeader, Panel } from "../ez/ui";
import { api } from "../lib/api";
import { codeProblem, toBody, urlProblem, useUrlRows } from "../lib/urls";

export default function EditLink() {
	const { id } = useParams();
	const navigate = useNavigate();
	const list = useUrlRows();
	const [saved, setSaved] = useState("");
	const [code, setCode] = useState("");
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);
	const [confirming, setConfirming] = useState(false);

	// biome-ignore lint/correctness/useExhaustiveDependencies: load once per link; `list` is new on every render
	useEffect(() => {
		let active = true;
		api(`/api/links/${id}`)
			.then((link) => {
				if (!active) return;
				setSaved(link.code);
				setCode(link.code);
				list.load(link.urls);
			})
			.catch((err) => active && setError(err.message));
		return () => {
			active = false;
		};
	}, [id]);

	const handleSubmit = async (e) => {
		e.preventDefault();
		const problem = codeProblem(code) || urlProblem(list.rows);
		if (problem) return toast.error(problem);
		setBusy(true);
		try {
			await api(`/api/links/${id}`, { method: "PATCH", body: { code, ...toBody(list.rows) } });
			toast.success(code === saved ? "Link saved" : "Link saved. The old code no longer works.");
			navigate("/dashboard/links");
		} catch (err) {
			toast.error(err.message);
			setBusy(false);
		}
	};

	const handleDelete = async () => {
		setBusy(true);
		try {
			await api(`/api/links/${id}`, { method: "DELETE" });
			toast.success("Link deleted");
			navigate("/dashboard/links");
		} catch (err) {
			toast.error(err.message);
			setBusy(false);
		}
	};

	if (error) {
		return (
			<>
				<PageHeader title="Edit link" />
				<EmptyState
					className="mt-5"
					title="This link could not be opened."
					hint={error}
					action={
						<Link to="/dashboard/links" className={cx(btn.sm, btn.ghost)}>
							Back to links
						</Link>
					}
				/>
			</>
		);
	}
	if (!saved) return <Loading />;

	return (
		<>
			<PageHeader title="Edit link" />
			<form onSubmit={handleSubmit} noValidate className="mt-5 max-w-3xl space-y-4">
				<Panel>
					<ShortLink code={saved} />
				</Panel>
				<Panel>
					<label htmlFor="code" className={labelCls}>
						Code
					</label>
					<input
						id="code"
						value={code}
						onChange={(e) => setCode(e.target.value.replace(/\s/g, ""))}
						className={cx(inputCls, "font-code")}
						autoComplete="off"
					/>
					<p className="mt-2 mb-5 text-[12px] text-mute">
						If you change it, links and QR codes with the old code stop working.
					</p>
					<UrlRows list={list} />
				</Panel>
				<div className="flex flex-wrap justify-end gap-2">
					<button
						type="button"
						disabled={busy}
						className={cx(btn.base, btn.danger, "mr-auto")}
						onClick={() => setConfirming(true)}
					>
						Delete
					</button>
					<Link to="/dashboard/links" className={cx(btn.base, btn.ghost)}>
						Cancel
					</Link>
					<button type="submit" disabled={busy} className={cx(btn.base, btn.primary)}>
						{busy ? "Saving…" : "Save"}
					</button>
				</div>
			</form>
			<Modal
				open={confirming}
				onClose={() => setConfirming(false)}
				title="Delete this link?"
				subtitle="This cannot be undone."
				busy={busy}
				footer={
					<>
						<button
							type="button"
							disabled={busy}
							className={cx(btn.base, btn.ghost)}
							onClick={() => setConfirming(false)}
						>
							Cancel
						</button>
						<button
							type="button"
							disabled={busy}
							className={cx(btn.base, btn.danger)}
							onClick={handleDelete}
						>
							Delete link
						</button>
					</>
				}
			>
				<p className="text-[13px] text-dim">
					<code className="text-ink">{saved}</code> and its QR code stop working.
				</p>
			</Modal>
		</>
	);
}
