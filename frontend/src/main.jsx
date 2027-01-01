import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { MotionRoot } from "./ez/motion";
import "./index.css";

createRoot(document.getElementById("root")).render(
	<StrictMode>
		<MotionRoot>
			<App />
		</MotionRoot>
	</StrictMode>,
);
