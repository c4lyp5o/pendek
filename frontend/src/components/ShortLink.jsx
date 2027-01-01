// A short link with its QR code: copy it, or open the QR larger.
import { Copy } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { toast } from "../ez/toast";
import { btn, cx, Modal } from "../ez/ui";
import { shortUrl } from "../lib/api";

export function ShortLink({ code }) {
	const url = shortUrl(code);
	const [qr, setQr] = useState("");
	const [open, setOpen] = useState(false);

	useEffect(() => {
		let active = true;
		QRCode.toDataURL(url, { width: 512 }).then((data) => active && setQr(data));
		return () => {
			active = false;
		};
	}, [url]);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(url);
			toast.success("Link copied");
		} catch {
			toast.error("The browser blocked copying. Select the link instead.");
		}
	};

	return (
		<div className="flex items-center gap-4">
			{qr && (
				<button type="button" onClick={() => setOpen(true)} aria-label="Show a larger QR code">
					{/* White in both themes: phone cameras need the contrast. */}
					<img src={qr} alt="" className="size-20 rounded-lg bg-white" />
				</button>
			)}
			<div className="min-w-0">
				<a
					href={url}
					target="_blank"
					rel="noopener noreferrer"
					className="font-code text-[14px] break-all text-accent hover:underline"
				>
					{url}
				</a>
				<div className="mt-2">
					<button type="button" className={cx(btn.sm, btn.ghost)} onClick={copy}>
						<Copy className="size-3.5" />
						Copy
					</button>
				</div>
			</div>
			<Modal open={open} onClose={() => setOpen(false)} title="QR code" subtitle={url}>
				<img src={qr} alt={`QR code for ${url}`} className="mx-auto w-full max-w-72 rounded-lg bg-white" />
			</Modal>
		</div>
	);
}
