import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useSession } from "../context/session";
import { PageHeader, panelPad, SectionLabel, cx } from "../ez/ui";

function Card({ to, title, text }) {
	return (
		<Link to={to} className={cx(panelPad, "flex items-center gap-4 transition-colors hover:bg-hover")}>
			<div>
				<SectionLabel>{title}</SectionLabel>
				<p className="mt-1 text-[13px] text-mute">{text}</p>
			</div>
			<ArrowRight className="ml-auto size-4 flex-none text-mute" />
		</Link>
	);
}

export default function Dashboard() {
	const { session } = useSession();
	return (
		<>
			<PageHeader title="Home" sub={`Signed in as ${session.username}`} />
			<div className="mt-5 grid max-w-3xl gap-4 sm:grid-cols-2">
				{session.role === "superadmin" ? (
					<Card to="/dashboard/users" title="Users" text="Create accounts, set roles, reset passwords." />
				) : (
					<>
						<Card to="/dashboard/links/create" title="New link" text="Pick your own code, or get one made." />
						<Card to="/dashboard/links" title="Your links" text="See clicks, change or delete a link." />
					</>
				)}
			</div>
		</>
	);
}
