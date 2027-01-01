import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import { SessionProvider } from "./context/session";
import Toasts from "./ez/Toasts";
import CreateLink from "./pages/CreateLink";
import Dashboard from "./pages/Dashboard";
import EditLink from "./pages/EditLink";
import Home from "./pages/Home";
import Links from "./pages/Links";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Users from "./pages/Users";

export default function App() {
	return (
		<SessionProvider>
			<Toasts />
			<BrowserRouter>
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/login" element={<Login />} />
					<Route path="/dashboard" element={<Layout />}>
						<Route index element={<Dashboard />} />
						<Route path="links" element={<Links />} />
						<Route path="links/create" element={<CreateLink />} />
						<Route path="links/:id" element={<EditLink />} />
						<Route path="users" element={<Users />} />
					</Route>
					<Route path="*" element={<NotFound />} />
				</Routes>
			</BrowserRouter>
		</SessionProvider>
	);
}
