// The signed-in screens: sidebar, drawer and sign-out. Each page brings its title.
import { House, Link2, LogOut, Users } from "lucide-react";
import { useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useSession } from "../context/session";
import { Brand, Shell } from "../ez/Shell";
import { Loading } from "../ez/ui";

const icon = { className: "size-4", strokeWidth: 1.7 };
const home = { key: "home", label: "Home", href: "/dashboard", icon: <House {...icon} /> };
const links = { key: "links", label: "Links", href: "/dashboard/links", icon: <Link2 {...icon} /> };
const users = { key: "users", label: "Users", href: "/dashboard/users", icon: <Users {...icon} /> };

const renderLink = (item, cls, inner, onNavigate) => (
	<Link to={item.href} className={cls} onClick={onNavigate}>
		{inner}
	</Link>
);

export default function Layout() {
	const { session, isLoading, logout } = useSession();
	const { pathname } = useLocation();
	const navigate = useNavigate();

	useEffect(() => {
		if (!isLoading && !session.isLoggedIn) navigate("/login");
	}, [session, isLoading, navigate]);

	if (isLoading || !session.isLoggedIn) return <Loading className="min-h-dvh justify-center" />;

	const signOut = async () => {
		await logout();
		navigate("/");
	};

	return (
		<Shell
			brand={
				<Link to="/">
					<Brand name="pendek" />
				</Link>
			}
			nav={[home, session.role === "superadmin" ? users : links]}
			active={pathname.split("/")[2] || "home"}
			screenKey={pathname}
			renderLink={renderLink}
			footer={
				<button
					type="button"
					onClick={signOut}
					className="flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-[12px] text-mute hover:bg-bad-dim hover:text-bad"
				>
					<LogOut className="size-4" strokeWidth={1.8} />
					Sign out
				</button>
			}
		>
			<Outlet />
		</Shell>
	);
}
