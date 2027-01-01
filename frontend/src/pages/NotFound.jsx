import { Link } from "react-router-dom";
import { Brand, Shell } from "../ez/Shell";
import { btn, cx, EmptyState } from "../ez/ui";

export default function NotFound() {
	return (
		<Shell brand={<Brand name="pendek" />} title="Page not found" width="max-w-2xl">
			<EmptyState
				title="There is nothing at this address."
				action={
					<Link to="/" className={cx(btn.sm, btn.ghost)}>
						Go to the start page
					</Link>
				}
			/>
		</Shell>
	);
}
