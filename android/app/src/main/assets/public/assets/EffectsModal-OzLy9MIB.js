import { c as SlidersHorizontal, d as Headphones, s as X } from "./index-CV3g7EOn.js";
import { s as require_jsx_runtime } from "./vendor_motion-BEVQdJRt.js";
// src/components/EffectsModal.tsx
var import_jsx_runtime = require_jsx_runtime();
var EFFECTS = [
	{
		id: "original",
		title: "Original · Studio Master",
		desc: "Multi-band Clarity EQ (75Hz +3.5dB, vokal 8kHz +2dB) + Limiter halus agar lantang dan jernih."
	},
	{
		id: "sped_up",
		title: "Sped Up · 1.18x Viral",
		desc: "Kecepatan 1.18x dengan pitch naik natural + punchy bass agar ketukan drum tetap padat."
	},
	{
		id: "slowed_reverb",
		title: "Slowed + Cathedral Reverb",
		desc: "Kecepatan 0.85x dengan gema stereo hangat 2.2 detik & filter lembut untuk suasana dalam."
	},
	{
		id: "bass_boost",
		title: "Bass Boost · Jedag-Jedug",
		desc: "Filter Sub-Bass 65Hz (+7dB) dengan proteksi anti-clipping khusus DJ remix & jedag-jedug."
	}
];
function EffectsModal({ open, onClose, effect, onSelectEffect, deviceStatus, onToggleEightD, onToggleTwsDemo }) {
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		className: "fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4",
		role: "dialog",
		"aria-label": "Pengaturan Efek Suara",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md max-h-[88dvh] overflow-y-auto bg-[#121216] border-t sm:border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 text-white shrink-0",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { size: 16 })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold text-[#F4F4F5]",
							children: "Efek Suara"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Tutup pengaturan efek suara",
						className: "min-w-[40px] min-h-[40px] rounded-full bg-white/8 flex items-center justify-center text-[#F4F4F5]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { size: 18 })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2.5",
					children: EFFECTS.map((item) => {
						const active = effect === item.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onSelectEffect(item.id),
							className: `w-full text-left p-4 rounded-2xl border transition-all ${active ? "bg-[#F4F4F5] text-[#0A0A0C] border-transparent" : "bg-[#18181D] text-[#F4F4F5] border-white/8 hover:bg-[#1F1F26]"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold",
								children: item.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `text-xs mt-1 leading-relaxed ${active ? "text-[#27272A]" : "text-[#A1A1AA]"}`,
								children: item.desc
							})]
						}, item.id);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 rounded-2xl bg-[#18181D] border border-white/8 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, {
								size: 20,
								className: deviceStatus.twsConnected ? "text-[#F4F4F5] shrink-0" : "text-[#71717A] shrink-0"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium text-[#F4F4F5] truncate",
										children: "8D Spatial Audio"
									}), deviceStatus.twsConnected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0",
										"aria-hidden": "true"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-[#A1A1AA] truncate",
									children: !deviceStatus.twsConnected ? "Terkunci · Hubungkan TWS atau headset" : deviceStatus.eightDActive ? "Aktif · Putaran nyaman anti-pusing" : "Perangkat siap · Ketuk untuk mengaktifkan"
								})]
							})]
						}), deviceStatus.twsConnected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onToggleEightD,
							"aria-pressed": deviceStatus.eightDActive,
							"aria-label": "Aktifkan atau matikan 8D Spatial Audio",
							className: `px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all min-h-[36px] inline-flex items-center gap-1.5 ${deviceStatus.eightDActive ? "bg-[#F4F4F5] text-[#0A0A0C]" : "bg-white/10 text-[#E4E4E7] hover:bg-white/15"}`,
							children: deviceStatus.eightDActive ? "Aktif" : "Mati"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-2.5 border-t border-white/8 flex items-center justify-between gap-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[#A1A1AA] truncate flex items-center gap-1.5",
							children: [deviceStatus.twsConnected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "truncate",
								children: [
									"Perangkat:",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#F4F4F5] font-medium",
										children: deviceStatus.deviceLabel
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onToggleTwsDemo(!deviceStatus.twsConnected),
							className: "text-[11px] text-[#A1A1AA] hover:text-[#F4F4F5] underline underline-offset-2 shrink-0",
							children: deviceStatus.twsConnected ? "Reset Perangkat" : "Simulasi TWS"
						})]
					})]
				})
			]
		})
	});
}
export { EffectsModal };
