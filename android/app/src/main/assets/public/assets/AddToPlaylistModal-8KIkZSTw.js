import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { c as require_react, s as require_jsx_runtime } from "./vendor_motion-BEVQdJRt.js";
import { t as Check } from "./check-DKLrFQrR.js";
import { l as Plus, o as getEffectLabel, s as X } from "./index-CgcLr2N6.js";
// src/components/AddToPlaylistModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function AddToPlaylistModal({ track, activeEffect, playlists, onClose, onAddTrack, onCreateAndAdd }) {
	const [newName, setNewName] = (0, import_react.useState)("");
	if (!track) return null;
	const handleQuickCreate = (e) => {
		e.preventDefault();
		if (!newName.trim()) return;
		onCreateAndAdd(newName.trim(), track, activeEffect);
		setNewName("");
		onClose();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		className: "fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4",
		role: "dialog",
		"aria-label": "Simpan ke Playlist",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-[#121216] border-t sm:border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold text-[#F4F4F5]",
							children: "Simpan ke Playlist"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-[#A1A1AA] truncate",
							children: [
								track.title,
								" · Efek: ",
								getEffectLabel(activeEffect)
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Tutup dialog simpan playlist",
						className: "min-w-[40px] min-h-[40px] rounded-full bg-white/8 flex items-center justify-center text-[#F4F4F5] shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { size: 18 })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleQuickCreate,
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						maxLength: 80,
						value: newName,
						onChange: (e) => setNewName(e.target.value),
						placeholder: "Buat playlist baru...",
						"aria-label": "Nama playlist baru",
						className: "flex-1 h-11 px-3.5 rounded-xl bg-[#0A0A0C] border border-white/12 text-sm text-[#F4F4F5] placeholder:text-[#71717A] focus:outline-none focus:border-white/30"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "submit",
						disabled: !newName.trim(),
						className: "px-4 h-11 rounded-xl bg-[#F4F4F5] text-[#0A0A0C] text-xs font-semibold flex items-center gap-1 disabled:opacity-40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { size: 15 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Buat" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-1.5 max-h-60 overflow-y-auto",
					children: playlists.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-[#71717A] py-4 text-center",
						children: "Belum ada playlist. Ketik nama di atas untuk membuat dan langsung menyimpan lagu ini."
					}) : playlists.map((pl) => {
						const alreadySaved = pl.tracks.some((t) => t.track.id === track.id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								onAddTrack(pl.id, track, activeEffect);
								onClose();
							},
							className: "w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#18181D] hover:bg-[#1F1F26] text-left transition-colors min-h-[48px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium text-[#F4F4F5] truncate",
									children: pl.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-[#A1A1AA] tabular-nums",
									children: [pl.tracks.length, " lagu"]
								})]
							}), alreadySaved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								size: 16,
								className: "text-[#F4F4F5] shrink-0"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
								size: 16,
								className: "text-[#A1A1AA] shrink-0"
							})]
						}, pl.id);
					})
				})
			]
		})
	});
}
export { AddToPlaylistModal };
