import { Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import useSWR from "swr";
import { btn, cx, EmptyState, Loading, nfmt, PageHeader, panel } from "../ez/ui";
import { api } from "../lib/api";

const PAGE_SIZE = 10;

export default function Links() {
	const [page, setPage] = useState(1);
	const { data, error } = useSWR(`/api/links/?page=${page}&pageSize=${PAGE_SIZE}`, (url) => api(url), {
		keepPreviousData: true,
	});
	const pages = Math.max(1, Math.ceil((data?.totalCodes || 0) / PAGE_SIZE));

	return (
		<>
			<PageHeader
				title="Links"
				sub={data && `${nfmt(data.totalCodes)} in total`}
				aside={
					<Link to="/dashboard/links/create" className={cx(btn.base, btn.primary)}>
						<Plus className="size-4" />
						New link
					</Link>
				}
			/>
			<div className="mt-5">
				{error ? (
					<EmptyState title="Your links could not be loaded." hint={error.message} />
				) : !data ? (
					<Loading />
				) : data.codes.length === 0 ? (
					<EmptyState title="No links yet." hint="Make one with New link." />
				) : (
					<ul className={cx(panel, "divide-y divide-line")}>
						{data.codes.map((link) => (
							<li key={link.id}>
								<Link
									to={`/dashboard/links/${link.id}`}
									className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-hover"
								>
									<div className="min-w-0 flex-1">
										<p className="font-code text-[13px] text-accent">{link.code}</p>
										<p className="truncate text-[13px] text-dim">
											{link.urls.map((u) => u.url).join(", ")}
										</p>
									</div>
									<div className="flex-none text-right">
										<p className="font-mono text-[13px]">
											{nfmt(link.timesClicked)} {link.timesClicked === 1 ? "click" : "clicks"}
										</p>
										<p className="text-[12px] text-mute">
											{new Date(link.createdAt).toLocaleDateString()}
										</p>
									</div>
								</Link>
							</li>
						))}
					</ul>
				)}
			</div>
			{pages > 1 && (
				<nav className="mt-4 flex items-center justify-end gap-3" aria-label="Pages">
					<span className="font-mono text-[12px] text-mute">
						{page} of {pages}
					</span>
					<button
						type="button"
						className={cx(btn.sm, btn.ghost)}
						onClick={() => setPage(page - 1)}
						disabled={page === 1}
					>
						Previous
					</button>
					<button
						type="button"
						className={cx(btn.sm, btn.ghost)}
						onClick={() => setPage(page + 1)}
						disabled={page >= pages}
					>
						Next
					</button>
				</nav>
			)}
		</>
	);
}
