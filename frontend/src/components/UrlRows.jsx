import { Plus, Trash2 } from "lucide-react";
import { btn, cx, inputCls, labelCls } from "../ez/ui";

export function UrlRows({ list }) {
	const { rows, add, remove, update } = list;
	return (
		<div className="space-y-4">
			{rows.map((r) => (
				<div key={r.id} className="flex items-end gap-2">
					<div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[2fr_1fr]">
						<div>
							<label htmlFor={`url-${r.id}`} className={labelCls}>
								URL
							</label>
							<input
								id={`url-${r.id}`}
								type="url"
								value={r.url}
								onChange={(e) => update(r.id, { url: e.target.value })}
								className={inputCls}
								placeholder="https://example.com/a-long-address"
								autoComplete="off"
							/>
						</div>
						<div>
							<label htmlFor={`tag-${r.id}`} className={labelCls}>
								Tag (optional)
							</label>
							<input
								id={`tag-${r.id}`}
								value={r.tag}
								onChange={(e) => update(r.id, { tag: e.target.value })}
								className={inputCls}
							/>
						</div>
					</div>
					{rows.length > 1 && (
						<button
							type="button"
							className={btn.icon}
							onClick={() => remove(r.id)}
							aria-label="Remove this URL"
						>
							<Trash2 className="size-4" />
						</button>
					)}
				</div>
			))}
			<button type="button" className={cx(btn.sm, btn.ghost)} onClick={add}>
				<Plus className="size-3.5" />
				Add another URL
			</button>
		</div>
	);
}
