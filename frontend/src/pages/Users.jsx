import { KeyRound, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import useSWR from "swr";
import { useSession } from "../context/session";
import { toast } from "../ez/toast";
import { btn, Chip, cx, EmptyState, inputCls, Loading, labelCls, Modal, nfmt, PageHeader, panel, selectCls } from "../ez/ui";
import { api } from "../lib/api";

const NEW_USER = { username: "", password: "", role: "user" };

export default function Users() {
	const { session } = useSession();
	const { data, error, mutate } = useSWR("/api/admin/users", (url) => api(url));
	// { kind: "create" | "password" | "delete", user? }
	const [dialog, setDialog] = useState(null);
	const [form, setForm] = useState(NEW_USER);
	const [busy, setBusy] = useState(false);

	const open = (kind, user) => {
		setForm(NEW_USER);
		setDialog({ kind, user });
	};
	const close = () => setDialog(null);
	const set = (patch) => setForm((f) => ({ ...f, ...patch }));

	const run = async (path, options, done) => {
		setBusy(true);
		try {
			await api(`/api/admin/users${path}`, options);
			toast.success(done);
			close();
			mutate();
		} catch (err) {
			toast.error(err.message);
		}
		setBusy(false);
	};

	const user = dialog?.user;
	const submit = () => {
		if (dialog?.kind === "create") {
			return run("", { method: "POST", body: form }, `${form.username} created`);
		}
		if (dialog?.kind === "password") {
			return run(
				`/${user.id}/password`,
				{ method: "PATCH", body: { password: form.password } },
				`Password changed for ${user.username}`,
			);
		}
		return run(`/${user.id}`, { method: "DELETE" }, `${user.username} deleted`);
	};
	const text = {
		create: { title: "New user", action: "Create user" },
		password: { title: `New password for ${user?.username}`, action: "Change password" },
		delete: {
			title: `Delete ${user?.username}?`,
			subtitle: "This cannot be undone.",
			action: "Delete user",
		},
	}[dialog?.kind];

	return (
		<>
			<PageHeader
				title="Users"
				aside={
					<button type="button" className={cx(btn.base, btn.primary)} onClick={() => open("create")}>
						<Plus className="size-4" />
						New user
					</button>
				}
			/>
			<div className="mt-5">
				{error ? (
					<EmptyState title="The users could not be loaded." hint={error.message} />
				) : !data ? (
					<Loading />
				) : (
					<ul className={cx(panel, "divide-y divide-line")}>
						{data.users.map((u) => {
							const self = u.id === session.userId;
							return (
								<li key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
									<div className="min-w-0 flex-1">
										<p className="flex items-center gap-2 text-[13px] font-medium">
											<span className="truncate">{u.username}</span>
											{self && <Chip>you</Chip>}
										</p>
										<p className="text-[12px] text-mute">
											{nfmt(u._count?.codes ?? 0)} {u._count?.codes === 1 ? "link" : "links"} · since{" "}
											{new Date(u.createdAt).toLocaleDateString()}
										</p>
									</div>
									<div className="flex items-center gap-2">
										<select
											aria-label={`Role of ${u.username}`}
											value={u.role}
											disabled={self || busy}
											onChange={(e) =>
												run(
													`/${u.id}/role`,
													{ method: "PATCH", body: { role: e.target.value } },
													`${u.username} is now ${e.target.value}`,
												)
											}
											className={cx(selectCls, "w-auto")}
										>
											<option value="user">user</option>
											<option value="superadmin">superadmin</option>
										</select>
										<button
											type="button"
											className={btn.icon}
											onClick={() => open("password", u)}
											aria-label={`Change the password of ${u.username}`}
										>
											<KeyRound className="size-4" />
										</button>
										<button
											type="button"
											className={btn.icon}
											disabled={self}
											onClick={() => open("delete", u)}
											aria-label={`Delete ${u.username}`}
										>
											<Trash2 className="size-4" />
										</button>
									</div>
								</li>
							);
						})}
					</ul>
				)}
			</div>

			<Modal
				open={dialog !== null}
				onClose={close}
				title={text?.title}
				subtitle={text?.subtitle}
				busy={busy}
				onSubmit={submit}
				footer={
					<>
						<button type="button" disabled={busy} className={cx(btn.base, btn.ghost)} onClick={close}>
							Cancel
						</button>
						<button
							type="submit"
							disabled={busy}
							className={cx(btn.base, dialog?.kind === "delete" ? btn.danger : btn.primary)}
						>
							{text?.action}
						</button>
					</>
				}
			>
				<div className="space-y-4">
					{dialog?.kind === "delete" && (
						<p className="text-[13px] text-dim">Their links keep working, but nobody owns them any more.</p>
					)}
					{dialog?.kind === "create" && (
						<div>
							<label htmlFor="new-username" className={labelCls}>
								Username
							</label>
							<input
								id="new-username"
								value={form.username}
								onChange={(e) => set({ username: e.target.value })}
								className={inputCls}
								autoComplete="off"
								required
							/>
						</div>
					)}
					{(dialog?.kind === "create" || dialog?.kind === "password") && (
						<div>
							<label htmlFor="new-password" className={labelCls}>
								Password (at least 8 characters)
							</label>
							<input
								id="new-password"
								type="password"
								value={form.password}
								onChange={(e) => set({ password: e.target.value })}
								className={inputCls}
								autoComplete="new-password"
								minLength={8}
								required
							/>
						</div>
					)}
					{dialog?.kind === "create" && (
						<div>
							<label htmlFor="new-role" className={labelCls}>
								Role
							</label>
							<select
								id="new-role"
								value={form.role}
								onChange={(e) => set({ role: e.target.value })}
								className={selectCls}
							>
								<option value="user">user</option>
								<option value="superadmin">superadmin</option>
							</select>
						</div>
					)}
				</div>
			</Modal>
		</>
	);
}
