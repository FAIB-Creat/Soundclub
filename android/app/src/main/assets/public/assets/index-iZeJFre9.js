const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/EffectsModal-BH5YjxDM.js","assets/vendor_motion-BEVQdJRt.js","assets/rolldown-runtime-IU03mCrw.js","assets/AddToPlaylistModal-BRuwpTk6.js","assets/check-uI3om6k2.js","assets/PlayerSettingsSheet-B_4lZLdJ.js","assets/ReleaseUpdateSheet-CwyL0m1o.js"])))=>i.map(i=>d[i]);
import { a as __toESM } from "./rolldown-runtime-IU03mCrw.js";
import { t as require_client } from "./vendor_react-CITU-kIJ.js";
import { a as useMotionValue, c as require_react, i as useTransform, o as AnimatePresence, r as useReducedMotion, s as require_jsx_runtime, t as motion } from "./vendor_motion-BEVQdJRt.js";
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// node_modules/lucide-react/dist/esm/shared/src/utils.js
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
var toCamelCase = (string) => string.replace(/^([A-Z])|[\s-_]+(\w)/g, (match, p1, p2) => p2 ? p2.toUpperCase() : p1.toLowerCase());
var toPascalCase = (string) => {
	const camelCase = toCamelCase(string);
	return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
};
var mergeClasses = (...classes) => classes.filter((className, index, array) => {
	return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
}).join(" ").trim();
var hasA11yProp = (props) => {
	for (const prop in props) if (prop.startsWith("aria-") || prop === "role" || prop === "title") return true;
};
// node_modules/lucide-react/dist/esm/defaultAttributes.js
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var defaultAttributes = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 2,
	strokeLinecap: "round",
	strokeLinejoin: "round"
};
// node_modules/lucide-react/dist/esm/Icon.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Icon = (0, import_react.forwardRef)(({ color = "currentColor", size = 24, strokeWidth = 2, absoluteStrokeWidth, className = "", children, iconNode, ...rest }, ref) => (0, import_react.createElement)("svg", {
	ref,
	...defaultAttributes,
	width: size,
	height: size,
	stroke: color,
	strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
	className: mergeClasses("lucide", className),
	...!children && !hasA11yProp(rest) && { "aria-hidden": "true" },
	...rest
}, [...iconNode.map(([tag, attrs]) => (0, import_react.createElement)(tag, attrs)), ...Array.isArray(children) ? children : [children]]));
// node_modules/lucide-react/dist/esm/createLucideIcon.js
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var createLucideIcon = (iconName, iconNode) => {
	const Component = (0, import_react.forwardRef)(({ className, ...props }, ref) => (0, import_react.createElement)(Icon, {
		ref,
		iconNode,
		className: mergeClasses(`lucide-${toKebabCase(toPascalCase(iconName))}`, `lucide-${iconName}`, className),
		...props
	}));
	Component.displayName = toPascalCase(iconName);
	return Component;
};
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ChevronDown = createLucideIcon("chevron-down", [["path", {
	d: "m6 9 6 6 6-6",
	key: "qrunsl"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ChevronLeft = createLucideIcon("chevron-left", [["path", {
	d: "m15 18-6-6 6-6",
	key: "1wnfg3"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ChevronRight = createLucideIcon("chevron-right", [["path", {
	d: "m9 18 6-6-6-6",
	key: "mthhwq"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ChevronUp = createLucideIcon("chevron-up", [["path", {
	d: "m18 15-6-6-6 6",
	key: "153udz"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Disc3 = createLucideIcon("disc-3", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}],
	["path", {
		d: "M6 12c0-1.7.7-3.2 1.8-4.2",
		key: "oqkarx"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2",
		key: "1c9p78"
	}],
	["path", {
		d: "M18 12c0 1.7-.7 3.2-1.8 4.2",
		key: "1eah9h"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Headphones = createLucideIcon("headphones", [["path", {
	d: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3",
	key: "1xhozi"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Heart = createLucideIcon("heart", [["path", {
	d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
	key: "mvr1a0"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var House = createLucideIcon("house", [["path", {
	d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8",
	key: "5wwlr5"
}], ["path", {
	d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
	key: "r6nss1"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Languages = createLucideIcon("languages", [
	["path", {
		d: "m5 8 6 6",
		key: "1wu5hv"
	}],
	["path", {
		d: "m4 14 6-6 2-3",
		key: "1k1g8d"
	}],
	["path", {
		d: "M2 5h12",
		key: "or177f"
	}],
	["path", {
		d: "M7 2h1",
		key: "1t2jsx"
	}],
	["path", {
		d: "m22 22-5-10-5 10",
		key: "don7ne"
	}],
	["path", {
		d: "M14 18h6",
		key: "1m8k6r"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Library = createLucideIcon("library", [
	["path", {
		d: "m16 6 4 14",
		key: "ji33uf"
	}],
	["path", {
		d: "M12 6v14",
		key: "1n7gus"
	}],
	["path", {
		d: "M8 8v12",
		key: "1gg7y9"
	}],
	["path", {
		d: "M4 4v16",
		key: "6qkkli"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ListMusic = createLucideIcon("list-music", [
	["path", {
		d: "M16 5H3",
		key: "m91uny"
	}],
	["path", {
		d: "M11 12H3",
		key: "51ecnj"
	}],
	["path", {
		d: "M11 19H3",
		key: "zflm78"
	}],
	["path", {
		d: "M21 16V5",
		key: "yxg4q8"
	}],
	["circle", {
		cx: "18",
		cy: "16",
		r: "3",
		key: "1hluhg"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var LoaderCircle = createLucideIcon("loader-circle", [["path", {
	d: "M21 12a9 9 0 1 1-6.219-8.56",
	key: "13zald"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var MicVocal = createLucideIcon("mic-vocal", [
	["path", {
		d: "m11 7.601-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12",
		key: "80a601"
	}],
	["path", {
		d: "M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2-2.072-.356-2.775-3.369-1.5-4.5",
		key: "j0ngtp"
	}],
	["circle", {
		cx: "16",
		cy: "7",
		r: "5",
		key: "d08jfb"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Moon = createLucideIcon("moon", [["path", {
	d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
	key: "kfwtm"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Pause = createLucideIcon("pause", [["rect", {
	x: "14",
	y: "3",
	width: "5",
	height: "18",
	rx: "1",
	key: "kaeet6"
}], ["rect", {
	x: "5",
	y: "3",
	width: "5",
	height: "18",
	rx: "1",
	key: "1wsw3u"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Play = createLucideIcon("play", [["path", {
	d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
	key: "10ikf1"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Plus = createLucideIcon("plus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}], ["path", {
	d: "M12 5v14",
	key: "s699le"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Repeat1 = createLucideIcon("repeat-1", [
	["path", {
		d: "m17 2 4 4-4 4",
		key: "nntrym"
	}],
	["path", {
		d: "M3 11v-1a4 4 0 0 1 4-4h14",
		key: "84bu3i"
	}],
	["path", {
		d: "m7 22-4-4 4-4",
		key: "1wqhfi"
	}],
	["path", {
		d: "M21 13v1a4 4 0 0 1-4 4H3",
		key: "1rx37r"
	}],
	["path", {
		d: "M11 10h1v4",
		key: "70cz1p"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Repeat = createLucideIcon("repeat", [
	["path", {
		d: "m17 2 4 4-4 4",
		key: "nntrym"
	}],
	["path", {
		d: "M3 11v-1a4 4 0 0 1 4-4h14",
		key: "84bu3i"
	}],
	["path", {
		d: "m7 22-4-4 4-4",
		key: "1wqhfi"
	}],
	["path", {
		d: "M21 13v1a4 4 0 0 1-4 4H3",
		key: "1rx37r"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Search = createLucideIcon("search", [["path", {
	d: "m21 21-4.34-4.34",
	key: "14j7rj"
}], ["circle", {
	cx: "11",
	cy: "11",
	r: "8",
	key: "4ej97u"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Settings = createLucideIcon("settings", [["path", {
	d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
	key: "1i5ecw"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "3",
	key: "1v7zrd"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var SkipBack = createLucideIcon("skip-back", [["path", {
	d: "M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z",
	key: "15892j"
}], ["path", {
	d: "M3 20V4",
	key: "1ptbpl"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var SkipForward = createLucideIcon("skip-forward", [["path", {
	d: "M21 4v16",
	key: "7j8fe9"
}], ["path", {
	d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z",
	key: "zs4d6"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var SlidersHorizontal = createLucideIcon("sliders-horizontal", [
	["path", {
		d: "M10 5H3",
		key: "1qgfaw"
	}],
	["path", {
		d: "M12 19H3",
		key: "yhmn1j"
	}],
	["path", {
		d: "M14 3v4",
		key: "1sua03"
	}],
	["path", {
		d: "M16 17v4",
		key: "1q0r14"
	}],
	["path", {
		d: "M21 12h-9",
		key: "1o4lsq"
	}],
	["path", {
		d: "M21 19h-5",
		key: "1rlt1p"
	}],
	["path", {
		d: "M21 5h-7",
		key: "1oszz2"
	}],
	["path", {
		d: "M8 10v4",
		key: "tgpxqk"
	}],
	["path", {
		d: "M8 12H3",
		key: "a7s4jb"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Trash2 = createLucideIcon("trash-2", [
	["path", {
		d: "M10 11v6",
		key: "nco0om"
	}],
	["path", {
		d: "M14 11v6",
		key: "outv1u"
	}],
	["path", {
		d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
		key: "miytrc"
	}],
	["path", {
		d: "M3 6h18",
		key: "d0wm0j"
	}],
	["path", {
		d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
		key: "e791ji"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var X = createLucideIcon("x", [["path", {
	d: "M18 6 6 18",
	key: "1bl5f8"
}], ["path", {
	d: "m6 6 12 12",
	key: "d8bk6v"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Zap = createLucideIcon("zap", [["path", {
	d: "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",
	key: "1xq2db"
}]]);
// src/data/starterTracks.ts
var import_client = require_client();
var MOOD_CATEGORIES = [
	"Viral TikTok",
	"Senang",
	"Bersantai",
	"Jedag-Jedug"
];
var STARTER_TRACKS_BY_MOOD = {
	"Viral TikTok": [
		{
			id: "starter_tiktok_1",
			title: "Garam & Madu",
			artist: "Tenxi, Naykilla & Jemsii",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/49/13/7e/49137e2e-38f2-213a-11e6-00d5c194c05d/195140103213.jpg/600x600bb.jpg",
			fallbackColor: "#9A7B56",
			streamUrl: "",
			searchQuery: "Garam dan Madu Tenxi",
			source: "curated",
			duration: 184,
			mood: "Viral TikTok"
		},
		{
			id: "starter_tiktok_2",
			title: "Komang",
			artist: "Raim Laode",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/6c/ce/b6/6cceb619-db30-d4d9-028b-b8fea5607994/6179.jpg/600x600bb.jpg",
			fallbackColor: "#B06E48",
			streamUrl: "",
			searchQuery: "Komang Raim Laode",
			source: "curated",
			duration: 223,
			mood: "Viral TikTok"
		},
		{
			id: "starter_tiktok_3",
			title: "Sial",
			artist: "Mahalini",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music113/v4/ee/3c/96/ee3c9611-4be3-c95d-831a-1b85048c545f/cover.jpg/600x600bb.jpg",
			fallbackColor: "#71717A",
			streamUrl: "",
			searchQuery: "Sial Mahalini",
			source: "curated",
			duration: 244,
			mood: "Viral TikTok"
		},
		{
			id: "starter_tiktok_4",
			title: "Die With A Smile",
			artist: "Lady Gaga & Bruno Mars",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/11/ae/f2/11aef294-f57c-bab9-c9fc-529162984e62/24UMGIM85348.rgb.jpg/600x600bb.jpg",
			fallbackColor: "#8B6D4E",
			streamUrl: "",
			searchQuery: "Die With A Smile Bruno Mars",
			source: "curated",
			duration: 252,
			mood: "Viral TikTok"
		},
		{
			id: "starter_tiktok_5",
			title: "Satu Bulan",
			artist: "Bernadya",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/d8/bb/8c/d8bb8c81-ddb9-e427-a18b-c385afae12c2/23UMGIM65225.rgb.jpg/600x600bb.jpg",
			fallbackColor: "#52525B",
			streamUrl: "",
			searchQuery: "Satu Bulan Bernadya",
			source: "curated",
			duration: 200,
			mood: "Viral TikTok"
		},
		{
			id: "starter_tiktok_6",
			title: "APT.",
			artist: "ROSÉ & Bruno Mars",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/2d/1a/7d/2d1a7d91-587e-0ceb-d434-327bd66d9e86/075679628312.jpg/600x600bb.jpg",
			fallbackColor: "#B85D6E",
			streamUrl: "",
			searchQuery: "APT Rose Bruno Mars",
			source: "curated",
			duration: 170,
			mood: "Viral TikTok"
		},
		{
			id: "starter_tiktok_7",
			title: "Untungnya, Hidup Harus Tetap Berjalan",
			artist: "Bernadya",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/9c/9f/80/9c9f80d1-cb53-db64-9bca-03f06cd1000c/24UMGIM57224.rgb.jpg/600x600bb.jpg",
			fallbackColor: "#52525B",
			streamUrl: "",
			searchQuery: "Untungnya Hidup Harus Tetap Berjalan Bernadya",
			source: "curated",
			duration: 183,
			mood: "Viral TikTok"
		},
		{
			id: "starter_tiktok_8",
			title: "Birds of a Feather",
			artist: "Billie Eilish",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/92/9f/69/929f69f1-9977-3a44-d674-11f70c852d1b/24UMGIM36186.rgb.jpg/600x600bb.jpg",
			fallbackColor: "#3B6488",
			streamUrl: "",
			searchQuery: "Birds of a Feather Billie Eilish",
			source: "curated",
			duration: 210,
			mood: "Viral TikTok"
		},
		{
			id: "starter_tiktok_9",
			title: "Mangu",
			artist: "Fourtwnty ft. Charita Utami",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/12/67/6a/12676ab7-6d68-0dac-a3ee-aee732198f53/859761675336_cover.jpg/600x600bb.jpg",
			fallbackColor: "#926239",
			streamUrl: "",
			searchQuery: "Mangu Fourtwnty",
			source: "curated",
			duration: 262,
			mood: "Viral TikTok"
		}
	],
	Senang: [
		{
			id: "starter_senang_1",
			title: "Tujuh Belas",
			artist: "Tulus",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/6f/18/10/6f1810e0-2d6a-a456-1362-de607c70408a/cover.jpg/600x600bb.jpg",
			fallbackColor: "#5B6472",
			streamUrl: "",
			searchQuery: "Tujuh Belas Tulus",
			source: "curated",
			duration: 255,
			mood: "Senang"
		},
		{
			id: "starter_senang_2",
			title: "Espresso",
			artist: "Sabrina Carpenter",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/3a/09/fa/3a09fabd-7a71-d0d7-3e6a-7f3c4c89014e/24UMGIM32304.rgb.jpg/600x600bb.jpg",
			fallbackColor: "#8B6D4E",
			streamUrl: "",
			searchQuery: "Espresso Sabrina Carpenter",
			source: "curated",
			duration: 175,
			mood: "Senang"
		},
		{
			id: "starter_senang_3",
			title: "Lantas",
			artist: "Juicy Luicy",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/11/1d/3b/111d3be7-b957-98bf-69b8-49fedbfd74bc/192641542428_Cover.jpg/600x600bb.jpg",
			fallbackColor: "#9A7B56",
			streamUrl: "",
			searchQuery: "Lantas Juicy Luicy",
			source: "curated",
			duration: 234,
			mood: "Senang"
		},
		{
			id: "starter_senang_4",
			title: "Levitating",
			artist: "Dua Lipa",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/25/cd/d4/25cdd423-4a23-1913-04ed-921a58cccb7d/190295000639.jpg/600x600bb.jpg",
			fallbackColor: "#7C4D8C",
			streamUrl: "",
			searchQuery: "Levitating Dua Lipa",
			source: "curated",
			duration: 204,
			mood: "Senang"
		},
		{
			id: "starter_senang_5",
			title: "Pandangan Pertama",
			artist: "RAN",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/82/17/5b/82175b60-51c6-ec39-c8e5-fb73c4a3524e/192641174780_Cover.jpg/600x600bb.jpg",
			fallbackColor: "#926239",
			streamUrl: "",
			searchQuery: "Pandangan Pertama RAN",
			source: "curated",
			duration: 353,
			mood: "Senang"
		},
		{
			id: "starter_senang_6",
			title: "Sunroof",
			artist: "Nicky Youre & dazy",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/1e/7d/78/1e7d788c-4cc7-4bb5-0e82-913d4b55ae58/196871151153.jpg/600x600bb.jpg",
			fallbackColor: "#B5844A",
			streamUrl: "",
			searchQuery: "Sunroof Nicky Youre",
			source: "curated",
			duration: 163,
			mood: "Senang"
		},
		{
			id: "starter_senang_7",
			title: "Dekat di Hati",
			artist: "RAN",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music128/v4/1c/24/06/1c2406cd-6104-6c4d-2990-a23098a56c8d/00602537573745.rgb.jpg/600x600bb.jpg",
			fallbackColor: "#52525B",
			streamUrl: "",
			searchQuery: "Dekat di Hati RAN",
			source: "curated",
			duration: 269,
			mood: "Senang"
		},
		{
			id: "starter_senang_8",
			title: "As It Was",
			artist: "Harry Styles",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/2a/19/fb/2a19fb85-2f70-9e44-f2a9-82abe679b88e/886449990061.jpg/600x600bb.jpg",
			fallbackColor: "#8E5348",
			streamUrl: "",
			searchQuery: "As It Was Harry Styles",
			source: "curated",
			duration: 167,
			mood: "Senang"
		},
		{
			id: "starter_senang_9",
			title: "Bunga Hati",
			artist: "Salma Salsabil",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/7c/ee/4f/7cee4fc6-0697-0aa1-dbff-1f8f6fe43450/25UMGIM01795.rgb.jpg/600x600bb.jpg",
			fallbackColor: "#64748B",
			streamUrl: "",
			searchQuery: "Bunga Hati Salma Salsabil",
			source: "curated",
			duration: 174,
			mood: "Senang"
		}
	],
	Bersantai: [
		{
			id: "starter_santai_1",
			title: "Hati-Hati di Jalan",
			artist: "Tulus",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/6f/18/10/6f1810e0-2d6a-a456-1362-de607c70408a/cover.jpg/600x600bb.jpg",
			fallbackColor: "#52525B",
			streamUrl: "",
			searchQuery: "Hati Hati di Jalan Tulus",
			source: "curated",
			duration: 242,
			mood: "Bersantai"
		},
		{
			id: "starter_santai_2",
			title: "Zona Nyaman",
			artist: "Fourtwnty",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music113/v4/83/47/85/8347855c-2035-9182-039b-3dffa8c3d64d/859737649002_cover.jpg/600x600bb.jpg",
			fallbackColor: "#B06E48",
			streamUrl: "",
			searchQuery: "Zona Nyaman Fourtwnty",
			source: "curated",
			duration: 243,
			mood: "Bersantai"
		},
		{
			id: "starter_santai_3",
			title: "Evaluasi",
			artist: "Hindia",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music123/v4/83/f6/8f/83f68f0a-8a30-9653-a3e2-dc37d9714946/cover.jpg/600x600bb.jpg",
			fallbackColor: "#71717A",
			streamUrl: "",
			searchQuery: "Evaluasi Hindia",
			source: "curated",
			duration: 197,
			mood: "Bersantai"
		},
		{
			id: "starter_santai_4",
			title: "Glimpse of Us",
			artist: "Joji",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/f4/b0/c2/f4b0c285-4bc1-1a7e-8a8a-f4161ce1d830/054391890016_Cover.jpg/600x600bb.jpg",
			fallbackColor: "#64748B",
			streamUrl: "",
			searchQuery: "Glimpse of Us Joji",
			source: "curated",
			duration: 233,
			mood: "Bersantai"
		},
		{
			id: "starter_santai_5",
			title: "Bertaut",
			artist: "Nadin Amizah",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/1d/10/9b/1d109b17-1bbf-1894-e774-4d9ad6baa7b3/cover.jpg/600x600bb.jpg",
			fallbackColor: "#52525B",
			streamUrl: "",
			searchQuery: "Bertaut Nadin Amizah",
			source: "curated",
			duration: 316,
			mood: "Bersantai"
		},
		{
			id: "starter_santai_6",
			title: "Snooze",
			artist: "SZA",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/62/93/13/6293132e-20ff-67ab-3d1f-96bb6797a6ba/196589564955.jpg/600x600bb.jpg",
			fallbackColor: "#486885",
			streamUrl: "",
			searchQuery: "Snooze SZA",
			source: "curated",
			duration: 202,
			mood: "Bersantai"
		},
		{
			id: "starter_santai_7",
			title: "Secukupnya",
			artist: "Hindia",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/78/40/1b/78401b33-86a4-8d5b-5cc4-b2a965d8cb28/cover.jpg/600x600bb.jpg",
			fallbackColor: "#475569",
			streamUrl: "",
			searchQuery: "Secukupnya Hindia",
			source: "curated",
			duration: 209,
			mood: "Bersantai"
		},
		{
			id: "starter_santai_8",
			title: "Amin Paling Serius",
			artist: "Sal Priadi & Nadin Amizah",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music113/v4/2d/8b/4c/2d8b4cfe-d638-cb8d-8006-f48fcd2af775/cover.jpg/600x600bb.jpg",
			fallbackColor: "#926239",
			streamUrl: "",
			searchQuery: "Amin Paling Serius Sal Priadi",
			source: "curated",
			duration: 304,
			mood: "Bersantai"
		},
		{
			id: "starter_santai_9",
			title: "blue",
			artist: "yung kai",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/33/62/62/33626226-0cf3-ff64-3296-b2355de71fac/0748777703419.jpg/600x600bb.jpg",
			fallbackColor: "#4B5563",
			streamUrl: "",
			searchQuery: "blue yung kai",
			source: "curated",
			duration: 214,
			mood: "Bersantai"
		}
	],
	"Jedag-Jedug": [
		{
			id: "starter_jj_1",
			title: "DJ Malam Pagi",
			artist: "Saixse Remix",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/0c/ff/77/0cff77f7-0ba2-d098-9224-acfbfba1820e/cover.jpg/600x600bb.jpg",
			fallbackColor: "#8A5B40",
			streamUrl: "",
			searchQuery: "Malam Pagi Saixse",
			source: "curated",
			duration: 246,
			mood: "Jedag-Jedug"
		},
		{
			id: "starter_jj_2",
			title: "Nemen (Remix)",
			artist: "GildCoustic",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/57/05/8d/57058d75-021c-287a-7fb1-21dd6e0ef00d/cover.jpg/600x600bb.jpg",
			fallbackColor: "#9A7B56",
			streamUrl: "",
			searchQuery: "Nemen GildCoustic",
			source: "curated",
			duration: 318,
			mood: "Jedag-Jedug"
		},
		{
			id: "starter_jj_3",
			title: "Rungkad",
			artist: "Happy Asmara",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/83/be/a3/83bea33a-6e59-b86d-ff62-ec932e445a9f/708208847013_cover.jpg/600x600bb.jpg",
			fallbackColor: "#8B6D4E",
			streamUrl: "",
			searchQuery: "Rungkad Happy Asmara",
			source: "curated",
			duration: 398,
			mood: "Jedag-Jedug"
		},
		{
			id: "starter_jj_4",
			title: "Cikini Gondangdia",
			artist: "Duo Anggrek",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/b3/cd/87/b3cd87ea-31d6-b275-20a8-57e65a193d6b/190295123529.jpg/600x600bb.jpg",
			fallbackColor: "#52525B",
			streamUrl: "",
			searchQuery: "Cikini Gondangdia Duo Anggrek",
			source: "curated",
			duration: 238,
			mood: "Jedag-Jedug"
		},
		{
			id: "starter_jj_5",
			title: "Kartonyono Medot Janji",
			artist: "Denny Caknan",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/2b/5d/5a/2b5d5adf-45ba-8f6a-e574-71f9c197cf99/196872493177.jpg/600x600bb.jpg",
			fallbackColor: "#926239",
			streamUrl: "",
			searchQuery: "Kartonyono Medot Janji Denny Caknan",
			source: "curated",
			duration: 346,
			mood: "Jedag-Jedug"
		},
		{
			id: "starter_jj_6",
			title: "Ajojing Ala Ala Ajojing",
			artist: "Irwan Ajojing",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/9e/0d/d5/9e0dd517-8110-63e5-d72c-c762b98745e1/196922518423_Cover.jpg/600x600bb.jpg",
			fallbackColor: "#71717A",
			streamUrl: "",
			searchQuery: "Ajojing",
			source: "curated",
			duration: 245,
			mood: "Jedag-Jedug"
		},
		{
			id: "starter_jj_7",
			title: "Lagi Syantik",
			artist: "Siti Badriah",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/e4/2d/cd/e42dcd70-eeed-2aac-f47e-5fe7772c24dc/190295125479.jpg/600x600bb.jpg",
			fallbackColor: "#B06E48",
			streamUrl: "",
			searchQuery: "Lagi Syantik Siti Badriah",
			source: "curated",
			duration: 229,
			mood: "Jedag-Jedug"
		},
		{
			id: "starter_jj_8",
			title: "Dumes",
			artist: "OMWAWES ft. Guyon Waton",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/50/4f/ee/504fee20-e6ed-33cf-66f5-717adbe6ab34/cover.jpg/600x600bb.jpg",
			fallbackColor: "#52525B",
			streamUrl: "",
			searchQuery: "Dumes Guyon Waton",
			source: "curated",
			duration: 267,
			mood: "Jedag-Jedug"
		},
		{
			id: "starter_jj_9",
			title: "Sanes",
			artist: "Guyon Waton ft. Denny Caknan",
			artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/8e/5a/88/8e5a8811-25ff-478a-069a-3ab0a44a0261/cover.jpg/600x600bb.jpg",
			fallbackColor: "#64748B",
			streamUrl: "",
			searchQuery: "Sanes Guyon Waton",
			source: "curated",
			duration: 302,
			mood: "Jedag-Jedug"
		}
	]
};
var SEARCH_GENRE_CARDS = [
	{
		id: "viral-tiktok",
		title: "Viral TikTok",
		subtitle: "Sound FYP & lagu paling ramai",
		query: "Garam dan Madu Komang APT",
		gradient: "from-amber-800/75 via-stone-900/70 to-[#141418]"
	},
	{
		id: "pop-indo",
		title: "Pop Indonesia",
		subtitle: "Tulus, Bernadya, Mahalini",
		query: "Pop Indonesia Hits",
		gradient: "from-rose-900/75 via-rose-950/60 to-[#141418]"
	},
	{
		id: "dj-tiktok",
		title: "DJ Jedag-Jedug",
		subtitle: "Bass nendang & remix klub",
		query: "DJ Remix TikTok Viral",
		gradient: "from-zinc-700/75 via-stone-900/75 to-[#141418]"
	},
	{
		id: "galau-malam",
		title: "Galau Malam",
		subtitle: "Lagu malam penuh perasaan",
		query: "Lagu Galau Indonesia",
		gradient: "from-sky-900/75 via-slate-900/70 to-[#141418]"
	},
	{
		id: "hits-barat",
		title: "Hits Barat",
		subtitle: "Pop global & chart dunia",
		query: "Top Hits Pop English",
		gradient: "from-emerald-900/75 via-teal-950/60 to-[#141418]"
	},
	{
		id: "indie-senja",
		title: "Indie & Senja",
		subtitle: "Fourtwnty, Hindia, Nadin",
		query: "Indie Indonesia Fourtwnty Hindia",
		gradient: "from-orange-900/70 via-neutral-900/70 to-[#141418]"
	}
];
// node_modules/@capacitor/core/dist/index.js
/*! Capacitor: https://capacitorjs.com/ - MIT License */
var createCapacitorPlatforms = (win) => {
	const defaultPlatformMap = /* @__PURE__ */ new Map();
	defaultPlatformMap.set("web", { name: "web" });
	const capPlatforms = win.CapacitorPlatforms || {
		currentPlatform: { name: "web" },
		platforms: defaultPlatformMap
	};
	const addPlatform = (name, platform) => {
		capPlatforms.platforms.set(name, platform);
	};
	const setPlatform = (name) => {
		if (capPlatforms.platforms.has(name)) capPlatforms.currentPlatform = capPlatforms.platforms.get(name);
	};
	capPlatforms.addPlatform = addPlatform;
	capPlatforms.setPlatform = setPlatform;
	return capPlatforms;
};
var initPlatforms = (win) => win.CapacitorPlatforms = createCapacitorPlatforms(win);
/**
* @deprecated Set `CapacitorCustomPlatform` on the window object prior to runtime executing in the web app instead
*/
var CapacitorPlatforms = /*#__PURE__*/ initPlatforms(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
CapacitorPlatforms.addPlatform;
CapacitorPlatforms.setPlatform;
var ExceptionCode;
(function(ExceptionCode) {
	/**
	* API is not implemented.
	*
	* This usually means the API can't be used because it is not implemented for
	* the current platform.
	*/
	ExceptionCode["Unimplemented"] = "UNIMPLEMENTED";
	/**
	* API is not available.
	*
	* This means the API can't be used right now because:
	*   - it is currently missing a prerequisite, such as network connectivity
	*   - it requires a particular platform or browser version
	*/
	ExceptionCode["Unavailable"] = "UNAVAILABLE";
})(ExceptionCode || (ExceptionCode = {}));
var CapacitorException = class extends Error {
	constructor(message, code, data) {
		super(message);
		this.message = message;
		this.code = code;
		this.data = data;
	}
};
var getPlatformId = (win) => {
	var _a, _b;
	if (win === null || win === void 0 ? void 0 : win.androidBridge) return "android";
	else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) return "ios";
	else return "web";
};
var createCapacitor = (win) => {
	var _a, _b, _c, _d, _e;
	const capCustomPlatform = win.CapacitorCustomPlatform || null;
	const cap = win.Capacitor || {};
	const Plugins = cap.Plugins = cap.Plugins || {};
	/**
	* @deprecated Use `capCustomPlatform` instead, default functions like registerPlugin will function with the new object.
	*/
	const capPlatforms = win.CapacitorPlatforms;
	const defaultGetPlatform = () => {
		return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
	};
	const getPlatform = ((_a = capPlatforms === null || capPlatforms === void 0 ? void 0 : capPlatforms.currentPlatform) === null || _a === void 0 ? void 0 : _a.getPlatform) || defaultGetPlatform;
	const defaultIsNativePlatform = () => getPlatform() !== "web";
	const isNativePlatform = ((_b = capPlatforms === null || capPlatforms === void 0 ? void 0 : capPlatforms.currentPlatform) === null || _b === void 0 ? void 0 : _b.isNativePlatform) || defaultIsNativePlatform;
	const defaultIsPluginAvailable = (pluginName) => {
		const plugin = registeredPlugins.get(pluginName);
		if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) return true;
		if (getPluginHeader(pluginName)) return true;
		return false;
	};
	const isPluginAvailable = ((_c = capPlatforms === null || capPlatforms === void 0 ? void 0 : capPlatforms.currentPlatform) === null || _c === void 0 ? void 0 : _c.isPluginAvailable) || defaultIsPluginAvailable;
	const defaultGetPluginHeader = (pluginName) => {
		var _a;
		return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
	};
	const getPluginHeader = ((_d = capPlatforms === null || capPlatforms === void 0 ? void 0 : capPlatforms.currentPlatform) === null || _d === void 0 ? void 0 : _d.getPluginHeader) || defaultGetPluginHeader;
	const handleError = (err) => win.console.error(err);
	const pluginMethodNoop = (_target, prop, pluginName) => {
		return Promise.reject(`${pluginName} does not have an implementation of "${prop}".`);
	};
	const registeredPlugins = /* @__PURE__ */ new Map();
	const defaultRegisterPlugin = (pluginName, jsImplementations = {}) => {
		const registeredPlugin = registeredPlugins.get(pluginName);
		if (registeredPlugin) {
			console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
			return registeredPlugin.proxy;
		}
		const platform = getPlatform();
		const pluginHeader = getPluginHeader(pluginName);
		let jsImplementation;
		const loadPluginImplementation = async () => {
			if (!jsImplementation && platform in jsImplementations) jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
			else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
			return jsImplementation;
		};
		const createPluginMethod = (impl, prop) => {
			var _a, _b;
			if (pluginHeader) {
				const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
				if (methodHeader) {
					if (methodHeader.rtype === "promise") return (options) => cap.nativePromise(pluginName, prop.toString(), options);
					else return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
				} else if (impl) return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
			} else if (impl) return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
			else throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
		};
		const createPluginMethodWrapper = (prop) => {
			let remove;
			const wrapper = (...args) => {
				const p = loadPluginImplementation().then((impl) => {
					const fn = createPluginMethod(impl, prop);
					if (fn) {
						const p = fn(...args);
						remove = p === null || p === void 0 ? void 0 : p.remove;
						return p;
					} else throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
				});
				if (prop === "addListener") p.remove = async () => remove();
				return p;
			};
			wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
			Object.defineProperty(wrapper, "name", {
				value: prop,
				writable: false,
				configurable: false
			});
			return wrapper;
		};
		const addListener = createPluginMethodWrapper("addListener");
		const removeListener = createPluginMethodWrapper("removeListener");
		const addListenerNative = (eventName, callback) => {
			const call = addListener({ eventName }, callback);
			const remove = async () => {
				const callbackId = await call;
				removeListener({
					eventName,
					callbackId
				}, callback);
			};
			const p = new Promise((resolve) => call.then(() => resolve({ remove })));
			p.remove = async () => {
				console.warn(`Using addListener() without 'await' is deprecated.`);
				await remove();
			};
			return p;
		};
		const proxy = new Proxy({}, { get(_, prop) {
			switch (prop) {
				case "$$typeof": return;
				case "toJSON": return () => ({});
				case "addListener": return pluginHeader ? addListenerNative : addListener;
				case "removeListener": return removeListener;
				default: return createPluginMethodWrapper(prop);
			}
		} });
		Plugins[pluginName] = proxy;
		registeredPlugins.set(pluginName, {
			name: pluginName,
			proxy,
			platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
		});
		return proxy;
	};
	const registerPlugin = ((_e = capPlatforms === null || capPlatforms === void 0 ? void 0 : capPlatforms.currentPlatform) === null || _e === void 0 ? void 0 : _e.registerPlugin) || defaultRegisterPlugin;
	if (!cap.convertFileSrc) cap.convertFileSrc = (filePath) => filePath;
	cap.getPlatform = getPlatform;
	cap.handleError = handleError;
	cap.isNativePlatform = isNativePlatform;
	cap.isPluginAvailable = isPluginAvailable;
	cap.pluginMethodNoop = pluginMethodNoop;
	cap.registerPlugin = registerPlugin;
	cap.Exception = CapacitorException;
	cap.DEBUG = !!cap.DEBUG;
	cap.isLoggingEnabled = !!cap.isLoggingEnabled;
	cap.platform = cap.getPlatform();
	cap.isNative = cap.isNativePlatform();
	return cap;
};
var initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
var Capacitor = /*#__PURE__*/ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
var registerPlugin = Capacitor.registerPlugin;
Capacitor.Plugins;
/**
* Base class web plugins should extend.
*/
var WebPlugin = class {
	constructor(config) {
		this.listeners = {};
		this.retainedEventArguments = {};
		this.windowListeners = {};
		if (config) {
			console.warn(`Capacitor WebPlugin "${config.name}" config object was deprecated in v3 and will be removed in v4.`);
			this.config = config;
		}
	}
	addListener(eventName, listenerFunc) {
		let firstListener = false;
		if (!this.listeners[eventName]) {
			this.listeners[eventName] = [];
			firstListener = true;
		}
		this.listeners[eventName].push(listenerFunc);
		const windowListener = this.windowListeners[eventName];
		if (windowListener && !windowListener.registered) this.addWindowListener(windowListener);
		if (firstListener) this.sendRetainedArgumentsForEvent(eventName);
		const remove = async () => this.removeListener(eventName, listenerFunc);
		return Promise.resolve({ remove });
	}
	async removeAllListeners() {
		this.listeners = {};
		for (const listener in this.windowListeners) this.removeWindowListener(this.windowListeners[listener]);
		this.windowListeners = {};
	}
	notifyListeners(eventName, data, retainUntilConsumed) {
		const listeners = this.listeners[eventName];
		if (!listeners) {
			if (retainUntilConsumed) {
				let args = this.retainedEventArguments[eventName];
				if (!args) args = [];
				args.push(data);
				this.retainedEventArguments[eventName] = args;
			}
			return;
		}
		listeners.forEach((listener) => listener(data));
	}
	hasListeners(eventName) {
		return !!this.listeners[eventName].length;
	}
	registerWindowListener(windowEventName, pluginEventName) {
		this.windowListeners[pluginEventName] = {
			registered: false,
			windowEventName,
			pluginEventName,
			handler: (event) => {
				this.notifyListeners(pluginEventName, event);
			}
		};
	}
	unimplemented(msg = "not implemented") {
		return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
	}
	unavailable(msg = "not available") {
		return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
	}
	async removeListener(eventName, listenerFunc) {
		const listeners = this.listeners[eventName];
		if (!listeners) return;
		const index = listeners.indexOf(listenerFunc);
		this.listeners[eventName].splice(index, 1);
		if (!this.listeners[eventName].length) this.removeWindowListener(this.windowListeners[eventName]);
	}
	addWindowListener(handle) {
		window.addEventListener(handle.windowEventName, handle.handler);
		handle.registered = true;
	}
	removeWindowListener(handle) {
		if (!handle) return;
		window.removeEventListener(handle.windowEventName, handle.handler);
		handle.registered = false;
	}
	sendRetainedArgumentsForEvent(eventName) {
		const args = this.retainedEventArguments[eventName];
		if (!args) return;
		delete this.retainedEventArguments[eventName];
		args.forEach((arg) => {
			this.notifyListeners(eventName, arg);
		});
	}
};
/******** END WEB VIEW PLUGIN ********/
/******** COOKIES PLUGIN ********/
/**
* Safely web encode a string value (inspired by js-cookie)
* @param str The string value to encode
*/
var encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
/**
* Safely web decode a string value (inspired by js-cookie)
* @param str The string value to decode
*/
var decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
var CapacitorCookiesPluginWeb = class extends WebPlugin {
	async getCookies() {
		const cookies = document.cookie;
		const cookieMap = {};
		cookies.split(";").forEach((cookie) => {
			if (cookie.length <= 0) return;
			let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
			key = decode(key).trim();
			value = decode(value).trim();
			cookieMap[key] = value;
		});
		return cookieMap;
	}
	async setCookie(options) {
		try {
			const encodedKey = encode(options.key);
			const encodedValue = encode(options.value);
			const expires = `; expires=${(options.expires || "").replace("expires=", "")}`;
			const path = (options.path || "/").replace("path=", "");
			const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
			document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async deleteCookie(options) {
		try {
			document.cookie = `${options.key}=; Max-Age=0`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearCookies() {
		try {
			const cookies = document.cookie.split(";") || [];
			for (const cookie of cookies) document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearAllCookies() {
		try {
			await this.clearCookies();
		} catch (error) {
			return Promise.reject(error);
		}
	}
};
registerPlugin("CapacitorCookies", { web: () => new CapacitorCookiesPluginWeb() });
/**
* Read in a Blob value and return it as a base64 string
* @param blob The blob value to convert to a base64 string
*/
var readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
	const reader = new FileReader();
	reader.onload = () => {
		const base64String = reader.result;
		resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
	};
	reader.onerror = (error) => reject(error);
	reader.readAsDataURL(blob);
});
/**
* Normalize an HttpHeaders map by lowercasing all of the values
* @param headers The HttpHeaders object to normalize
*/
var normalizeHttpHeaders = (headers = {}) => {
	const originalKeys = Object.keys(headers);
	return Object.keys(headers).map((k) => k.toLocaleLowerCase()).reduce((acc, key, index) => {
		acc[key] = headers[originalKeys[index]];
		return acc;
	}, {});
};
/**
* Builds a string of url parameters that
* @param params A map of url parameters
* @param shouldEncode true if you should encodeURIComponent() the values (true by default)
*/
var buildUrlParams = (params, shouldEncode = true) => {
	if (!params) return null;
	return Object.entries(params).reduce((accumulator, entry) => {
		const [key, value] = entry;
		let encodedValue;
		let item;
		if (Array.isArray(value)) {
			item = "";
			value.forEach((str) => {
				encodedValue = shouldEncode ? encodeURIComponent(str) : str;
				item += `${key}=${encodedValue}&`;
			});
			item.slice(0, -1);
		} else {
			encodedValue = shouldEncode ? encodeURIComponent(value) : value;
			item = `${key}=${encodedValue}`;
		}
		return `${accumulator}&${item}`;
	}, "").substr(1);
};
/**
* Build the RequestInit object based on the options passed into the initial request
* @param options The Http plugin options
* @param extra Any extra RequestInit values
*/
var buildRequestInit = (options, extra = {}) => {
	const output = Object.assign({
		method: options.method || "GET",
		headers: options.headers
	}, extra);
	const type = normalizeHttpHeaders(options.headers)["content-type"] || "";
	if (typeof options.data === "string") output.body = options.data;
	else if (type.includes("application/x-www-form-urlencoded")) {
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(options.data || {})) params.set(key, value);
		output.body = params.toString();
	} else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
		const form = new FormData();
		if (options.data instanceof FormData) options.data.forEach((value, key) => {
			form.append(key, value);
		});
		else for (const key of Object.keys(options.data)) form.append(key, options.data[key]);
		output.body = form;
		const headers = new Headers(output.headers);
		headers.delete("content-type");
		output.headers = headers;
	} else if (type.includes("application/json") || typeof options.data === "object") output.body = JSON.stringify(options.data);
	return output;
};
var CapacitorHttpPluginWeb = class extends WebPlugin {
	/**
	* Perform an Http request given a set of options
	* @param options Options to build the HTTP request
	*/
	async request(options) {
		const requestInit = buildRequestInit(options, options.webFetchExtra);
		const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
		const url = urlParams ? `${options.url}?${urlParams}` : options.url;
		const response = await fetch(url, requestInit);
		const contentType = response.headers.get("content-type") || "";
		let { responseType = "text" } = response.ok ? options : {};
		if (contentType.includes("application/json")) responseType = "json";
		let data;
		let blob;
		switch (responseType) {
			case "arraybuffer":
			case "blob":
				blob = await response.blob();
				data = await readBlobAsBase64(blob);
				break;
			case "json":
				data = await response.json();
				break;
			default: data = await response.text();
		}
		const headers = {};
		response.headers.forEach((value, key) => {
			headers[key] = value;
		});
		return {
			data,
			headers,
			status: response.status,
			url: response.url
		};
	}
	/**
	* Perform an Http GET request given a set of options
	* @param options Options to build the HTTP request
	*/
	async get(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
	}
	/**
	* Perform an Http POST request given a set of options
	* @param options Options to build the HTTP request
	*/
	async post(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
	}
	/**
	* Perform an Http PUT request given a set of options
	* @param options Options to build the HTTP request
	*/
	async put(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
	}
	/**
	* Perform an Http PATCH request given a set of options
	* @param options Options to build the HTTP request
	*/
	async patch(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
	}
	/**
	* Perform an Http DELETE request given a set of options
	* @param options Options to build the HTTP request
	*/
	async delete(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
	}
};
var CapacitorHttp = registerPlugin("CapacitorHttp", { web: () => new CapacitorHttpPluginWeb() });
// src/services/lyricsService.ts
var MAX_LYRICS_CACHE = 40;
var MAX_TRANSLATION_CACHE = 25;
var STORAGE_TR_KEY = "soundway_lyrics_tr_v1";
var lyricsCache = /* @__PURE__ */ new Map();
var translationCache = /* @__PURE__ */ new Map();
function setBoundedMap(map, key, value, maxSize) {
	if (map.has(key)) map.delete(key);
	map.set(key, value);
	if (map.size > maxSize) {
		const oldest = map.keys().next().value;
		if (oldest !== void 0) map.delete(oldest);
	}
}
function loadStoredTranslation(cacheKey) {
	const mem = translationCache.get(cacheKey);
	if (mem) return mem;
	if (typeof window === "undefined") return null;
	try {
		const raw = localStorage.getItem(STORAGE_TR_KEY);
		if (!raw) return null;
		const entry = JSON.parse(raw)?.[cacheKey];
		if (entry && Array.isArray(entry.lines)) {
			setBoundedMap(translationCache, cacheKey, entry, MAX_TRANSLATION_CACHE);
			return entry;
		}
	} catch {}
	return null;
}
function persistTranslation(cacheKey, value) {
	setBoundedMap(translationCache, cacheKey, value, MAX_TRANSLATION_CACHE);
	if (typeof window === "undefined") return;
	try {
		const raw = localStorage.getItem(STORAGE_TR_KEY);
		const parsed = raw ? JSON.parse(raw) : {};
		const keys = Object.keys(parsed);
		if (keys.length >= 15) delete parsed[keys[0]];
		parsed[cacheKey] = value;
		localStorage.setItem(STORAGE_TR_KEY, JSON.stringify(parsed));
	} catch {}
}
function stripBracketsAndFeat(input) {
	return input.replace(/\(.*?\)|\[.*?\]/g, " ").replace(/\b(feat\.?|ft\.?|featuring)\b.*$/i, "").replace(/\s*[-–—]\s*(single|ep|remix|live|acoustic|akustik|sped up|slowed).*$/i, "").replace(/\s+/g, " ").trim();
}
function extractPrimaryArtist(artist) {
	return artist.split(/,|&|\/|\bfeat\.?\b|\bft\.?\b|\bx\b/i)[0].trim();
}
var MANDARIN_CJK_RE = /[\u4e00-\u9fff]/;
var ANY_CJK_METADATA_RE = /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/;
function hasCjkMetadata(title, artist) {
	const combined = `${title || ""} ${artist || ""}`.trim();
	return combined.length > 0 && ANY_CJK_METADATA_RE.test(combined);
}
function filterMandarinLyricLines(lines, title, artist) {
	if (!Array.isArray(lines) || lines.length === 0) return [];
	if (hasCjkMetadata(title, artist)) return lines;
	return lines.filter((line) => {
		if (MANDARIN_CJK_RE.test(line.text)) return false;
		if (line.words && line.words.some((w) => MANDARIN_CJK_RE.test(w.text))) return false;
		return true;
	});
}
function filterMandarinPlainLyrics(plainLyrics, title, artist) {
	if (!plainLyrics) return "";
	if (hasCjkMetadata(title, artist)) return plainLyrics.trim();
	return plainLyrics.split(/\r?\n/).filter((line) => !MANDARIN_CJK_RE.test(line)).join("\n").trim();
}
function sanitizeLyricsResultForLanguage(result, title, artist) {
	const effectiveTitle = title ?? result.trackName;
	const effectiveArtist = artist ?? result.artistName;
	if (hasCjkMetadata(effectiveTitle, effectiveArtist)) return result;
	const rawLines = Array.isArray(result.syncedLines) ? result.syncedLines : [];
	const filteredLines = filterMandarinLyricLines(rawLines, effectiveTitle, effectiveArtist);
	const filteredPlain = filterMandarinPlainLyrics(result.plainLyrics || "", effectiveTitle, effectiveArtist);
	const removedAnyLines = filteredLines.length !== rawLines.length;
	let nextWordTimeline = result.wordTimeline;
	if (removedAnyLines || nextWordTimeline && nextWordTimeline.some((w) => MANDARIN_CJK_RE.test(w.word))) nextWordTimeline = buildServerWordTimeline(filteredLines, result.matchedDuration).wordTimeline;
	return {
		...result,
		syncedLines: filteredLines,
		plainLyrics: filteredPlain,
		...nextWordTimeline ? { wordTimeline: nextWordTimeline } : {},
		...filteredLines.length === 0 && !filteredPlain && !result.instrumental ? { wordLevelSource: "none" } : {}
	};
}
function getLyricsCacheKey(title, artist) {
	const cleanTitle = stripBracketsAndFeat(title) || title.trim();
	const cleanArtist = extractPrimaryArtist(artist) || artist.trim();
	return `${cleanTitle.toLowerCase()}::${cleanArtist.toLowerCase()}`;
}
function getCachedLyrics(title, artist) {
	const hit = lyricsCache.get(getLyricsCacheKey(title, artist));
	return hit ? sanitizeLyricsResultForLanguage(hit, title, artist) : null;
}
function getCachedTranslation(title, artist) {
	return loadStoredTranslation(getLyricsCacheKey(title, artist));
}
function parseTimestampTag(minsRaw, secsRaw, fracRaw) {
	const mins = Number(minsRaw);
	const secs = Number(secsRaw);
	const cleanFrac = fracRaw || "0";
	const frac = Number(cleanFrac) / Math.pow(10, cleanFrac.length);
	const time = mins * 60 + secs + frac;
	return Number.isFinite(time) ? time : NaN;
}
var INLINE_WORD_TIME_TAG_RE = /[<\[](\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?[>\]]/g;
var LEADING_BRACKET_TAG_RE = /^\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]\s*/;
function parseEnhancedWordsSegment(body, lineStartTime) {
	const tagMatches = Array.from(body.matchAll(INLINE_WORD_TIME_TAG_RE));
	if (tagMatches.length === 0) return { cleanText: body.replace(/\s+/g, " ").trim() };
	const pieces = [];
	let explicitLineEnd = null;
	const firstIdx = tagMatches[0].index ?? 0;
	const leadingSlice = body.slice(0, firstIdx);
	if (leadingSlice.trim().length > 0) pieces.push({
		startTime: lineStartTime,
		rawText: leadingSlice.trim(),
		hasLeadingSpace: true,
		hasTrailingSpace: /\s$/.test(leadingSlice)
	});
	for (let i = 0; i < tagMatches.length; i++) {
		const m = tagMatches[i];
		const tagTime = parseTimestampTag(m[1], m[2], m[3]);
		const segStart = (m.index ?? 0) + m[0].length;
		const segEnd = i + 1 < tagMatches.length ? tagMatches[i + 1].index ?? body.length : body.length;
		const rawSlice = body.slice(segStart, segEnd);
		const trimmedSeg = rawSlice.replace(/\s+/g, " ").trim();
		if (!Number.isFinite(tagTime)) continue;
		if (!trimmedSeg) {
			if (i === tagMatches.length - 1) explicitLineEnd = tagTime;
			continue;
		}
		pieces.push({
			startTime: tagTime,
			rawText: trimmedSeg,
			hasLeadingSpace: /^\s/.test(rawSlice),
			hasTrailingSpace: /\s$/.test(rawSlice)
		});
	}
	if (pieces.length === 0) return { cleanText: "" };
	const wordChunks = [];
	for (let i = 0; i < pieces.length; i++) {
		const piece = pieces[i];
		const nextStart = i + 1 < pieces.length ? pieces[i + 1].startTime : explicitLineEnd !== null && explicitLineEnd > piece.startTime ? explicitLineEnd : piece.startTime + .32;
		const cleanSegmentText = piece.rawText.replace(/\s+/g, " ").trim();
		if (!cleanSegmentText) continue;
		const prevPiece = i > 0 ? pieces[i - 1] : null;
		const joinedWithPrev = !/\s/.test(cleanSegmentText) && prevPiece !== null && !prevPiece.hasTrailingSpace && !piece.hasLeadingSpace && wordChunks.length > 0;
		const part = {
			text: cleanSegmentText,
			startTime: piece.startTime,
			endTime: Math.max(piece.startTime + .05, nextStart)
		};
		if (joinedWithPrev) wordChunks[wordChunks.length - 1].parts.push(part);
		else wordChunks.push({ parts: [part] });
	}
	const expandedWords = wordChunks.map((chunk) => {
		const fullText = chunk.parts.map((p) => p.text).join("");
		const firstPart = chunk.parts[0];
		const lastPart = chunk.parts[chunk.parts.length - 1];
		if (chunk.parts.length === 1) return {
			text: fullText,
			startTime: firstPart.startTime,
			endTime: Math.max(firstPart.startTime + .05, lastPart.endTime)
		};
		const totalChars = Math.max(1, fullText.length);
		let charCursor = 0;
		const syllables = chunk.parts.map((part) => {
			const charStartRatio = charCursor / totalChars;
			charCursor += part.text.length;
			const charEndRatio = charCursor / totalChars;
			return {
				text: part.text,
				startTime: part.startTime,
				endTime: Math.max(part.startTime + .04, part.endTime),
				charStartRatio,
				charEndRatio
			};
		});
		return {
			text: fullText,
			startTime: firstPart.startTime,
			endTime: Math.max(firstPart.startTime + .05, lastPart.endTime),
			syllables
		};
	});
	return {
		cleanText: expandedWords.map((w) => w.text).join(" ").trim() || body.replace(INLINE_WORD_TIME_TAG_RE, "").replace(/\s+/g, " ").trim(),
		words: expandedWords.length > 0 ? expandedWords : void 0
	};
}
var LYRIC_METADATA_TAG_RE = /\[(?:ar|ti|al|au|by|offset|length|re|ve|la|id|hash|sign|total|language|encoding):[^\]]*\]/gi;
var LYRIC_CREDIT_OR_URL_RE = /^(?:lyricist|lyrics?\s*by|composer|composed\s*by|arranger|arranged\s*by|producer|produced\s*by|mixed\s*by|mastered\s*by|publisher|copyright|all\s*rights\s*reserved|provided\s*to\s*youtube|auto[- ]generated|synced\s*by|watermark|cipt\.?|pencipta|lirik\s*oleh|komposer|arr\.?|prod\.?|作词|作曲|编曲|制作人|混音|母带|监制|词\s*[:：]|曲\s*[:：]|https?:\/\/|www\.|[©℗])/i;
var LYRIC_WATERMARK_RE = /(?:https?:\/\/\S+|www\.\S+|\b\S+\.(?:com|net|org|io|me|id|co)\b|@\w{2,}|(?:musixmatch|lrclib|netease|kugou|qq\s*music|lrc\s*by|synced\s*by)[^\n]*)/gi;
var LYRIC_GARBAGE_SYMBOLS_RE = /^[\s♪♫♩♬★☆•·*~_=+|\\/<>.,:;!?'"()[\]{}-]+$/;
function sanitizeLyricsLine(text) {
	if (!text) return "";
	let cleaned = text.replace(LYRIC_METADATA_TAG_RE, "").replace(LYRIC_WATERMARK_RE, "").replace(/[\u0000-\u001F\u007F\uFFFD\u200B-\u200D\uFEFF]/g, "").replace(/\s+/g, " ").trim();
	if (!cleaned || LYRIC_CREDIT_OR_URL_RE.test(cleaned) || LYRIC_GARBAGE_SYMBOLS_RE.test(cleaned)) return "";
	return cleaned;
}
function sanitizeLyrics(lrc) {
	if (!lrc) return "";
	return lrc.split(/\r?\n/).map((line) => line.trim()).filter((line) => {
		if (!line) return false;
		if (/^\[(?:ar|ti|al|au|by|offset|length|re|ve|la|id|hash|sign|total|language|encoding):/i.test(line)) return false;
		const body = line.replace(/\[[^\]]*\]/g, "").trim();
		if (!body) return false;
		return sanitizeLyricsLine(body).length > 0;
	}).join("\n");
}
function parseLrcLyrics(lrc) {
	if (!lrc) return [];
	const lines = lrc.split(/\r?\n/);
	const parsed = [];
	for (const rawLine of lines) {
		const trimmedRaw = rawLine.trim();
		if (!trimmedRaw) continue;
		if (/^\[(?:ar|ti|al|au|by|offset|length|re|ve|la|id|hash|sign|total|language|encoding):/i.test(trimmedRaw)) continue;
		const leadingTimes = [];
		let remaining = rawLine.trimStart();
		while (true) {
			const m = remaining.match(LEADING_BRACKET_TAG_RE);
			if (!m) break;
			const t = parseTimestampTag(m[1], m[2], m[3]);
			if (Number.isFinite(t)) leadingTimes.push(t);
			remaining = remaining.slice(m[0].length);
		}
		if (leadingTimes.length === 0) continue;
		const rawBody = remaining.trim();
		if (!rawBody) continue;
		const hasInlineWordTags = INLINE_WORD_TIME_TAG_RE.test(rawBody);
		INLINE_WORD_TIME_TAG_RE.lastIndex = 0;
		if (hasInlineWordTags) {
			const lineTime = leadingTimes[0];
			const { cleanText, words } = parseEnhancedWordsSegment(rawBody, lineTime);
			const sanitized = sanitizeLyricsLine(cleanText);
			if (!sanitized) continue;
			parsed.push({
				time: lineTime,
				text: sanitized,
				...words && words.length > 0 ? { words } : {}
			});
		} else {
			const cleanText = sanitizeLyricsLine(rawBody);
			if (!cleanText) continue;
			for (const time of leadingTimes) parsed.push({
				time,
				text: cleanText
			});
		}
	}
	const sorted = parsed.sort((a, b) => a.time - b.time);
	for (let i = 0; i < sorted.length - 1; i++) {
		const words = sorted[i].words;
		const nextTime = sorted[i + 1].time;
		if (words && words.length > 0) {
			const last = words[words.length - 1];
			if (last.endTime > nextTime) last.endTime = Math.max(last.startTime + .06, nextTime - .03);
			if (last.syllables && last.syllables.length > 0) {
				const lastSyl = last.syllables[last.syllables.length - 1];
				if (lastSyl.endTime > last.endTime) lastSyl.endTime = Math.max(lastSyl.startTime + .04, last.endTime);
			}
		}
	}
	return sorted;
}
/**
* Preserves authentic syllable/word timestamps (`KRC` / `YRC` / `Enhanced LRC`) verbatim and builds
* the flat `wordTimeline` ONLY for lines with true word-level timestamps.
* Plain line-synced LRC lines stay strictly Line-Only (zero mathematical word guessing).
*/
function buildServerWordTimeline(syncedLines, _totalDuration) {
	if (!Array.isArray(syncedLines) || syncedLines.length === 0) return {
		syncedLines: [],
		wordTimeline: [],
		hasEnhancedWords: false
	};
	let hasEnhancedWords = false;
	const wordTimeline = [];
	return {
		syncedLines: syncedLines.map((line, lineIdx) => {
			const meta = buildLineWordTimings(line.text, line.words);
			if (!meta.hasEnhancedTimestamps || meta.words.length === 0) return {
				time: line.time,
				text: line.text
			};
			hasEnhancedWords = true;
			const words = meta.words.map((slot) => {
				const startTime = Number((slot.exactStartTime ?? line.time).toFixed(3));
				const endTime = Number(Math.max(startTime + .04, slot.exactEndTime ?? startTime + .25).toFixed(3));
				wordTimeline.push({
					word: slot.text,
					start: startTime,
					end: endTime,
					lineIndex: lineIdx
				});
				return {
					text: slot.text,
					startTime,
					endTime,
					...slot.exactSyllables ? { syllables: slot.exactSyllables } : {}
				};
			});
			return {
				time: line.time,
				text: line.text,
				words
			};
		}),
		wordTimeline,
		hasEnhancedWords
	};
}
async function fetchJsonWithTimeout$1(url, timeoutMs = 5e3, signal, init) {
	if (signal?.aborted) return null;
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	const onAbort = () => controller.abort();
	signal?.addEventListener("abort", onAbort, { once: true });
	try {
		const res = await fetch(url, {
			...init || {},
			signal: controller.signal
		});
		if (!res.ok) return null;
		return await res.json();
	} catch {
		return null;
	} finally {
		clearTimeout(timer);
		signal?.removeEventListener("abort", onAbort);
	}
}
function toLyricsResult(record, title, artist) {
	if (!record) return null;
	const syncedLines = filterMandarinLyricLines(record.syncedLyrics ? parseLrcLyrics(record.syncedLyrics) : [], title ?? record.trackName, artist ?? record.artistName).map((line) => ({
		...line,
		text: sanitizeLyricsLine(line.text)
	})).filter((line) => line.text.length > 0);
	const plainLyrics = filterMandarinPlainLyrics(sanitizeLyrics(record.plainLyrics || ""), title ?? record.trackName, artist ?? record.artistName);
	if (syncedLines.length === 0 && !plainLyrics && !record.instrumental) return null;
	return {
		syncedLines,
		plainLyrics,
		trackName: record.trackName,
		artistName: record.artistName,
		instrumental: Boolean(record.instrumental),
		...typeof record.duration === "number" && record.duration > 0 ? { matchedDuration: record.duration } : {}
	};
}
function normalizeLyricMatchTokens(raw) {
	const cleaned = stripBracketsAndFeat(raw).toLowerCase().replace(/[^a-z0-9\u00c0-\u024f\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af\s]/g, " ").replace(/\s+/g, " ").trim();
	if (!cleaned) return [];
	const words = cleaned.split(" ").filter(Boolean);
	const meaningful = words.filter((w) => w.length >= 2);
	return meaningful.length > 0 ? meaningful : words;
}
function normalizeLyricPlain(raw) {
	return stripBracketsAndFeat(raw).toLowerCase().replace(/[^a-z0-9\u00c0-\u024f\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af\s]/g, " ").replace(/\s+/g, " ").trim();
}
function isStrictLyricRecordMatch(record, cleanTitle, cleanArtist, expectedDuration) {
	if (!record) return false;
	if (!record.syncedLyrics && !record.plainLyrics && !record.instrumental) return false;
	const rTitle = normalizeLyricPlain(record.trackName || "");
	const qTitle = normalizeLyricPlain(cleanTitle || "");
	if (!rTitle || !qTitle) return false;
	const titleKeywords = normalizeLyricMatchTokens(cleanTitle);
	if (!(rTitle === qTitle || rTitle.includes(qTitle) || qTitle.includes(rTitle) && rTitle.length >= 3 || titleKeywords.length > 0 && titleKeywords.every((kw) => rTitle.includes(kw)))) return false;
	const rArtist = normalizeLyricPlain(record.artistName || "");
	const qArtist = normalizeLyricPlain(cleanArtist || "");
	if (qArtist) {
		if (!rArtist) return false;
		const artistKeywords = normalizeLyricMatchTokens(cleanArtist);
		if (!(rArtist === qArtist || rArtist.includes(qArtist) || qArtist.includes(rArtist) && rArtist.length >= 2 || artistKeywords.length > 0 && artistKeywords.every((kw) => rArtist.includes(kw)))) return false;
	}
	if (typeof expectedDuration === "number" && Number.isFinite(expectedDuration) && expectedDuration > 20 && typeof record.duration === "number" && record.duration > 0) {
		if (Math.abs(record.duration - expectedDuration) > 5) return false;
	}
	return true;
}
function pickBestSearchMatch(records, cleanTitle, cleanArtist, expectedDuration) {
	if (!Array.isArray(records) || records.length === 0) return null;
	const titleLower = cleanTitle.toLowerCase();
	const artistLower = cleanArtist.toLowerCase();
	const hasExpectedDuration = typeof expectedDuration === "number" && Number.isFinite(expectedDuration) && expectedDuration > 20;
	return records.filter((r) => isStrictLyricRecordMatch(r, cleanTitle, cleanArtist, expectedDuration)).filter((r) => Boolean(r.syncedLyrics || r.plainLyrics)).map((r) => {
		const rTitle = (r.trackName || "").toLowerCase();
		const rArtist = (r.artistName || "").toLowerCase();
		let score = 0;
		const syncedLineCount = r.syncedLyrics ? (r.syncedLyrics.match(/\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\]/g) || []).length : 0;
		if (r.syncedLyrics && syncedLineCount > 0) {
			score += 60 + Math.min(60, syncedLineCount * 1.2);
			const hasAngleWordTags = /<\d{1,2}:\d{2}(?:[.:]\d{1,3})?>/.test(r.syncedLyrics);
			const hasInlineBracketWordTags = /\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\][^\[\r\n]+\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\]/.test(r.syncedLyrics);
			if (hasAngleWordTags || hasInlineBracketWordTags) score += 48;
		} else if (r.syncedLyrics) score += 40;
		if (rTitle === titleLower) score += 35;
		else if (rTitle.includes(titleLower) || titleLower.includes(rTitle)) score += 18;
		if (artistLower && (rArtist.includes(artistLower) || artistLower.includes(rArtist))) score += 30;
		let durationDiff = Number.POSITIVE_INFINITY;
		if (hasExpectedDuration && typeof r.duration === "number" && r.duration > 0) {
			durationDiff = Math.abs(r.duration - expectedDuration);
			if (durationDiff <= 2) score += r.syncedLyrics ? 160 - durationDiff * 10 : 80 - durationDiff * 6;
			else if (durationDiff <= 3) score += r.syncedLyrics ? 105 - durationDiff * 6 : 55 - durationDiff * 4;
			else if (durationDiff <= 5) score += 44 - durationDiff * 2;
			else score += 18;
		}
		return {
			record: r,
			score,
			durationDiff,
			syncedLineCount
		};
	}).sort((a, b) => {
		if (Math.abs(b.score - a.score) > .5) return b.score - a.score;
		if (b.syncedLineCount !== a.syncedLineCount) return b.syncedLineCount - a.syncedLineCount;
		return a.durationDiff - b.durationDiff;
	})[0]?.record || null;
}
var inFlightLyricsRequests = /* @__PURE__ */ new Map();
async function fetchTrackLyrics(title, artist, signal, expectedDuration) {
	const cleanTitle = stripBracketsAndFeat(title) || title.trim();
	const cleanArtist = extractPrimaryArtist(artist) || artist.trim();
	const cacheKey = getLyricsCacheKey(title, artist);
	const hasExpectedDuration = typeof expectedDuration === "number" && Number.isFinite(expectedDuration) && expectedDuration > 20;
	const cached = lyricsCache.get(cacheKey);
	if (cached && (!hasExpectedDuration || !cached.matchedDuration || Math.abs(cached.matchedDuration - expectedDuration) <= 1.5)) return sanitizeLyricsResultForLanguage(cached, title, artist);
	if (signal?.aborted) return {
		syncedLines: [],
		plainLyrics: "",
		wordTimeline: [],
		wordLevelSource: "none"
	};
	let inFlight = inFlightLyricsRequests.get(cacheKey);
	if (!inFlight) {
		inFlight = fetchTrackLyricsInternal(title, artist, cleanTitle, cleanArtist, cacheKey, expectedDuration).finally(() => {
			if (inFlightLyricsRequests.get(cacheKey) === inFlight) inFlightLyricsRequests.delete(cacheKey);
		});
		inFlightLyricsRequests.set(cacheKey, inFlight);
	}
	if (!signal) return inFlight;
	return await new Promise((resolve) => {
		let settled = false;
		const onAbort = () => {
			if (settled) return;
			settled = true;
			resolve({
				syncedLines: [],
				plainLyrics: "",
				wordTimeline: [],
				wordLevelSource: "none"
			});
		};
		signal.addEventListener("abort", onAbort, { once: true });
		inFlight.then((res) => {
			if (settled) return;
			settled = true;
			signal.removeEventListener("abort", onAbort);
			resolve(res);
		}, () => {
			if (settled) return;
			settled = true;
			signal.removeEventListener("abort", onAbort);
			resolve({
				syncedLines: [],
				plainLyrics: "",
				wordTimeline: [],
				wordLevelSource: "none"
			});
		});
	});
}
async function fetchTrackLyricsInternal(title, artist, cleanTitle, cleanArtist, cacheKey, expectedDuration) {
	const hasExpectedDuration = typeof expectedDuration === "number" && Number.isFinite(expectedDuration) && expectedDuration > 20;
	if (typeof window !== "undefined" && (window.location.protocol === "http:" || window.location.protocol === "https:") && !window.location.origin.includes("capacitor://") && cleanTitle) try {
		const serverLyrics = await fetchJsonWithTimeout$1("/api/lyrics-sync", 5200, void 0, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				title: cleanTitle,
				artist: cleanArtist || void 0,
				duration: hasExpectedDuration ? Math.round(expectedDuration) : void 0
			})
		});
		if (serverLyrics && (Array.isArray(serverLyrics.syncedLines) && serverLyrics.syncedLines.length > 0 || Boolean(serverLyrics.plainLyrics) || Boolean(serverLyrics.instrumental))) {
			const normalizedServer = sanitizeLyricsResultForLanguage({
				syncedLines: Array.isArray(serverLyrics.syncedLines) ? serverLyrics.syncedLines : [],
				plainLyrics: (serverLyrics.plainLyrics || "").trim(),
				trackName: serverLyrics.trackName || cleanTitle,
				artistName: serverLyrics.artistName || cleanArtist,
				instrumental: Boolean(serverLyrics.instrumental),
				...typeof serverLyrics.matchedDuration === "number" && serverLyrics.matchedDuration > 0 ? { matchedDuration: serverLyrics.matchedDuration } : {},
				...Array.isArray(serverLyrics.wordTimeline) ? { wordTimeline: serverLyrics.wordTimeline } : {},
				...serverLyrics.wordLevelSource ? { wordLevelSource: serverLyrics.wordLevelSource } : {}
			}, title, artist);
			if (normalizedServer.syncedLines.length > 0 || normalizedServer.plainLyrics || normalizedServer.instrumental) {
				setBoundedMap(lyricsCache, cacheKey, normalizedServer, MAX_LYRICS_CACHE);
				return normalizedServer;
			}
		}
	} catch {}
	const getUrl = cleanTitle && cleanArtist ? `https://lrclib.net/api/get?artist_name=${encodeURIComponent(cleanArtist)}&track_name=${encodeURIComponent(cleanTitle)}${hasExpectedDuration ? `&duration=${Math.round(expectedDuration)}` : ""}` : "";
	const exactRes = getUrl ? await fetchJsonWithTimeout$1(getUrl, 4500, void 0) : null;
	if (exactRes && isStrictLyricRecordMatch(exactRes, cleanTitle, cleanArtist, expectedDuration)) {
		const parsedExact = toLyricsResult(exactRes, title, artist);
		if (parsedExact) {
			const timeline = buildServerWordTimeline(parsedExact.syncedLines, parsedExact.matchedDuration || expectedDuration);
			const enriched = sanitizeLyricsResultForLanguage({
				...parsedExact,
				syncedLines: timeline.syncedLines,
				wordTimeline: timeline.wordTimeline,
				wordLevelSource: timeline.hasEnhancedWords ? "enhanced_lrc" : timeline.syncedLines.length > 0 ? "line_sync" : "none"
			}, title, artist);
			setBoundedMap(lyricsCache, cacheKey, enriched, MAX_LYRICS_CACHE);
			return enriched;
		}
	}
	const searchParams = new URLSearchParams({ track_name: cleanTitle });
	if (cleanArtist) searchParams.set("artist_name", cleanArtist);
	const structuredList = await fetchJsonWithTimeout$1(`https://lrclib.net/api/search?${searchParams.toString()}`, 4800, void 0);
	const parsedStructured = toLyricsResult(structuredList ? pickBestSearchMatch(structuredList, cleanTitle, cleanArtist, expectedDuration) : null, title, artist);
	if (parsedStructured) {
		const timeline = buildServerWordTimeline(parsedStructured.syncedLines, parsedStructured.matchedDuration || expectedDuration);
		const enriched = sanitizeLyricsResultForLanguage({
			...parsedStructured,
			syncedLines: timeline.syncedLines,
			wordTimeline: timeline.wordTimeline,
			wordLevelSource: timeline.hasEnhancedWords ? "enhanced_lrc" : timeline.syncedLines.length > 0 ? "line_sync" : "none"
		}, title, artist);
		setBoundedMap(lyricsCache, cacheKey, enriched, MAX_LYRICS_CACHE);
		return enriched;
	}
	const empty = {
		syncedLines: [],
		plainLyrics: "",
		wordTimeline: [],
		wordLevelSource: "none"
	};
	setBoundedMap(lyricsCache, cacheKey, empty, MAX_LYRICS_CACHE);
	return empty;
}
async function translateSingleLineViaGtxOrMyMemory(line, signal) {
	const clean = line.trim();
	if (!clean) return {
		translated: "",
		sourceLang: ""
	};
	const gtx = await fetchJsonWithTimeout$1(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=id&dt=t&q=${encodeURIComponent(clean)}`, 4500, signal);
	if (Array.isArray(gtx) && Array.isArray(gtx[0])) {
		const text = gtx[0].map((seg) => typeof seg?.[0] === "string" ? seg[0] : "").join("").trim();
		const srcLang = typeof gtx[2] === "string" ? gtx[2] : "";
		if (text) return {
			translated: text,
			sourceLang: srcLang
		};
	}
	return {
		translated: (await fetchJsonWithTimeout$1(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=en|id`, 4500, signal))?.responseData?.translatedText?.trim() || "",
		sourceLang: ""
	};
}
async function translateLyricsToIndonesian(title, artist, sourceLines, signal) {
	const cacheKey = getLyricsCacheKey(title, artist);
	const cached = loadStoredTranslation(cacheKey);
	if (cached && cached.lines.length === sourceLines.length) return cached;
	if (sourceLines.length === 0) return {
		sourceLang: "",
		lines: []
	};
	const translatedLines = new Array(sourceLines.length).fill("");
	let detectedLang = "";
	const nonEmptyIndices = sourceLines.map((txt, idx) => ({
		txt: txt.trim(),
		idx
	})).filter((entry) => Boolean(entry.txt) && !/^\[.*\]$/.test(entry.txt));
	const CHUNK_SIZE = 14;
	for (let start = 0; start < nonEmptyIndices.length; start += CHUNK_SIZE) {
		if (signal?.aborted) break;
		const chunk = nonEmptyIndices.slice(start, start + CHUNK_SIZE);
		const joinedQuery = chunk.map((c) => c.txt).join("\n§\n");
		const gtx = await fetchJsonWithTimeout$1(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=id&dt=t&q=${encodeURIComponent(joinedQuery)}`, 5500, signal);
		if (Array.isArray(gtx) && Array.isArray(gtx[0])) {
			if (!detectedLang && typeof gtx[2] === "string") detectedLang = gtx[2];
			const parts = gtx[0].map((seg) => typeof seg?.[0] === "string" ? seg[0] : "").join("").split(/\s*§\s*/);
			if (parts.length === chunk.length) {
				chunk.forEach((item, pos) => {
					const t = (parts[pos] || "").trim();
					if (t && t.toLowerCase() !== item.txt.toLowerCase()) translatedLines[item.idx] = t;
				});
				continue;
			}
		}
		await Promise.all(chunk.map(async (item) => {
			if (signal?.aborted) return;
			const single = await translateSingleLineViaGtxOrMyMemory(item.txt, signal);
			if (!detectedLang && single.sourceLang) detectedLang = single.sourceLang;
			if (single.translated && single.translated.toLowerCase() !== item.txt.toLowerCase()) translatedLines[item.idx] = single.translated;
		}));
	}
	const result = {
		sourceLang: detectedLang,
		lines: translatedLines
	};
	if (!signal?.aborted && translatedLines.some(Boolean)) persistTranslation(cacheKey, result);
	return result;
}
function buildLineWordTimings(text, enhancedWords) {
	if (enhancedWords && enhancedWords.length > 0) {
		const tokens = [];
		const words = [];
		const lineStart = enhancedWords[0].startTime;
		const lineEnd = Math.max(lineStart + .2, enhancedWords[enhancedWords.length - 1].endTime);
		const totalSpan = Math.max(.2, lineEnd - lineStart);
		enhancedWords.forEach((ew, idx) => {
			if (idx > 0) tokens.push(" ");
			const tokenIndex = tokens.length;
			tokens.push(ew.text);
			words.push({
				tokenIndex,
				text: ew.text,
				syllables: ew.syllables?.length || 1,
				vocalWeight: 1,
				pauseAfterSec: 0,
				startFrac: Math.max(0, Math.min(1, (ew.startTime - lineStart) / totalSpan)),
				endFrac: Math.max(0, Math.min(1, (ew.endTime - lineStart) / totalSpan)),
				vocalRatio: 1,
				exactStartTime: ew.startTime,
				exactEndTime: ew.endTime,
				...ew.syllables ? { exactSyllables: ew.syllables } : {}
			});
		});
		return {
			tokens,
			words,
			totalSyllables: words.reduce((acc, w) => acc + w.syllables, 0),
			hasEnhancedTimestamps: true
		};
	}
	return {
		tokens: text ? [text] : [],
		words: [],
		totalSyllables: 0,
		hasEnhancedTimestamps: false
	};
}
/**
* Resolves exact [startSec, endSec] intervals ONLY when authentic per-word/syllable timestamps
* exist (KuGou KRC, NetEase YRC, or Enhanced LRC). Plain LRC returns `[]` for whole-line mode.
*/
function resolveLineWordSchedules(meta, lineStartTime, _singDuration) {
	const words = meta.words;
	if (!meta.hasEnhancedTimestamps || words.length === 0) return [];
	return words.map((w) => {
		const startSec = typeof w.exactStartTime === "number" ? w.exactStartTime : lineStartTime;
		return {
			startSec,
			endSec: typeof w.exactEndTime === "number" ? Math.max(startSec + .04, w.exactEndTime) : startSec + .25,
			hasExactTimestamp: true
		};
	});
}
function computeDurationDeltaOffset(audioDuration, lrcMatchedDuration) {
	if (typeof audioDuration !== "number" || !Number.isFinite(audioDuration) || audioDuration <= 20 || typeof lrcMatchedDuration !== "number" || !Number.isFinite(lrcMatchedDuration) || lrcMatchedDuration <= 20) return 0;
	const delta = audioDuration - lrcMatchedDuration;
	if (Math.abs(delta) < .25 || Math.abs(delta) > 8) return 0;
	return delta;
}
function computeExactEnhancedWordProgress(wInfo, liveTime) {
	if (typeof wInfo.exactStartTime !== "number" || typeof wInfo.exactEndTime !== "number") return 0;
	if (liveTime <= wInfo.exactStartTime) return 0;
	if (liveTime >= wInfo.exactEndTime) return 1;
	if (wInfo.exactSyllables && wInfo.exactSyllables.length > 0) {
		for (const syl of wInfo.exactSyllables) {
			if (liveTime <= syl.startTime) return syl.charStartRatio;
			if (liveTime < syl.endTime) {
				const sylSpan = Math.max(.04, syl.endTime - syl.startTime);
				const localFrac = Math.max(0, Math.min(1, (liveTime - syl.startTime) / sylSpan));
				return syl.charStartRatio + localFrac * (syl.charEndRatio - syl.charStartRatio);
			}
		}
		return 1;
	}
	const spanSec = Math.max(.08, wInfo.exactEndTime - wInfo.exactStartTime);
	return Math.max(0, Math.min(1, (liveTime - wInfo.exactStartTime) / spanSec));
}
function evaluateLyricsTimeline(lines, effectiveTime, totalDuration, vocalOptions) {
	if (!lines || lines.length === 0) return {
		mode: "line",
		activeIndex: -1,
		breakAfterIndex: -1,
		lineProgress: 0,
		breakProgress: 0,
		singDuration: 0,
		naturalLineEnd: 0,
		nextLineStartTime: null
	};
	const time = Math.max(0, effectiveTime);
	const lookahead = time + .06;
	if (lines[0].time > 4 && lookahead < lines[0].time) return {
		mode: "intro_break",
		activeIndex: -1,
		breakAfterIndex: -1,
		lineProgress: 0,
		breakProgress: Math.max(0, Math.min(1, time / lines[0].time)),
		singDuration: 0,
		naturalLineEnd: lines[0].time,
		nextLineStartTime: lines[0].time
	};
	if (vocalOptions?.hasLiveVocalData && !vocalOptions.vocalOnsetLocked && !vocalOptions.isVocalActive && time < lines[0].time + 1.8) {
		const denom = Math.max(1.2, lines[0].time || 1.8);
		return {
			mode: "intro_break",
			activeIndex: -1,
			breakAfterIndex: -1,
			lineProgress: 0,
			breakProgress: Math.max(0, Math.min(1, time / denom)),
			singDuration: 0,
			naturalLineEnd: lines[0].time,
			nextLineStartTime: lines[0].time
		};
	}
	let resolvedIdx = -1;
	for (let i = 0; i < lines.length; i++) if (lines[i].time <= lookahead) resolvedIdx = i;
	else break;
	if (resolvedIdx < 0) resolvedIdx = 0;
	const activeLine = lines[resolvedIdx];
	const nextLine = lines[resolvedIdx + 1];
	const { words, hasEnhancedTimestamps } = buildLineWordTimings(activeLine.text, activeLine.words);
	let lastExactWordEnd = activeLine.time + 3.5;
	if (hasEnhancedTimestamps && words.length > 0) {
		const lastExactEnd = words[words.length - 1].exactEndTime;
		if (typeof lastExactEnd === "number" && lastExactEnd > activeLine.time) lastExactWordEnd = lastExactEnd;
	}
	const naturalLineEnd = nextLine ? Math.max(activeLine.time + .35, nextLine.time - .1) : totalDuration && totalDuration > activeLine.time ? Math.max(activeLine.time + 3.5, Math.min(totalDuration, activeLine.time + 12)) : Math.max(activeLine.time + 4, lastExactWordEnd);
	const singDuration = Math.max(.35, naturalLineEnd - activeLine.time);
	if (nextLine) {
		const rawGap = Math.max(.35, nextLine.time - activeLine.time);
		const wordEndAnchor = hasEnhancedTimestamps ? Math.min(naturalLineEnd, lastExactWordEnd) : Math.min(naturalLineEnd, activeLine.time + 3.5);
		const silenceAfterWordEnd = nextLine.time - wordEndAnchor;
		const hasInstrumentalInterlude = rawGap > 4 || silenceAfterWordEnd > 4;
		const sustainThreshold = vocalOptions?.sustainThreshold ?? .06;
		const isVocalHoldingNote = Boolean(vocalOptions?.hasLiveVocalData && (vocalOptions.isVocalSustaining || vocalOptions.isVocalActive || typeof vocalOptions.vocalEnergy === "number" && vocalOptions.vocalEnergy > sustainThreshold));
		const canEnterInterludeNow = vocalOptions?.hasLiveVocalData ? !isVocalHoldingNote && time < nextLine.time - .1 : lookahead < nextLine.time;
		const holdInterludeUntilVocal = Boolean(vocalOptions?.inInterlude) && Boolean(vocalOptions?.hasLiveVocalData) && !isVocalHoldingNote && time < nextLine.time + .9;
		const interludeBoundaryTime = vocalOptions?.hasLiveVocalData ? hasEnhancedTimestamps ? Math.min(naturalLineEnd, lastExactWordEnd) : Math.min(naturalLineEnd, activeLine.time + 3.2) : hasEnhancedTimestamps ? Math.min(naturalLineEnd, lastExactWordEnd + .35) : Math.min(naturalLineEnd, activeLine.time + 4.8);
		if (hasInstrumentalInterlude && time >= interludeBoundaryTime && canEnterInterludeNow || holdInterludeUntilVocal) {
			const prevIdx = holdInterludeUntilVocal && time >= nextLine.time ? Math.max(0, resolvedIdx - 1) : resolvedIdx;
			const prevLine = lines[prevIdx];
			const breakLen = Math.max(.5, nextLine.time - interludeBoundaryTime);
			return {
				mode: "interlude_break",
				activeIndex: prevIdx,
				breakAfterIndex: prevIdx,
				lineProgress: 1,
				breakProgress: Math.max(0, Math.min(1, (time - prevLine.time) / Math.max(.8, breakLen))),
				singDuration,
				naturalLineEnd,
				nextLineStartTime: nextLine.time
			};
		}
	}
	const lineProgress = Math.max(0, Math.min(1, (time - activeLine.time) / Math.max(.25, singDuration)));
	return {
		mode: "line",
		activeIndex: resolvedIdx,
		breakAfterIndex: -1,
		lineProgress,
		breakProgress: 0,
		singDuration,
		naturalLineEnd,
		nextLineStartTime: nextLine ? nextLine.time : null
	};
}
function extractLyricBoundaryTimes(lyrics) {
	if (!lyrics || !Array.isArray(lyrics.syncedLines) || lyrics.syncedLines.length === 0) return {};
	const firstLine = lyrics.syncedLines[0];
	const lastLine = lyrics.syncedLines[lyrics.syncedLines.length - 1];
	const firstLyricTime = typeof firstLine?.time === "number" && Number.isFinite(firstLine.time) ? firstLine.time : void 0;
	let lastLyricTime;
	if (lastLine && typeof lastLine.time === "number" && Number.isFinite(lastLine.time)) {
		const lastWordEnd = lastLine.words && lastLine.words.length > 0 ? lastLine.words[lastLine.words.length - 1].endTime : void 0;
		lastLyricTime = typeof lastWordEnd === "number" && Number.isFinite(lastWordEnd) ? Math.max(lastLine.time, lastWordEnd) : lastLine.time;
	}
	return {
		firstLyricTime,
		lastLyricTime
	};
}
function computeSmartIntroTarget(firstLyricTime, trackDuration) {
	if (typeof firstLyricTime !== "number" || !Number.isFinite(firstLyricTime)) return null;
	if (firstLyricTime <= 6) return null;
	const target = Math.max(0, firstLyricTime - 2);
	if (typeof trackDuration === "number" && Number.isFinite(trackDuration) && trackDuration > 20 && target >= trackDuration - 8) return null;
	return target;
}
var INDONESIAN_STOPWORDS = /* @__PURE__ */ new Set([
	"yang",
	"dan",
	"di",
	"dari",
	"ini",
	"itu",
	"untuk",
	"dengan",
	"tidak",
	"aku",
	"kamu",
	"dia",
	"kita",
	"mereka",
	"ada",
	"ke",
	"pada",
	"adalah",
	"sebagai",
	"oleh",
	"karena",
	"bisa",
	"tak",
	"ku",
	"mu",
	"nya",
	"cinta",
	"hati",
	"hidup",
	"mati",
	"satu",
	"semua",
	"sudah",
	"belum",
	"ingin",
	"mau",
	"saja",
	"juga",
	"kalau",
	"bila",
	"saat",
	"ketika",
	"seperti",
	"tersebut",
	"lagi",
	"tapi",
	"namun",
	"hanya",
	"pun",
	"terlalu",
	"selalu",
	"pernah",
	"selamanya",
	"rindu",
	"sayang",
	"senyum",
	"malam",
	"pagi",
	"hari",
	"bulan",
	"bintang",
	"bumi",
	"langit",
	"air",
	"api",
	"angin"
]);
function isIndonesianLyricsOrTrack(lines, title, artist, detectedSourceLang) {
	if (detectedSourceLang === "id" || detectedSourceLang === "ms") return true;
	const combinedMeta = `${title || ""} ${artist || ""}`.toLowerCase();
	if (/\b(indonesia|indo|dangdut|koplo|melayu)\b/i.test(combinedMeta)) return true;
	const textTokens = [];
	const lineArray = Array.isArray(lines) ? lines : [];
	for (const item of lineArray) {
		const rawText = typeof item === "string" ? item : item.text;
		if (!rawText) continue;
		const words = rawText.toLowerCase().replace(/[^a-z\s]/g, " ").split(/\s+/).filter((w) => w.length >= 2);
		for (const w of words) textTokens.push(w);
	}
	if (textTokens.length === 0) return false;
	let indoMatches = 0;
	for (const t of textTokens) if (INDONESIAN_STOPWORDS.has(t)) indoMatches++;
	const ratio = indoMatches / textTokens.length;
	return indoMatches >= 3 && ratio >= .12 || indoMatches >= 5;
}
// src/services/mediaSessionService.ts
/**
* Keeps navigator.mediaSession synchronized with Soundway playback so iOS Dynamic Island,
* Android Live Alerts / Notification Panel, and Lock Screen controls work natively.
*/
function registerMediaSessionHandlers(handlers) {
	if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return () => {};
	const ms = navigator.mediaSession;
	const safeSet = (action, handler) => {
		try {
			ms.setActionHandler(action, handler);
		} catch {}
	};
	safeSet("play", () => handlers.onPlay());
	safeSet("pause", () => handlers.onPause());
	safeSet("nexttrack", () => handlers.onNext());
	safeSet("previoustrack", () => handlers.onPrev());
	safeSet("seekto", (details) => {
		if (typeof details.seekTime === "number" && Number.isFinite(details.seekTime)) handlers.onSeekTo(Math.max(0, details.seekTime));
	});
	safeSet("seekbackward", (details) => {
		const offset = details.seekOffset || 10;
		handlers.onSeekBy(-Math.abs(offset));
	});
	safeSet("seekforward", (details) => {
		const offset = details.seekOffset || 10;
		handlers.onSeekBy(Math.abs(offset));
	});
	return () => {
		safeSet("play", null);
		safeSet("pause", null);
		safeSet("nexttrack", null);
		safeSet("previoustrack", null);
		safeSet("seekto", null);
		safeSet("seekbackward", null);
		safeSet("seekforward", null);
	};
}
var lastSyncedMetadataSignature = "";
function syncMediaSessionMetadata(track, isPlaying, activeLyricLine) {
	if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
	const ms = navigator.mediaSession;
	if (!track) {
		lastSyncedMetadataSignature = "";
		try {
			ms.playbackState = "none";
			ms.metadata = null;
		} catch {}
		return;
	}
	try {
		ms.playbackState = isPlaying ? "playing" : "paused";
		if (typeof MediaMetadata !== "undefined") {
			const albumLabel = activeLyricLine?.trim() || track.album || "Soundway";
			const sig = `${track.id}|${track.title}|${track.artist}|${albumLabel}|${track.artworkUrl || ""}`;
			if (sig !== lastSyncedMetadataSignature || !ms.metadata) {
				lastSyncedMetadataSignature = sig;
				const artwork = track.artworkUrl ? [{
					src: track.artworkUrl,
					sizes: "192x192",
					type: "image/jpeg"
				}, {
					src: track.artworkUrl,
					sizes: "512x512",
					type: "image/jpeg"
				}] : [];
				ms.metadata = new MediaMetadata({
					title: track.title,
					artist: track.artist,
					album: albumLabel,
					artwork
				});
			}
		}
	} catch {}
}
function syncMediaSessionPosition(durationSec, currentTimeSec, playbackRate = 1) {
	if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
	const ms = navigator.mediaSession;
	if (typeof ms.setPositionState !== "function") return;
	if (!Number.isFinite(durationSec) || durationSec <= 0) return;
	try {
		const safePos = Math.max(0, Math.min(durationSec, currentTimeSec || 0));
		ms.setPositionState({
			duration: durationSec,
			playbackRate: Number.isFinite(playbackRate) && playbackRate > 0 ? playbackRate : 1,
			position: safePos
		});
	} catch {}
}
function reinforceActiveMediaSession(track, isPlaying, durationSec, currentTimeSec, activeLyricLine, playbackRate = 1) {
	syncMediaSessionMetadata(track, isPlaying, activeLyricLine);
	if (track && durationSec > 0) syncMediaSessionPosition(durationSec, currentTimeSec, playbackRate);
}
function isDocumentPipSupported() {
	if (typeof window === "undefined") return false;
	return Boolean(window.documentPictureInPicture);
}
// src/services/nativePlaybackBridge.ts
var MusicPlayback = registerPlugin("MusicPlayback");
var SoundwayBackground = registerPlugin("SoundwayBackground");
var NATIVE_FAILOVER_WATCHDOG_MS = 2500;
var HTML5_LOAD_TIMEOUT_MS = 4500;
var USER_TOGGLE_GUARD_MS = 450;
function isNativeAndroidPlatform() {
	try {
		return Boolean(Capacitor?.isNativePlatform?.() && Capacitor.getPlatform() === "android");
	} catch {
		return false;
	}
}
var lastSyncSig = "";
var lastPosSyncAt = 0;
var hasSyncedTrackInSession = false;
var lastLyricSent = "";
var lastUserToggleAt = 0;
function markUserToggleAction() {
	lastUserToggleAt = Date.now();
}
var bridgeSessionSeq = 0;
var activeEngine = "native";
var nativeConfirmedPlaying = false;
var failoverWatchdogTimer = null;
var htmlLoadTimeoutTimer = null;
var candidateUrls = [];
var candidateIndex = 0;
var sessionTrack = null;
var sessionDurationSec = 0;
var sessionPositionSec = 0;
var sessionVolume = .8;
var sessionPlaybackSpeed = 1;
var fallbackAudioEl = null;
var nativeBridgeListenerAttached = false;
var playbackStateSubscribers = /* @__PURE__ */ new Set();
var bridgeProgressSubscribers = /* @__PURE__ */ new Set();
var latestBridgeProgress = {
	currentTime: 0,
	duration: 0
};
function publishPlaybackProgress(currentTime, duration) {
	latestBridgeProgress = {
		currentTime: Number.isFinite(currentTime) ? Math.max(0, currentTime) : 0,
		duration: Number.isFinite(duration) ? Math.max(0, duration) : 0
	};
	bridgeProgressSubscribers.forEach((cb) => {
		try {
			cb(latestBridgeProgress);
		} catch {}
	});
}
function emitPlaybackStateEvent(event) {
	playbackStateSubscribers.forEach((cb) => {
		try {
			cb(event);
		} catch {}
	});
}
function clearFailoverWatchdog() {
	if (failoverWatchdogTimer !== null && typeof window !== "undefined") {
		window.clearTimeout(failoverWatchdogTimer);
		failoverWatchdogTimer = null;
	}
}
function clearHtmlLoadTimeout() {
	if (htmlLoadTimeoutTimer !== null && typeof window !== "undefined") {
		window.clearTimeout(htmlLoadTimeoutTimer);
		htmlLoadTimeoutTimer = null;
	}
}
function stopFallbackHtmlAudio() {
	clearHtmlLoadTimeout();
	if (!fallbackAudioEl) return;
	try {
		fallbackAudioEl.pause();
		fallbackAudioEl.removeAttribute("src");
		fallbackAudioEl.load();
	} catch {}
}
function ensureFallbackHtmlAudio() {
	if (typeof window === "undefined" || typeof Audio === "undefined") return null;
	if (!fallbackAudioEl) {
		const audio = new Audio();
		audio.preload = "auto";
		audio.removeAttribute("crossorigin");
		fallbackAudioEl = audio;
	}
	return fallbackAudioEl;
}
function ensureNativeListenerAttached() {
	if (nativeBridgeListenerAttached || !isNativeAndroidPlatform()) return;
	nativeBridgeListenerAttached = true;
	MusicPlayback.addListener("playbackStateChanged", (event) => {
		if (!event) return;
		if (activeEngine !== "native") return;
		if ((event.state === "PLAYING" || event.state === "PAUSED") && Date.now() - lastUserToggleAt < USER_TOGGLE_GUARD_MS) return;
		if (event.state === "PLAYING") {
			nativeConfirmedPlaying = true;
			clearFailoverWatchdog();
			emitPlaybackStateEvent(event);
			return;
		}
		if (event.state === "PAUSED" || event.state === "ENDED") {
			clearFailoverWatchdog();
			emitPlaybackStateEvent(event);
			return;
		}
		if (event.state === "ERROR") {
			clearFailoverWatchdog();
			const seq = bridgeSessionSeq;
			if (candidateUrls.length > 0) {
				activateHtml5Failover(seq, 0);
				return;
			}
			emitPlaybackStateEvent(event);
			return;
		}
		emitPlaybackStateEvent(event);
	}).catch(() => {
		nativeBridgeListenerAttached = false;
	});
}
function tryHtml5CandidateAt(seq, idx) {
	if (seq !== bridgeSessionSeq || activeEngine !== "html5") return;
	clearHtmlLoadTimeout();
	if (idx >= candidateUrls.length) {
		emitPlaybackStateEvent({
			state: "ERROR",
			positionMs: 0,
			durationMs: Math.round(sessionDurationSec * 1e3),
			error: "Gagal memuat stream audio"
		});
		return;
	}
	const audio = ensureFallbackHtmlAudio();
	if (!audio) {
		emitPlaybackStateEvent({
			state: "ERROR",
			positionMs: 0,
			durationMs: Math.round(sessionDurationSec * 1e3),
			error: "Audio failover tidak tersedia"
		});
		return;
	}
	candidateIndex = idx;
	const targetUrl = candidateUrls[idx];
	const handleFailure = () => {
		if (seq !== bridgeSessionSeq || activeEngine !== "html5" || candidateIndex !== idx) return;
		clearHtmlLoadTimeout();
		tryHtml5CandidateAt(seq, idx + 1);
	};
	audio.onloadedmetadata = () => {
		if (seq !== bridgeSessionSeq || activeEngine !== "html5" || candidateIndex !== idx) return;
		if (Number.isFinite(audio.duration) && audio.duration > 1) sessionDurationSec = audio.duration;
		if (sessionPositionSec > .5 && sessionPositionSec < (audio.duration || 1e400) - 1) try {
			audio.currentTime = sessionPositionSec;
		} catch {}
	};
	audio.onplaying = () => {
		if (seq !== bridgeSessionSeq || activeEngine !== "html5" || candidateIndex !== idx) return;
		clearHtmlLoadTimeout();
		const durMs = Math.round((Number.isFinite(audio.duration) && audio.duration > 1 ? audio.duration : sessionDurationSec) * 1e3);
		const posMs = Math.round((audio.currentTime || 0) * 1e3);
		if (sessionTrack) {
			syncMediaSessionMetadata(sessionTrack, true);
			syncMediaSessionPosition(durMs / 1e3, posMs / 1e3, sessionPlaybackSpeed);
		}
		emitPlaybackStateEvent({
			state: "PLAYING",
			positionMs: posMs,
			durationMs: durMs,
			streamUrl: targetUrl
		});
	};
	audio.onpause = () => {
		if (seq !== bridgeSessionSeq || activeEngine !== "html5" || candidateIndex !== idx) return;
		if (audio.ended) return;
		const durMs = Math.round((Number.isFinite(audio.duration) && audio.duration > 1 ? audio.duration : sessionDurationSec) * 1e3);
		const posMs = Math.round((audio.currentTime || 0) * 1e3);
		if (sessionTrack) {
			syncMediaSessionMetadata(sessionTrack, false);
			syncMediaSessionPosition(durMs / 1e3, posMs / 1e3, sessionPlaybackSpeed);
		}
		emitPlaybackStateEvent({
			state: "PAUSED",
			positionMs: posMs,
			durationMs: durMs,
			streamUrl: targetUrl
		});
	};
	audio.onended = () => {
		if (seq !== bridgeSessionSeq || activeEngine !== "html5" || candidateIndex !== idx) return;
		clearHtmlLoadTimeout();
		const durMs = Math.round((Number.isFinite(audio.duration) && audio.duration > 1 ? audio.duration : sessionDurationSec) * 1e3);
		emitPlaybackStateEvent({
			state: "ENDED",
			positionMs: durMs,
			durationMs: durMs,
			streamUrl: targetUrl
		});
	};
	audio.onerror = handleFailure;
	try {
		audio.pause();
		audio.volume = Math.max(0, Math.min(1, sessionVolume));
		audio.playbackRate = sessionPlaybackSpeed > 0 ? sessionPlaybackSpeed : 1;
		audio.src = targetUrl;
		audio.load();
		htmlLoadTimeoutTimer = window.setTimeout(handleFailure, HTML5_LOAD_TIMEOUT_MS);
		const playPromise = audio.play();
		if (playPromise && typeof playPromise.catch === "function") playPromise.catch(() => {
			if (audio.error) handleFailure();
		});
	} catch {
		handleFailure();
	}
}
function activateHtml5Failover(seq, startIdx = 0) {
	if (seq !== bridgeSessionSeq) return;
	if (activeEngine === "html5") return;
	clearFailoverWatchdog();
	activeEngine = "html5";
	MusicPlayback.stop().catch(() => {});
	if (sessionTrack) syncMediaSessionMetadata(sessionTrack, true);
	tryHtml5CandidateAt(seq, startIdx);
}
async function playNativeStream(options) {
	if (!isNativeAndroidPlatform()) return;
	ensureNativeListenerAttached();
	const mySeq = ++bridgeSessionSeq;
	clearFailoverWatchdog();
	stopFallbackHtmlAudio();
	activeEngine = "native";
	nativeConfirmedPlaying = false;
	hasSyncedTrackInSession = true;
	lastLyricSent = "";
	const { track } = options;
	sessionTrack = track;
	sessionDurationSec = Math.max(0, options.durationSec || track.duration || 0);
	sessionPositionSec = Math.max(0, options.positionSec || 0);
	sessionPlaybackSpeed = typeof options.playbackSpeed === "number" && options.playbackSpeed > 0 ? options.playbackSpeed : 1;
	sessionVolume = typeof options.volume === "number" ? Math.max(0, Math.min(1, options.volume)) : .8;
	const uniqueCandidates = [];
	for (const u of [options.url, ...options.backupUrls || []]) if (u && /^https?:\/\//i.test(u) && !uniqueCandidates.includes(u)) uniqueCandidates.push(u);
	candidateUrls = uniqueCandidates;
	candidateIndex = 0;
	if (typeof window !== "undefined" && candidateUrls.length > 0) failoverWatchdogTimer = window.setTimeout(() => {
		if (mySeq !== bridgeSessionSeq || nativeConfirmedPlaying || activeEngine !== "native") return;
		activateHtml5Failover(mySeq, 0);
	}, NATIVE_FAILOVER_WATCHDOG_MS);
	try {
		await MusicPlayback.play({
			url: options.url,
			backupUrls: options.backupUrls || [],
			title: track.title || "Soundway",
			artist: track.artist || "Pemutar Musik",
			album: track.album || "Soundway",
			artworkUrl: track.artworkUrl || "",
			positionMs: Math.max(0, Math.round((options.positionSec || 0) * 1e3)),
			durationMs: Math.max(0, Math.round((options.durationSec || track.duration || 0) * 1e3)),
			playbackSpeed: sessionPlaybackSpeed,
			volume: sessionVolume,
			nextTitle: options.nextTrack?.title || "",
			nextArtist: options.nextTrack?.artist || "",
			nextArtworkUrl: options.nextTrack?.artworkUrl || "",
			nextStreamUrl: options.nextStreamUrl || "",
			nextDurationMs: options.nextTrack?.duration ? Math.round(options.nextTrack.duration * 1e3) : 0
		});
	} catch {
		if (mySeq === bridgeSessionSeq && candidateUrls.length > 0) activateHtml5Failover(mySeq, 0);
	}
}
function pauseNativeStream() {
	if (!isNativeAndroidPlatform()) return;
	markUserToggleAction();
	clearFailoverWatchdog();
	if (activeEngine === "html5" && fallbackAudioEl) {
		try {
			fallbackAudioEl.pause();
		} catch {}
		return;
	}
	stopFallbackHtmlAudio();
	MusicPlayback.pause().catch(() => {});
}
function resumeNativeStream() {
	if (!isNativeAndroidPlatform()) return;
	markUserToggleAction();
	if (activeEngine === "html5" && fallbackAudioEl) {
		fallbackAudioEl.play().catch(() => {});
		return;
	}
	stopFallbackHtmlAudio();
	MusicPlayback.resume().catch(() => {});
}
function seekNativeStream(positionSec) {
	if (!isNativeAndroidPlatform()) return;
	const clamped = Math.max(0, positionSec);
	if (activeEngine === "html5" && fallbackAudioEl) {
		try {
			fallbackAudioEl.currentTime = clamped;
			sessionPositionSec = clamped;
			if (sessionTrack) syncMediaSessionPosition(Number.isFinite(fallbackAudioEl.duration) && fallbackAudioEl.duration > 1 ? fallbackAudioEl.duration : sessionDurationSec, clamped, sessionPlaybackSpeed);
		} catch {}
		return;
	}
	MusicPlayback.seekTo({ positionMs: Math.max(0, Math.round(clamped * 1e3)) }).catch(() => {});
}
function setNativeVolume(volume) {
	if (!isNativeAndroidPlatform()) return;
	sessionVolume = Math.max(0, Math.min(1, volume));
	if (activeEngine === "html5" && fallbackAudioEl) {
		try {
			fallbackAudioEl.volume = sessionVolume;
		} catch {}
		return;
	}
	MusicPlayback.setVolume({ volume: sessionVolume }).catch(() => {});
}
function setNativePlaybackSpeed(speed) {
	if (!isNativeAndroidPlatform()) return;
	sessionPlaybackSpeed = speed > 0 ? speed : 1;
	if (activeEngine === "html5" && fallbackAudioEl) {
		try {
			fallbackAudioEl.playbackRate = sessionPlaybackSpeed;
		} catch {}
		return;
	}
	MusicPlayback.setPlaybackSpeed({ speed: sessionPlaybackSpeed }).catch(() => {});
}
function syncNativeLyricLine(lyric) {
	if (!isNativeAndroidPlatform()) return;
	const clean = lyric.trim();
	if (clean === lastLyricSent) return;
	lastLyricSent = clean;
	MusicPlayback.setLyricLine({ lyric: clean }).catch(() => {});
}
async function getNativeIslandCapability() {
	if (!isNativeAndroidPlatform()) return null;
	try {
		return await MusicPlayback.getIslandCapability();
	} catch {
		try {
			return await SoundwayBackground.getIslandCapability();
		} catch {
			return null;
		}
	}
}
async function canDrawOverlayPermission() {
	if (!isNativeAndroidPlatform()) return false;
	try {
		const res = await MusicPlayback.checkOverlayPermission();
		return Boolean(res?.granted);
	} catch {
		try {
			const res = await MusicPlayback.canDrawOverlays();
			return Boolean(res?.granted);
		} catch {
			try {
				const res = await SoundwayBackground.canDrawOverlays();
				return Boolean(res?.granted);
			} catch {
				return false;
			}
		}
	}
}
async function requestOverlayPermission() {
	if (!isNativeAndroidPlatform()) return;
	try {
		await MusicPlayback.requestOverlayPermission();
	} catch {
		try {
			await SoundwayBackground.requestOverlayPermission();
		} catch {}
	}
}
function syncNativeCapsuleMode(mode) {
	if (!isNativeAndroidPlatform()) return;
	MusicPlayback.setCapsuleMode({ mode }).catch(() => {});
}
function moveNativeAppToBackground() {
	if (!isNativeAndroidPlatform()) return;
	MusicPlayback.moveToBackground().catch(() => {
		SoundwayBackground.moveToBackground().catch(() => {});
	});
}
function syncNativePlaybackState(track, options) {
	if (!isNativeAndroidPlatform()) return;
	if (!track) {
		lastSyncSig = "";
		lastLyricSent = "";
		if (hasSyncedTrackInSession) {
			hasSyncedTrackInSession = false;
			SoundwayBackground.stopPlaybackService().catch(() => {});
		}
		return;
	}
	hasSyncedTrackInSession = true;
	const now = Date.now();
	const posMs = Math.max(0, Math.round((options.positionSec || 0) * 1e3));
	const durMs = Math.max(0, Math.round((options.durationSec || track.duration || 0) * 1e3));
	const speed = typeof options.playbackSpeed === "number" && Number.isFinite(options.playbackSpeed) && options.playbackSpeed > 0 ? options.playbackSpeed : 1;
	const coreSig = `${track.id}|${options.isPlaying ? 1 : 0}|${options.streamUrl}|${durMs}|${speed}|${options.lyricLine || ""}|${options.nextTrack?.id || ""}|${options.nextStreamUrl || ""}`;
	if (!options.force && coreSig === lastSyncSig && now - lastPosSyncAt < 900) return;
	lastSyncSig = coreSig;
	lastPosSyncAt = now;
	SoundwayBackground.syncPlaybackState({
		title: track.title || "Soundway",
		artist: track.artist || "Pemutar Musik",
		album: track.album || "Soundway",
		artworkUrl: track.artworkUrl || "",
		streamUrl: options.streamUrl || "",
		backupUrls: options.backupUrls || [],
		isPlaying: Boolean(options.isPlaying),
		positionMs: posMs,
		durationMs: durMs,
		playbackSpeed: speed,
		...options.lyricLine !== void 0 ? { lyricLine: options.lyricLine } : {},
		nextTitle: options.nextTrack?.title || "",
		nextArtist: options.nextTrack?.artist || "",
		nextArtworkUrl: options.nextTrack?.artworkUrl || "",
		nextStreamUrl: options.nextStreamUrl || "",
		nextDurationMs: options.nextTrack?.duration ? Math.round(options.nextTrack.duration * 1e3) : 0
	}).catch(() => {});
}
function stopNativePlaybackService() {
	if (!isNativeAndroidPlatform()) return;
	bridgeSessionSeq += 1;
	clearFailoverWatchdog();
	stopFallbackHtmlAudio();
	activeEngine = "native";
	nativeConfirmedPlaying = false;
	lastSyncSig = "";
	lastLyricSent = "";
	hasSyncedTrackInSession = false;
	MusicPlayback.stop().catch(() => {});
	SoundwayBackground.stopPlaybackService().catch(() => {});
}
async function getNativeTakeoverSnapshot() {
	if (!isNativeAndroidPlatform()) return null;
	if (activeEngine === "html5" && fallbackAudioEl) return {
		state: fallbackAudioEl.paused ? "PAUSED" : "PLAYING",
		takeoverActive: true,
		isPlaying: !fallbackAudioEl.paused,
		positionMs: Math.round((fallbackAudioEl.currentTime || 0) * 1e3),
		durationMs: Math.round((Number.isFinite(fallbackAudioEl.duration) && fallbackAudioEl.duration > 1 ? fallbackAudioEl.duration : sessionDurationSec) * 1e3),
		title: sessionTrack?.title,
		artist: sessionTrack?.artist
	};
	try {
		return await MusicPlayback.getState();
	} catch {
		try {
			return await SoundwayBackground.getNativePlaybackSnapshot();
		} catch {
			return null;
		}
	}
}
function registerNativePlaybackStateListener(onState) {
	if (!isNativeAndroidPlatform()) return () => {};
	ensureNativeListenerAttached();
	playbackStateSubscribers.add(onState);
	return () => {
		playbackStateSubscribers.delete(onState);
	};
}
function registerNativeMediaActionHandlers(handlers) {
	if (!isNativeAndroidPlatform()) return () => {};
	let disposed = false;
	let handle = null;
	SoundwayBackground.addListener("mediaAction", (event) => {
		if (disposed || !event) return;
		switch (event.action) {
			case "play":
				handlers.onPlay();
				break;
			case "pause":
				handlers.onPause();
				break;
			case "next":
				handlers.onNext();
				break;
			case "prev":
				handlers.onPrev();
				break;
			case "seekTo":
				if (typeof event.positionSec === "number" && Number.isFinite(event.positionSec)) handlers.onSeekTo(Math.max(0, event.positionSec));
				break;
			case "stop":
				if (handlers.onStop) handlers.onStop();
				else handlers.onPause();
				break;
			case "ended": handlers.onEnded?.();
		}
	}).then((listenerHandle) => {
		if (disposed) listenerHandle.remove().catch(() => {});
		else handle = listenerHandle;
	}).catch(() => {});
	return () => {
		disposed = true;
		if (handle) {
			handle.remove().catch(() => {});
			handle = null;
		}
	};
}
// src/utils/musicHelpers.ts
function formatDuration(seconds) {
	if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
	const total = Math.floor(seconds);
	return `${Math.floor(total / 60)}:${(total % 60).toString().padStart(2, "0")}`;
}
function getEffectLabel(effect) {
	switch (effect) {
		case "sped_up": return "Sped Up";
		case "slowed_reverb": return "Slowed + Reverb";
		case "bass_boost": return "Bass Boost";
		default: return "Original";
	}
}
function getPlaybackRateForEffect(effect) {
	switch (effect) {
		case "sped_up": return 1.18;
		case "slowed_reverb": return .85;
		default: return 1;
	}
}
function upgradeItunesArtwork(url) {
	if (!url) return "";
	return url.replace(/\d+x\d+bb\.(jpg|png|webp)/i, "600x600bb.jpg");
}
function normalizeItunesTrack(item) {
	const trackId = item.trackId;
	const title = typeof item.trackName === "string" ? item.trackName.trim() : "";
	const artist = typeof item.artistName === "string" ? item.artistName.trim() : "";
	const artworkRaw = typeof item.artworkUrl100 === "string" ? item.artworkUrl100 : "";
	if (!trackId || !title || !artworkRaw) return null;
	const releaseDate = typeof item.releaseDate === "string" ? item.releaseDate : void 0;
	const genre = typeof item.primaryGenreName === "string" ? item.primaryGenreName.trim() : void 0;
	const durationSec = typeof item.trackTimeMillis === "number" ? Math.round(item.trackTimeMillis / 1e3) : 210;
	const officialDuration = typeof item.trackTimeMillis === "number" && item.trackTimeMillis > 2e4 ? Math.round(item.trackTimeMillis / 1e3) : void 0;
	return {
		id: `itunes_${trackId}`,
		title,
		artist: artist || "Artis Tidak Diketahui",
		artworkUrl: upgradeItunesArtwork(artworkRaw),
		streamUrl: "",
		searchQuery: `${title} ${artist}`.trim(),
		source: "itunes",
		duration: durationSec,
		...officialDuration ? { officialDuration } : {},
		...genre ? { genre } : {},
		...releaseDate ? { releaseDate } : {}
	};
}
var STRICT_NON_MUSIC_RE = /\b(siaran\s*ulang|siaran\s*langsung|podcast|full\s*album|mixtape|kompilasi|compilation|reaction|karaoke|1\s*jam|nonstop|kumpulan\s*lagu|parodi|parody|ringtone|tribute\s*to|in\s*the\s*style\s*of|medley)\b/i;
function normalizeTitle(title, artist) {
	let cleaned = title.toLowerCase().replace(/\(.*?\)|\[.*?\]|\{.*?\}/g, " ").replace(/\|.*$|\/\/.*$|•.*$/g, " ").replace(/\b(?:official\s*(?:music\s*|lyric\s*)?(?:video|audio|mv)|lyric\s*video|video\s*lirik|lirik\s*(?:lagu|video)?|lyrics?|aransemen\s*baru|new\s*arrangement|re[\s-]?upload|versi\s*(?:baru|asli|akustik|koplo|live)|live\s*(?:session|performance|version)?|cover(?:\s*by)?|acoustic|akustik|sped\s*up|slowed(?:\s*\+\s*reverb)?|reverb|remix|visualizer|full\s*version|hd|hq|4k)\b/gi, " ").replace(/\b(?:feat\.?|ft\.?|featuring)\s+.+$/i, " ").replace(/\s*[-–—]\s*(?:single|ep|remix|live|acoustic|akustik|sped\s*up|slowed|cover|lirik|lyrics|aransemen\s*baru|official\s*(?:video|audio)).*$/i, " ");
	if (artist && artist.trim().length >= 2) {
		const artistTokens = artist.toLowerCase().split(/,|&|\/|\bfeat\.?\b|\bft\.?\b|\bx\b/i).map((a) => a.replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim()).filter((a) => a.length >= 2);
		for (const art of artistTokens) {
			const escaped = art.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
			cleaned = cleaned.replace(new RegExp(`^${escaped}\\s*[-–—:|]+\\s*`, "i"), "").replace(new RegExp(`\\s*[-–—:|]+\\s*${escaped}$`, "i"), "");
		}
	}
	return cleaned.replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim() || title.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}
function extractTitleVariants(title, artist) {
	const variants = /* @__PURE__ */ new Set();
	const primary = normalizeTitle(title, artist);
	if (primary) variants.add(primary);
	const dashSplit = title.replace(/\(.*?\)|\[.*?\]|\{.*?\}/g, " ").replace(/\|.*$/g, " ").trim().match(/^(.+?)\s+[-–—]\s+(.+)$/);
	if (dashSplit && dashSplit[2]) {
		const rhs = normalizeTitle(dashSplit[2], artist);
		if (rhs && rhs.length >= 3) variants.add(rhs);
	}
	return Array.from(variants);
}
function diceBigramsSimilarity(a, b) {
	if (!a || !b) return 0;
	if (a === b) return 1;
	const compactA = a.replace(/\s+/g, "");
	const compactB = b.replace(/\s+/g, "");
	if (compactA === compactB) return 1;
	if (compactA.length < 2 || compactB.length < 2) return compactA === compactB ? 1 : 0;
	const bigramsA = /* @__PURE__ */ new Map();
	for (let i = 0; i < compactA.length - 1; i++) {
		const bg = compactA.slice(i, i + 2);
		bigramsA.set(bg, (bigramsA.get(bg) || 0) + 1);
	}
	let intersections = 0;
	for (let i = 0; i < compactB.length - 1; i++) {
		const bg = compactB.slice(i, i + 2);
		const count = bigramsA.get(bg) || 0;
		if (count > 0) {
			bigramsA.set(bg, count - 1);
			intersections++;
		}
	}
	return 2 * intersections / (compactA.length - 1 + (compactB.length - 1));
}
function tokenJaccardSimilarity(a, b) {
	const tokA = a.split(" ").filter(Boolean);
	const tokB = b.split(" ").filter(Boolean);
	if (tokA.length === 0 || tokB.length === 0) return 0;
	const setA = new Set(tokA);
	const setB = new Set(tokB);
	let common = 0;
	for (const t of setA) if (setB.has(t)) common++;
	const union = (/* @__PURE__ */ new Set([...setA, ...setB])).size;
	return union > 0 ? common / union : 0;
}
function computeTitleSimilarity(titleA, titleB, artistA, artistB) {
	const varsA = extractTitleVariants(titleA, artistA);
	const varsB = extractTitleVariants(titleB, artistB);
	let best = 0;
	for (const a of varsA) for (const b of varsB) {
		if (a === b) return 1;
		const dice = diceBigramsSimilarity(a, b);
		const jaccard = tokenJaccardSimilarity(a, b);
		const sim = Math.max(dice, jaccard);
		if (sim > best) best = sim;
	}
	return best;
}
function areTitlesSimilar(titleA, titleB, threshold = .8, artistA, artistB) {
	return computeTitleSimilarity(titleA, titleB, artistA, artistB) > threshold;
}
var MASHUP_OR_VARIANT_RE = /\b(mash\s*up|medley|megamix|cover(?:\s*by)?|originally\s+performed\s+by|live\s+(?:at|in|session|performance|version)|re[\s-]?upload|sped\s*up|slowed(?:\s*\+\s*reverb)?|jedag\s*jedug)\b/i;
function isMashupOrVariantTitle(title, allowRemix = false) {
	const clean = title.trim();
	if (!clean) return false;
	if (MASHUP_OR_VARIANT_RE.test(clean)) return true;
	if (!allowRemix && /\bremix\b/i.test(clean)) return true;
	const mashupMatch = clean.replace(/\(.*?\)|\[.*?\]|\{.*?\}/g, " ").trim().match(/^(.+?)\s+x\s+(.+)$/i);
	if (mashupMatch) {
		const left = mashupMatch[1].replace(/[^a-z0-9]/gi, "");
		const right = mashupMatch[2].replace(/[^a-z0-9]/gi, "");
		if (left.length >= 2 && right.length >= 2) return true;
	}
	return false;
}
function extractMashupTitleParts(title, artist) {
	const withoutParens = title.replace(/\(.*?\)|\[.*?\]|\{.*?\}/g, " ").trim();
	if (!/\s+x\s+|\s*\+\s*|\s*\/\s*|\bmash\s*up\b/i.test(withoutParens)) return [];
	const parts = withoutParens.split(/\s+x\s+|\s*\+\s*|\s*\/\s*|\bmash\s*up\b/i).map((part) => normalizeTitle(part, artist)).filter((norm) => norm.length >= 3);
	return Array.from(new Set(parts));
}
function normalizePipedTrack(item) {
	const rawUrl = typeof item.url === "string" ? item.url : "";
	const title = typeof item.title === "string" ? item.title.trim() : "";
	const artist = typeof item.uploaderName === "string" && item.uploaderName.trim() ? item.uploaderName.trim() : "Artis Tidak Diketahui";
	const rawThumbnail = typeof item.thumbnail === "string" ? item.thumbnail : "";
	const match = rawUrl.match(/[?&]v=([^&]+)/) || rawUrl.match(/\/watch\/([^/?]+)/);
	const videoId = match ? match[1] : "";
	if (!videoId || !title) return null;
	if (STRICT_NON_MUSIC_RE.test(`${title} ${artist}`)) return null;
	const duration = typeof item.duration === "number" && item.duration > 0 ? Math.round(item.duration) : 180;
	if (duration < 90 || duration > 480) return null;
	const artworkUrl = rawThumbnail ? rawThumbnail.replace(/=w\d+-h\d+/g, "=w600-h600") : `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;
	return {
		id: `piped_${videoId}`,
		title,
		artist,
		artworkUrl,
		streamUrl: "",
		pipedVideoId: videoId,
		candidateVideoIds: [videoId],
		source: "piped",
		duration
	};
}
function deduplicateTracks(tracks) {
	const seen = /* @__PURE__ */ new Set();
	const result = [];
	for (const track of tracks) {
		const key = `${track.title.toLowerCase().replace(/\s+/g, " ").trim()}::${track.artist.toLowerCase().replace(/\s+/g, " ").trim()}`;
		if (seen.has(key)) continue;
		seen.add(key);
		result.push(track);
	}
	return result;
}
function addSearchHistoryItem(history, term, maxItems = 8) {
	const clean = term.trim();
	if (!clean) return history;
	return [clean, ...history.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, maxItems);
}
function removeSearchHistoryItem(history, term) {
	return history.filter((item) => item !== term);
}
function createPlaylistEntry(name, id) {
	const cleanName = name.trim().slice(0, 80) || "Playlist Baru";
	return {
		id: id || `pl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
		name: cleanName,
		tracks: [],
		createdAt: Date.now()
	};
}
function addTrackToPlaylist(playlists, playlistId, track, effect) {
	return playlists.map((pl) => {
		if (pl.id !== playlistId) return pl;
		const existsIndex = pl.tracks.findIndex((item) => item.track.id === track.id);
		if (existsIndex >= 0) {
			const updatedTracks = [...pl.tracks];
			updatedTracks[existsIndex] = {
				...updatedTracks[existsIndex],
				savedEffect: effect
			};
			return {
				...pl,
				tracks: updatedTracks
			};
		}
		return {
			...pl,
			tracks: [{
				track,
				savedEffect: effect,
				addedAt: Date.now()
			}, ...pl.tracks].slice(0, 50)
		};
	});
}
function removeTrackFromPlaylist(playlists, playlistId, trackId) {
	return playlists.map((pl) => {
		if (pl.id !== playlistId) return pl;
		return {
			...pl,
			tracks: pl.tracks.filter((item) => item.track.id !== trackId)
		};
	});
}
function deletePlaylistById(playlists, playlistId) {
	return playlists.filter((pl) => pl.id !== playlistId);
}
function isHeadsetDeviceLabel(label) {
	if (!label) return false;
	const lower = label.toLowerCase();
	if (lower.includes("speaker") && !lower.includes("bluetooth") && !lower.includes("head")) return false;
	return [
		"headphone",
		"headset",
		"earphone",
		"earbud",
		"earpods",
		"airpods",
		"pods",
		"tws",
		"buds",
		"bluetooth",
		"a2dp",
		"beats",
		"wh-1000",
		"wf-1000",
		"jbl",
		"bose",
		"sony",
		"sennheiser",
		"soundcore",
		"anker",
		"redmi",
		"xiaomi",
		"realme",
		"oppo",
		"galaxy buds",
		"freebuds",
		"marshall",
		"audio-technica",
		"shokz",
		"wired",
		"hands-free",
		"handsfree",
		"usb audio",
		"dac"
	].some((kw) => lower.includes(kw));
}
function isInternalSpeakerLabel(label) {
	if (!label) return false;
	if (isHeadsetDeviceLabel(label)) return false;
	const lower = label.toLowerCase();
	return [
		"speaker",
		"built-in",
		"internal",
		"macbook",
		"imac",
		"iphone",
		"ipad",
		"android",
		"realtek",
		"earpiece",
		"receiver",
		"hdmi",
		"displayport"
	].some((kw) => lower.includes(kw));
}
function detectAudioOutputFromDevices(devices) {
	const outputDevices = devices.filter((d) => d.kind === "audiooutput");
	const inputDevices = devices.filter((d) => d.kind === "audioinput");
	const hasHiddenLabels = outputDevices.some((d) => !(d.label || "").trim());
	const headsetOutput = outputDevices.find((d) => isHeadsetDeviceLabel(d.label || "") || isHeadsetDeviceLabel(d.deviceId || ""));
	const headsetInput = !headsetOutput ? inputDevices.find((d) => isHeadsetDeviceLabel(d.label || "") || isHeadsetDeviceLabel(d.deviceId || "")) : void 0;
	const externalIdOutput = !headsetOutput && !headsetInput ? outputDevices.find((d) => {
		const id = (d.deviceId || "").trim().toLowerCase();
		if (!id || id === "default" || id === "communications") return false;
		const lbl = (d.label || "").trim();
		if (!lbl) return false;
		return !isInternalSpeakerLabel(lbl);
	}) : void 0;
	const multiOutputHiddenLabel = !headsetOutput && !headsetInput && !externalIdOutput && hasHiddenLabels && outputDevices.length > 1;
	const matchedDevice = headsetOutput || headsetInput || externalIdOutput;
	const isHeadsetConnected = Boolean(matchedDevice || multiOutputHiddenLabel);
	const rawLabel = matchedDevice?.label?.trim() || "";
	return {
		isHeadsetConnected,
		deviceLabel: isHeadsetConnected ? rawLabel ? formatAudioDeviceLabel(rawLabel) : "TWS / Headset" : "Speaker Perangkat",
		outputCount: outputDevices.length,
		hasHiddenLabels
	};
}
function formatAudioDeviceLabel(rawLabel) {
	const cleaned = rawLabel.replace(/^(default|communications|standard)\s*[-–:]\s*/i, "").replace(/\s*\((bluetooth|hands-free ag audio|hands-free|stereo|a2dp|usb audio)\)\s*/gi, " ").replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)\s*/gi, "").replace(/\s+/g, " ").trim();
	if (!cleaned) return "TWS / Headset";
	const lower = cleaned.toLowerCase();
	if (/^headphones?\s*\((realtek|high definition|intel|amd|conexant|synaptics)/i.test(cleaned) || lower === "headphones" || lower === "headset") return "Wired Headset";
	if (/^bluetooth\s*(audio|headset|headphones)?$/i.test(cleaned)) return "TWS Bluetooth";
	const parenMatch = cleaned.match(/^(?:headphones?|headset|earphones?)\s*\((.+)\)$/i);
	if (parenMatch && parenMatch[1]) return parenMatch[1].trim();
	return cleaned;
}
function estimateTrackBpm(track) {
	if (typeof track.bpm === "number" && Number.isFinite(track.bpm) && track.bpm >= 55 && track.bpm <= 195) return Math.round(track.bpm);
	let base = 108;
	const text = `${track.title} ${track.genre || ""} ${track.mood || ""}`.toLowerCase();
	if (track.mood === "Jedag-Jedug" || /\b(dj|remix|jedag|edm|dance|house|club|electronic|funkot|phonk)\b/.test(text)) base = 128;
	else if (track.mood === "Bersantai" || /\b(acoustic|akustik|ballad|galau|indie|chill|folk|jazz|lofi|sleep|piano)\b/.test(text)) base = 84;
	else if (track.mood === "Senang" || /\b(happy|pop|upbeat|disco|funk|r&b)\b/.test(text)) base = 114;
	else if (track.mood === "Viral TikTok") base = 110;
	if (track.preferredEffect === "sped_up") base += 12;
	if (track.preferredEffect === "slowed_reverb") base -= 12;
	const seedStr = `${track.title}::${track.artist}`;
	let hash = 0;
	for (let i = 0; i < seedStr.length; i++) hash = hash * 31 + seedStr.charCodeAt(i) | 0;
	const jitter = Math.abs(hash) % 13 - 6;
	return Math.max(72, Math.min(148, base + jitter));
}
function computeTempoMatchPlaybackRate(outgoingBpm, incomingBpm) {
	if (!Number.isFinite(outgoingBpm) || !Number.isFinite(incomingBpm) || incomingBpm <= 0) return 1;
	const raw = outgoingBpm / incomingBpm;
	return Math.max(.95, Math.min(1.05, Number(raw.toFixed(3))));
}
function sortTracksForAutoDjMix(currentTrack, candidates) {
	const currentBpm = estimateTrackBpm(currentTrack);
	const currentMood = currentTrack.mood || "";
	const currentGenre = (currentTrack.genre || "").toLowerCase();
	const currentNormTitle = currentTrack.title.toLowerCase().replace(/[^a-z0-9]/g, "");
	const deduped = [];
	const seen = /* @__PURE__ */ new Set([currentTrack.id]);
	for (const item of candidates) {
		if (!item || seen.has(item.id)) continue;
		const norm = item.title.toLowerCase().replace(/[^a-z0-9]/g, "");
		if (norm && norm === currentNormTitle) continue;
		seen.add(item.id);
		deduped.push(item);
	}
	return deduped.sort((a, b) => {
		const bpmA = estimateTrackBpm(a);
		const bpmB = estimateTrackBpm(b);
		const diffA = Math.abs(bpmA - currentBpm);
		const diffB = Math.abs(bpmB - currentBpm);
		const vibeBonusA = (currentMood && a.mood === currentMood ? 14 : 0) + (currentGenre && (a.genre || "").toLowerCase() === currentGenre ? 10 : 0);
		const vibeBonusB = (currentMood && b.mood === currentMood ? 14 : 0) + (currentGenre && (b.genre || "").toLowerCase() === currentGenre ? 10 : 0);
		const scoreA = 100 - diffA * 2 + vibeBonusA;
		return 100 - diffB * 2 + vibeBonusB - scoreA;
	});
}
function computeSmartHookWindow(durationSec, lyricLines) {
	const safeDur = Number.isFinite(durationSec) && durationSec > 45 ? durationSec : 210;
	const hookLength = Math.min(35, Math.max(15, safeDur * .3));
	const minStart = Math.max(12, safeDur * .28);
	const maxStart = Math.max(minStart, Math.min(safeDur * .65, safeDur - hookLength - 1.5));
	let startTime = Math.min(maxStart, Math.max(minStart, safeDur * .36));
	if (lyricLines && lyricLines.length >= 6) {
		const freqMap = /* @__PURE__ */ new Map();
		for (const line of lyricLines) {
			const key = line.text.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
			if (key.length >= 8) freqMap.set(key, (freqMap.get(key) || 0) + 1);
		}
		const repeatedChorusLine = lyricLines.find((line) => {
			if (line.time < safeDur * .32 || line.time > maxStart) return false;
			const key = line.text.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
			return (freqMap.get(key) || 0) >= 2;
		});
		if (repeatedChorusLine) startTime = Math.max(0, repeatedChorusLine.time - .6);
	}
	startTime = Number(Math.max(0, Math.min(maxStart, startTime)).toFixed(2));
	const endTime = Number(Math.min(safeDur - 1.5, startTime + hookLength).toFixed(2));
	return {
		startTime,
		endTime,
		durationSec: Number(Math.max(5, endTime - startTime).toFixed(2))
	};
}
function computeSleepTimerVolumeFactor(remainingMs, fadeWindowMs = 15e3) {
	if (!Number.isFinite(remainingMs) || remainingMs <= 0) return 0;
	if (remainingMs >= fadeWindowMs) return 1;
	const ratio = Math.max(0, Math.min(1, remainingMs / Math.max(1, fadeWindowMs)));
	return Number((.5 - .5 * Math.cos(Math.PI * ratio)).toFixed(4));
}
// src/audio/soundclubEngine.ts
function isPreviewAudioUrl$1(url) {
	if (!url) return false;
	const lower = url.toLowerCase();
	return lower.includes("itunes.apple.com") || lower.includes("audio-ssl.itunes.apple.com") || lower.includes("dzcdn.net") || lower.includes("cdnt-preview") || lower.includes("cdns-preview");
}
var STORAGE_8D_KEY = "soundway_8d_enabled";
var STORAGE_VOLUME_KEY$1 = "soundway_volume";
var STORAGE_NIGHT_COMFORT_KEY = "soundway_night_comfort";
var STORAGE_AUTO_SKIP_KEY = "soundway_auto_skip";
var AUTO_CROSSFADE_MS = 1500;
var AUTO_CROSSFADE_IN_MS = 1200;
var AUTO_CROSSFADE_LEAD_SEC = 1.5;
var OUTRO_END_ADVANCE_SEC = .8;
var AUTO_DJ_MIX_CROSSFADE_MS = 4e3;
var BACKGROUND_KEEP_ALIVE_INTERVAL_MS = 2e3;
var MANUAL_MICRO_FADEOUT_MS = 180;
var MANUAL_ATTACK_FADEIN_MS = 250;
var DEFAULT_MASTER_VOLUME$1 = .8;
var LEGACY_ENGINE_KEY_MAP = {
	[STORAGE_8D_KEY]: "soundclub_8d_enabled",
	[STORAGE_VOLUME_KEY$1]: "soundclub_master_volume",
	[STORAGE_NIGHT_COMFORT_KEY]: "soundclub_night_comfort",
	[STORAGE_AUTO_SKIP_KEY]: "soundclub_auto_skip"
};
function readStoredVolume() {
	if (typeof window === "undefined") return DEFAULT_MASTER_VOLUME$1;
	try {
		let rawStr = localStorage.getItem(STORAGE_VOLUME_KEY$1);
		if (rawStr === null) {
			const legacySoundway = localStorage.getItem("soundway_master_volume");
			const legacyOld = localStorage.getItem(LEGACY_ENGINE_KEY_MAP[STORAGE_VOLUME_KEY$1]);
			const migrated = legacySoundway ?? legacyOld;
			if (migrated !== null) {
				localStorage.setItem(STORAGE_VOLUME_KEY$1, migrated);
				rawStr = migrated;
			}
		}
		if (rawStr !== null) {
			const raw = Number(rawStr);
			if (Number.isFinite(raw) && raw >= 0 && raw <= 1) return raw;
		}
	} catch {}
	return DEFAULT_MASTER_VOLUME$1;
}
function readStoredFlag(key, fallback) {
	if (typeof window === "undefined") return fallback;
	try {
		let val = localStorage.getItem(key);
		if (val === null && LEGACY_ENGINE_KEY_MAP[key]) {
			const legacy = localStorage.getItem(LEGACY_ENGINE_KEY_MAP[key]);
			if (legacy !== null) {
				localStorage.setItem(key, legacy);
				val = legacy;
			}
		}
		if (val === "true") return true;
		if (val === "false") return false;
	} catch {}
	return fallback;
}
var EIGHT_D_ORBIT_HZ = .065;
var EIGHT_D_MAX_PAN = .65;
var EIGHT_D_BYPASS_FADE_SEC = .4;
var EIGHT_D_FRONT_LP_HZ = 14e3;
var EIGHT_D_BACK_ATTENUATION = .12;
var EIGHT_D_ORBIT_BASE_GAIN = .54;
var EIGHT_D_CROSS_BLEED_GAIN = .22;
var EIGHT_D_VOCAL_ANCHOR_GAIN = .45;
var EIGHT_D_REVERB_WET_GAIN = .18;
var EIGHT_D_REVERB_HIGHCUT_HZ = 4500;
var EIGHT_D_WARM_LOWSHELF_DB = 2.5;
function computeSpatial8DOrbitState(phaseRad) {
	const rawPan = Math.sin(phaseRad) * EIGHT_D_MAX_PAN;
	const pan = Math.max(-.65, Math.min(EIGHT_D_MAX_PAN, rawPan));
	const backFactor = Math.max(0, Math.min(1, (1 - Math.cos(phaseRad)) * .5));
	const airLowpassHz = EIGHT_D_FRONT_LP_HZ - backFactor * 8500;
	const orbitGainScale = 1 - backFactor * EIGHT_D_BACK_ATTENUATION;
	return {
		pan,
		backFactor,
		airLowpassHz,
		orbitGainScale,
		orbitGain: EIGHT_D_ORBIT_BASE_GAIN * orbitGainScale
	};
}
var INTRO_STEP_ADVANCE_SEC = 1.5;
function evaluateIntroSilenceStep(input) {
	if (input.introHandled || input.musicDetected || input.currentTime >= 10) return {
		musicDetected: input.musicDetected,
		nextSilenceMs: 0,
		shouldAdvance: false,
		seekTarget: null
	};
	if (!input.hasSignalObservation) return {
		musicDetected: false,
		nextSilenceMs: 0,
		shouldAdvance: false,
		seekTarget: null
	};
	if (input.hasLiveSpectrum && typeof input.vocalEnergy === "number" ? input.rms >= .015 && (input.vocalEnergy >= .06 || input.rms >= .14) : input.rms >= .015) return {
		musicDetected: true,
		nextSilenceMs: 0,
		shouldAdvance: false,
		seekTarget: null
	};
	const nextSilenceMs = input.introSilenceMs + Math.max(0, input.dtMs);
	if (nextSilenceMs >= 650 && !input.cooldownActive) {
		const maxAllowed = input.duration > 20 ? Math.min(10, input.duration - 10) : 10;
		const seekTarget = Math.min(maxAllowed, input.currentTime + INTRO_STEP_ADVANCE_SEC);
		if (seekTarget > input.currentTime + .2) return {
			musicDetected: false,
			nextSilenceMs: 0,
			shouldAdvance: true,
			seekTarget
		};
	}
	return {
		musicDetected: false,
		nextSilenceMs,
		shouldAdvance: false,
		seekTarget: null
	};
}
function evaluateOutroCrossfadeTrigger(input) {
	const actualDuration = input.duration;
	const triggerLead = typeof input.triggerLeadSec === "number" && Number.isFinite(input.triggerLeadSec) && input.triggerLeadSec > 0 ? input.triggerLeadSec : OUTRO_END_ADVANCE_SEC;
	if (input.alreadyTriggered || !Number.isFinite(actualDuration) || actualDuration <= 15 || input.currentTime <= 15) return {
		inOutroWindow: false,
		nextSilenceMs: 0,
		shouldTrigger: false,
		reason: "none"
	};
	const remaining = Math.max(0, actualDuration - input.currentTime);
	if (remaining <= triggerLead) return {
		inOutroWindow: true,
		nextSilenceMs: 0,
		shouldTrigger: true,
		reason: "remaining_time"
	};
	return {
		inOutroWindow: remaining <= AUTO_CROSSFADE_LEAD_SEC,
		nextSilenceMs: 0,
		shouldTrigger: false,
		reason: "none"
	};
}
var SoundclubAudioEngine = class {
	constructor() {
		this.channels = {};
		this.activeChannelId = "A";
		this.outgoingChannelId = null;
		this.outgoingBackend = null;
		this.ctx = null;
		this.compressorNode = null;
		this.eqLowNode = null;
		this.eqClarityNode = null;
		this.eqHighNode = null;
		this.dryGain = null;
		this.wetGain = null;
		this.convolverNode = null;
		this.originalBusGain = null;
		this.spatialBusGain = null;
		this.spatialWarmLowNode = null;
		this.spatialVocalAnchorFilter = null;
		this.spatialVocalAnchorGain = null;
		this.spatialOrbitFilter = null;
		this.spatialOrbitDepthGain = null;
		this.spatialOrbitPanner = null;
		this.spatialCrossBleedGain = null;
		this.spatialReverbHighCut = null;
		this.spatialConvolverNode = null;
		this.spatialReverbWetGain = null;
		this.nightComfortFilterNode = null;
		this.masterGain = null;
		this.analyserNode = null;
		this.freqBuffer = null;
		this.timeDomainBuffer = null;
		this.prevVocalBins = null;
		this.prevVocalEnergy = 0;
		this.vocalAmbientFloor = .06;
		this.lastVocalSampleAt = 0;
		this.cachedVocalMetrics = {
			energy: 0,
			peak: 0,
			bassEnergy: 0,
			vocalDelta: 0,
			spectralFlux: 0,
			ambientFloor: .06,
			isVocalActive: false,
			isVocalBurst: false,
			sustainedIntensity: 0,
			hasLiveAudioData: false
		};
		this.panRafId = null;
		this.panPhase = 0;
		this.lastPanPerfAt = 0;
		this.eightDFadeOutTimer = null;
		this.trimMonitorRafId = null;
		this.lastTrimMonitorAt = 0;
		this.activeBackend = "html_audio";
		this.ytApiPromise = null;
		this.ytPlayer = null;
		this.ytPlayerReady = false;
		this.ytPlayerPromise = null;
		this.ytProgressTimer = null;
		this.ytStallTimer = null;
		this.ytStopCleanupTimer = null;
		this.ytCandidateIds = [];
		this.ytCandidateIndex = 0;
		this.currentUrls = [];
		this.urlIndex = 0;
		this.loadedTrackId = null;
		this.currentTrackMeta = null;
		this.activePlaybackToken = 0;
		this.ytActiveToken = -1;
		this.wantsPlay = false;
		this.userIntentPlay = false;
		this.internalSrcSwapCount = 0;
		this.audioElementUnlocked = false;
		this.reconnectAttempts = 0;
		this.reconnectInFlight = false;
		this.forcePlainUrl = null;
		this.stallWatchdogTimer = null;
		this.keepAliveTimer = null;
		this.ownedBlobUrls = /* @__PURE__ */ new Set();
		this.backupStreamResolver = null;
		this.listeners = /* @__PURE__ */ new Set();
		this.progressListeners = /* @__PURE__ */ new Set();
		this.eightDAutoDisableListeners = /* @__PURE__ */ new Set();
		this.playbackErrorListeners = /* @__PURE__ */ new Set();
		this.onEndedCallback = null;
		this.manualTwsOverride = null;
		this.hardwareTwsConnected = false;
		this.hardwareDeviceLabel = "Speaker Perangkat";
		this.isFadingOutForEnd = false;
		this.transitionMode = "manual";
		this.needsFadeIn = false;
		this.fadeInDurationMs = MANUAL_ATTACK_FADEIN_MS;
		this.fadeInCurve = "exponential";
		this.ytVolumeRafId = null;
		this.userMasterVolume = readStoredVolume();
		this.sleepFadeFactor = 1;
		this.outgoingTrackBpm = null;
		this.activeTrackBpm = 108;
		this.tempoBlendFactor = 1;
		this.tempoBlendRafId = null;
		this.trackLyricLines = [];
		this.smartHookStartTime = null;
		this.smartHookEndTime = null;
		this.smartHookHandledForTrack = false;
		this.lastHookTickEmitAt = 0;
		this.officialDurationSec = 0;
		this.lyricBounds = {};
		this.introTrimApplied = false;
		this.introMusicDetected = false;
		this.userSeekedManually = false;
		this.introSilenceMs = 0;
		this.lastIntroSeekAt = 0;
		this.outroSilenceMs = 0;
		this.preEndFadeStarted = false;
		this.hasObservedWebAudioSignal = false;
		this.nativeAudioActive = false;
		this.nativeActiveUrl = "";
		this.nativeLastTickPerfMs = 0;
		this.nativeProgressTimer = null;
		this.nativeUnsubscribe = null;
		this.state = {
			isPlaying: false,
			isLoading: false,
			currentTime: 0,
			duration: 0,
			effect: "original",
			deviceStatus: {
				twsConnected: false,
				deviceLabel: "Speaker Perangkat",
				eightDActive: false
			},
			usingFallbackSynth: false,
			masterVolume: readStoredVolume(),
			nightComfortActive: readStoredFlag(STORAGE_NIGHT_COMFORT_KEY, false),
			autoSkipIntroOutro: readStoredFlag(STORAGE_AUTO_SKIP_KEY, true),
			autoDjMixActive: false,
			smartHookActive: false,
			smartHookRemainingSec: null
		};
		if (typeof window !== "undefined") {
			this.setupDeviceDetection();
			this.setupBackgroundKeepAliveListeners();
			if (isNativeAndroidPlatform()) this.nativeUnsubscribe = registerNativePlaybackStateListener((event) => {
				this.handleNativePlaybackEvent(event);
			});
		}
	}
	subscribe(listener) {
		this.listeners.add(listener);
		listener({
			...this.state,
			deviceStatus: { ...this.state.deviceStatus }
		});
		return () => {
			this.listeners.delete(listener);
		};
	}
	subscribeProgress(listener) {
		this.progressListeners.add(listener);
		listener({
			currentTime: this.state.currentTime,
			duration: this.state.duration,
			smartHookRemainingSec: this.state.smartHookRemainingSec
		});
		return () => {
			this.progressListeners.delete(listener);
		};
	}
	subscribeEightDAutoDisable(cb) {
		this.eightDAutoDisableListeners.add(cb);
		return () => {
			this.eightDAutoDisableListeners.delete(cb);
		};
	}
	subscribePlaybackError(cb) {
		this.playbackErrorListeners.add(cb);
		return () => {
			this.playbackErrorListeners.delete(cb);
		};
	}
	emitPlaybackError(message) {
		this.playbackErrorListeners.forEach((cb) => cb(message));
	}
	setOnEnded(cb) {
		this.onEndedCallback = cb;
	}
	setBackupStreamResolver(resolver) {
		this.backupStreamResolver = resolver;
	}
	setUserIntentPlay(intent) {
		this.userIntentPlay = intent;
		this.wantsPlay = intent;
	}
	getUserIntentPlay() {
		return this.userIntentPlay;
	}
	unlockAudioForUserGesture() {
		this.userIntentPlay = true;
		this.wantsPlay = true;
		this.startBackgroundKeepAlive();
		if (isNativeAndroidPlatform()) return;
		this.ensureAudioContext();
		if (this.ctx) {
			const ctxState = this.ctx.state;
			if (ctxState === "suspended" || ctxState === "interrupted") this.ctx.resume().catch(() => {});
		}
		if (!this.audioElementUnlocked) {
			const idleChannelId = this.activeChannelId === "A" ? "B" : "A";
			const idleSlot = this.ensureChannelSlot(idleChannelId);
			if (idleSlot && !idleSlot.el.getAttribute("src")) try {
				idleSlot.activeToken = -1;
				idleSlot.el.muted = true;
				idleSlot.el.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
				idleSlot.el.play().catch(() => {});
				this.audioElementUnlocked = true;
			} catch {}
			this.ensureChannelSlot("PLAIN");
		}
	}
	emitProgress() {
		publishPlaybackProgress(this.state.currentTime, this.state.duration);
		if (this.progressListeners.size === 0) return;
		const progress = {
			currentTime: this.state.currentTime,
			duration: this.state.duration,
			smartHookRemainingSec: this.state.smartHookRemainingSec
		};
		this.progressListeners.forEach((cb) => cb(progress));
	}
	emit() {
		const snap = {
			...this.state,
			deviceStatus: { ...this.state.deviceStatus }
		};
		this.listeners.forEach((cb) => cb(snap));
		this.emitProgress();
	}
	getMasterVolumeScale() {
		return Math.max(0, Math.min(1, this.userMasterVolume * this.sleepFadeFactor));
	}
	enforceSlotVolumeLock(slot) {
		const targetMaster = this.getMasterVolumeScale();
		if (this.needsFadeIn || this.preEndFadeStarted || slot.volRafId !== null || slot.cleanupTimer !== null) {
			if (this.ctx && slot.gainNode) slot.el.volume = targetMaster;
			else slot.el.volume = Math.min(slot.el.volume, targetMaster);
		} else {
			slot.currentGain = targetMaster;
			slot.el.volume = targetMaster;
			if (this.ctx && slot.gainNode) try {
				const now = this.ctx.currentTime;
				slot.gainNode.gain.cancelScheduledValues(now);
				slot.gainNode.gain.setValueAtTime(targetMaster, now);
			} catch {}
		}
		if (this.ctx && this.masterGain) try {
			const now = this.ctx.currentTime;
			this.masterGain.gain.cancelScheduledValues(now);
			this.masterGain.gain.setValueAtTime(this.getEffectiveBaseMasterGain() * targetMaster, now);
		} catch {}
	}
	createChannelSlot(id) {
		const initialScale = this.getMasterVolumeScale();
		const el = new Audio();
		el.preload = "auto";
		if (id !== "PLAIN") el.crossOrigin = "anonymous";
		el.volume = initialScale;
		el.preservesPitch = true;
		const slot = {
			id,
			el,
			sourceNode: null,
			gainNode: null,
			loadedStreamUrl: null,
			activeToken: -1,
			currentGain: initialScale,
			volRafId: null,
			cleanupTimer: null,
			awaitingMetadataIntroCheck: false,
			resumeAtSec: 0
		};
		const isSlotCurrent = () => this.activeBackend === "html_audio" && this.activeChannelId === id && slot.activeToken === this.activePlaybackToken && Boolean(el.getAttribute("src"));
		el.addEventListener("loadstart", () => {
			if (!isSlotCurrent()) return;
			this.enforceSlotVolumeLock(slot);
		});
		el.addEventListener("timeupdate", () => {
			if (!isSlotCurrent()) {
				if (slot.activeToken !== this.activePlaybackToken && !el.paused) el.pause();
				return;
			}
			const cur = el.currentTime || 0;
			const rawDur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : this.state.duration;
			const dur = this.getEffectiveTrackDuration(rawDur);
			const isActuallyPlaying = !el.paused && !this.state.isLoading && this.state.isPlaying;
			if (isActuallyPlaying && cur > .5) {
				slot.resumeAtSec = cur;
				this.clearStallWatchdog();
			}
			const prevDur = this.state.duration;
			if (isActuallyPlaying) this.state.currentTime = cur;
			this.state.duration = dur;
			if (!el.paused && !this.state.smartHookActive && !this.isFadingOutForEnd && cur > 15 && rawDur > 15 && (this.officialDurationSec <= 45 || rawDur >= Math.max(45, this.officialDurationSec - 15))) {
				const remaining = Math.max(0, rawDur - cur);
				if (!this.preEndFadeStarted && remaining <= 1.5) this.startPreEndOutgoingFade(slot);
				if (evaluateOutroCrossfadeTrigger({
					currentTime: cur,
					duration: rawDur,
					rms: 1,
					hasSignalObservation: false,
					outroSilenceMs: 0,
					dtMs: 0,
					alreadyTriggered: this.isFadingOutForEnd,
					triggerLeadSec: .8
				}).shouldTrigger) this.crossfadeToNextTrack();
			}
			if (Math.abs(dur - prevDur) >= 1) this.emit();
			else this.emitProgress();
		});
		el.addEventListener("loadedmetadata", () => {
			if (!isSlotCurrent()) {
				slot.awaitingMetadataIntroCheck = false;
				return;
			}
			if (!isPreviewAudioUrl$1(slot.loadedStreamUrl || "") && this.officialDurationSec > 45 && Number.isFinite(el.duration) && el.duration > 0 && el.duration < 45) {
				slot.awaitingMetadataIntroCheck = false;
				this.handleStreamError(slot.activeToken, slot.resumeAtSec);
				return;
			}
			this.enforceSlotVolumeLock(slot);
			if (Number.isFinite(el.duration) && el.duration > 0) this.state.duration = this.getEffectiveTrackDuration(el.duration);
			this.applyPlaybackRateToSlot(slot);
			if (slot.resumeAtSec >= .25 && Number.isFinite(el.duration) && el.duration > slot.resumeAtSec + .4) try {
				el.currentTime = slot.resumeAtSec;
				this.state.currentTime = slot.resumeAtSec;
			} catch {}
			else this.tryApplyLrcIntroSkipForActiveTrack();
			slot.awaitingMetadataIntroCheck = false;
			this.emit();
		});
		el.addEventListener("canplay", () => {
			if (!isSlotCurrent()) {
				if (slot.activeToken !== this.activePlaybackToken && !el.paused) el.pause();
				return;
			}
			this.clearStallWatchdog();
			this.state.isLoading = false;
			if ((this.userIntentPlay || this.wantsPlay) && el.paused && !el.ended && !slot.awaitingMetadataIntroCheck) el.play().then(() => {
				if (!isSlotCurrent()) return;
				this.state.isPlaying = true;
				this.state.isLoading = false;
				this.emit();
			}).catch((err) => {
				if (!isSlotCurrent()) return;
				if (err instanceof DOMException && err.name === "NotAllowedError") {
					this.state.isLoading = false;
					this.state.isPlaying = false;
					this.emit();
					this.emitPlaybackError("Ketuk tombol Putar untuk memulai audio di perangkat ini.");
				}
			});
			this.emit();
		});
		const handleBufferingEvent = (timeoutMs) => {
			if (!isSlotCurrent() || !this.wantsPlay && !this.userIntentPlay) return;
			this.state.isLoading = true;
			this.emit();
			this.scheduleStallReconnectWatchdog(slot.activeToken, el.currentTime || slot.resumeAtSec, timeoutMs);
		};
		el.addEventListener("waiting", () => handleBufferingEvent(2500));
		el.addEventListener("stalled", () => handleBufferingEvent(2500));
		el.addEventListener("play", () => {
			if (!isSlotCurrent()) {
				if (slot.activeToken !== this.activePlaybackToken && !el.paused) el.pause();
				return;
			}
			this.enforceSlotVolumeLock(slot);
			this.state.isPlaying = true;
			this.emit();
		});
		el.addEventListener("playing", () => {
			if (!isSlotCurrent()) {
				if (slot.activeToken !== this.activePlaybackToken && !el.paused) el.pause();
				return;
			}
			this.clearStallWatchdog();
			this.reconnectAttempts = 0;
			this.isFadingOutForEnd = false;
			if (this.needsFadeIn) {
				this.needsFadeIn = false;
				this.completeCrossfadeToIncoming(this.fadeInDurationMs, this.fadeInCurve);
			} else this.enforceSlotVolumeLock(slot);
			this.state.isPlaying = true;
			this.state.isLoading = false;
			if (slot.resumeAtSec <= 1) this.tryApplyLrcIntroSkipForActiveTrack();
			this.startTrimAndOutroMonitor();
			this.emit();
		});
		el.addEventListener("pause", () => {
			if (this.internalSrcSwapCount > 0) return;
			if (this.activeBackend !== "html_audio" || this.activeChannelId !== id || slot.activeToken !== this.activePlaybackToken) return;
			if (this.userIntentPlay && this.wantsPlay && !el.ended && Boolean(el.getAttribute("src"))) {
				if (!slot.awaitingMetadataIntroCheck && !this.isFadingOutForEnd) {
					if (el.readyState < 3) {
						this.state.isLoading = true;
						this.emit();
						return;
					}
					if (this.ctx && (this.ctx.state === "suspended" || this.ctx.state === "interrupted")) this.ctx.resume().catch(() => {});
					el.play().catch(() => {});
				}
				return;
			}
			this.clearStallWatchdog();
			this.state.isPlaying = false;
			this.emit();
		});
		el.addEventListener("ended", () => {
			if (!isSlotCurrent()) return;
			this.clearStallWatchdog();
			const alreadyTriggered = this.isFadingOutForEnd;
			this.isFadingOutForEnd = false;
			this.state.isPlaying = false;
			this.emit();
			if (!alreadyTriggered) this.onEndedCallback?.();
		});
		el.addEventListener("error", () => {
			if (!isSlotCurrent()) return;
			this.clearStallWatchdog();
			const resumeSec = Math.max(el.currentTime || 0, slot.resumeAtSec || 0);
			this.handleStreamError(slot.activeToken, resumeSec);
		});
		this.channels[id] = slot;
		return slot;
	}
	ensureChannelSlot(id) {
		if (typeof window === "undefined") return null;
		return this.channels[id] || this.createChannelSlot(id);
	}
	getActiveSlot() {
		return this.ensureChannelSlot(this.activeChannelId);
	}
	createImpulseResponse(ctx, seconds = 2.2, decay = 2.4) {
		const rate = ctx.sampleRate;
		const length = Math.floor(rate * seconds);
		const impulse = ctx.createBuffer(2, length, rate);
		for (let ch = 0; ch < 2; ch++) {
			const channelData = impulse.getChannelData(ch);
			let lp = 0;
			for (let i = 0; i < length; i++) {
				const white = Math.random() * 2 - 1;
				lp = lp * .72 + white * .28;
				const env = Math.pow(1 - i / length, decay);
				channelData[i] = lp * env * .26;
			}
		}
		return impulse;
	}
	createWarmRoomImpulseResponse(ctx, seconds = 1.55, decay = 3.1) {
		const rate = ctx.sampleRate;
		const length = Math.floor(rate * seconds);
		const impulse = ctx.createBuffer(2, length, rate);
		const preDelaySamples = Math.floor(rate * .014);
		for (let ch = 0; ch < 2; ch++) {
			const channelData = impulse.getChannelData(ch);
			let lp1 = 0;
			let lp2 = 0;
			for (let i = 0; i < length; i++) {
				if (i < preDelaySamples) {
					channelData[i] = 0;
					continue;
				}
				const t = (i - preDelaySamples) / Math.max(1, length - preDelaySamples);
				const white = Math.random() * 2 - 1;
				lp1 = lp1 * .8 + white * .2;
				lp2 = lp2 * .65 + lp1 * .35;
				const attack = Math.min(1, (i - preDelaySamples) / Math.max(1, rate * .025));
				const env = Math.pow(1 - t, decay) * attack;
				channelData[i] = lp2 * env * .24;
			}
		}
		return impulse;
	}
	connectSlotToGraph(slot) {
		if (slot.id === "PLAIN") return;
		if (!this.ctx || !this.eqLowNode) return;
		if (slot.sourceNode && slot.gainNode) return;
		try {
			const sourceNode = this.ctx.createMediaElementSource(slot.el);
			const gainNode = this.ctx.createGain();
			const targetMaster = this.getMasterVolumeScale();
			gainNode.gain.value = slot.id === this.activeChannelId ? Math.min(slot.currentGain, targetMaster) : 0;
			sourceNode.connect(gainNode);
			gainNode.connect(this.eqLowNode);
			slot.sourceNode = sourceNode;
			slot.gainNode = gainNode;
		} catch {}
	}
	ensureAudioContext() {
		if (typeof window === "undefined") return;
		const slotA = this.ensureChannelSlot("A");
		const slotB = this.ensureChannelSlot("B");
		if (!slotA || !slotB) return;
		this.loadYouTubeIframeApi();
		try {
			if (!this.ctx) {
				const AudioCtx = window.AudioContext || window.webkitAudioContext;
				if (!AudioCtx) return;
				const ctx = new AudioCtx();
				this.ctx = ctx;
				ctx.addEventListener?.("statechange", () => {
					const stateStr = ctx.state;
					if (this.wantsPlay && !this.isFadingOutForEnd && (stateStr === "suspended" || stateStr === "interrupted")) ctx.resume().catch(() => {});
				});
				this.compressorNode = ctx.createDynamicsCompressor();
				this.compressorNode.threshold.value = -14;
				this.compressorNode.knee.value = 12;
				this.compressorNode.ratio.value = 4;
				this.compressorNode.attack.value = .004;
				this.compressorNode.release.value = .16;
				this.eqLowNode = ctx.createBiquadFilter();
				this.eqLowNode.type = "lowshelf";
				this.eqLowNode.frequency.value = 75;
				this.eqLowNode.gain.value = 3.5;
				this.eqClarityNode = ctx.createBiquadFilter();
				this.eqClarityNode.type = "highshelf";
				this.eqClarityNode.frequency.value = 8e3;
				this.eqClarityNode.gain.value = 2;
				this.eqHighNode = ctx.createBiquadFilter();
				this.eqHighNode.type = "lowpass";
				this.eqHighNode.frequency.value = 19e3;
				this.eqHighNode.Q.value = .7;
				this.convolverNode = ctx.createConvolver();
				this.convolverNode.normalize = true;
				this.convolverNode.buffer = this.createImpulseResponse(ctx, 2.2, 2.4);
				this.dryGain = ctx.createGain();
				this.dryGain.gain.value = 1;
				this.wetGain = ctx.createGain();
				this.wetGain.gain.value = 0;
				const initialEightD = this.state.deviceStatus.eightDActive;
				this.originalBusGain = ctx.createGain();
				this.originalBusGain.gain.value = initialEightD ? 0 : 1;
				this.spatialBusGain = ctx.createGain();
				this.spatialBusGain.gain.value = initialEightD ? 1 : 0;
				this.spatialWarmLowNode = ctx.createBiquadFilter();
				this.spatialWarmLowNode.type = "lowshelf";
				this.spatialWarmLowNode.frequency.value = 90;
				this.spatialWarmLowNode.gain.value = EIGHT_D_WARM_LOWSHELF_DB;
				this.spatialVocalAnchorFilter = ctx.createBiquadFilter();
				this.spatialVocalAnchorFilter.type = "peaking";
				this.spatialVocalAnchorFilter.frequency.value = 2200;
				this.spatialVocalAnchorFilter.Q.value = .85;
				this.spatialVocalAnchorFilter.gain.value = 4.2;
				this.spatialVocalAnchorGain = ctx.createGain();
				this.spatialVocalAnchorGain.gain.value = EIGHT_D_VOCAL_ANCHOR_GAIN;
				this.spatialOrbitFilter = ctx.createBiquadFilter();
				this.spatialOrbitFilter.type = "lowpass";
				this.spatialOrbitFilter.frequency.value = EIGHT_D_FRONT_LP_HZ;
				this.spatialOrbitFilter.Q.value = .7;
				this.spatialOrbitDepthGain = ctx.createGain();
				this.spatialOrbitDepthGain.gain.value = EIGHT_D_ORBIT_BASE_GAIN;
				this.spatialOrbitPanner = ctx.createStereoPanner();
				this.spatialOrbitPanner.pan.value = 0;
				this.spatialCrossBleedGain = ctx.createGain();
				this.spatialCrossBleedGain.gain.value = EIGHT_D_CROSS_BLEED_GAIN;
				this.spatialReverbHighCut = ctx.createBiquadFilter();
				this.spatialReverbHighCut.type = "lowpass";
				this.spatialReverbHighCut.frequency.value = EIGHT_D_REVERB_HIGHCUT_HZ;
				this.spatialReverbHighCut.Q.value = .7;
				this.spatialConvolverNode = ctx.createConvolver();
				this.spatialConvolverNode.normalize = true;
				this.spatialConvolverNode.buffer = this.createWarmRoomImpulseResponse(ctx, 1.55, 3.1);
				this.spatialReverbWetGain = ctx.createGain();
				this.spatialReverbWetGain.gain.value = EIGHT_D_REVERB_WET_GAIN;
				this.nightComfortFilterNode = ctx.createBiquadFilter();
				this.nightComfortFilterNode.type = "lowpass";
				this.nightComfortFilterNode.frequency.value = this.state.nightComfortActive ? 4800 : 2e4;
				this.nightComfortFilterNode.Q.value = .55;
				this.masterGain = ctx.createGain();
				this.masterGain.gain.value = .88 * this.userMasterVolume * this.sleepFadeFactor;
				this.analyserNode = ctx.createAnalyser();
				this.analyserNode.fftSize = 2048;
				this.analyserNode.smoothingTimeConstant = .42;
				this.freqBuffer = new Uint8Array(new ArrayBuffer(this.analyserNode.frequencyBinCount));
				this.timeDomainBuffer = new Uint8Array(new ArrayBuffer(this.analyserNode.fftSize));
				this.prevVocalBins = new Float32Array(this.analyserNode.frequencyBinCount);
				this.eqLowNode.connect(this.eqClarityNode);
				this.eqClarityNode.connect(this.eqHighNode);
				this.eqHighNode.connect(this.dryGain);
				this.dryGain.connect(this.originalBusGain);
				this.eqHighNode.connect(this.convolverNode);
				this.convolverNode.connect(this.wetGain);
				this.wetGain.connect(this.originalBusGain);
				this.originalBusGain.connect(this.compressorNode);
				this.eqHighNode.connect(this.spatialWarmLowNode);
				this.spatialWarmLowNode.connect(this.spatialVocalAnchorFilter);
				this.spatialVocalAnchorFilter.connect(this.spatialVocalAnchorGain);
				this.spatialVocalAnchorGain.connect(this.spatialBusGain);
				this.spatialWarmLowNode.connect(this.spatialOrbitFilter);
				this.spatialOrbitFilter.connect(this.spatialOrbitDepthGain);
				this.spatialOrbitDepthGain.connect(this.spatialOrbitPanner);
				this.spatialOrbitPanner.connect(this.spatialBusGain);
				this.spatialOrbitFilter.connect(this.spatialCrossBleedGain);
				this.spatialCrossBleedGain.connect(this.spatialBusGain);
				this.spatialOrbitFilter.connect(this.spatialReverbHighCut);
				this.spatialReverbHighCut.connect(this.spatialConvolverNode);
				this.spatialConvolverNode.connect(this.spatialReverbWetGain);
				this.spatialReverbWetGain.connect(this.spatialBusGain);
				this.spatialBusGain.connect(this.compressorNode);
				this.compressorNode.connect(this.nightComfortFilterNode);
				this.nightComfortFilterNode.connect(this.masterGain);
				this.masterGain.connect(this.analyserNode);
				this.analyserNode.connect(ctx.destination);
				this.connectSlotToGraph(slotA);
				this.connectSlotToGraph(slotB);
				this.applyEffectGraph();
				this.update8DLoop();
			} else {
				this.connectSlotToGraph(slotA);
				this.connectSlotToGraph(slotB);
			}
			if (this.ctx && this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
		} catch {}
	}
	applyPlaybackRateToSlot(slot) {
		const rate = getPlaybackRateForEffect(this.state.effect) * this.tempoBlendFactor;
		const preservesPitch = this.state.effect === "original" || this.state.effect === "bass_boost";
		try {
			slot.el.playbackRate = Math.max(.65, Math.min(1.5, rate));
			const anyEl = slot.el;
			anyEl.preservesPitch = preservesPitch;
			anyEl.mozPreservesPitch = preservesPitch;
			anyEl.webkitPreservesPitch = preservesPitch;
		} catch {}
	}
	applyPlaybackRateToElement() {
		if (this.activeBackend === "native_android") {
			setNativePlaybackSpeed(getPlaybackRateForEffect(this.state.effect) * this.tempoBlendFactor);
			return;
		}
		const slotA = this.channels.A;
		const slotB = this.channels.B;
		const slotPlain = this.channels.PLAIN;
		if (slotA) this.applyPlaybackRateToSlot(slotA);
		if (slotB) this.applyPlaybackRateToSlot(slotB);
		if (slotPlain) this.applyPlaybackRateToSlot(slotPlain);
		if (this.activeBackend === "youtube_iframe" && this.ytPlayer && this.ytPlayerReady) try {
			this.ytPlayer.setPlaybackRate(getPlaybackRateForEffect(this.state.effect));
		} catch {}
	}
	animateChannelGain(slot, fromGain, toGain, durationMs, onDone, curve = "exponential") {
		if (slot.volRafId !== null) {
			cancelAnimationFrame(slot.volRafId);
			slot.volRafId = null;
		}
		if (slot.cleanupTimer !== null) {
			window.clearTimeout(slot.cleanupTimer);
			slot.cleanupTimer = null;
		}
		const startGain = Math.max(0, Math.min(1, fromGain));
		const requestedEndGain = Math.max(0, Math.min(1, toGain));
		const isFadingIn = requestedEndGain > startGain;
		const endGain = isFadingIn ? Math.min(requestedEndGain, this.getMasterVolumeScale()) : requestedEndGain;
		slot.currentGain = endGain;
		if (this.ctx && slot.gainNode) try {
			const now = this.ctx.currentTime;
			const rampSec = Math.max(.01, durationMs / 1e3);
			slot.gainNode.gain.cancelScheduledValues(now);
			if (curve === "exponential") {
				const safeStart = Math.max(.001, startGain);
				const safeEnd = Math.max(.001, endGain);
				slot.gainNode.gain.setValueAtTime(safeStart, now);
				slot.gainNode.gain.exponentialRampToValueAtTime(safeEnd, now + rampSec);
			} else {
				const safeLinearStart = startGain <= .001 ? .001 : startGain;
				slot.gainNode.gain.setValueAtTime(safeLinearStart, now);
				slot.gainNode.gain.linearRampToValueAtTime(endGain, now + rampSec);
			}
			if (isFadingIn) slot.el.volume = this.getMasterVolumeScale();
			slot.cleanupTimer = window.setTimeout(() => {
				slot.cleanupTimer = null;
				if (this.ctx && slot.gainNode && endGain <= .001) try {
					slot.gainNode.gain.setValueAtTime(0, this.ctx.currentTime);
				} catch {}
				onDone?.();
			}, durationMs + 30);
			return;
		} catch {}
		const start = performance.now();
		slot.el.volume = isFadingIn ? Math.min(startGain, this.getMasterVolumeScale()) : startGain;
		const step = (now) => {
			const progress = Math.min(1, (now - start) / Math.max(1, durationMs));
			const masterCap = this.getMasterVolumeScale();
			const effectiveEnd = isFadingIn ? Math.min(endGain, masterCap) : endGain;
			let val;
			if (curve === "exponential") {
				const safeStart = Math.max(.001, startGain);
				const expVal = safeStart * Math.pow(Math.max(.001, effectiveEnd) / safeStart, progress);
				val = effectiveEnd <= .001 && progress >= .99 ? 0 : expVal;
			} else {
				const eased = 1 - Math.pow(1 - progress, 2.2);
				val = startGain + (effectiveEnd - startGain) * eased;
			}
			const clampedVal = isFadingIn ? Math.max(0, Math.min(masterCap, val)) : Math.max(0, Math.min(1, val));
			slot.currentGain = clampedVal;
			slot.el.volume = clampedVal;
			if (progress < 1) slot.volRafId = requestAnimationFrame(step);
			else {
				slot.volRafId = null;
				onDone?.();
			}
		};
		slot.volRafId = requestAnimationFrame(step);
	}
	stopAndResetSlot(slot) {
		const previousUrl = slot.loadedStreamUrl;
		slot.activeToken = -1;
		slot.awaitingMetadataIntroCheck = false;
		slot.resumeAtSec = 0;
		if (slot.volRafId !== null) {
			cancelAnimationFrame(slot.volRafId);
			slot.volRafId = null;
		}
		if (slot.cleanupTimer !== null) {
			window.clearTimeout(slot.cleanupTimer);
			slot.cleanupTimer = null;
		}
		try {
			slot.el.pause();
			slot.el.currentTime = 0;
			slot.el.src = "";
			if (slot.el.hasAttribute("src")) slot.el.removeAttribute("src");
			slot.el.load();
			slot.loadedStreamUrl = null;
			slot.currentGain = 0;
			slot.el.volume = 0;
			if (this.ctx && slot.gainNode) {
				const now = this.ctx.currentTime;
				slot.gainNode.gain.cancelScheduledValues(now);
				slot.gainNode.gain.setValueAtTime(1e-4, now);
			}
		} catch {}
		if (previousUrl && previousUrl.startsWith("blob:")) {
			const usedElsewhere = [
				"A",
				"B",
				"PLAIN"
			].filter((cid) => cid !== slot.id).some((cid) => this.channels[cid]?.loadedStreamUrl === previousUrl);
			const incomingTrackUrl = this.currentTrackMeta?.streamUrl;
			if (!usedElsewhere && previousUrl !== incomingTrackUrl) this.revokeBlobUrlSafely(previousUrl);
		}
	}
	animateYouTubeVolume(fromVol, toVol, durationMs = AUTO_CROSSFADE_MS) {
		if (this.ytVolumeRafId !== null) {
			cancelAnimationFrame(this.ytVolumeRafId);
			this.ytVolumeRafId = null;
		}
		const player = this.ytPlayer;
		if (!player || !this.ytPlayerReady || typeof player.setVolume !== "function") return;
		const isFadingIn = toVol > fromVol;
		const start = performance.now();
		const step = (now) => {
			const progress = Math.min(1, (now - start) / Math.max(1, durationMs));
			const eased = 1 - Math.pow(1 - progress, 2.4);
			const maxTarget = Math.round(this.getMasterVolumeScale() * 100);
			const vol = Math.round(fromVol + ((isFadingIn ? Math.min(toVol, maxTarget) : toVol) - fromVol) * eased);
			try {
				player.setVolume?.(Math.max(0, Math.min(100, vol)));
			} catch {}
			if (progress < 1) this.ytVolumeRafId = requestAnimationFrame(step);
			else this.ytVolumeRafId = null;
		};
		this.ytVolumeRafId = requestAnimationFrame(step);
	}
	startPreEndOutgoingFade(slot) {
		if (this.preEndFadeStarted) return;
		this.preEndFadeStarted = true;
		const fromGain = slot.gainNode ? slot.gainNode.gain.value : slot.el.volume;
		this.animateChannelGain(slot, fromGain, .001, AUTO_CROSSFADE_MS, void 0, "exponential");
	}
	fadeOutOutgoing(durationMs = AUTO_CROSSFADE_MS, curve = "exponential") {
		if (this.outgoingChannelId) {
			const outSlot = this.channels[this.outgoingChannelId];
			const capturedOutId = this.outgoingChannelId;
			this.outgoingChannelId = null;
			if (outSlot && outSlot.el.getAttribute("src") && !outSlot.el.paused) {
				const fromGain = outSlot.gainNode ? outSlot.gainNode.gain.value : outSlot.el.volume;
				this.animateChannelGain(outSlot, fromGain, .001, durationMs, () => {
					if (this.activeChannelId !== capturedOutId && outSlot.activeToken === -1) this.stopAndResetSlot(outSlot);
				}, curve);
			} else if (outSlot) this.stopAndResetSlot(outSlot);
		}
		if (this.outgoingBackend === "youtube_iframe") {
			this.outgoingBackend = null;
			if (this.ytPlayer && this.ytPlayerReady) {
				const fallbackVol = Math.round(this.getMasterVolumeScale() * 100);
				const startVol = (() => {
					try {
						return this.ytPlayer?.getVolume?.() ?? fallbackVol;
					} catch {
						return fallbackVol;
					}
				})();
				this.animateYouTubeVolume(startVol, 0, durationMs);
				if (this.ytStopCleanupTimer !== null) window.clearTimeout(this.ytStopCleanupTimer);
				this.ytStopCleanupTimer = window.setTimeout(() => {
					this.ytStopCleanupTimer = null;
					if (this.activeBackend !== "youtube_iframe") this.stopYouTubePlayer();
				}, durationMs + 40);
			}
		}
	}
	completeCrossfadeToIncoming(durationMs = AUTO_CROSSFADE_IN_MS, curve = "linear") {
		if (this.transitionMode === "auto_crossfade") this.fadeOutOutgoing(this.state.autoDjMixActive ? AUTO_DJ_MIX_CROSSFADE_MS : AUTO_CROSSFADE_MS, "exponential");
		else {
			this.outgoingChannelId = null;
			this.outgoingBackend = null;
		}
		const targetMaster = this.getMasterVolumeScale();
		if (this.activeBackend === "youtube_iframe") {
			try {
				this.ytPlayer?.setVolume?.(0);
			} catch {}
			this.animateYouTubeVolume(0, Math.round(targetMaster * 100), durationMs);
			return;
		}
		const activeSlot = this.getActiveSlot();
		if (activeSlot) {
			activeSlot.el.volume = targetMaster;
			this.animateChannelGain(activeSlot, .001, targetMaster, durationMs, void 0, curve);
		}
	}
	async fadeOutCurrent(durationMs = AUTO_CROSSFADE_MS) {
		if (!this.state.isPlaying) return;
		if (this.activeBackend === "youtube_iframe") {
			const startVol = Math.round(this.getMasterVolumeScale() * 100);
			this.animateYouTubeVolume(startVol, 0, durationMs);
			await new Promise((r) => setTimeout(r, durationMs));
			return;
		}
		const slot = this.getActiveSlot();
		if (slot) {
			const fromGain = slot.gainNode ? slot.gainNode.gain.value : slot.el.volume;
			this.animateChannelGain(slot, fromGain, .001, durationMs, void 0, "exponential");
			await new Promise((r) => setTimeout(r, durationMs));
		}
	}
	getEffectiveBaseMasterGain() {
		if (this.state.effect === "slowed_reverb") return .86;
		if (this.state.effect === "bass_boost") return .82;
		return .88;
	}
	syncMasterOutputVolume() {
		const combinedScale = this.getMasterVolumeScale();
		if (this.activeBackend === "native_android") setNativeVolume(combinedScale);
		if (this.ctx && this.masterGain) try {
			const now = this.ctx.currentTime;
			const target = this.getEffectiveBaseMasterGain() * combinedScale;
			this.masterGain.gain.cancelScheduledValues(now);
			this.masterGain.gain.setValueAtTime(target, now);
		} catch {}
		const activeSlot = this.channels[this.activeChannelId];
		if (activeSlot) {
			if (activeSlot.volRafId === null && !this.needsFadeIn) {
				activeSlot.currentGain = combinedScale;
				if (this.ctx && activeSlot.gainNode) try {
					const now = this.ctx.currentTime;
					activeSlot.gainNode.gain.cancelScheduledValues(now);
					activeSlot.gainNode.gain.setValueAtTime(combinedScale, now);
				} catch {}
			}
			activeSlot.el.volume = activeSlot.volRafId !== null ? Math.min(activeSlot.el.volume, combinedScale) : combinedScale;
		}
		if (this.activeBackend === "youtube_iframe" && this.ytPlayer && this.ytPlayerReady) try {
			if (this.ytVolumeRafId === null && !this.needsFadeIn) this.ytPlayer.setVolume?.(Math.round(combinedScale * 100));
		} catch {}
	}
	applyEffectGraph() {
		this.applyPlaybackRateToElement();
		if (!this.ctx || !this.dryGain || !this.wetGain || !this.eqHighNode || !this.eqLowNode || !this.eqClarityNode || !this.compressorNode || !this.masterGain) return;
		const now = this.ctx.currentTime;
		const tau = .05;
		const nightMode = this.state.nightComfortActive;
		const volScale = Math.max(0, Math.min(1, this.userMasterVolume * this.sleepFadeFactor));
		try {
			if (this.nightComfortFilterNode) {
				this.nightComfortFilterNode.frequency.setTargetAtTime(nightMode ? 4800 : 2e4, now, tau);
				this.nightComfortFilterNode.Q.setTargetAtTime(nightMode ? .55 : .7, now, tau);
			}
			if (this.state.effect === "slowed_reverb") {
				this.eqLowNode.frequency.setTargetAtTime(75, now, tau);
				this.eqLowNode.gain.setTargetAtTime(2.8, now, tau);
				this.eqClarityNode.gain.setTargetAtTime(nightMode ? -2.2 : -1.5, now, tau);
				this.eqHighNode.frequency.setTargetAtTime(6200, now, tau);
				this.dryGain.gain.setTargetAtTime(.82, now, tau);
				this.wetGain.gain.setTargetAtTime(.36, now, tau);
				this.compressorNode.threshold.setTargetAtTime(nightMode ? -22 : -14, now, tau);
				this.compressorNode.ratio.setTargetAtTime(nightMode ? 5.5 : 4, now, tau);
				this.compressorNode.knee.setTargetAtTime(nightMode ? 24 : 12, now, tau);
				this.masterGain.gain.setTargetAtTime((nightMode ? .74 : .86) * volScale, now, tau);
			} else if (this.state.effect === "sped_up") {
				this.eqLowNode.frequency.setTargetAtTime(85, now, tau);
				this.eqLowNode.gain.setTargetAtTime(3.2, now, tau);
				this.eqClarityNode.gain.setTargetAtTime(nightMode ? -1 : 1.2, now, tau);
				this.eqHighNode.frequency.setTargetAtTime(19e3, now, tau);
				this.dryGain.gain.setTargetAtTime(.98, now, tau);
				this.wetGain.gain.setTargetAtTime(.04, now, tau);
				this.compressorNode.threshold.setTargetAtTime(nightMode ? -22 : -15, now, tau);
				this.compressorNode.ratio.setTargetAtTime(nightMode ? 5.5 : 4.5, now, tau);
				this.compressorNode.knee.setTargetAtTime(nightMode ? 24 : 12, now, tau);
				this.masterGain.gain.setTargetAtTime((nightMode ? .76 : .88) * volScale, now, tau);
			} else if (this.state.effect === "bass_boost") {
				this.eqLowNode.frequency.setTargetAtTime(65, now, tau);
				this.eqLowNode.gain.setTargetAtTime(nightMode ? 4.5 : 7, now, tau);
				this.eqClarityNode.gain.setTargetAtTime(nightMode ? -.5 : 1.8, now, tau);
				this.eqHighNode.frequency.setTargetAtTime(18e3, now, tau);
				this.dryGain.gain.setTargetAtTime(.98, now, tau);
				this.wetGain.gain.setTargetAtTime(.02, now, tau);
				this.compressorNode.threshold.setTargetAtTime(nightMode ? -24 : -18, now, tau);
				this.compressorNode.ratio.setTargetAtTime(nightMode ? 6.5 : 6.5, now, tau);
				this.compressorNode.knee.setTargetAtTime(nightMode ? 24 : 12, now, tau);
				this.masterGain.gain.setTargetAtTime((nightMode ? .72 : .82) * volScale, now, tau);
			} else {
				this.eqLowNode.frequency.setTargetAtTime(75, now, tau);
				this.eqLowNode.gain.setTargetAtTime(3.5, now, tau);
				this.eqClarityNode.gain.setTargetAtTime(nightMode ? -1.2 : 2, now, tau);
				this.eqHighNode.frequency.setTargetAtTime(19e3, now, tau);
				this.dryGain.gain.setTargetAtTime(1, now, tau);
				this.wetGain.gain.setTargetAtTime(0, now, tau);
				this.compressorNode.threshold.setTargetAtTime(nightMode ? -22 : -14, now, tau);
				this.compressorNode.ratio.setTargetAtTime(nightMode ? 5.5 : 4, now, tau);
				this.compressorNode.knee.setTargetAtTime(nightMode ? 24 : 12, now, tau);
				this.masterGain.gain.setTargetAtTime((nightMode ? .76 : .88) * volScale, now, tau);
			}
		} catch {}
	}
	getSpectrumLevels(barCount = 24) {
		if (this.activeBackend === "html_audio" && this.state.isPlaying && this.analyserNode && this.freqBuffer) {
			this.analyserNode.getByteFrequencyData(this.freqBuffer);
			const binCount = this.freqBuffer.length;
			let energy = 0;
			const bars = [];
			for (let i = 0; i < barCount; i++) {
				const idx = Math.min(binCount - 1, Math.floor(i / barCount * (binCount * .72)));
				const raw = this.freqBuffer[idx] / 255;
				energy += raw;
				bars.push(Math.max(.08, Math.min(1, raw)));
			}
			if (energy > .05) return bars;
		}
		return [];
	}
	getLowBassLevel() {
		if (this.activeBackend !== "html_audio" || !this.state.isPlaying || this.state.isLoading || !this.analyserNode || !this.freqBuffer || !this.ctx) return {
			level: 0,
			hasLiveAudioData: false
		};
		this.analyserNode.getByteFrequencyData(this.freqBuffer);
		const binCount = this.freqBuffer.length;
		if (binCount === 0) return {
			level: 0,
			hasLiveAudioData: false
		};
		const hzPerBin = (this.ctx.sampleRate || 48e3) / 2 / binCount;
		const startBin = Math.max(1, Math.floor(40 / hzPerBin));
		const endBin = Math.min(binCount - 1, Math.ceil(140 / hzPerBin));
		if (endBin < startBin) return {
			level: 0,
			hasLiveAudioData: false
		};
		let bassSum = 0;
		let bassPeak = 0;
		for (let i = startBin; i <= endBin; i++) {
			const val = this.freqBuffer[i] / 255;
			bassSum += val;
			if (val > bassPeak) bassPeak = val;
		}
		const avg = bassSum / (endBin - startBin + 1);
		const level = Math.max(0, Math.min(1, avg * .65 + bassPeak * .35));
		let fullSpectrumSample = 0;
		for (let i = 0; i < Math.min(binCount, 256); i += 4) fullSpectrumSample += this.freqBuffer[i];
		return {
			level,
			hasLiveAudioData: fullSpectrumSample > 8
		};
	}
	resetVocalOnsetMetrics() {
		this.prevVocalEnergy = 0;
		this.vocalAmbientFloor = .06;
		this.lastVocalSampleAt = 0;
		if (this.prevVocalBins) this.prevVocalBins.fill(0);
		this.cachedVocalMetrics = {
			energy: 0,
			peak: 0,
			bassEnergy: 0,
			vocalDelta: 0,
			spectralFlux: 0,
			ambientFloor: .06,
			isVocalActive: false,
			isVocalBurst: false,
			sustainedIntensity: 0,
			hasLiveAudioData: false
		};
	}
	getVocalBandMetrics() {
		if (this.activeBackend !== "html_audio" || !this.state.isPlaying || this.state.isLoading || !this.analyserNode || !this.freqBuffer || !this.ctx) return {
			energy: 0,
			peak: 0,
			bassEnergy: 0,
			vocalDelta: 0,
			spectralFlux: 0,
			ambientFloor: this.vocalAmbientFloor,
			isVocalActive: false,
			isVocalBurst: false,
			sustainedIntensity: 0,
			hasLiveAudioData: false
		};
		const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
		if (this.lastVocalSampleAt > 0 && nowMs - this.lastVocalSampleAt < 8) return this.cachedVocalMetrics;
		this.analyserNode.getByteFrequencyData(this.freqBuffer);
		const binCount = this.freqBuffer.length;
		if (binCount === 0) return this.cachedVocalMetrics;
		const hzPerBin = (this.ctx.sampleRate || 48e3) / 2 / binCount;
		const bassStart = Math.max(1, Math.floor(40 / hzPerBin));
		const bassEnd = Math.min(binCount - 1, Math.ceil(220 / hzPerBin));
		let bassSum = 0;
		for (let i = bassStart; i <= bassEnd; i++) bassSum += this.freqBuffer[i] / 255;
		const bassEnergy = bassEnd >= bassStart ? bassSum / (bassEnd - bassStart + 1) : 0;
		const startBin = Math.max(1, Math.floor(280 / hzPerBin));
		const endBin = Math.min(binCount - 1, Math.ceil(3500 / hzPerBin));
		if (endBin < startBin) return this.cachedVocalMetrics;
		if (!this.prevVocalBins || this.prevVocalBins.length !== binCount) this.prevVocalBins = new Float32Array(binCount);
		let sum = 0;
		let peak = 0;
		let positiveFluxSum = 0;
		const vocalBinSpan = endBin - startBin + 1;
		for (let i = startBin; i <= endBin; i++) {
			const val = this.freqBuffer[i] / 255;
			sum += val;
			if (val > peak) peak = val;
			const diff = val - this.prevVocalBins[i];
			if (diff > 0) positiveFluxSum += diff;
			this.prevVocalBins[i] = val;
		}
		const energy = Math.max(0, Math.min(1, sum / vocalBinSpan));
		const spectralFlux = Math.max(0, Math.min(1, positiveFluxSum / vocalBinSpan * 4.5));
		const vocalDelta = energy - this.prevVocalEnergy;
		this.prevVocalEnergy = energy;
		let fullSpectrumSum = 0;
		for (let i = 0; i < binCount; i += 2) fullSpectrumSum += this.freqBuffer[i];
		const hasLiveAudioData = fullSpectrumSum > 8;
		if (hasLiveAudioData) {
			const floorRate = energy < this.vocalAmbientFloor ? .08 : .015;
			this.vocalAmbientFloor += (energy - this.vocalAmbientFloor) * floorRate;
			this.vocalAmbientFloor = Math.max(.035, Math.min(.45, this.vocalAmbientFloor));
		}
		const activeGateThreshold = Math.max(.065, this.vocalAmbientFloor * 1.16);
		const isVocalActive = hasLiveAudioData && (energy >= activeGateThreshold && energy >= bassEnergy * .24 || peak >= .24);
		const isVocalBurst = hasLiveAudioData && (vocalDelta >= .022 || spectralFlux >= .085) && energy >= this.vocalAmbientFloor * .95;
		const sustainedIntensity = isVocalActive && !isVocalBurst && Math.abs(vocalDelta) < .045 ? Math.max(0, Math.min(1, (energy - this.vocalAmbientFloor) * 2.4)) : 0;
		this.lastVocalSampleAt = nowMs;
		this.cachedVocalMetrics = {
			energy,
			peak,
			bassEnergy,
			vocalDelta,
			spectralFlux,
			ambientFloor: this.vocalAmbientFloor,
			isVocalActive,
			isVocalBurst,
			sustainedIntensity,
			hasLiveAudioData
		};
		return this.cachedVocalMetrics;
	}
	getVocalBandEnergy() {
		return this.getVocalBandMetrics().energy;
	}
	getMusicEnergy() {
		if (this.activeBackend !== "html_audio" || !this.state.isPlaying || this.state.isLoading || !this.analyserNode || !this.freqBuffer || !this.ctx) return 0;
		this.analyserNode.getByteFrequencyData(this.freqBuffer);
		const binCount = this.freqBuffer.length;
		if (binCount === 0) return 0;
		const hzPerBin = (this.ctx.sampleRate || 48e3) / 2 / binCount;
		const endBin = Math.min(binCount - 1, Math.ceil(8e3 / hzPerBin));
		let sum = 0;
		for (let i = 0; i <= endBin; i++) sum += this.freqBuffer[i] / 255;
		return Math.max(0, Math.min(1, sum / Math.max(1, endBin + 1)));
	}
	getRmsAmplitude() {
		if (this.activeBackend !== "html_audio" || !this.state.isPlaying || this.state.isLoading || !this.analyserNode || !this.timeDomainBuffer) return 0;
		this.analyserNode.getByteTimeDomainData(this.timeDomainBuffer);
		const len = this.timeDomainBuffer.length;
		if (len === 0) return 0;
		let sumSq = 0;
		for (let i = 0; i < len; i++) {
			const sample = (this.timeDomainBuffer[i] - 128) / 128;
			sumSq += sample * sample;
		}
		const rms = Math.sqrt(sumSq / len);
		if (rms > .002) this.hasObservedWebAudioSignal = true;
		return rms;
	}
	hasSignalObservationForSlot(slot) {
		if (this.hasObservedWebAudioSignal) return true;
		const url = slot?.loadedStreamUrl || "";
		return url.startsWith("/api/audio-proxy") || url.startsWith("blob:") || url.startsWith("data:");
	}
	resetIntroOutroTrimState() {
		this.stopTrimAndOutroMonitor();
		this.resetVocalOnsetMetrics();
		this.lyricBounds = {};
		this.trackLyricLines = [];
		this.introTrimApplied = false;
		this.introMusicDetected = false;
		this.userSeekedManually = false;
		this.introSilenceMs = 0;
		this.lastIntroSeekAt = 0;
		this.outroSilenceMs = 0;
		this.preEndFadeStarted = false;
		this.smartHookStartTime = null;
		this.smartHookEndTime = null;
		this.smartHookHandledForTrack = false;
		this.lastHookTickEmitAt = 0;
		this.state.smartHookRemainingSec = null;
		this.hasObservedWebAudioSignal = false;
		this.lastTrimMonitorAt = 0;
	}
	crossfadeToNextTrack() {
		if (this.isFadingOutForEnd) return;
		this.isFadingOutForEnd = true;
		this.stopTrimAndOutroMonitor();
		this.onEndedCallback?.();
	}
	tryApplySmartHookForActiveTrack() {
		if (!this.state.smartHookActive || this.smartHookHandledForTrack || this.userSeekedManually) return false;
		if (this.activeBackend === "youtube_iframe" && this.ytPlayer && this.ytPlayerReady) try {
			const win = computeSmartHookWindow(this.getEffectiveTrackDuration(this.ytPlayer.getDuration() || this.state.duration), this.trackLyricLines);
			this.smartHookStartTime = win.startTime;
			this.smartHookEndTime = win.endTime;
			this.smartHookHandledForTrack = true;
			const cur = this.ytPlayer.getCurrentTime();
			if (Math.abs(cur - win.startTime) > 1.2) {
				this.ytPlayer.seekTo(win.startTime, true);
				this.state.currentTime = win.startTime;
			}
			this.state.smartHookRemainingSec = Math.ceil(Math.max(0, win.endTime - win.startTime));
			this.emit();
			return true;
		} catch {
			return false;
		}
		const slot = this.getActiveSlot();
		if (!slot || !slot.el.getAttribute("src") || slot.el.readyState < 1) return false;
		const win = computeSmartHookWindow(this.getEffectiveTrackDuration(Number.isFinite(slot.el.duration) && slot.el.duration > 0 ? slot.el.duration : this.state.duration), this.trackLyricLines);
		this.smartHookStartTime = win.startTime;
		this.smartHookEndTime = win.endTime;
		this.smartHookHandledForTrack = true;
		try {
			if (Math.abs((slot.el.currentTime || 0) - win.startTime) > 1.2) {
				slot.el.currentTime = win.startTime;
				this.state.currentTime = win.startTime;
			}
			this.state.smartHookRemainingSec = Math.ceil(Math.max(0, win.endTime - (slot.el.currentTime || win.startTime)));
			this.emit();
			return true;
		} catch {
			return false;
		}
	}
	tryApplyLrcIntroSkipForActiveTrack() {
		if (this.state.smartHookActive) {
			if (this.tryApplySmartHookForActiveTrack()) return;
		}
		if (!this.state.autoSkipIntroOutro || this.introTrimApplied || this.userSeekedManually) return;
		const firstLyricTime = this.lyricBounds.firstLyricTime;
		if (typeof firstLyricTime !== "number") return;
		if (this.activeBackend === "youtube_iframe" && this.ytPlayer && this.ytPlayerReady) {
			try {
				const cur = this.ytPlayer.getCurrentTime();
				const target = computeSmartIntroTarget(firstLyricTime, this.ytPlayer.getDuration() || this.state.duration);
				if (target === null) {
					this.introTrimApplied = true;
					return;
				}
				if (cur < target - .8) {
					this.ytPlayer.seekTo(target, true);
					this.state.currentTime = target;
					this.emit();
				}
				this.introTrimApplied = true;
			} catch {}
			return;
		}
		const slot = this.getActiveSlot();
		if (!slot || !slot.el.getAttribute("src") || slot.el.readyState < 1) return;
		const target = computeSmartIntroTarget(firstLyricTime, Number.isFinite(slot.el.duration) && slot.el.duration > 0 ? slot.el.duration : this.state.duration);
		if (target === null) {
			this.introTrimApplied = true;
			return;
		}
		if ((slot.el.currentTime || 0) < target - .8) try {
			slot.el.currentTime = target;
			this.state.currentTime = target;
			this.emit();
		} catch {
			return;
		}
		this.introTrimApplied = true;
	}
	syncOfficialDurationFromTrack(track) {
		const verified = typeof track.officialDuration === "number" && Number.isFinite(track.officialDuration) && track.officialDuration > 45 ? Math.round(track.officialDuration) : track.source !== "piped" && Number.isFinite(track.duration) && track.duration > 45 ? Math.round(track.duration) : 0;
		this.officialDurationSec = verified;
	}
	getEffectiveTrackDuration(rawStreamDuration) {
		if (isPreviewAudioUrl$1(this.channels[this.activeChannelId]?.loadedStreamUrl || "") && Number.isFinite(rawStreamDuration) && rawStreamDuration > 0) return rawStreamDuration;
		if (this.officialDurationSec > 45) {
			if (!Number.isFinite(rawStreamDuration) || rawStreamDuration <= 0 || rawStreamDuration < Math.max(45, this.officialDurationSec - 15)) return this.officialDurationSec;
			return rawStreamDuration;
		}
		if (Number.isFinite(rawStreamDuration) && rawStreamDuration > 0) return rawStreamDuration;
		return this.state.duration > 0 ? this.state.duration : this.officialDurationSec;
	}
	setTrackOfficialDuration(trackId, officialDurationSec, expectedToken) {
		if (this.loadedTrackId !== trackId) return;
		if (typeof expectedToken === "number" && expectedToken !== this.activePlaybackToken) return;
		if (!Number.isFinite(officialDurationSec) || officialDurationSec <= 45) return;
		this.officialDurationSec = Math.round(officialDurationSec);
		if (this.state.duration <= 0 || this.state.duration < Math.max(45, this.officialDurationSec - 15)) {
			this.state.duration = this.officialDurationSec;
			this.emit();
		}
	}
	setTrackLyricBounds(trackId, bounds, expectedToken, lyricLines, officialDurationSec) {
		if (this.loadedTrackId !== trackId) return;
		if (typeof expectedToken === "number" && expectedToken !== this.activePlaybackToken) return;
		this.lyricBounds = { ...bounds };
		if (lyricLines && lyricLines.length > 0) this.trackLyricLines = lyricLines;
		if (typeof officialDurationSec === "number" && Number.isFinite(officialDurationSec) && officialDurationSec > 45) {
			this.officialDurationSec = Math.round(officialDurationSec);
			if (this.state.duration <= 0 || this.state.duration < Math.max(45, this.officialDurationSec - 15)) {
				this.state.duration = this.officialDurationSec;
				this.emit();
			}
		}
		this.tryApplyLrcIntroSkipForActiveTrack();
	}
	stopTrimAndOutroMonitor() {
		if (this.trimMonitorRafId !== null) {
			cancelAnimationFrame(this.trimMonitorRafId);
			this.trimMonitorRafId = null;
		}
		this.lastTrimMonitorAt = 0;
	}
	startTrimAndOutroMonitor() {
		if (typeof window === "undefined" || this.trimMonitorRafId !== null) return;
		this.lastTrimMonitorAt = performance.now();
		const step = (now) => {
			if (this.activeBackend !== "html_audio" || !this.state.isPlaying || this.state.isLoading || this.isFadingOutForEnd) {
				this.trimMonitorRafId = null;
				return;
			}
			const slot = this.channels[this.activeChannelId];
			if (!slot || slot.activeToken !== this.activePlaybackToken || !slot.el.getAttribute("src") || slot.el.paused) {
				this.trimMonitorRafId = null;
				return;
			}
			const dtMs = Math.min(120, Math.max(0, now - (this.lastTrimMonitorAt || now)));
			this.lastTrimMonitorAt = now;
			const cur = slot.el.currentTime || 0;
			const rawDur = Number.isFinite(slot.el.duration) && slot.el.duration > 0 ? slot.el.duration : this.state.duration;
			const dur = this.getEffectiveTrackDuration(rawDur);
			if (this.state.smartHookActive) {
				if (!this.smartHookHandledForTrack && !this.userSeekedManually) this.tryApplySmartHookForActiveTrack();
				if (typeof this.smartHookEndTime === "number") {
					const remaining = Math.max(0, this.smartHookEndTime - cur);
					const ceilRem = Math.ceil(remaining);
					if (ceilRem !== this.state.smartHookRemainingSec && now - this.lastHookTickEmitAt >= 200) {
						this.lastHookTickEmitAt = now;
						this.state.smartHookRemainingSec = ceilRem;
						this.emitProgress();
					}
					if (cur >= this.smartHookEndTime) {
						this.state.smartHookRemainingSec = 0;
						this.crossfadeToNextTrack();
						return;
					}
				}
				this.trimMonitorRafId = requestAnimationFrame(step);
				return;
			}
			const rms = this.getRmsAmplitude();
			const hasSignal = this.hasSignalObservationForSlot(slot);
			const hasLyricsIntroBound = typeof this.lyricBounds.firstLyricTime === "number";
			if (this.state.autoSkipIntroOutro && !hasLyricsIntroBound && !this.introTrimApplied && !this.introMusicDetected && !this.userSeekedManually) {
				const vocalMetrics = this.getVocalBandMetrics();
				const introDecision = evaluateIntroSilenceStep({
					currentTime: cur,
					duration: dur,
					rms,
					vocalEnergy: Math.max(vocalMetrics.energy, vocalMetrics.peak * .55),
					hasLiveSpectrum: vocalMetrics.hasLiveAudioData,
					hasSignalObservation: hasSignal,
					introSilenceMs: this.introSilenceMs,
					dtMs,
					introHandled: this.introTrimApplied,
					musicDetected: this.introMusicDetected,
					cooldownActive: now - this.lastIntroSeekAt < 280
				});
				this.introMusicDetected = introDecision.musicDetected;
				this.introSilenceMs = introDecision.nextSilenceMs;
				if (introDecision.shouldAdvance && introDecision.seekTarget !== null) try {
					slot.el.currentTime = introDecision.seekTarget;
					this.state.currentTime = introDecision.seekTarget;
					this.lastIntroSeekAt = now;
					this.emit();
				} catch {}
			}
			if (cur > 15 && rawDur > 15 && (this.officialDurationSec <= 45 || rawDur >= Math.max(45, this.officialDurationSec - 15))) {
				const remaining = Math.max(0, rawDur - cur);
				if (!this.preEndFadeStarted && remaining <= 1.5) this.startPreEndOutgoingFade(slot);
				if (evaluateOutroCrossfadeTrigger({
					currentTime: cur,
					duration: rawDur,
					rms,
					hasSignalObservation: hasSignal,
					outroSilenceMs: 0,
					dtMs,
					alreadyTriggered: this.isFadingOutForEnd,
					triggerLeadSec: .8
				}).shouldTrigger) {
					this.crossfadeToNextTrack();
					return;
				}
			}
			this.trimMonitorRafId = requestAnimationFrame(step);
		};
		this.trimMonitorRafId = requestAnimationFrame(step);
	}
	getActiveAudioElement() {
		if (this.activeBackend !== "html_audio") return null;
		const slot = this.channels[this.activeChannelId];
		if (!slot || !slot.el.getAttribute("src")) return null;
		return slot.el;
	}
	getActiveStreamUrl() {
		if (this.activeBackend === "native_android") return this.nativeActiveUrl || this.currentUrls.find((u) => /^https?:\/\//i.test(u)) || "";
		if (this.activeBackend === "html_audio") {
			const slot = this.channels[this.activeChannelId];
			const loaded = slot?.loadedStreamUrl || slot?.el.getAttribute("src") || "";
			if (loaded && /^https?:\/\//i.test(loaded)) return loaded;
		}
		return this.currentUrls.find((u) => /^https?:\/\//i.test(u)) || "";
	}
	getHardwareOutputLatency() {
		const ctxWithLatency = this.ctx;
		if (!ctxWithLatency) return 0;
		let rawLatency = ctxWithLatency.outputLatency || ctxWithLatency.baseLatency || 0;
		if (typeof ctxWithLatency.getOutputTimestamp === "function") try {
			const ts = ctxWithLatency.getOutputTimestamp();
			if (ts && typeof ts.contextTime === "number" && Number.isFinite(ts.contextTime) && ts.contextTime > 0 && Number.isFinite(ctxWithLatency.currentTime)) {
				const hwDelta = ctxWithLatency.currentTime - ts.contextTime;
				if (Number.isFinite(hwDelta) && hwDelta >= 0 && hwDelta < .6) rawLatency = Math.max(rawLatency, hwDelta);
			}
		} catch {}
		return Math.max(0, Math.min(.6, Number.isFinite(rawLatency) ? rawLatency : 0));
	}
	getLiveLyricsClock() {
		const rate = getPlaybackRateForEffect(this.state.effect);
		const outputLatency = this.getHardwareOutputLatency();
		if (this.activeBackend === "html_audio") {
			const slot = this.channels[this.activeChannelId];
			if (slot && slot.el.getAttribute("src")) {
				const rawTime = Number.isFinite(slot.el.currentTime) ? slot.el.currentTime : this.state.currentTime;
				const compensatedTime = Math.max(0, rawTime - outputLatency);
				const isBuffering = slot.el.seeking || slot.el.readyState < 2 || slot.el.paused && this.state.isLoading;
				const isPlaying = !slot.el.paused && !slot.el.seeking && slot.el.readyState >= 2;
				return {
					time: compensatedTime,
					playbackRate: slot.el.playbackRate || rate,
					isPlaying,
					isBuffering,
					outputLatency
				};
			}
		}
		if (this.activeBackend === "youtube_iframe" && this.ytPlayer && this.ytPlayerReady) try {
			const t = this.ytPlayer.getCurrentTime();
			const isBuffering = this.ytPlayer.getPlayerState() === (window.YT?.PlayerState?.BUFFERING ?? 3) || this.state.isLoading;
			return {
				time: Math.max(0, (Number.isFinite(t) && t >= 0 ? t : this.state.currentTime) - outputLatency),
				playbackRate: rate,
				isPlaying: this.state.isPlaying && !isBuffering,
				isBuffering,
				outputLatency
			};
		} catch {}
		if (this.activeBackend === "native_android") {
			const isPlaying = this.state.isPlaying && !this.state.isLoading;
			let liveTime = this.state.currentTime;
			if (isPlaying && this.nativeLastTickPerfMs > 0 && typeof performance !== "undefined") {
				const elapsedSec = Math.max(0, Math.min(1.5, (performance.now() - this.nativeLastTickPerfMs) / 1e3));
				liveTime += elapsedSec * rate;
				if (this.state.duration > 0) liveTime = Math.min(this.state.duration, liveTime);
			}
			return {
				time: Math.max(0, liveTime),
				playbackRate: rate,
				isPlaying,
				isBuffering: this.state.isLoading,
				outputLatency: 0
			};
		}
		return {
			time: Math.max(0, this.state.currentTime - outputLatency),
			playbackRate: rate,
			isPlaying: this.state.isPlaying && !this.state.isLoading,
			isBuffering: this.state.isLoading,
			outputLatency
		};
	}
	crossfadeSpatialBypass(enabled, fadeSec = EIGHT_D_BYPASS_FADE_SEC) {
		if (!this.ctx || !this.originalBusGain || !this.spatialBusGain) return;
		try {
			const now = this.ctx.currentTime;
			const targetOriginal = enabled ? 0 : 1;
			const targetSpatial = enabled ? 1 : 0;
			const origParam = this.originalBusGain.gain;
			origParam.cancelScheduledValues(now);
			origParam.setValueAtTime(origParam.value, now);
			origParam.linearRampToValueAtTime(targetOriginal, now + fadeSec);
			const spatialParam = this.spatialBusGain.gain;
			spatialParam.cancelScheduledValues(now);
			spatialParam.setValueAtTime(spatialParam.value, now);
			spatialParam.linearRampToValueAtTime(targetSpatial, now + fadeSec);
		} catch {}
	}
	parkSpatialOrbitCenter() {
		this.panPhase = 0;
		this.lastPanPerfAt = 0;
		if (!this.ctx) return;
		const now = this.ctx.currentTime;
		try {
			if (this.spatialOrbitPanner) {
				this.spatialOrbitPanner.pan.cancelScheduledValues(now);
				this.spatialOrbitPanner.pan.setValueAtTime(0, now);
			}
			if (this.spatialOrbitFilter) this.spatialOrbitFilter.frequency.setTargetAtTime(EIGHT_D_FRONT_LP_HZ, now, .05);
			if (this.spatialOrbitDepthGain) this.spatialOrbitDepthGain.gain.setTargetAtTime(EIGHT_D_ORBIT_BASE_GAIN, now, .05);
		} catch {}
	}
	update8DLoop() {
		if (typeof window === "undefined" || typeof requestAnimationFrame === "undefined") {
			if (!this.state.deviceStatus.eightDActive) this.parkSpatialOrbitCenter();
			return;
		}
		if (this.eightDFadeOutTimer !== null) {
			window.clearTimeout(this.eightDFadeOutTimer);
			this.eightDFadeOutTimer = null;
		}
		if (!this.state.deviceStatus.eightDActive) {
			this.eightDFadeOutTimer = window.setTimeout(() => {
				this.eightDFadeOutTimer = null;
				if (this.state.deviceStatus.eightDActive) return;
				if (this.panRafId !== null) {
					cancelAnimationFrame(this.panRafId);
					this.panRafId = null;
				}
				this.parkSpatialOrbitCenter();
			}, Math.round(EIGHT_D_BYPASS_FADE_SEC * 1e3) + 40);
			return;
		}
		if (this.panRafId !== null) return;
		this.lastPanPerfAt = performance.now();
		const tick = (nowMs) => {
			if (!this.state.deviceStatus.eightDActive && this.eightDFadeOutTimer === null) {
				this.panRafId = null;
				return;
			}
			const dtSec = this.lastPanPerfAt > 0 ? Math.min(.1, Math.max(.001, (nowMs - this.lastPanPerfAt) / 1e3)) : .016;
			this.lastPanPerfAt = nowMs;
			if (this.activeBackend === "html_audio" && this.state.isPlaying && this.spatialOrbitPanner && this.ctx) {
				this.panPhase = (this.panPhase + 2 * Math.PI * EIGHT_D_ORBIT_HZ * dtSec) % (Math.PI * 2);
				const orbit = computeSpatial8DOrbitState(this.panPhase);
				const now = this.ctx.currentTime;
				try {
					this.spatialOrbitPanner.pan.setValueAtTime(orbit.pan, now);
					if (this.spatialOrbitFilter) this.spatialOrbitFilter.frequency.setValueAtTime(orbit.airLowpassHz, now);
					if (this.spatialOrbitDepthGain) this.spatialOrbitDepthGain.gain.setValueAtTime(orbit.orbitGain, now);
				} catch {}
			}
			this.panRafId = requestAnimationFrame(tick);
		};
		this.panRafId = requestAnimationFrame(tick);
	}
	isWebProxyOrigin() {
		if (typeof window === "undefined") return false;
		try {
			if (typeof Capacitor?.isNativePlatform === "function" && Capacitor.isNativePlatform()) return false;
		} catch {}
		return (window.location.protocol === "http:" || window.location.protocol === "https:") && !window.location.origin.includes("capacitor://") && !window.location.origin.includes("ionic://");
	}
	buildCandidateUrls(track) {
		const rawFiltered = [track.streamUrl, ...track.fallbackUrls || []].filter((u) => Boolean(u));
		const rawList = [...rawFiltered.filter((u) => !isPreviewAudioUrl$1(u)), ...rawFiltered.filter((u) => isPreviewAudioUrl$1(u))];
		const uniqueRaw = Array.from(new Set(rawList));
		const urls = [];
		const canProxy = this.isWebProxyOrigin();
		for (const raw of uniqueRaw) {
			if (raw.startsWith("blob:") || raw.startsWith("data:") || raw.startsWith("/api/audio-proxy")) {
				urls.push(raw);
				continue;
			}
			urls.push(raw);
			if (canProxy && raw.startsWith("https://") && !isPreviewAudioUrl$1(raw)) urls.push(`/api/audio-proxy?url=${encodeURIComponent(raw)}`);
		}
		return Array.from(new Set(urls));
	}
	loadYouTubeIframeApi() {
		if (typeof window === "undefined") return Promise.resolve(false);
		if (window.YT?.Player) return Promise.resolve(true);
		if (this.ytApiPromise) return this.ytApiPromise;
		this.ytApiPromise = new Promise((resolve) => {
			let done = false;
			const finish = (ok) => {
				if (done) return;
				done = true;
				resolve(ok);
			};
			const timeout = window.setTimeout(() => finish(Boolean(window.YT?.Player)), 6500);
			const prevReady = window.onYouTubeIframeAPIReady;
			window.onYouTubeIframeAPIReady = () => {
				try {
					prevReady?.();
				} catch {}
				window.clearTimeout(timeout);
				finish(true);
			};
			if (!document.querySelector("script[data-soundway-yt-api=\"1\"]")) {
				const script = document.createElement("script");
				script.src = "https://www.youtube.com/iframe_api";
				script.async = true;
				script.dataset.soundwayYtApi = "1";
				script.onerror = () => {
					window.clearTimeout(timeout);
					finish(false);
				};
				document.head.appendChild(script);
			}
		});
		return this.ytApiPromise;
	}
	ensureHiddenYouTubeHost() {
		if (typeof document === "undefined") return null;
		let host = document.getElementById("soundway-yt-engine-host");
		if (!host) {
			host = document.createElement("div");
			host.id = "soundway-yt-engine-host";
			host.setAttribute("aria-hidden", "true");
			host.style.cssText = "position:fixed;bottom:0;left:0;width:1px;height:1px;opacity:0.001;pointer-events:none;overflow:hidden;z-index:-1;";
			document.body.appendChild(host);
		}
		let target = document.getElementById("soundway-yt-player-frame");
		if (!target) {
			target = document.createElement("div");
			target.id = "soundway-yt-player-frame";
			host.appendChild(target);
		}
		return target;
	}
	ensureYouTubePlayer() {
		if (this.ytPlayer && this.ytPlayerReady) return Promise.resolve(this.ytPlayer);
		if (this.ytPlayerPromise) return this.ytPlayerPromise;
		this.ytPlayerPromise = (async () => {
			const apiLoaded = await this.loadYouTubeIframeApi();
			const YT = window.YT;
			if (!apiLoaded || !YT?.Player) {
				this.ytPlayerPromise = null;
				return null;
			}
			const mountEl = this.ensureHiddenYouTubeHost();
			if (!mountEl) {
				this.ytPlayerPromise = null;
				return null;
			}
			return await new Promise((resolve) => {
				let settled = false;
				const finish = (player) => {
					if (settled) return;
					settled = true;
					resolve(player);
				};
				const initTimer = window.setTimeout(() => {
					if (!this.ytPlayerReady) {
						this.ytPlayerPromise = null;
						finish(null);
					}
				}, 3500);
				try {
					this.ytPlayer = new YT.Player(mountEl, {
						width: 1,
						height: 1,
						playerVars: {
							autoplay: 1,
							controls: 0,
							disablekb: 1,
							fs: 0,
							iv_load_policy: 3,
							modestbranding: 1,
							playsinline: 1,
							rel: 0,
							enablejsapi: 1,
							origin: window.location.origin
						},
						events: {
							onReady: (ev) => {
								window.clearTimeout(initTimer);
								this.ytPlayerReady = true;
								const iframe = document.querySelector("#soundway-yt-engine-host iframe");
								if (iframe) {
									iframe.tabIndex = -1;
									iframe.setAttribute("aria-hidden", "true");
									iframe.style.pointerEvents = "none";
								}
								finish(ev.target);
							},
							onStateChange: (ev) => {
								this.handleYouTubeStateChange(ev.data, ev.target);
							},
							onError: () => {
								this.handleYouTubeError();
							}
						}
					});
				} catch {
					window.clearTimeout(initTimer);
					this.ytPlayerPromise = null;
					finish(null);
				}
			});
		})();
		return this.ytPlayerPromise;
	}
	clearYouTubeTimers() {
		if (this.ytProgressTimer !== null) {
			window.clearInterval(this.ytProgressTimer);
			this.ytProgressTimer = null;
		}
		if (this.ytStallTimer !== null) {
			window.clearTimeout(this.ytStallTimer);
			this.ytStallTimer = null;
		}
	}
	stopYouTubePlayer() {
		this.clearYouTubeTimers();
		if (this.ytPlayer && this.ytPlayerReady) try {
			this.ytPlayer.stopVideo();
		} catch {
			try {
				this.ytPlayer.pauseVideo();
			} catch {}
		}
	}
	startYouTubeProgressLoop() {
		this.clearYouTubeTimers();
		this.ytProgressTimer = window.setInterval(() => {
			if (this.activeBackend !== "youtube_iframe" || !this.ytPlayer || !this.ytPlayerReady) return;
			try {
				const cur = this.ytPlayer.getCurrentTime();
				const rawDur = this.ytPlayer.getDuration();
				if (Number.isFinite(cur) && cur >= 0) this.state.currentTime = cur;
				const prevDur = this.state.duration;
				const effectiveDur = this.getEffectiveTrackDuration(rawDur);
				if (Number.isFinite(effectiveDur) && effectiveDur > 0) this.state.duration = effectiveDur;
				if (effectiveDur > 15 && cur > 15 && this.state.isPlaying && !this.isFadingOutForEnd && effectiveDur - cur <= .8) this.crossfadeToNextTrack();
				if (Math.abs(this.state.duration - prevDur) >= 1) this.emit();
				else this.emitProgress();
			} catch {}
		}, 250);
	}
	handleYouTubeStateChange(ytState, player) {
		const PS = window.YT?.PlayerState;
		const PLAYING = PS?.PLAYING ?? 1;
		const PAUSED = PS?.PAUSED ?? 2;
		const BUFFERING = PS?.BUFFERING ?? 3;
		const CUED = PS?.CUED ?? 5;
		const ENDED = PS?.ENDED ?? 0;
		if (this.activeBackend !== "youtube_iframe" || this.ytActiveToken !== this.activePlaybackToken) {
			if (ytState === PLAYING || ytState === CUED) this.stopYouTubePlayer();
			return;
		}
		if (ytState === CUED) {
			try {
				player.setPlaybackRate(getPlaybackRateForEffect(this.state.effect));
				player.playVideo();
			} catch {}
			return;
		}
		if (ytState === PLAYING) {
			if (this.ytStallTimer !== null) {
				window.clearTimeout(this.ytStallTimer);
				this.ytStallTimer = null;
			}
			this.isFadingOutForEnd = false;
			if (this.needsFadeIn) {
				this.needsFadeIn = false;
				this.completeCrossfadeToIncoming(this.fadeInDurationMs, this.fadeInCurve);
			} else try {
				player.setVolume?.(Math.round(this.getMasterVolumeScale() * 100));
			} catch {}
			try {
				player.setPlaybackRate(getPlaybackRateForEffect(this.state.effect));
				const dur = player.getDuration();
				if (Number.isFinite(dur) && dur > 0) this.state.duration = this.getEffectiveTrackDuration(dur);
			} catch {}
			this.state.isPlaying = true;
			this.state.isLoading = false;
			this.tryApplyLrcIntroSkipForActiveTrack();
			this.startYouTubeProgressLoop();
			this.emit();
		} else if (ytState === PAUSED) {
			if (this.userIntentPlay && this.wantsPlay) {
				try {
					player.playVideo();
				} catch {}
				return;
			}
			this.state.isPlaying = false;
			this.state.isLoading = false;
			this.emit();
		} else if (ytState === BUFFERING) {
			this.state.isLoading = true;
			this.emit();
		} else if (ytState === ENDED) {
			this.clearYouTubeTimers();
			this.isFadingOutForEnd = false;
			this.state.isPlaying = false;
			this.state.isLoading = false;
			this.emit();
			this.onEndedCallback?.();
		}
	}
	handleYouTubeError() {
		if (this.activeBackend !== "youtube_iframe" || this.ytActiveToken !== this.activePlaybackToken) return;
		const nextIdx = this.ytCandidateIndex + 1;
		this.tryYouTubeFallback(nextIdx, this.ytActiveToken);
	}
	async tryYouTubeFallback(index, token, resumeAtSec = 0) {
		if (token !== this.activePlaybackToken) return;
		if (index >= this.ytCandidateIds.length) {
			this.handleNoPlayableStream(token);
			return;
		}
		if (this.ytStopCleanupTimer !== null) {
			window.clearTimeout(this.ytStopCleanupTimer);
			this.ytStopCleanupTimer = null;
		}
		this.activeBackend = "youtube_iframe";
		this.ytActiveToken = token;
		this.ytCandidateIndex = index;
		const videoId = this.ytCandidateIds[index];
		const player = await this.ensureYouTubePlayer();
		if (token !== this.activePlaybackToken) {
			this.stopYouTubePlayer();
			return;
		}
		if (!player) {
			this.handleNoPlayableStream(token);
			return;
		}
		this.clearYouTubeTimers();
		this.ytStallTimer = window.setTimeout(() => {
			if (token === this.activePlaybackToken && this.activeBackend === "youtube_iframe" && !this.state.isPlaying) this.tryYouTubeFallback(index + 1, token, resumeAtSec);
		}, 3e3);
		try {
			if (token !== this.activePlaybackToken) return;
			const ytIntroTarget = resumeAtSec > 1 ? null : computeSmartIntroTarget(this.lyricBounds.firstLyricTime, this.state.duration);
			if (ytIntroTarget !== null) this.introTrimApplied = true;
			const startSeconds = resumeAtSec > 1 ? Math.floor(resumeAtSec) : ytIntroTarget !== null ? Math.floor(ytIntroTarget) : 0;
			player.setVolume?.(this.needsFadeIn ? 0 : Math.round(this.getMasterVolumeScale() * 100));
			player.loadVideoById({
				videoId,
				startSeconds
			});
			player.setPlaybackRate(getPlaybackRateForEffect(this.state.effect));
			player.playVideo();
		} catch {
			this.tryYouTubeFallback(index + 1, token, resumeAtSec);
		}
	}
	hasActiveSourceForTrack(trackId) {
		if (trackId && this.loadedTrackId !== trackId) return false;
		if (this.activeBackend === "native_android") return this.nativeAudioActive;
		if (this.activeBackend === "youtube_iframe") return this.ytPlayerReady && this.ytCandidateIds.length > 0;
		const slot = this.channels[this.activeChannelId];
		return Boolean(slot?.el.getAttribute("src"));
	}
	isTrackLoading(trackId) {
		if (!this.state.isLoading) return false;
		if (trackId && this.loadedTrackId !== trackId) return false;
		return true;
	}
	revokeBlobUrlSafely(url) {
		this.ownedBlobUrls.delete(url);
		if (typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") try {
			URL.revokeObjectURL(url);
		} catch {}
	}
	refreshAnalyserNode() {
		if (!this.ctx || !this.masterGain) {
			this.freqBuffer = null;
			this.timeDomainBuffer = null;
			this.prevVocalBins = null;
			return;
		}
		try {
			const oldAnalyser = this.analyserNode;
			if (oldAnalyser) {
				try {
					this.masterGain.disconnect(oldAnalyser);
				} catch {}
				try {
					oldAnalyser.disconnect();
				} catch {}
			}
			const nextAnalyser = this.ctx.createAnalyser();
			nextAnalyser.fftSize = 2048;
			nextAnalyser.smoothingTimeConstant = .42;
			this.masterGain.connect(nextAnalyser);
			nextAnalyser.connect(this.ctx.destination);
			this.analyserNode = nextAnalyser;
			this.freqBuffer = new Uint8Array(new ArrayBuffer(nextAnalyser.frequencyBinCount));
			this.timeDomainBuffer = new Uint8Array(new ArrayBuffer(nextAnalyser.fftSize));
			this.prevVocalBins = new Float32Array(nextAnalyser.frequencyBinCount);
			this.resetVocalOnsetMetrics();
		} catch {}
	}
	cleanupTrackResourcesOnSwitch(incomingTrack) {
		this.stopTrimAndOutroMonitor();
		if (this.tempoBlendRafId !== null && typeof cancelAnimationFrame !== "undefined") {
			cancelAnimationFrame(this.tempoBlendRafId);
			this.tempoBlendRafId = null;
		}
		if (this.outgoingBackend !== "youtube_iframe" && this.ytVolumeRafId !== null && typeof cancelAnimationFrame !== "undefined") {
			cancelAnimationFrame(this.ytVolumeRafId);
			this.ytVolumeRafId = null;
		}
		const preserveUrls = /* @__PURE__ */ new Set();
		if (incomingTrack?.streamUrl) preserveUrls.add(incomingTrack.streamUrl);
		for (const u of incomingTrack?.fallbackUrls || []) if (u) preserveUrls.add(u);
		for (const channelId of [
			"A",
			"B",
			"PLAIN"
		]) {
			const slot = this.channels[channelId];
			if (slot?.loadedStreamUrl && (slot.activeToken !== -1 || channelId === this.outgoingChannelId)) preserveUrls.add(slot.loadedStreamUrl);
		}
		for (const blobUrl of Array.from(this.ownedBlobUrls)) if (!preserveUrls.has(blobUrl)) this.revokeBlobUrlSafely(blobUrl);
		this.refreshAnalyserNode();
	}
	stopAllChannelsImmediate(nextToken) {
		const token = typeof nextToken === "number" ? nextToken : ++this.activePlaybackToken;
		this.activePlaybackToken = token;
		this.ytActiveToken = -1;
		if (this.ytStopCleanupTimer !== null) {
			window.clearTimeout(this.ytStopCleanupTimer);
			this.ytStopCleanupTimer = null;
		}
		if (this.ytVolumeRafId !== null) {
			cancelAnimationFrame(this.ytVolumeRafId);
			this.ytVolumeRafId = null;
		}
		this.clearYouTubeTimers();
		this.stopYouTubePlayer();
		for (const channelId of [
			"A",
			"B",
			"PLAIN"
		]) {
			const slot = this.channels[channelId];
			if (slot) this.stopAndResetSlot(slot);
		}
		if (this.activeChannelId === "PLAIN") this.activeChannelId = "A";
		this.forcePlainUrl = null;
		this.clearStallWatchdog();
		this.stopBackgroundKeepAlive();
		this.stopNativeProgressTicker();
		this.nativeAudioActive = false;
		this.nativeActiveUrl = "";
		this.nativeLastTickPerfMs = 0;
		this.outgoingChannelId = null;
		this.outgoingBackend = null;
		this.isFadingOutForEnd = false;
		this.officialDurationSec = 0;
		this.resetIntroOutroTrimState();
		this.cleanupTrackResourcesOnSwitch(null);
		this.transitionMode = "manual";
		this.needsFadeIn = false;
		this.fadeInDurationMs = MANUAL_ATTACK_FADEIN_MS;
		this.fadeInCurve = "linear";
		this.wantsPlay = false;
		this.userIntentPlay = false;
		this.reconnectAttempts = 0;
		this.reconnectInFlight = false;
		this.currentUrls = [];
		this.urlIndex = 0;
		this.ytCandidateIds = [];
		this.ytCandidateIndex = 0;
		this.activeBackend = isNativeAndroidPlatform() ? "native_android" : "html_audio";
		this.state.isPlaying = false;
		this.state.currentTime = 0;
		this.state.usingFallbackSynth = false;
		this.emit();
		return token;
	}
	stopAllChannelsWithMicroFade(nextToken) {
		this.activePlaybackToken = nextToken;
		this.ytActiveToken = -1;
		this.clearStallWatchdog();
		this.stopNativeProgressTicker();
		this.nativeAudioActive = false;
		this.nativeActiveUrl = "";
		this.nativeLastTickPerfMs = 0;
		this.reconnectAttempts = 0;
		this.reconnectInFlight = false;
		this.resetIntroOutroTrimState();
		if (this.ytStopCleanupTimer !== null) {
			window.clearTimeout(this.ytStopCleanupTimer);
			this.ytStopCleanupTimer = null;
		}
		if (this.ytVolumeRafId !== null) {
			cancelAnimationFrame(this.ytVolumeRafId);
			this.ytVolumeRafId = null;
		}
		this.clearYouTubeTimers();
		this.stopYouTubePlayer();
		let fadingChannelId = null;
		for (const channelId of [
			"A",
			"B",
			"PLAIN"
		]) {
			const slot = this.channels[channelId];
			if (!slot) continue;
			slot.activeToken = -1;
			if (Boolean(slot.el.getAttribute("src")) && !slot.el.paused && slot.currentGain > .01) {
				fadingChannelId = channelId;
				if (slot.cleanupTimer === null) {
					const fromGain = slot.gainNode ? slot.gainNode.gain.value : slot.el.volume;
					this.animateChannelGain(slot, fromGain, 0, MANUAL_MICRO_FADEOUT_MS, () => {
						if (slot.activeToken === -1) this.stopAndResetSlot(slot);
					}, "linear");
				}
			} else this.stopAndResetSlot(slot);
		}
		if (fadingChannelId) {
			this.activeChannelId = fadingChannelId === "A" ? "B" : "A";
			const incomingSlot = this.channels[this.activeChannelId];
			if (incomingSlot && incomingSlot.cleanupTimer === null) this.stopAndResetSlot(incomingSlot);
		} else if (this.activeChannelId === "PLAIN") this.activeChannelId = "A";
		this.forcePlainUrl = null;
		this.outgoingChannelId = null;
		this.outgoingBackend = null;
		this.isFadingOutForEnd = false;
		this.transitionMode = "manual";
		this.needsFadeIn = true;
		this.fadeInDurationMs = MANUAL_ATTACK_FADEIN_MS;
		this.fadeInCurve = "linear";
		this.userIntentPlay = true;
		this.wantsPlay = true;
		this.currentUrls = [];
		this.urlIndex = 0;
		this.ytCandidateIds = [];
		this.ytCandidateIndex = 0;
		this.activeBackend = isNativeAndroidPlatform() ? "native_android" : "html_audio";
		this.state.isPlaying = false;
		this.state.currentTime = 0;
		this.state.usingFallbackSynth = false;
		this.emit();
	}
	startAutoDjTempoMatchGlide(outgoingBpm, incomingBpm, glideDurationMs = AUTO_DJ_MIX_CROSSFADE_MS) {
		if (this.tempoBlendRafId !== null && typeof cancelAnimationFrame !== "undefined") {
			cancelAnimationFrame(this.tempoBlendRafId);
			this.tempoBlendRafId = null;
		}
		const startRate = computeTempoMatchPlaybackRate(outgoingBpm, incomingBpm);
		if (Math.abs(startRate - 1) < .004 || typeof performance === "undefined") {
			this.tempoBlendFactor = 1;
			return;
		}
		this.tempoBlendFactor = startRate;
		this.applyPlaybackRateToElement();
		const startPerf = performance.now();
		const glide = (now) => {
			const progress = Math.min(1, (now - startPerf) / Math.max(500, glideDurationMs));
			const eased = 1 - Math.pow(1 - progress, 2);
			this.tempoBlendFactor = startRate + (1 - startRate) * eased;
			this.applyPlaybackRateToElement();
			if (progress < 1) this.tempoBlendRafId = requestAnimationFrame(glide);
			else {
				this.tempoBlendFactor = 1;
				this.tempoBlendRafId = null;
				this.applyPlaybackRateToElement();
			}
		};
		if (typeof requestAnimationFrame !== "undefined") this.tempoBlendRafId = requestAnimationFrame(glide);
		else this.tempoBlendFactor = 1;
	}
	prepareUiForPendingTrack(track, token, effectOverride) {
		this.ensureAudioContext();
		this.stopAllChannelsWithMicroFade(token);
		this.tempoBlendFactor = 1;
		this.activeTrackBpm = estimateTrackBpm(track);
		if (effectOverride) {
			this.state.effect = effectOverride;
			this.applyEffectGraph();
		}
		this.currentTrackMeta = track;
		this.loadedTrackId = track.id;
		this.cleanupTrackResourcesOnSwitch(track);
		this.syncOfficialDurationFromTrack(track);
		this.userIntentPlay = true;
		this.wantsPlay = true;
		this.startBackgroundKeepAlive();
		this.transitionMode = "manual";
		this.needsFadeIn = true;
		this.fadeInDurationMs = MANUAL_ATTACK_FADEIN_MS;
		this.fadeInCurve = "linear";
		this.state.isPlaying = false;
		this.state.isLoading = true;
		this.state.currentTime = 0;
		this.state.duration = this.officialDurationSec || track.duration || 210;
		this.emit();
	}
	prepareAutoCrossfade(track, token, effectOverride) {
		this.ensureAudioContext();
		this.activePlaybackToken = token;
		this.ytActiveToken = -1;
		this.outgoingTrackBpm = this.activeTrackBpm;
		this.activeTrackBpm = estimateTrackBpm(track);
		if (this.ytStopCleanupTimer !== null) {
			window.clearTimeout(this.ytStopCleanupTimer);
			this.ytStopCleanupTimer = null;
		}
		const preEndFadeAlreadyRunning = this.preEndFadeStarted;
		let preEndOutSlot = null;
		if (this.activeBackend === "html_audio") {
			const curSlot = this.channels[this.activeChannelId];
			if (curSlot && curSlot.el.getAttribute("src") && !curSlot.el.paused) {
				curSlot.activeToken = -1;
				this.outgoingChannelId = this.activeChannelId;
				this.outgoingBackend = "html_audio";
				preEndOutSlot = curSlot;
				this.activeChannelId = this.activeChannelId === "A" ? "B" : "A";
				const nextSlot = this.channels[this.activeChannelId];
				if (nextSlot) this.stopAndResetSlot(nextSlot);
			} else {
				this.outgoingChannelId = null;
				this.outgoingBackend = null;
				if (this.activeChannelId === "PLAIN") this.activeChannelId = "A";
			}
		} else if (this.activeBackend === "youtube_iframe") {
			this.outgoingChannelId = null;
			this.outgoingBackend = "youtube_iframe";
		}
		this.forcePlainUrl = null;
		if (effectOverride) {
			this.state.effect = effectOverride;
			this.applyEffectGraph();
		}
		this.currentTrackMeta = track;
		this.loadedTrackId = track.id;
		this.cleanupTrackResourcesOnSwitch(track);
		const outMixMs = this.state.autoDjMixActive ? AUTO_DJ_MIX_CROSSFADE_MS : AUTO_CROSSFADE_MS;
		const inMixMs = this.state.autoDjMixActive ? AUTO_DJ_MIX_CROSSFADE_MS : AUTO_CROSSFADE_IN_MS;
		if (this.state.autoDjMixActive && this.outgoingTrackBpm) this.startAutoDjTempoMatchGlide(this.outgoingTrackBpm, this.activeTrackBpm, outMixMs);
		else this.tempoBlendFactor = 1;
		if (preEndFadeAlreadyRunning && preEndOutSlot) {
			const capturedOutId = preEndOutSlot.id;
			const outSlotRef = preEndOutSlot;
			this.outgoingChannelId = null;
			window.setTimeout(() => {
				if (this.activePlaybackToken === token && this.activeChannelId !== capturedOutId && outSlotRef.activeToken === -1) this.stopAndResetSlot(outSlotRef);
			}, 1620);
		} else this.fadeOutOutgoing(outMixMs, "exponential");
		this.userIntentPlay = true;
		this.wantsPlay = true;
		this.startBackgroundKeepAlive();
		this.reconnectAttempts = 0;
		this.reconnectInFlight = false;
		this.clearStallWatchdog();
		this.transitionMode = "auto_crossfade";
		this.needsFadeIn = true;
		this.fadeInDurationMs = inMixMs;
		this.fadeInCurve = "linear";
		this.isFadingOutForEnd = false;
		this.resetIntroOutroTrimState();
		this.syncOfficialDurationFromTrack(track);
		this.currentUrls = [];
		this.urlIndex = 0;
		this.ytCandidateIds = [];
		this.ytCandidateIndex = 0;
		this.state.isPlaying = false;
		this.state.isLoading = true;
		this.state.currentTime = 0;
		this.state.duration = this.officialDurationSec || track.duration || 210;
		this.state.usingFallbackSynth = false;
		this.emit();
	}
	prepareNewTrack(track, effectOverride, forcedToken) {
		this.ensureAudioContext();
		const isSameTrackWithActiveSource = this.loadedTrackId === track.id && this.hasActiveSourceForTrack(track.id);
		if (effectOverride) {
			this.state.effect = effectOverride;
			this.applyEffectGraph();
		}
		if (isSameTrackWithActiveSource && typeof forcedToken !== "number") return this.activePlaybackToken;
		const token = typeof forcedToken === "number" ? forcedToken : ++this.activePlaybackToken;
		this.stopAllChannelsImmediate(token);
		this.currentTrackMeta = track;
		this.loadedTrackId = track.id;
		this.cleanupTrackResourcesOnSwitch(track);
		this.syncOfficialDurationFromTrack(track);
		this.userIntentPlay = true;
		this.wantsPlay = true;
		this.startBackgroundKeepAlive();
		this.state.isPlaying = false;
		this.state.isLoading = true;
		this.state.currentTime = 0;
		this.state.duration = this.officialDurationSec || track.duration || 210;
		this.state.usingFallbackSynth = false;
		this.emit();
		return token;
	}
	stopNativeProgressTicker() {
		if (this.nativeProgressTimer !== null && typeof window !== "undefined") {
			window.clearInterval(this.nativeProgressTimer);
			this.nativeProgressTimer = null;
		}
	}
	startNativeProgressTicker() {
		if (typeof window === "undefined") return;
		if (this.nativeProgressTimer !== null) return;
		this.nativeProgressTimer = window.setInterval(() => {
			if (this.activeBackend !== "native_android" || !this.state.isPlaying || this.state.isLoading) {
				this.stopNativeProgressTicker();
				return;
			}
			if (this.nativeLastTickPerfMs <= 0) return;
			const nowPerf = typeof performance !== "undefined" ? performance.now() : Date.now();
			const dtSec = Math.max(0, (nowPerf - this.nativeLastTickPerfMs) / 1e3);
			this.nativeLastTickPerfMs = nowPerf;
			const rate = getPlaybackRateForEffect(this.state.effect) * this.tempoBlendFactor;
			const nextTime = this.state.currentTime + dtSec * rate;
			this.state.currentTime = this.state.duration > 0 ? Math.min(this.state.duration, nextTime) : nextTime;
			this.emitProgress();
		}, 100);
	}
	stopAndClearAllHtml5Audio() {
		this.clearStallWatchdog();
		this.stopYouTubePlayer();
		for (const channelId of [
			"A",
			"B",
			"PLAIN"
		]) {
			const slot = this.channels[channelId];
			if (slot) this.stopAndResetSlot(slot);
		}
	}
	isNativeAndroidBackend() {
		return this.activeBackend === "native_android";
	}
	applyExternalNativeState(playing) {
		if (this.activeBackend !== "native_android") return;
		this.userIntentPlay = playing;
		this.wantsPlay = playing;
		this.state.isLoading = false;
		this.state.isPlaying = playing;
		if (playing) {
			this.startBackgroundKeepAlive();
			this.nativeLastTickPerfMs = typeof performance !== "undefined" ? performance.now() : Date.now();
			this.startNativeProgressTicker();
		} else {
			this.stopBackgroundKeepAlive();
			this.stopNativeProgressTicker();
			this.nativeLastTickPerfMs = 0;
		}
		this.emit();
	}
	async syncFromNativeSnapshot() {
		if (!isNativeAndroidPlatform() || this.activeBackend !== "native_android") return;
		const snap = await getNativeTakeoverSnapshot().catch(() => null);
		if (!snap || !snap.takeoverActive) return;
		const nextPlaying = Boolean(snap.isPlaying);
		const nextLoading = snap.state === "LOADING";
		const nextPos = Math.max(0, (snap.positionMs || 0) / 1e3);
		const nextDur = snap.durationMs > 1e3 ? snap.durationMs / 1e3 : this.officialDurationSec || this.currentTrackMeta?.duration || this.state.duration || 210;
		this.userIntentPlay = nextPlaying;
		this.wantsPlay = nextPlaying;
		this.state.isPlaying = nextPlaying;
		this.state.isLoading = nextLoading;
		this.state.currentTime = nextPos;
		this.state.duration = nextDur;
		if (nextPlaying && !nextLoading) {
			this.nativeLastTickPerfMs = typeof performance !== "undefined" ? performance.now() : Date.now();
			this.startNativeProgressTicker();
		} else {
			this.stopNativeProgressTicker();
			this.nativeLastTickPerfMs = 0;
		}
		this.emit();
		this.emitProgress();
	}
	handleNativePlaybackEvent(event) {
		if (this.activeBackend !== "native_android") return;
		const durSec = event.durationMs > 1e3 ? event.durationMs / 1e3 : this.officialDurationSec || this.currentTrackMeta?.duration || this.state.duration || 210;
		const posSec = Math.max(0, (event.positionMs || 0) / 1e3);
		if (event.streamUrl) this.nativeActiveUrl = event.streamUrl;
		switch (event.state) {
			case "LOADING":
				this.stopNativeProgressTicker();
				this.nativeLastTickPerfMs = 0;
				this.state.isLoading = true;
				this.state.isPlaying = false;
				this.state.currentTime = posSec;
				this.state.duration = durSec;
				this.emit();
				break;
			case "PLAYING": {
				const nextPlaying = typeof event.isPlaying === "boolean" ? event.isPlaying : true;
				const wasPlaying = this.state.isPlaying;
				const wasLoading = this.state.isLoading;
				const prevDur = this.state.duration;
				this.state.isLoading = false;
				this.state.isPlaying = nextPlaying;
				this.userIntentPlay = nextPlaying;
				this.wantsPlay = nextPlaying;
				this.state.currentTime = posSec;
				this.state.duration = durSec;
				if (nextPlaying) {
					this.nativeLastTickPerfMs = typeof performance !== "undefined" ? performance.now() : Date.now();
					this.startNativeProgressTicker();
				} else {
					this.stopNativeProgressTicker();
					this.nativeLastTickPerfMs = 0;
				}
				if (wasPlaying !== nextPlaying || wasLoading || Math.abs(durSec - prevDur) >= .5) this.emit();
				else this.emitProgress();
				break;
			}
			case "PAUSED": {
				const nextPlaying = typeof event.isPlaying === "boolean" ? event.isPlaying : false;
				this.stopNativeProgressTicker();
				this.nativeLastTickPerfMs = 0;
				this.state.isLoading = false;
				this.state.isPlaying = nextPlaying;
				this.userIntentPlay = nextPlaying;
				this.wantsPlay = nextPlaying;
				this.state.currentTime = posSec;
				this.state.duration = durSec;
				this.emit();
				break;
			}
			case "ENDED":
				this.stopNativeProgressTicker();
				this.nativeLastTickPerfMs = 0;
				this.state.isLoading = false;
				this.state.isPlaying = false;
				if (!this.isFadingOutForEnd) {
					this.isFadingOutForEnd = true;
					this.emit();
					this.onEndedCallback?.();
				}
				break;
			case "ERROR": {
				this.stopNativeProgressTicker();
				this.nativeLastTickPerfMs = 0;
				const token = this.activePlaybackToken;
				if (this.reconnectAttempts < 1 && this.backupStreamResolver && this.currentTrackMeta) {
					this.reconnectAttempts += 1;
					const track = this.currentTrackMeta;
					this.backupStreamResolver(track).then((backup) => {
						if (token !== this.activePlaybackToken || !backup?.urls?.length) {
							this.handleNoPlayableStream(token);
							return;
						}
						const freshUrls = backup.urls.filter((u) => /^https?:\/\//i.test(u));
						if (freshUrls.length === 0) {
							this.handleNoPlayableStream(token);
							return;
						}
						this.nativeActiveUrl = freshUrls[0];
						playNativeStream({
							url: freshUrls[0],
							backupUrls: freshUrls.slice(1),
							track,
							positionSec: 0,
							durationSec: this.state.duration,
							playbackSpeed: getPlaybackRateForEffect(this.state.effect),
							volume: this.getMasterVolumeScale()
						}).catch(() => this.handleNoPlayableStream(token));
					});
					return;
				}
				this.handleNoPlayableStream(token);
				break;
			}
		}
	}
	async playTrack(track, effectOverride, expectedToken) {
		if (typeof expectedToken === "number" && expectedToken !== this.activePlaybackToken) return;
		if (typeof expectedToken !== "number" && this.loadedTrackId === track.id && this.hasActiveSourceForTrack(track.id)) {
			if (effectOverride) {
				this.state.effect = effectOverride;
				this.applyEffectGraph();
			}
			if (!this.state.isLoading && !this.state.isPlaying) this.resumeActiveSource();
			return;
		}
		const token = typeof expectedToken === "number" ? expectedToken : this.prepareNewTrack(track, effectOverride);
		if (token !== this.activePlaybackToken) return;
		this.currentTrackMeta = track;
		this.loadedTrackId = track.id;
		this.syncOfficialDurationFromTrack(track);
		this.userIntentPlay = true;
		this.wantsPlay = true;
		this.startBackgroundKeepAlive();
		this.reconnectAttempts = 0;
		this.reconnectInFlight = false;
		this.clearStallWatchdog();
		this.currentUrls = this.buildCandidateUrls(track);
		this.urlIndex = 0;
		this.ytCandidateIds = Array.from(new Set([track.pipedVideoId, ...track.candidateVideoIds || []].filter((v) => Boolean(v))));
		this.ytCandidateIndex = 0;
		if (isNativeAndroidPlatform()) {
			const rawNativeUrls = Array.from(new Set([track.streamUrl, ...track.fallbackUrls || []].filter((u) => Boolean(u) && /^https?:\/\//i.test(u))));
			const nativeUrls = [...rawNativeUrls.filter((u) => !isPreviewAudioUrl$1(u)), ...rawNativeUrls.filter((u) => isPreviewAudioUrl$1(u))];
			if (nativeUrls.length === 0 && this.backupStreamResolver) {
				const backup = await this.backupStreamResolver(track).catch(() => null);
				if (token !== this.activePlaybackToken) return;
				if (backup?.urls?.length) {
					for (const u of backup.urls) if (u && /^https?:\/\//i.test(u) && !nativeUrls.includes(u)) nativeUrls.push(u);
				}
			}
			if (token !== this.activePlaybackToken) return;
			if (nativeUrls.length > 0) {
				this.activeBackend = "native_android";
				this.stopAndClearAllHtml5Audio();
				this.nativeAudioActive = true;
				this.nativeActiveUrl = nativeUrls[0];
				this.nativeLastTickPerfMs = 0;
				this.state.currentTime = 0;
				this.state.duration = this.officialDurationSec || track.duration || 210;
				this.state.isLoading = true;
				this.state.isPlaying = false;
				this.emit();
				try {
					await playNativeStream({
						url: nativeUrls[0],
						backupUrls: nativeUrls.slice(1),
						track,
						positionSec: 0,
						durationSec: this.state.duration,
						playbackSpeed: getPlaybackRateForEffect(this.state.effect) * this.tempoBlendFactor,
						volume: this.getMasterVolumeScale()
					});
				} catch {
					if (token === this.activePlaybackToken) this.handleNoPlayableStream(token);
				}
				return;
			}
		}
		this.ensureAudioContext();
		if (token !== this.activePlaybackToken) return;
		if (!this.getActiveSlot()) return;
		if (this.currentUrls.length > 0) {
			await this.tryLoadUrlAtIndex(0, token);
			return;
		}
		if (this.ytCandidateIds.length > 0) {
			await this.tryYouTubeFallback(0, token);
			return;
		}
		this.handleNoPlayableStream(token);
	}
	resumeActiveSource() {
		this.userIntentPlay = true;
		this.wantsPlay = true;
		this.startBackgroundKeepAlive();
		if (this.activeBackend === "native_android") {
			markUserToggleAction();
			this.stopAndClearAllHtml5Audio();
			this.state.isPlaying = true;
			this.nativeLastTickPerfMs = typeof performance !== "undefined" ? performance.now() : Date.now();
			this.startNativeProgressTicker();
			resumeNativeStream();
			this.emit();
			return;
		}
		if (this.ctx && this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
		if (this.activeBackend === "youtube_iframe" && this.ytPlayer && this.ytPlayerReady) {
			try {
				this.ytPlayer.playVideo();
			} catch {}
			return;
		}
		const slot = this.getActiveSlot();
		if (slot && slot.el.getAttribute("src") && slot.el.paused) slot.el.play().catch(() => {});
	}
	clearStallWatchdog() {
		if (this.stallWatchdogTimer !== null) {
			window.clearTimeout(this.stallWatchdogTimer);
			this.stallWatchdogTimer = null;
		}
	}
	scheduleStallReconnectWatchdog(token, timeAtStall, delayMs = 2500) {
		this.clearStallWatchdog();
		this.stallWatchdogTimer = window.setTimeout(() => {
			this.stallWatchdogTimer = null;
			if (token !== this.activePlaybackToken || !this.wantsPlay && !this.userIntentPlay) return;
			if (this.activeBackend !== "html_audio") return;
			const slot = this.getActiveSlot();
			if (!slot || slot.activeToken !== token) return;
			const curNow = slot.el.currentTime || 0;
			if (Math.abs(curNow - timeAtStall) < .15 || slot.el.readyState < 3) {
				const resumeSec = Math.max(curNow, slot.resumeAtSec || 0, timeAtStall);
				this.reconnectStreamAtPosition(token, resumeSec);
			}
		}, delayMs);
	}
	async reconnectStreamAtPosition(token, resumeSec) {
		if (token !== this.activePlaybackToken || this.reconnectInFlight) return;
		this.reconnectInFlight = true;
		try {
			const currentRawUrl = this.currentUrls[this.urlIndex] || "";
			if (this.isWebProxyOrigin() && currentRawUrl.startsWith("https://") && !currentRawUrl.startsWith("/api/audio-proxy")) {
				const proxiedUrl = `/api/audio-proxy?url=${encodeURIComponent(currentRawUrl)}`;
				const existingProxyIdx = this.currentUrls.indexOf(proxiedUrl, this.urlIndex + 1);
				if (existingProxyIdx >= 0) {
					await this.tryLoadUrlAtIndex(existingProxyIdx, token, resumeSec);
					return;
				}
				this.currentUrls.splice(this.urlIndex + 1, 0, proxiedUrl);
				await this.tryLoadUrlAtIndex(this.urlIndex + 1, token, resumeSec);
				return;
			}
			if (this.urlIndex + 1 < this.currentUrls.length) {
				await this.tryLoadUrlAtIndex(this.urlIndex + 1, token, resumeSec);
				return;
			}
			if (this.backupStreamResolver && this.currentTrackMeta && this.reconnectAttempts < 2) {
				this.reconnectAttempts += 1;
				this.state.isLoading = true;
				this.emit();
				const backup = await this.backupStreamResolver(this.currentTrackMeta).catch(() => null);
				if (token !== this.activePlaybackToken) return;
				if (backup) {
					if (Array.isArray(backup.videoIds)) {
						for (const vid of backup.videoIds) if (vid && !this.ytCandidateIds.includes(vid)) this.ytCandidateIds.push(vid);
					}
					const freshUrls = (backup.urls || []).filter((u) => u && !this.currentUrls.includes(u));
					if (freshUrls.length > 0) {
						const nextIdx = this.currentUrls.length;
						this.currentUrls.push(...freshUrls);
						await this.tryLoadUrlAtIndex(nextIdx, token, resumeSec);
						return;
					}
				}
			}
			if (this.ytCandidateIds.length > 0) {
				await this.tryYouTubeFallback(0, token, resumeSec);
				return;
			}
			this.handleNoPlayableStream(token);
		} finally {
			this.reconnectInFlight = false;
		}
	}
	async tryLoadUrlAtIndex(index, token, resumeAtSec = 0) {
		if (token !== this.activePlaybackToken) return;
		if (index >= this.currentUrls.length) {
			if (this.reconnectAttempts < 2 && this.backupStreamResolver && this.currentTrackMeta) {
				await this.reconnectStreamAtPosition(token, resumeAtSec);
				return;
			}
			if (this.ytCandidateIds.length > 0) await this.tryYouTubeFallback(0, token, resumeAtSec);
			else this.handleNoPlayableStream(token);
			return;
		}
		this.activeBackend = "html_audio";
		this.urlIndex = index;
		const url = this.currentUrls[index];
		if (isPreviewAudioUrl$1(url) || this.forcePlainUrl === url) {
			if (this.activeChannelId !== "PLAIN") {
				const prevSlot = this.channels[this.activeChannelId];
				if (prevSlot && prevSlot.cleanupTimer === null) this.stopAndResetSlot(prevSlot);
			}
			this.activeChannelId = "PLAIN";
		} else if (this.activeChannelId === "PLAIN") {
			const plainSlot = this.channels.PLAIN;
			if (plainSlot) this.stopAndResetSlot(plainSlot);
			this.activeChannelId = "A";
		}
		const slot = this.getActiveSlot();
		if (!slot) return;
		if (token !== this.activePlaybackToken) return;
		try {
			const el = slot.el;
			if (slot.volRafId !== null) {
				cancelAnimationFrame(slot.volRafId);
				slot.volRafId = null;
			}
			if (slot.cleanupTimer !== null) {
				window.clearTimeout(slot.cleanupTimer);
				slot.cleanupTimer = null;
			}
			slot.activeToken = token;
			slot.resumeAtSec = resumeAtSec >= .25 ? resumeAtSec : 0;
			el.muted = false;
			if (slot.loadedStreamUrl !== url || el.getAttribute("src") !== url) {
				this.internalSrcSwapCount += 1;
				try {
					el.pause();
					el.preload = "auto";
					if (slot.id === "PLAIN") el.removeAttribute("crossorigin");
					else el.crossOrigin = "anonymous";
					slot.awaitingMetadataIntroCheck = true;
					if (url.startsWith("blob:")) this.ownedBlobUrls.add(url);
					el.src = url;
					slot.loadedStreamUrl = url;
				} finally {
					this.internalSrcSwapCount = Math.max(0, this.internalSrcSwapCount - 1);
				}
			} else if (el.readyState >= 1) {
				if (slot.resumeAtSec >= .25 && Number.isFinite(el.duration) && el.duration > slot.resumeAtSec + .4) el.currentTime = slot.resumeAtSec;
				else this.tryApplyLrcIntroSkipForActiveTrack();
				slot.awaitingMetadataIntroCheck = false;
			}
			this.applyPlaybackRateToSlot(slot);
			const targetMaster = this.getMasterVolumeScale();
			if (this.needsFadeIn) {
				slot.currentGain = 0;
				el.volume = targetMaster > 0 && this.ctx && slot.gainNode ? targetMaster : 0;
				if (this.ctx && slot.gainNode) {
					const now = this.ctx.currentTime;
					slot.gainNode.gain.cancelScheduledValues(now);
					slot.gainNode.gain.setValueAtTime(this.fadeInCurve === "exponential" ? 1e-4 : 0, now);
				}
			} else {
				slot.currentGain = targetMaster;
				el.volume = targetMaster;
				if (this.ctx && slot.gainNode) {
					const now = this.ctx.currentTime;
					slot.gainNode.gain.cancelScheduledValues(now);
					slot.gainNode.gain.setValueAtTime(targetMaster, now);
				}
			}
			if (this.ctx && this.masterGain) {
				const now = this.ctx.currentTime;
				this.masterGain.gain.cancelScheduledValues(now);
				this.masterGain.gain.setValueAtTime(this.getEffectiveBaseMasterGain() * targetMaster, now);
			}
			if (token !== this.activePlaybackToken) {
				this.stopAndResetSlot(slot);
				return;
			}
			if (el.readyState < 1 && slot.awaitingMetadataIntroCheck) await new Promise((resolve) => {
				let settled = false;
				const done = () => {
					if (settled) return;
					settled = true;
					el.removeEventListener("loadedmetadata", done);
					el.removeEventListener("error", done);
					window.clearTimeout(timer);
					resolve();
				};
				const timer = window.setTimeout(done, 550);
				el.addEventListener("loadedmetadata", done, { once: true });
				el.addEventListener("error", done, { once: true });
			});
			slot.awaitingMetadataIntroCheck = false;
			if (token !== this.activePlaybackToken) {
				this.stopAndResetSlot(slot);
				return;
			}
			if (el.readyState >= 1) {
				if (slot.resumeAtSec >= .25 && Number.isFinite(el.duration) && el.duration > slot.resumeAtSec + .4) try {
					el.currentTime = slot.resumeAtSec;
					this.state.currentTime = slot.resumeAtSec;
				} catch {}
				else this.tryApplyLrcIntroSkipForActiveTrack();
			}
			if (el.readyState >= 3) {
				await el.play();
				if (token !== this.activePlaybackToken) {
					this.stopAndResetSlot(slot);
					return;
				}
				this.state.isPlaying = true;
				this.state.isLoading = false;
				this.emit();
			} else {
				this.state.isLoading = true;
				this.scheduleStallReconnectWatchdog(token, slot.resumeAtSec, 3e3);
				this.emit();
			}
		} catch (err) {
			if (token !== this.activePlaybackToken) return;
			if (err instanceof DOMException && err.name === "AbortError" && !slot.el.error) {
				this.state.isLoading = true;
				this.scheduleStallReconnectWatchdog(token, slot.resumeAtSec, 3e3);
				this.emit();
				return;
			}
			if (err instanceof DOMException && err.name === "NotAllowedError") {
				this.state.isLoading = false;
				this.state.isPlaying = false;
				this.emit();
				this.emitPlaybackError("Ketuk tombol Putar untuk memulai pemutaran audio.");
				return;
			}
			await this.tryLoadUrlAtIndex(index + 1, token, resumeAtSec);
		}
	}
	handleStreamError(token, resumeAtSec = 0) {
		if (this.activeBackend !== "html_audio" || token !== this.activePlaybackToken) return;
		const failedUrl = this.currentUrls[this.urlIndex] || "";
		if (this.activeChannelId !== "PLAIN" && failedUrl && failedUrl.startsWith("http") && this.forcePlainUrl !== failedUrl) {
			this.forcePlainUrl = failedUrl;
			this.tryLoadUrlAtIndex(this.urlIndex, token, resumeAtSec);
			return;
		}
		this.forcePlainUrl = null;
		if (this.urlIndex + 1 < this.currentUrls.length) this.tryLoadUrlAtIndex(this.urlIndex + 1, token, resumeAtSec);
		else if (this.backupStreamResolver && this.currentTrackMeta && this.reconnectAttempts < 2) this.reconnectStreamAtPosition(token, resumeAtSec);
		else if (this.ytCandidateIds.length > 0) this.tryYouTubeFallback(0, token, resumeAtSec);
		else if (this.state.isLoading || this.state.isPlaying) this.handleNoPlayableStream(token);
	}
	handleNoPlayableStream(token) {
		if (token !== this.activePlaybackToken) return;
		this.userIntentPlay = false;
		this.wantsPlay = false;
		this.forcePlainUrl = null;
		this.stopBackgroundKeepAlive();
		this.stopNativeProgressTicker();
		this.nativeAudioActive = false;
		this.nativeActiveUrl = "";
		this.nativeLastTickPerfMs = 0;
		this.fadeOutOutgoing(300);
		this.stopYouTubePlayer();
		const slot = this.getActiveSlot();
		if (slot) {
			slot.activeToken = -1;
			slot.loadedStreamUrl = null;
		}
		this.state.usingFallbackSynth = false;
		this.state.isLoading = false;
		this.state.isPlaying = false;
		this.emit();
		this.emitPlaybackError("Gagal memuat stream audio. Periksa koneksi internet atau pilih lagu lain.");
	}
	togglePlayPause() {
		if (this.state.isLoading) return;
		if (this.activeBackend === "native_android") {
			markUserToggleAction();
			this.stopAndClearAllHtml5Audio();
			if (this.state.isPlaying) {
				this.userIntentPlay = false;
				this.wantsPlay = false;
				this.stopBackgroundKeepAlive();
				this.stopNativeProgressTicker();
				this.state.isPlaying = false;
				pauseNativeStream();
				this.emit();
			} else {
				this.userIntentPlay = true;
				this.wantsPlay = true;
				this.startBackgroundKeepAlive();
				this.state.isPlaying = true;
				this.nativeLastTickPerfMs = typeof performance !== "undefined" ? performance.now() : Date.now();
				this.startNativeProgressTicker();
				resumeNativeStream();
				this.emit();
			}
			return;
		}
		this.ensureAudioContext();
		if (this.activeBackend === "youtube_iframe" && this.ytPlayer && this.ytPlayerReady) {
			try {
				if (this.ytPlayer.getPlayerState() === (window.YT?.PlayerState?.PLAYING ?? 1) || this.state.isPlaying) {
					this.userIntentPlay = false;
					this.wantsPlay = false;
					this.stopBackgroundKeepAlive();
					this.ytPlayer.pauseVideo();
				} else {
					this.userIntentPlay = true;
					this.wantsPlay = true;
					this.startBackgroundKeepAlive();
					this.ytPlayer.playVideo();
				}
			} catch {}
			return;
		}
		const slot = this.getActiveSlot();
		if (!slot || !slot.el.getAttribute("src")) return;
		if (slot.el.paused) {
			this.userIntentPlay = true;
			this.wantsPlay = true;
			this.startBackgroundKeepAlive();
			if (this.ctx && (this.ctx.state === "suspended" || this.ctx.state === "interrupted")) this.ctx.resume().catch(() => {});
			if (slot.el.readyState >= 3) slot.el.play().catch(() => {
				this.emitPlaybackError("Gagal memutar audio di perangkat. Ketuk Putar untuk mencoba lagi.");
			});
			else {
				this.state.isLoading = true;
				this.emit();
				slot.el.play().catch(() => {});
			}
		} else {
			this.userIntentPlay = false;
			this.wantsPlay = false;
			this.stopBackgroundKeepAlive();
			this.fadeOutOutgoing(200);
			slot.el.pause();
		}
	}
	seekTo(seconds) {
		const clamped = Math.max(0, Math.min(seconds, this.state.duration || 0));
		this.userSeekedManually = true;
		this.outroSilenceMs = 0;
		this.preEndFadeStarted = false;
		this.isFadingOutForEnd = false;
		if (this.activeBackend === "native_android") {
			this.state.currentTime = clamped;
			this.nativeLastTickPerfMs = typeof performance !== "undefined" ? performance.now() : Date.now();
			seekNativeStream(clamped);
			this.emitProgress();
			return;
		}
		if (this.activeBackend === "youtube_iframe" && this.ytPlayer && this.ytPlayerReady) {
			try {
				this.ytPlayer.seekTo(clamped, true);
				this.state.currentTime = clamped;
				this.emitProgress();
			} catch {}
			return;
		}
		const slot = this.getActiveSlot();
		if (!slot || !slot.el.getAttribute("src")) return;
		if (slot.volRafId !== null) {
			cancelAnimationFrame(slot.volRafId);
			slot.volRafId = null;
		}
		if (slot.cleanupTimer !== null) {
			window.clearTimeout(slot.cleanupTimer);
			slot.cleanupTimer = null;
		}
		this.enforceSlotVolumeLock(slot);
		try {
			slot.el.currentTime = clamped;
			this.state.currentTime = clamped;
			this.emitProgress();
		} catch {}
	}
	pausePlayback() {
		this.userIntentPlay = false;
		this.wantsPlay = false;
		this.stopBackgroundKeepAlive();
		if (this.activeBackend === "native_android") {
			markUserToggleAction();
			this.stopAndClearAllHtml5Audio();
			this.stopNativeProgressTicker();
			this.nativeLastTickPerfMs = 0;
			pauseNativeStream();
			this.state.isPlaying = false;
			this.emit();
			return;
		}
		if (this.activeBackend === "youtube_iframe" && this.ytPlayer && this.ytPlayerReady) try {
			this.ytPlayer.pauseVideo();
		} catch {}
		const slot = this.getActiveSlot();
		if (slot && !slot.el.paused) try {
			slot.el.pause();
		} catch {}
		this.state.isPlaying = false;
		this.emit();
	}
	restartCurrentTrack() {
		this.isFadingOutForEnd = false;
		this.preEndFadeStarted = false;
		this.outroSilenceMs = 0;
		this.userSeekedManually = false;
		this.smartHookHandledForTrack = false;
		this.seekTo(0);
		if (this.state.smartHookActive) this.tryApplySmartHookForActiveTrack();
		this.resumeActiveSource();
		this.startTrimAndOutroMonitor();
	}
	setMasterVolume(volume) {
		const clamped = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : DEFAULT_MASTER_VOLUME$1));
		this.userMasterVolume = clamped;
		this.state.masterVolume = clamped;
		try {
			if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_VOLUME_KEY$1, String(clamped));
		} catch {}
		this.syncMasterOutputVolume();
		this.emit();
	}
	lockMasterVolume(volume) {
		if (typeof volume === "number" && Number.isFinite(volume)) {
			const clamped = Math.max(0, Math.min(1, volume));
			if (clamped !== this.userMasterVolume) {
				this.userMasterVolume = clamped;
				this.state.masterVolume = clamped;
				try {
					if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_VOLUME_KEY$1, String(clamped));
				} catch {}
			}
		}
		this.syncMasterOutputVolume();
	}
	setSleepFadeFactor(factor) {
		const clamped = Math.max(0, Math.min(1, Number.isFinite(factor) ? factor : 1));
		this.sleepFadeFactor = clamped;
		this.syncMasterOutputVolume();
	}
	setNightComfortMode(enabled) {
		this.ensureAudioContext();
		this.state.nightComfortActive = enabled;
		try {
			if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_NIGHT_COMFORT_KEY, String(enabled));
		} catch {}
		this.applyEffectGraph();
		this.emit();
	}
	setAutoSkipIntroOutroEnabled(enabled) {
		this.state.autoSkipIntroOutro = enabled;
		try {
			if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_AUTO_SKIP_KEY, String(enabled));
		} catch {}
		this.emit();
	}
	setAutoDjMixEnabled(enabled) {
		this.state.autoDjMixActive = enabled;
		if (!enabled) {
			this.tempoBlendFactor = 1;
			this.applyPlaybackRateToElement();
		}
		this.emit();
	}
	setSmartHookEnabled(enabled) {
		this.state.smartHookActive = enabled;
		this.smartHookHandledForTrack = false;
		if (enabled) {
			this.userSeekedManually = false;
			this.tryApplySmartHookForActiveTrack();
			this.startTrimAndOutroMonitor();
		} else {
			this.smartHookStartTime = null;
			this.smartHookEndTime = null;
			this.state.smartHookRemainingSec = null;
		}
		this.emit();
	}
	setEffect(effect) {
		this.state.effect = effect;
		this.applyEffectGraph();
		this.emit();
	}
	applyEffectiveDeviceStatus(effectiveConnected, label) {
		const wasEightDActive = this.state.deviceStatus.eightDActive;
		const shouldAutoDisable = !effectiveConnected && wasEightDActive;
		const nextEightDActive = effectiveConnected ? wasEightDActive : false;
		if (shouldAutoDisable) {
			try {
				localStorage.setItem(STORAGE_8D_KEY, "false");
			} catch {}
			this.crossfadeSpatialBypass(false, EIGHT_D_BYPASS_FADE_SEC);
		}
		this.state.deviceStatus = {
			twsConnected: effectiveConnected,
			deviceLabel: label,
			eightDActive: nextEightDActive
		};
		this.update8DLoop();
		this.emit();
		if (shouldAutoDisable) {
			const msg = "TWS terputus · Mode 8D dinonaktifkan";
			this.eightDAutoDisableListeners.forEach((cb) => cb(msg));
		}
	}
	syncDetectedAudioDevice(detected) {
		if (detected.isHeadsetConnected !== this.hardwareTwsConnected) {
			this.hardwareTwsConnected = detected.isHeadsetConnected;
			this.manualTwsOverride = null;
		}
		this.hardwareDeviceLabel = detected.deviceLabel;
		const effectiveConnected = this.manualTwsOverride !== null ? this.manualTwsOverride : detected.isHeadsetConnected;
		const label = effectiveConnected ? detected.isHeadsetConnected ? detected.deviceLabel : "TWS Bluetooth" : "Speaker Perangkat";
		if (this.state.deviceStatus.twsConnected === effectiveConnected && this.state.deviceStatus.deviceLabel === label && (!this.state.deviceStatus.eightDActive || effectiveConnected)) return;
		this.applyEffectiveDeviceStatus(effectiveConnected, label);
	}
	ensureBackgroundAudioKeepAlive() {
		if (!this.wantsPlay || this.isFadingOutForEnd) return;
		if (this.activeBackend === "native_android") return;
		if (this.ctx) {
			const ctxState = this.ctx.state;
			if (ctxState === "suspended" || ctxState === "interrupted") this.ctx.resume().catch(() => {});
		}
		let currentTimeSec = this.state.currentTime;
		let durationSec = this.state.duration;
		if (this.activeBackend === "html_audio") {
			const slot = this.channels[this.activeChannelId];
			if (slot && slot.activeToken === this.activePlaybackToken && Boolean(slot.el.getAttribute("src"))) {
				if (this.userIntentPlay && this.wantsPlay && slot.el.paused && !slot.el.ended && !slot.awaitingMetadataIntroCheck && slot.el.readyState >= 3) slot.el.play().catch(() => {});
				if (Number.isFinite(slot.el.currentTime) && slot.el.currentTime >= 0) {
					currentTimeSec = slot.el.currentTime;
					this.state.currentTime = currentTimeSec;
				}
				if (Number.isFinite(slot.el.duration) && slot.el.duration > 0) {
					durationSec = this.getEffectiveTrackDuration(slot.el.duration);
					this.state.duration = durationSec;
				}
			}
		} else if (this.activeBackend === "youtube_iframe" && this.ytPlayer && this.ytPlayerReady) try {
			const PAUSED = window.YT?.PlayerState?.PAUSED ?? 2;
			if (this.ytPlayer.getPlayerState() === PAUSED) this.ytPlayer.playVideo();
			const t = this.ytPlayer.getCurrentTime();
			if (Number.isFinite(t) && t >= 0) currentTimeSec = t;
		} catch {}
		if (this.currentTrackMeta) {
			const rate = getPlaybackRateForEffect(this.state.effect);
			reinforceActiveMediaSession(this.currentTrackMeta, true, durationSec > 0 ? durationSec : this.currentTrackMeta.duration || 0, currentTimeSec, void 0, rate);
		}
	}
	startBackgroundKeepAlive() {
		if (typeof window === "undefined") return;
		if (this.keepAliveTimer !== null) return;
		this.keepAliveTimer = window.setInterval(() => {
			if (!this.wantsPlay) {
				this.stopBackgroundKeepAlive();
				return;
			}
			this.ensureBackgroundAudioKeepAlive();
		}, BACKGROUND_KEEP_ALIVE_INTERVAL_MS);
	}
	stopBackgroundKeepAlive() {
		if (this.keepAliveTimer !== null && typeof window !== "undefined") {
			window.clearInterval(this.keepAliveTimer);
			this.keepAliveTimer = null;
		}
	}
	setupBackgroundKeepAliveListeners() {
		const keepAliveHandler = () => {
			if (this.wantsPlay && !this.isFadingOutForEnd) this.ensureBackgroundAudioKeepAlive();
		};
		document.addEventListener("visibilitychange", keepAliveHandler);
		window.addEventListener("blur", keepAliveHandler);
		window.addEventListener("focus", keepAliveHandler);
		window.addEventListener("pageshow", keepAliveHandler);
	}
	setupDeviceDetection() {
		const checkDevices = async () => {
			try {
				if (!navigator.mediaDevices?.enumerateDevices) return;
				const detected = detectAudioOutputFromDevices(await navigator.mediaDevices.enumerateDevices());
				this.syncDetectedAudioDevice(detected);
			} catch {}
		};
		checkDevices();
		navigator.mediaDevices?.addEventListener?.("devicechange", checkDevices);
		window.addEventListener("focus", () => {
			checkDevices();
		});
		document.addEventListener("visibilitychange", () => {
			if (document.visibilityState === "visible") checkDevices();
		});
	}
	setEightDEnabled(enabled) {
		if (enabled && !this.state.deviceStatus.twsConnected) {
			if (this.state.deviceStatus.eightDActive) this.applyEffectiveDeviceStatus(false, this.state.deviceStatus.deviceLabel);
			return false;
		}
		this.ensureAudioContext();
		try {
			localStorage.setItem(STORAGE_8D_KEY, String(enabled));
		} catch {}
		this.state.deviceStatus = {
			...this.state.deviceStatus,
			eightDActive: enabled
		};
		this.crossfadeSpatialBypass(enabled, EIGHT_D_BYPASS_FADE_SEC);
		this.update8DLoop();
		this.emit();
		return true;
	}
	toggleEightD() {
		if (!this.state.deviceStatus.twsConnected) {
			if (this.state.deviceStatus.eightDActive) this.setEightDEnabled(false);
			return {
				toggled: false,
				active: false,
				blockedByNoTws: true
			};
		}
		const next = !this.state.deviceStatus.eightDActive;
		const ok = this.setEightDEnabled(next);
		return {
			toggled: ok,
			active: this.state.deviceStatus.eightDActive,
			blockedByNoTws: !ok
		};
	}
	simulateTwsConnection(connected) {
		this.manualTwsOverride = connected;
		const label = connected ? this.hardwareTwsConnected ? this.hardwareDeviceLabel : "TWS Bluetooth" : "Speaker Perangkat";
		this.applyEffectiveDeviceStatus(connected, label);
	}
};
var soundclubEngine = new SoundclubAudioEngine();
// src/hooks/useAudioOutputDevice.ts
var DEFAULT_OUTPUT_STATE = {
	isHeadsetConnected: false,
	deviceLabel: "Speaker Perangkat",
	outputCount: 0,
	hasHiddenLabels: true
};
function useAudioOutputDevice() {
	const [deviceState, setDeviceState] = (0, import_react.useState)(DEFAULT_OUTPUT_STATE);
	const refreshDevices = (0, import_react.useCallback)(async () => {
		if (typeof navigator === "undefined" || !navigator.mediaDevices?.enumerateDevices) return;
		try {
			const detected = detectAudioOutputFromDevices(await navigator.mediaDevices.enumerateDevices());
			setDeviceState((prev) => {
				if (prev.isHeadsetConnected === detected.isHeadsetConnected && prev.deviceLabel === detected.deviceLabel && prev.outputCount === detected.outputCount && prev.hasHiddenLabels === detected.hasHiddenLabels) return prev;
				return detected;
			});
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		refreshDevices();
		const mediaDevices = typeof navigator !== "undefined" ? navigator.mediaDevices : void 0;
		const handleDeviceChange = () => {
			refreshDevices();
		};
		const handleFocus = () => {
			refreshDevices();
		};
		const handleVisibility = () => {
			if (document.visibilityState === "visible") refreshDevices();
		};
		mediaDevices?.addEventListener?.("devicechange", handleDeviceChange);
		window.addEventListener("focus", handleFocus);
		document.addEventListener("visibilitychange", handleVisibility);
		return () => {
			mediaDevices?.removeEventListener?.("devicechange", handleDeviceChange);
			window.removeEventListener("focus", handleFocus);
			document.removeEventListener("visibilitychange", handleVisibility);
		};
	}, [refreshDevices]);
	return {
		...deviceState,
		refreshDevices
	};
}
// src/utils/trackMatching.ts
var TITLE_STOP_WORDS = /* @__PURE__ */ new Set([
	"ft",
	"feat",
	"featuring",
	"official",
	"audio",
	"video",
	"lyric",
	"lyrics",
	"mv",
	"music",
	"hd",
	"hq"
]);
var VERSION_MODIFIER_KEYWORDS = [
	"cover",
	"karaoke",
	"instrumental",
	"koplo",
	"jandhut",
	"dangdut",
	"remix",
	"rmx",
	"mashup",
	"parody",
	"reaction",
	"tutorial",
	"chord",
	"piano",
	"violin",
	"acoustic",
	"akustik",
	"sped",
	"spedup",
	"slowed",
	"reverb",
	"nightcore",
	"8d",
	"bass",
	"dj",
	"edit",
	"bootleg",
	"live",
	"version",
	"versi"
];
var GENERIC_ARTIST_NAMES = /* @__PURE__ */ new Set([
	"artis tidak diketahui",
	"unknown artist",
	"youtube music",
	"various artists",
	""
]);
function normalizeMatchText(input) {
	return input.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}
function stripParentheticals(input) {
	return input.replace(/\(.*?\)|\[.*?\]/g, " ").replace(/\s+/g, " ").trim() || input;
}
function tokenizeWords(input) {
	const norm = normalizeMatchText(input);
	return norm ? norm.split(" ").filter(Boolean) : [];
}
function extractCoreTitleTokens(title) {
	const rawWords = tokenizeWords(stripParentheticals(title));
	const significant = rawWords.filter((w) => !TITLE_STOP_WORDS.has(w) && (w.length >= 2 || rawWords.length <= 2));
	if (significant.length > 0) return significant;
	return tokenizeWords(title).filter((w) => !TITLE_STOP_WORDS.has(w));
}
var ARTIST_DESCRIPTOR_WORDS = /* @__PURE__ */ new Set([
	"remix",
	"official",
	"topic",
	"vevo"
]);
function extractArtistGroups(artist) {
	const normRaw = artist.trim();
	if (!normRaw || GENERIC_ARTIST_NAMES.has(normRaw.toLowerCase())) return [];
	return normRaw.split(/,|&|\/|\bfeat\.?\b|\bft\.?\b|\bfeaturing\b|\bx\b/gi).map((p) => {
		const tokens = tokenizeWords(p);
		const filtered = tokens.filter((t) => !ARTIST_DESCRIPTOR_WORDS.has(t));
		return filtered.length > 0 ? filtered : tokens;
	}).filter((tokens) => tokens.length > 0);
}
function scoreStrictTrackMatch(expectedTitle, expectedArtist, candTitle, candArtist) {
	const expTitleClean = expectedTitle.trim();
	const candTitleClean = candTitle.trim();
	if (!expTitleClean || !candTitleClean) return -1;
	const expTitleTokens = extractCoreTitleTokens(expTitleClean);
	if (expTitleTokens.length === 0) return -1;
	const candTitleBaseTokens = tokenizeWords(stripParentheticals(candTitleClean));
	const candTitleAllTokens = tokenizeWords(candTitleClean);
	const candTitleSet = new Set(candTitleAllTokens);
	const candTitleJoined = candTitleAllTokens.join("");
	let titleHits = 0;
	for (const token of expTitleTokens) if (candTitleSet.has(token) || token.length >= 4 && candTitleJoined.includes(token)) titleHits++;
	const requiredHits = expTitleTokens.length <= 3 ? expTitleTokens.length : Math.ceil(expTitleTokens.length * .8);
	if (titleHits < requiredHits) return -1;
	const expectedModifierSet = /* @__PURE__ */ new Set([...tokenizeWords(expectedTitle), ...tokenizeWords(expectedArtist)]);
	const candModifierTokens = [...candTitleAllTokens, ...tokenizeWords(candArtist)];
	const isExpectedRemixOrDj = expectedModifierSet.has("remix") || expectedModifierSet.has("dj");
	for (const kw of VERSION_MODIFIER_KEYWORDS) {
		if (isExpectedRemixOrDj && (kw === "bass" || kw === "edit" || kw === "dj" || kw === "remix")) continue;
		if (!expectedModifierSet.has(kw) && candModifierTokens.includes(kw)) return -1;
	}
	const artistGroups = extractArtistGroups(expectedArtist);
	const candArtistTokens = tokenizeWords(candArtist);
	const candArtistSet = new Set(candArtistTokens);
	const candArtistJoined = candArtistTokens.join("");
	const combinedSet = /* @__PURE__ */ new Set([...candArtistTokens, ...candTitleAllTokens]);
	const combinedJoined = `${candArtistJoined}${candTitleJoined}`;
	let matchedArtistInField = false;
	let matchedArtistAnywhere = false;
	if (artistGroups.length === 0) matchedArtistAnywhere = true;
	else for (const group of artistGroups) {
		const groupJoined = group.join("");
		if (group.every((tok) => candArtistSet.has(tok)) || groupJoined.length >= 4 && candArtistJoined.includes(groupJoined)) {
			matchedArtistInField = true;
			matchedArtistAnywhere = true;
			break;
		}
		if (group.every((tok) => combinedSet.has(tok)) || groupJoined.length >= 4 && combinedJoined.includes(groupJoined)) matchedArtistAnywhere = true;
	}
	if (!matchedArtistAnywhere) return -1;
	let score = 50;
	score += Math.round(titleHits / expTitleTokens.length * 30);
	const expNormBase = normalizeMatchText(stripParentheticals(expTitleClean));
	const candNormBase = normalizeMatchText(stripParentheticals(candTitleClean));
	if (expNormBase === candNormBase) score += 40;
	else if (candNormBase.startsWith(expNormBase)) score += 20;
	if (matchedArtistInField) score += 25;
	else score += 10;
	const extraWords = Math.max(0, candTitleBaseTokens.length - expTitleTokens.length);
	score -= Math.min(20, extraWords * 3);
	return Math.max(1, score);
}
var COMPILATION_OR_MULTI_SONG_PATTERNS = [
	{
		re: /\bfull\s*album\b/i,
		keyRe: /\bfull\s*album\b/i
	},
	{
		re: /\bcompilation\b/i,
		keyRe: /\bcompilation\b/i
	},
	{
		re: /\bkompilasi\b/i,
		keyRe: /\bkompilasi\b/i
	},
	{
		re: /\bplaylist\b/i,
		keyRe: /\bplaylist\b/i
	},
	{
		re: /\b(?:part|pt\.?)\s*[2-9]\b/i,
		keyRe: /\b(?:part|pt\.?)\s*[2-9]\b/i
	},
	{
		re: /\bmedley\b/i,
		keyRe: /\bmedley\b/i
	},
	{
		re: /\bmash\s*up\b/i,
		keyRe: /\bmash\s*up\b/i
	},
	{
		re: /\bnon[\s-]?stop\b/i,
		keyRe: /\bnon[\s-]?stop\b/i
	},
	{
		re: /\bkumpulan\s+lagu\b/i,
		keyRe: /\bkumpulan\s+lagu\b/i
	},
	{
		re: /\blagu\s+terbaik\b/i,
		keyRe: /\blagu\s+terbaik\b/i
	},
	{
		re: /\bmixtape\b/i,
		keyRe: /\bmixtape\b/i
	},
	{
		re: /\balbum\s+mix\b/i,
		keyRe: /\balbum\s+mix\b/i
	},
	{
		re: /\bfull\s+tracklist\b/i,
		keyRe: /\bfull\s+tracklist\b/i
	},
	{
		re: /\b[1-9]\s*(?:hours?|jam)\b/i,
		keyRe: /\b[1-9]\s*(?:hours?|jam)\b/i
	}
];
function isCompilationOrMultiSongCandidate(expectedTitle, expectedArtist, candTitle, candUploader = "") {
	const expectedCombined = `${expectedTitle} ${expectedArtist}`.toLowerCase();
	const candCombined = `${candTitle} ${candUploader}`.toLowerCase();
	for (const { re, keyRe } of COMPILATION_OR_MULTI_SONG_PATTERNS) if (re.test(candCombined) && !keyRe.test(expectedCombined)) return true;
	const candBase = stripParentheticals(candTitle).trim();
	const expTitleHasPlus = /\+/.test(expectedTitle) || /\+/.test(expectedArtist);
	if (/\s+\+\s+/.test(candBase) && !expTitleHasPlus) return true;
	const expHasSlash = /\//.test(expectedTitle) || /\//.test(expectedArtist);
	if (/\s+\/\s+/.test(candBase) && !expHasSlash) return true;
	if (/\s+&\s+/.test(candBase) && !expectedTitle.includes("&")) {
		const dashMatch = candBase.match(/^(.+?)\s+[-–—]\s+(.+)$/);
		if (dashMatch) {
			const lhs = dashMatch[1].trim();
			const rhs = dashMatch[2].trim();
			const rhsTokens = tokenizeWords(rhs);
			const expTitleTokens = extractCoreTitleTokens(expectedTitle);
			const rhsLooksLikeSongTitle = expTitleTokens.length > 0 && expTitleTokens.some((tok) => rhsTokens.includes(tok));
			const lhsHasAmp = /\s+&\s+/.test(lhs);
			const rhsHasAmp = /\s+&\s+/.test(rhs);
			if (rhsLooksLikeSongTitle) {
				if (rhsHasAmp) return true;
				if (lhsHasAmp && !/(&|,|\bfeat\.?\b|\bft\.?\b|\bfeaturing\b|\band\b|\/|\bx\b)/i.test(expectedArtist)) return true;
			} else return true;
		} else return true;
	}
	return false;
}
function isExcludedNonStudioStreamCandidate(expectedTitle, expectedArtist, candTitle, candUploader) {
	if (isCompilationOrMultiSongCandidate(expectedTitle, expectedArtist, candTitle, candUploader)) return true;
	const expectedCombined = `${expectedTitle} ${expectedArtist}`.toLowerCase();
	const candLower = candTitle.toLowerCase();
	const candCombined = `${candLower} ${candUploader.toLowerCase()}`;
	const requestedVideo = /\b(music video|official video|official music video|video klip|mv|short film|teaser)\b/i.test(expectedCombined) || /\bm\s*\/\s*v\b/i.test(expectedCombined);
	const requestedLive = /\blive\b/i.test(expectedCombined);
	const requestedRemix = /\b(remix|dj|rmx)\b/i.test(expectedCombined);
	const requestedCover = /\bcover\b/i.test(expectedCombined);
	if (!requestedVideo && (candLower.includes("official music video") || candLower.includes("music video") || candLower.includes("official video") || candLower.includes("video klip") || candLower.includes("short film") || /\bmv\b/i.test(candTitle) || /\bm\s*\/\s*v\b/i.test(candTitle) || /\bteaser\b/i.test(candCombined))) return true;
	if (!requestedLive && /\blive\b/i.test(candCombined)) return true;
	if (!requestedRemix && /\b(remix|rmx)\b/i.test(candCombined)) return true;
	if (!requestedCover && /\bcover\b/i.test(candCombined)) return true;
	return false;
}
function buildStudioStreamSearchQueries(title, artist) {
	const cleanTitle = stripParentheticals(title) || title.trim();
	const primaryArtist = artist.split(/,|&|\/|\bfeat\.?\b|\bft\.?\b|\bfeaturing\b|\bx\b/i)[0].trim();
	const queries = [];
	if (primaryArtist && cleanTitle) {
		queries.push(`${primaryArtist} - ${cleanTitle} Topic`);
		queries.push(`${cleanTitle} ${primaryArtist} Official Audio`);
		queries.push(`${primaryArtist} - ${cleanTitle} Official Audio`);
		queries.push(`${primaryArtist} - ${cleanTitle}`);
	} else if (cleanTitle) {
		queries.push(`${cleanTitle} Official Audio`);
		queries.push(cleanTitle);
	}
	return Array.from(new Set(queries.map((q) => q.trim()).filter(Boolean)));
}
function scoreAudioSourceAffinity(candTitle, candUploader, expectedTitle = "") {
	const lowerTitle = candTitle.toLowerCase();
	const lowerUploader = candUploader.toLowerCase();
	const expectedRequestedVideo = /\b(music video|official video|official music video|video klip|mv|short film|teaser)\b/i.test(expectedTitle) || /\bm\s*\/\s*v\b/i.test(expectedTitle);
	let delta = 0;
	if (/\s*-\s*topic\b/i.test(lowerUploader) || lowerUploader.endsWith("- topic")) delta += 65;
	else if (lowerUploader.includes("topic")) delta += 50;
	if (lowerTitle.includes("official audio")) delta += 52;
	else if (lowerTitle.includes("official lyric") || lowerTitle.includes("lyric video") || lowerTitle.includes("lyrics") || lowerTitle.includes("lirik") || /\(audio\)|\[audio\]/i.test(candTitle)) delta += 22;
	if (!expectedRequestedVideo && (lowerTitle.includes("official music video") || lowerTitle.includes("music video") || lowerTitle.includes("official video") || lowerTitle.includes("video klip") || lowerTitle.includes("short film") || /\bmv\b/i.test(candTitle) || /\bm\s*\/\s*v\b/i.test(candTitle) || /\bteaser\b/i.test(lowerTitle))) delta -= 120;
	return delta;
}
function isStrictVerifiedStreamDuration(streamDuration, officialDuration, maxToleranceSec = 4) {
	if (!Number.isFinite(officialDuration) || officialDuration <= 20) return Number.isFinite(streamDuration) && streamDuration > 20;
	if (!Number.isFinite(streamDuration) || streamDuration <= 20) return false;
	const ceiling = Math.min(maxToleranceSec, 4);
	return Math.abs(streamDuration - officialDuration) <= ceiling;
}
function selectStudioAudioCandidates(rawItems, expectedTitle, expectedArtist, expectedDuration = 0, maxDurationDiffSec = 1.5) {
	const effectiveMaxDiff = Math.min(maxDurationDiffSec, 4);
	const studioPool = [];
	for (const item of rawItems) {
		if (!item.vid || !item.title) continue;
		if (item.rawDuration > 0 && item.rawDuration < 50) continue;
		const baseScore = scoreStrictTrackMatch(expectedTitle, expectedArtist, item.title, item.uploader);
		if (baseScore < 0) continue;
		if (isExcludedNonStudioStreamCandidate(expectedTitle, expectedArtist, item.title, item.uploader)) continue;
		let durationBonus = 0;
		if (expectedDuration > 20) {
			if (item.rawDuration > 0) {
				const diff = Math.abs(item.rawDuration - expectedDuration);
				if (diff > effectiveMaxDiff) continue;
				durationBonus = diff <= .5 ? 70 : diff <= 1.5 ? 55 : diff <= 2.5 ? 35 : Math.max(8, Math.round(25 - diff * 4));
			} else durationBonus = -25;
		}
		const affinity = scoreAudioSourceAffinity(item.title, item.uploader, expectedTitle);
		studioPool.push({
			videoId: item.vid,
			duration: item.rawDuration >= 50 ? Math.round(item.rawDuration) : 0,
			score: baseScore + affinity + durationBonus
		});
	}
	return studioPool.sort((a, b) => b.score - a.score);
}
// src/services/preferences.ts
var STORAGE_TASTE_KEY$1 = "soundway_user_taste";
var LEGACY_STORAGE_TASTE_V1_KEY = "soundway_user_taste_profile_v1";
var LEGACY_STORAGE_TASTE_KEY = "soundclub_user_taste_profile_v1";
var LEGACY_STORAGE_PREFS_KEY = "soundclub_user_preferences_v1";
function getTasteStorageKey(uid) {
	const cleanUid = typeof uid === "string" ? uid.trim() : "";
	return cleanUid ? `${STORAGE_TASTE_KEY$1}_${cleanUid}` : STORAGE_TASTE_KEY$1;
}
var GENERIC_ARTISTS = /* @__PURE__ */ new Set([
	"artis tidak diketahui",
	"unknown artist",
	"youtube music",
	"various artists",
	""
]);
var INDONESIAN_ARTISTS_AND_HINTS = [
	"bernadya",
	"tulus",
	"mahalini",
	"hindia",
	"fourtwnty",
	"nadin",
	"sal priadi",
	"raim laode",
	"juicy luicy",
	"denny caknan",
	"tenxi",
	"naykilla",
	"jemsii",
	"rizky febian",
	"salma salsabil",
	"tiara andini",
	"lyodra",
	"ziva magnolya",
	"sheila on 7",
	"dewa 19",
	"peterpan",
	"noah",
	"chrisye",
	"guyon waton",
	"happy asmara",
	"gildcoustic",
	"omwawes",
	"jason ranti",
	".feast",
	"feast",
	"nadin amizah",
	"payung teduh",
	"efek rumah kaca",
	"danilla",
	"fiersa besari",
	"kunto aji",
	"pamungkas",
	"barasuara",
	"febby putri",
	"soegi bornean",
	"fabio asher",
	"virgoun",
	"budi doremi",
	"andmesh",
	"raisa",
	"afgan",
	"yura yunita",
	"indonesian",
	"indonesia",
	"indo",
	"koplo",
	"galau",
	"jedag",
	"garam & madu",
	"garam dan madu",
	"satu bulan",
	"komang",
	"sial",
	"hati-hati di jalan",
	"mangu",
	"lantas"
];
var SUB_VIBE_RELATED_ARTISTS = {
	indie_folk_id: [
		"Hindia",
		"Fourtwnty",
		"Jason Ranti",
		"Nadin Amizah",
		"Payung Teduh",
		"Efek Rumah Kaca",
		"Kunto Aji",
		"Fiersa Besari"
	],
	pop_galau_id: [
		"Tulus",
		"Raim Laode",
		"Bernadya",
		"Juicy Luicy",
		"Mahalini",
		"Sal Priadi",
		"Fabio Asher",
		"Tiara Andini"
	],
	koplo_jawa: [
		"Denny Caknan",
		"Happy Asmara",
		"Guyon Waton",
		"GildCoustic",
		"Ndarboy Genk"
	],
	hiphop_viral_id: [
		"Tenxi",
		"Naykilla",
		"Jemsii",
		"Ramengvrl",
		"Basboi"
	],
	nostalgia_id: [
		"Sheila On 7",
		"Dewa 19",
		"Peterpan",
		"NOAH",
		"Chrisye"
	],
	dj_remix: [
		"DJ Remix Viral Indonesia",
		"Jedag Jedug Terbaru",
		"Breakbeat Indo"
	],
	kpop_asia: [
		"Jung Kook",
		"ROSÉ",
		"BLACKPINK",
		"NewJeans",
		"BTS"
	],
	indie_global: [
		"Coldplay",
		"yung kai",
		"Joji",
		"Mitski",
		"Cigarettes After Sex"
	],
	pop_global: [
		"Billie Eilish",
		"Sabrina Carpenter",
		"Bruno Mars",
		"Ed Sheeran",
		"SZA"
	]
};
function splitCleanArtists(artistRaw) {
	return artistRaw.split(/,|&|\/|\bfeat\.?\b|\bft\.?\b|\bfeaturing\b|\bx\b/gi).map((a) => a.trim()).filter((a) => a.length >= 2 && !GENERIC_ARTISTS.has(a.toLowerCase()));
}
function inferTrackRegion(track) {
	const combined = `${track.title} ${track.artist} ${track.genre || ""} ${track.mood || ""}`.toLowerCase();
	if (INDONESIAN_ARTISTS_AND_HINTS.some((kw) => combined.includes(kw))) return "id";
	return "global";
}
function inferTrackSubVibe(track) {
	const combined = `${track.title} ${track.artist} ${track.genre || ""} ${track.mood || ""}`.toLowerCase();
	if (/\b(dj|remix|jedag|funkot|bass boost|breakbeat)\b/.test(combined)) return "dj_remix";
	if (/\b(denny caknan|happy asmara|guyon waton|gildcoustic|ndarboy|omwawes|masdddho|koplo|campursari)\b/.test(combined)) return "koplo_jawa";
	if (/\b(jason ranti|hindia|fourtwnty|\.feast|feast|nadin amizah|payung teduh|bandaneira|efek rumah kaca|dialog dini hari|danilla|nosstress|senar senja|fiersa besari|kunto aji|barasuara|febby putri|soegi bornean|stars and rabbit|folk|indie folk)\b/.test(combined)) return "indie_folk_id";
	if (/\b(tenxi|naykilla|jemsii|ramengvrl|tuan tigabelas|laze|basboi|hip-hop|rap)\b/.test(combined) && inferTrackRegion(track) === "id") return "hiphop_viral_id";
	if (/\b(sheila on 7|dewa 19|peterpan|noah|chrisye|padi|ung[uv]|slank)\b/.test(combined) || inferTrackRegion(track) === "id" && track.releaseDate && Number(track.releaseDate.slice(0, 4)) > 0 && Number(track.releaseDate.slice(0, 4)) <= 2012) return "nostalgia_id";
	if (/\b(k-pop|kpop|jung kook|rosé|bts|blackpink|bigbang|newjeans|aespa|tomorrow x together)\b/.test(combined)) return "kpop_asia";
	if (inferTrackRegion(track) === "id") return "pop_galau_id";
	if (/\b(indie|alternative|folk|joji|yung kai|mitski|coldplay|cigarettes after sex)\b/.test(combined)) return "indie_global";
	return "pop_global";
}
function getRelatedGenreArtistsAndQueries(track, tasteProfile, likedTracks = []) {
	const subVibe = inferTrackSubVibe(track);
	const primaryArtist = splitCleanArtists(track.artist)[0] || track.artist.trim();
	const primaryLower = primaryArtist.toLowerCase();
	const relatedPool = SUB_VIBE_RELATED_ARTISTS[subVibe].filter((name) => name.toLowerCase() !== primaryLower);
	const likedSameVibeArtists = likedTracks.filter((t) => inferTrackSubVibe(t) === subVibe || inferTrackRegion(t) === inferTrackRegion(track)).flatMap((t) => splitCleanArtists(t.artist)).filter((a) => a.toLowerCase() !== primaryLower);
	const topTasteArtists = Object.entries(tasteProfile.artistScores).filter(([name, sc]) => sc > 0 && name.toLowerCase() !== primaryLower).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name]) => name);
	return Array.from(new Set([
		primaryArtist,
		...relatedPool.slice(0, 4),
		...likedSameVibeArtists.slice(0, 2),
		...topTasteArtists.slice(0, 2)
	].filter((q) => q && q.length >= 2)));
}
function inferTrackGenreBucket(track) {
	const combined = `${track.title} ${track.artist} ${track.genre || ""} ${track.mood || ""}`.toLowerCase();
	if (combined.includes("dj ") || combined.includes("remix") || combined.includes("jedag") || combined.includes("koplo") || combined.includes("funkot") || combined.includes("bass boost")) return "DJ Remix";
	if (combined.includes("sheila on 7") || combined.includes("dewa 19") || combined.includes("peterpan") || combined.includes("noah") || combined.includes("chrisye") || combined.includes("westlife") || combined.includes("linkin park") || combined.includes("simple plan") || track.releaseDate && Number(track.releaseDate.slice(0, 4)) <= 2012) return "90s–2000s Nostalgia";
	if (inferTrackRegion(track) === "id") return "Pop Indo Hits";
	if (combined.includes("k-pop") || combined.includes("jung kook") || combined.includes("rosé") || combined.includes("bts") || combined.includes("blackpink") || combined.includes("bigbang") || combined.includes("tomorrow x together")) return "K-Pop & Asia";
	return "Barat Populer";
}
function emptyTasteProfile() {
	return {
		artistScores: {},
		genreScores: {},
		regionScores: {
			id: 0,
			global: 0
		},
		effectScores: {},
		recentTracks: [],
		totalInteractions: 0
	};
}
function persistTasteProfile(profile, uid) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(getTasteStorageKey(uid), JSON.stringify(profile));
	} catch {}
}
function readUserTasteProfile(uid) {
	if (typeof window === "undefined") return emptyTasteProfile();
	const storageKey = getTasteStorageKey(uid);
	try {
		const raw = localStorage.getItem(storageKey) || (!uid ? localStorage.getItem(LEGACY_STORAGE_TASTE_V1_KEY) || localStorage.getItem(LEGACY_STORAGE_TASTE_KEY) : null);
		if (raw) {
			const parsed = JSON.parse(raw);
			const profile = {
				artistScores: parsed.artistScores && typeof parsed.artistScores === "object" ? parsed.artistScores : {},
				genreScores: parsed.genreScores && typeof parsed.genreScores === "object" ? parsed.genreScores : {},
				regionScores: {
					id: typeof parsed.regionScores?.id === "number" ? parsed.regionScores.id : 0,
					global: typeof parsed.regionScores?.global === "number" ? parsed.regionScores.global : 0
				},
				effectScores: parsed.effectScores && typeof parsed.effectScores === "object" ? parsed.effectScores : {},
				recentTracks: Array.isArray(parsed.recentTracks) ? parsed.recentTracks.slice(0, 12) : [],
				totalInteractions: typeof parsed.totalInteractions === "number" ? parsed.totalInteractions : 0,
				...typeof parsed.dominantGenre === "string" && parsed.dominantGenre ? { dominantGenre: parsed.dominantGenre } : {}
			};
			if (!uid && !localStorage.getItem(storageKey)) {
				persistTasteProfile(profile, uid);
				localStorage.removeItem(LEGACY_STORAGE_TASTE_V1_KEY);
				localStorage.removeItem(LEGACY_STORAGE_TASTE_KEY);
			}
			return profile;
		}
		const legacyRaw = !uid ? localStorage.getItem(LEGACY_STORAGE_PREFS_KEY) : null;
		if (legacyRaw) {
			const legacy = JSON.parse(legacyRaw);
			const migrated = {
				artistScores: legacy.artistCounts && typeof legacy.artistCounts === "object" ? legacy.artistCounts : {},
				genreScores: legacy.genreCounts && typeof legacy.genreCounts === "object" ? legacy.genreCounts : {},
				regionScores: {
					id: 0,
					global: 0
				},
				effectScores: {},
				recentTracks: Array.isArray(legacy.recentTracks) ? legacy.recentTracks.slice(0, 12) : [],
				totalInteractions: typeof legacy.totalPlays === "number" ? legacy.totalPlays : 0
			};
			persistTasteProfile(migrated, uid);
			localStorage.removeItem(LEGACY_STORAGE_PREFS_KEY);
			return migrated;
		}
	} catch {}
	return emptyTasteProfile();
}
function trimScoreMap(scores, maxEntries = 32) {
	return Object.fromEntries(Object.entries(scores).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, maxEntries));
}
/**
* Pure scoring updater for +5 (Like or >70% completion) and -3 (Quick skip < 15s)
*/
function applyTrackEngagementScore(prev, track, kind, activeEffect = "original") {
	const delta = kind === "complete_or_like" ? 5 : -3;
	const nextArtists = { ...prev.artistScores };
	const nextGenres = { ...prev.genreScores };
	const nextRegions = { ...prev.regionScores };
	const nextEffects = { ...prev.effectScores };
	const artists = splitCleanArtists(track.artist);
	for (const artist of artists) {
		const updated = (nextArtists[artist] || 0) + delta;
		nextArtists[artist] = Math.max(-18, Math.min(200, updated));
	}
	const genreBucket = inferTrackGenreBucket(track);
	nextGenres[genreBucket] = Math.max(-18, Math.min(300, (nextGenres[genreBucket] || 0) + delta));
	if (kind === "complete_or_like") {
		const region = inferTrackRegion(track);
		nextRegions[region] = Math.min(400, (nextRegions[region] || 0) + delta);
		nextEffects[activeEffect] = Math.min(400, (nextEffects[activeEffect] || 0) + delta);
	}
	const nextRecent = kind === "complete_or_like" ? [track, ...prev.recentTracks.filter((t) => t.id !== track.id)].slice(0, 12) : prev.recentTracks;
	const topGenreEntry = Object.entries(nextGenres).filter(([, score]) => score > 0).sort((a, b) => b[1] - a[1])[0];
	return {
		artistScores: trimScoreMap(nextArtists, 32),
		genreScores: nextGenres,
		regionScores: nextRegions,
		effectScores: nextEffects,
		recentTracks: nextRecent,
		totalInteractions: prev.totalInteractions + 1,
		dominantGenre: topGenreEntry ? topGenreEntry[0] : prev.dominantGenre || genreBucket
	};
}
function recordTrackCompletionOrLike(track, activeEffect = "original", uid) {
	const next = applyTrackEngagementScore(readUserTasteProfile(uid), track, "complete_or_like", activeEffect);
	persistTasteProfile(next, uid);
	return next;
}
function recordTrackQuickSkip(track, uid) {
	const next = applyTrackEngagementScore(readUserTasteProfile(uid), track, "quick_skip");
	persistTasteProfile(next, uid);
	return next;
}
function getTopPreferencesSummary(profile) {
	const topArtists = Object.entries(profile.artistScores).filter(([, score]) => score > 0).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name]) => name);
	const topGenreEntry = Object.entries(profile.genreScores).filter(([, score]) => score > 0).sort((a, b) => b[1] - a[1])[0];
	return {
		topArtists,
		topGenre: topGenreEntry ? topGenreEntry[0] : "Pop & Barat Terpopuler",
		preferredRegion: profile.regionScores.global > profile.regionScores.id ? "global" : "id",
		preferredEffect: Object.entries(profile.effectScores).sort((a, b) => (b[1] || 0) - (a[1] || 0))[0]?.[0] || "original",
		hasHistory: profile.totalInteractions > 0 && topArtists.length > 0
	};
}
// src/services/audioResolver.ts
var TIER1_TIMEOUT_MS = 8500;
var YOUTUBE_SEARCH_TIMEOUT_MS = 2800;
var YOUTUBE_PLAYER_TIMEOUT_MS = 6e3;
var PATH_STEP_TIMEOUT_MS = 3200;
var RANGE_VERIFY_TIMEOUT_MS = 2e3;
var MIN_FULL_TRACK_DURATION_MS = 6e4;
var MIN_FULL_TRACK_DURATION_SEC = 60;
var SC_CLIENT_ID_STORAGE_KEY = "soundway_sc_client_id_v1";
var SC_CLIENT_ID_TTL_MS = 432e5;
var INNERTUBE_ANDROID_VR_CONTEXT = { client: {
	clientName: "ANDROID_VR",
	clientVersion: "1.56.21",
	deviceMake: "Oculus",
	deviceModel: "Quest 3",
	osName: "Android",
	osVersion: "12L",
	hl: "id",
	gl: "ID"
} };
var ANDROID_VR_USER_AGENT = "com.google.android.apps.youtube.vr.oculus/1.56.21 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) Cronet/122.0.6261.105";
var INNERTUBE_IOS_CONTEXT = { client: {
	clientName: "IOS",
	clientVersion: "19.29.1",
	deviceMake: "Apple",
	deviceModel: "iPhone16,2",
	hl: "id",
	gl: "ID"
} };
var IOS_USER_AGENT = "com.google.ios.youtube/19.29.1 (iPhone16,2; U; CPU iPhone OS 17_5_1 like Mac OS X)";
var WEB_USER_AGENT = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
function withTimeout(promise, timeoutMs = TIER1_TIMEOUT_MS) {
	return new Promise((resolve, reject) => {
		let settled = false;
		const timer = setTimeout(() => {
			if (settled) return;
			settled = true;
			reject(/* @__PURE__ */ new Error(`Audio path timeout after ${timeoutMs}ms`));
		}, timeoutMs);
		promise.then((val) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			resolve(val);
		}, (err) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			reject(err);
		});
	});
}
async function httpGetText(url, headers = {}, timeoutMs = PATH_STEP_TIMEOUT_MS) {
	try {
		if (Capacitor.isNativePlatform()) {
			const res = await withTimeout(CapacitorHttp.get({
				url,
				headers: {
					"User-Agent": WEB_USER_AGENT,
					...headers
				},
				connectTimeout: timeoutMs,
				readTimeout: timeoutMs
			}), timeoutMs);
			if (res.status >= 200 && res.status < 300 && res.data !== void 0 && res.data !== null) return typeof res.data === "string" ? res.data : JSON.stringify(res.data);
			return null;
		}
		const ctrl = new AbortController();
		const timer = setTimeout(() => ctrl.abort(), timeoutMs);
		try {
			const res = await fetch(url, { signal: ctrl.signal });
			if (!res.ok) return null;
			return await res.text();
		} finally {
			clearTimeout(timer);
		}
	} catch {
		return null;
	}
}
async function httpGetJsonWithStatus(url, headers = {}, timeoutMs = PATH_STEP_TIMEOUT_MS) {
	try {
		if (Capacitor.isNativePlatform()) {
			const res = await withTimeout(CapacitorHttp.get({
				url,
				headers: {
					"User-Agent": WEB_USER_AGENT,
					Accept: "application/json",
					...headers
				},
				connectTimeout: timeoutMs,
				readTimeout: timeoutMs
			}), timeoutMs);
			if (res.status >= 200 && res.status < 300 && res.data) {
				const parsed = typeof res.data === "string" ? JSON.parse(res.data) : res.data;
				return {
					status: res.status,
					data: parsed
				};
			}
			return {
				status: res.status,
				data: null
			};
		}
		const ctrl = new AbortController();
		const timer = setTimeout(() => ctrl.abort(), timeoutMs);
		try {
			const res = await fetch(url, {
				signal: ctrl.signal,
				headers: { Accept: "application/json" }
			});
			if (!res.ok) return {
				status: res.status,
				data: null
			};
			return {
				status: res.status,
				data: await res.json()
			};
		} finally {
			clearTimeout(timer);
		}
	} catch {
		return {
			status: 0,
			data: null
		};
	}
}
async function httpGetJson(url, timeoutMs = PATH_STEP_TIMEOUT_MS, headers = {}) {
	return (await httpGetJsonWithStatus(url, headers, timeoutMs)).data;
}
async function httpPostJson(url, body, headers, timeoutMs = PATH_STEP_TIMEOUT_MS) {
	try {
		if (Capacitor.isNativePlatform()) {
			const res = await withTimeout(CapacitorHttp.post({
				url,
				data: body,
				headers: {
					"Content-Type": "application/json",
					Accept: "application/json",
					...headers
				},
				connectTimeout: timeoutMs,
				readTimeout: timeoutMs
			}), timeoutMs);
			if (res.status >= 200 && res.status < 300 && res.data) return typeof res.data === "string" ? JSON.parse(res.data) : res.data;
			return null;
		}
		const ctrl = new AbortController();
		const timer = setTimeout(() => ctrl.abort(), timeoutMs);
		try {
			const res = await fetch(url, {
				method: "POST",
				signal: ctrl.signal,
				headers: {
					"Content-Type": "application/json",
					Accept: "application/json"
				},
				body: JSON.stringify(body)
			});
			if (!res.ok) return null;
			return await res.json();
		} finally {
			clearTimeout(timer);
		}
	} catch {
		return null;
	}
}
async function verifyStreamReachable(url, userAgent = WEB_USER_AGENT, referer) {
	if (!url || !url.startsWith("https://") && !url.startsWith("http://")) return false;
	if (!Capacitor.isNativePlatform()) return true;
	try {
		const reqHeaders = {
			Range: "bytes=0-1024",
			"User-Agent": userAgent
		};
		if (referer) reqHeaders.Referer = referer;
		const res = await withTimeout(CapacitorHttp.get({
			url,
			headers: reqHeaders,
			connectTimeout: RANGE_VERIFY_TIMEOUT_MS,
			readTimeout: RANGE_VERIFY_TIMEOUT_MS
		}), RANGE_VERIFY_TIMEOUT_MS);
		return res.status === 200 || res.status === 206;
	} catch {
		return false;
	}
}
function extractVideoIdsFromYouTubeHtml(html, limit = 3) {
	const ids = [];
	if (!html) return ids;
	const regex = /"videoId":"([a-zA-Z0-9_-]{11})"/g;
	let match;
	while ((match = regex.exec(html)) !== null) {
		const vid = match[1];
		if (vid && !ids.includes(vid)) {
			ids.push(vid);
			if (ids.length >= limit) break;
		}
	}
	return ids;
}
function extractDirectAudioUrlsFromPlayer(data) {
	if (!data?.streamingData) return null;
	if (data.playabilityStatus?.status && data.playabilityStatus.status !== "OK") return null;
	const videoDurSec = Number(data.videoDetails?.lengthSeconds);
	const hasVideoDur = Number.isFinite(videoDurSec) && videoDurSec > 0;
	if (hasVideoDur && videoDurSec <= MIN_FULL_TRACK_DURATION_SEC) return null;
	const adaptive = Array.isArray(data.streamingData.adaptiveFormats) ? data.streamingData.adaptiveFormats : [];
	const isFullTrackFormat = (fmt) => {
		const approxMs = Number(fmt.approxDurationMs);
		if (Number.isFinite(approxMs) && approxMs > 0) return approxMs > MIN_FULL_TRACK_DURATION_MS;
		return hasVideoDur ? videoDurSec > MIN_FULL_TRACK_DURATION_SEC : false;
	};
	const audioCandidates = adaptive.filter((f) => {
		if (!f || typeof f.url !== "string" || !f.url.startsWith("http")) return false;
		if (f.signatureCipher || f.cipher) return false;
		const mime = (f.mimeType || "").toLowerCase();
		if (!(f.itag === 140 || f.itag === 251 || mime.startsWith("audio/"))) return false;
		return isFullTrackFormat(f);
	}).sort((a, b) => {
		const rank = (fmt) => {
			const mime = (fmt.mimeType || "").toLowerCase();
			if (fmt.itag === 140) return 100;
			if (mime.startsWith("audio/mp4")) return 80;
			if (fmt.itag === 251) return 60;
			if (mime.startsWith("audio/webm")) return 40;
			return 10;
		};
		const diff = rank(b) - rank(a);
		if (diff !== 0) return diff;
		return (b.bitrate || 0) - (a.bitrate || 0);
	});
	const urls = [];
	for (const f of audioCandidates) if (f.url && !urls.includes(f.url)) urls.push(f.url);
	if (urls.length === 0) return null;
	const approxFromFirst = Number(audioCandidates[0]?.approxDurationMs);
	return {
		urls,
		durationSec: hasVideoDur ? Math.round(videoDurSec) : Number.isFinite(approxFromFirst) && approxFromFirst > MIN_FULL_TRACK_DURATION_MS ? Math.round(approxFromFirst / 1e3) : void 0
	};
}
var ANDROID_VR_CLIENT_SPEC = {
	name: "ANDROID_VR",
	context: INNERTUBE_ANDROID_VR_CONTEXT,
	headers: {
		"User-Agent": ANDROID_VR_USER_AGENT,
		"X-YouTube-Client-Name": "28",
		"X-YouTube-Client-Version": "1.56.21",
		"Content-Type": "application/json"
	},
	streamUserAgent: ANDROID_VR_USER_AGENT
};
var IOS_CLIENT_SPEC = {
	name: "IOS",
	context: INNERTUBE_IOS_CONTEXT,
	headers: {
		"User-Agent": IOS_USER_AGENT,
		"X-YouTube-Client-Name": "5",
		"X-YouTube-Client-Version": "19.29.1",
		"Content-Type": "application/json"
	},
	streamUserAgent: IOS_USER_AGENT
};
async function queryInnerTubePlayerWithClient(videoId, spec) {
	const extracted = extractDirectAudioUrlsFromPlayer(await httpPostJson("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
		context: spec.context,
		videoId
	}, spec.headers, YOUTUBE_PLAYER_TIMEOUT_MS));
	if (!extracted || extracted.urls.length === 0) throw new Error(`InnerTube ${spec.name} returned no >60s audio url`);
	return {
		url: extracted.urls[0],
		backupUrls: extracted.urls.slice(1),
		source: "youtube_innertube",
		durationSec: extracted.durationSec,
		headers: {
			"User-Agent": spec.streamUserAgent,
			Referer: "https://www.youtube.com/"
		}
	};
}
async function resolveVideoIdDualClients(videoId) {
	return await withTimeout(Promise.any([queryInnerTubePlayerWithClient(videoId, ANDROID_VR_CLIENT_SPEC), queryInnerTubePlayerWithClient(videoId, IOS_CLIENT_SPEC)]), YOUTUBE_PLAYER_TIMEOUT_MS);
}
/**
* Tier 1 Path 1:
* Step A: Fetch YouTube search HTML via CapacitorHttp.get and extract first valid 11-char videoId.
* Step B: Extract unencrypted >60s full-track audio in parallel via ANDROID_VR + IOS clients (6000ms timeout).
*/
async function resolveFromYouTubeAndroidVr(query, preferredVideoId) {
	if (preferredVideoId && /^[a-zA-Z0-9_-]{11}$/.test(preferredVideoId.trim())) try {
		return await resolveVideoIdDualClients(preferredVideoId.trim());
	} catch {}
	const html = await httpGetText(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, {
		"User-Agent": WEB_USER_AGENT,
		"Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8"
	}, YOUTUBE_SEARCH_TIMEOUT_MS);
	const videoIds = html ? extractVideoIdsFromYouTubeHtml(html, 3) : [];
	if (videoIds.length === 0) throw new Error("YouTube HTML search returned no 11-char videoId");
	try {
		return await resolveVideoIdDualClients(videoIds[0]);
	} catch (err) {
		if (videoIds.length > 1) return await Promise.any(videoIds.slice(1).map((vid) => resolveVideoIdDualClients(vid)));
		throw err;
	}
}
function readCachedSoundCloudClientId() {
	try {
		if (typeof localStorage === "undefined") return null;
		const raw = localStorage.getItem(SC_CLIENT_ID_STORAGE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (parsed && typeof parsed.id === "string" && /^[a-zA-Z0-9]{24,48}$/.test(parsed.id) && typeof parsed.expiresAt === "number" && parsed.expiresAt > Date.now()) return parsed.id;
	} catch {}
	return null;
}
function writeCachedSoundCloudClientId(clientId) {
	try {
		if (typeof localStorage === "undefined") return;
		localStorage.setItem(SC_CLIENT_ID_STORAGE_KEY, JSON.stringify({
			id: clientId,
			expiresAt: Date.now() + SC_CLIENT_ID_TTL_MS
		}));
	} catch {}
}
function clearCachedSoundCloudClientId() {
	try {
		if (typeof localStorage !== "undefined") localStorage.removeItem(SC_CLIENT_ID_STORAGE_KEY);
	} catch {}
}
async function fetchActiveSoundCloudClientId() {
	const cached = readCachedSoundCloudClientId();
	if (cached) return cached;
	const html = await httpGetText("https://soundcloud.com/", {}, 2200);
	if (!html) throw new Error("Unable to reach soundcloud.com");
	const scriptUrls = [];
	const scriptRegex = /src="(https:\/\/a-v2\.sndcdn\.com\/assets\/[^"]+\.js)"/g;
	let match;
	while ((match = scriptRegex.exec(html)) !== null) if (match[1] && !scriptUrls.includes(match[1])) scriptUrls.push(match[1]);
	const candidateBundles = scriptUrls.slice(-4).reverse();
	if (candidateBundles.length === 0) throw new Error("No SoundCloud JS asset bundles found");
	const clientId = await Promise.any(candidateBundles.map(async (jsUrl) => {
		const jsBody = await httpGetText(jsUrl, {}, 2200);
		if (!jsBody) throw new Error("Empty SoundCloud asset");
		const idMatch = jsBody.match(/client_id\s*:\s*"([a-zA-Z0-9]{32})"/) || jsBody.match(/client_id=([a-zA-Z0-9]{32})/);
		if (!idMatch?.[1]) throw new Error("No client_id in bundle");
		return idMatch[1];
	}));
	writeCachedSoundCloudClientId(clientId);
	return clientId;
}
/**
* Tier 1 Path 2: SoundCloud Public v2 API (>60s progressive MP3 stream)
*/
async function resolveFromSoundCloudV2(query) {
	let clientId = await fetchActiveSoundCloudClientId();
	const runSearch = async (cid) => {
		return await httpGetJsonWithStatus(`https://api-v2.soundcloud.com/search/tracks?q=${encodeURIComponent(query)}&client_id=${encodeURIComponent(cid)}&limit=6`, { Referer: "https://soundcloud.com/" }, 2400);
	};
	let searchRes = await runSearch(clientId);
	if (searchRes.status === 401 || searchRes.status === 403) {
		clearCachedSoundCloudClientId();
		clientId = await fetchActiveSoundCloudClientId();
		searchRes = await runSearch(clientId);
	}
	const fullTracks = (searchRes.data?.collection || []).filter((item) => typeof item.duration === "number" && item.duration > MIN_FULL_TRACK_DURATION_MS && Array.isArray(item.media?.transcodings));
	if (fullTracks.length === 0) throw new Error("No full-track SoundCloud v2 results");
	for (const track of fullTracks.slice(0, 3)) {
		const transcodings = track.media?.transcodings || [];
		const progressive = transcodings.find((t) => t.url && t.format?.protocol === "progressive" && (!t.format?.mime_type || t.format.mime_type.includes("audio/mpeg"))) || transcodings.find((t) => t.url && t.format?.protocol === "progressive");
		if (!progressive?.url) continue;
		const sep = progressive.url.includes("?") ? "&" : "?";
		const streamUrl = (await httpGetJson(`${progressive.url}${sep}client_id=${encodeURIComponent(clientId)}`, 2e3, { Referer: "https://soundcloud.com/" }))?.url?.trim();
		if (!streamUrl || !streamUrl.startsWith("https://") && !streamUrl.startsWith("http://")) continue;
		if (!await verifyStreamReachable(streamUrl, WEB_USER_AGENT, "https://soundcloud.com/")) continue;
		return {
			url: streamUrl,
			backupUrls: [],
			source: "soundcloud",
			durationSec: Math.round((track.duration || 0) / 1e3),
			headers: {
				"User-Agent": WEB_USER_AGENT,
				Referer: "https://soundcloud.com/"
			}
		};
	}
	throw new Error("No reachable SoundCloud progressive MP3 stream");
}
/**
* Tier 1 Path 3: JioSaavn API (>60s AAC/MP4 full-track stream)
*/
async function resolveFromJioSaavn(query) {
	const endpoints = [`https://saavn.dev/api/search/songs?query=${encodeURIComponent(query)}&limit=5`, `https://jiosaavn-api-privatecvc2.vercel.app/search/songs?query=${encodeURIComponent(query)}&limit=5`];
	return await Promise.any(endpoints.map(async (endpoint) => {
		const songs = (await httpGetJson(endpoint, PATH_STEP_TIMEOUT_MS))?.data?.results;
		if (!songs || songs.length === 0) throw new Error("No JioSaavn results");
		const collectedUrls = [];
		let durationSec;
		for (const song of songs) {
			const d = Number(song.duration);
			if (!Number.isFinite(d) || d <= MIN_FULL_TRACK_DURATION_SEC) continue;
			const urls = song.downloadUrl || [];
			const ordered = [
				urls.find((u) => u.quality === "320kbps"),
				urls.find((u) => u.quality === "160kbps"),
				urls[urls.length - 1]
			].filter(Boolean);
			for (const item of ordered) {
				const streamUrl = (item?.url || item?.link || "").replace(/^http:\/\//i, "https://");
				if (streamUrl && streamUrl.startsWith("https://") && !collectedUrls.includes(streamUrl)) {
					collectedUrls.push(streamUrl);
					if (!durationSec) durationSec = Math.round(d);
				}
			}
			if (collectedUrls.length >= 2) break;
		}
		if (collectedUrls.length === 0) throw new Error("No JioSaavn >60s downloadUrl");
		if (!await verifyStreamReachable(collectedUrls[0], WEB_USER_AGENT)) throw new Error("JioSaavn stream failed Range 0-1024 probe");
		return {
			url: collectedUrls[0],
			backupUrls: collectedUrls.slice(1),
			source: "jiosaavn",
			durationSec,
			headers: { "User-Agent": WEB_USER_AGENT }
		};
	}));
}
/**
* Tier 2 (Emergency Fallback ONLY if ALL Tier 1 full-track paths throw/fail):
* Deezer 30s MP3 preview.
*/
async function resolveFromDeezer(query) {
	const items = (await httpGetJson(`https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=3`, PATH_STEP_TIMEOUT_MS))?.data || [];
	const previews = items.map((item) => (item.preview || "").trim().replace(/^http:\/\//i, "https://")).filter((u) => u.startsWith("https://") || u.startsWith("http://"));
	if (previews.length === 0) throw new Error("No Deezer preview URL");
	const rawDur = Number(items[0]?.duration);
	return {
		url: previews[0],
		backupUrls: previews.slice(1),
		source: "deezer",
		durationSec: Number.isFinite(rawDur) && rawDur > 0 ? Math.round(rawDur) : void 0,
		headers: { "User-Agent": WEB_USER_AGENT }
	};
}
/**
* Tier 2 (Emergency Fallback ONLY if ALL Tier 1 full-track paths throw/fail):
* iTunes Store Indonesia 30s M4A preview.
*/
async function resolveFromItunesIndonesia(query) {
	const results = (await httpGetJson(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&country=ID&media=music&entity=song&limit=3`, PATH_STEP_TIMEOUT_MS))?.results || [];
	const itunesUrls = results.map((r) => (r.previewUrl || "").trim()).filter((u) => u.startsWith("https://") || u.startsWith("http://"));
	if (itunesUrls.length === 0) throw new Error("No iTunes ID preview URL");
	const firstMatch = results.find((r) => Boolean(r.previewUrl));
	return {
		url: itunesUrls[0],
		backupUrls: itunesUrls.slice(1),
		source: "itunes",
		durationSec: firstMatch?.trackTimeMillis ? Math.round(firstMatch.trackTimeMillis / 1e3) : void 0,
		headers: { "User-Agent": WEB_USER_AGENT }
	};
}
/**
* Two-Tier Sequential Full-Track Resolver:
* - TIER 1 (5s timeout, parallel ONLY among >60s full-track sources):
*   1) YouTube InnerTube ANDROID_VR (bypasses poToken & cipher)
*   2) SoundCloud Public v2 API (dynamic client_id + progressive MP3)
*   3) JioSaavn API (320kbps/160kbps >60s)
*   Every Tier 1 candidate is verified via Range: bytes=0-1024 (200/206).
* - TIER 2 (ONLY runs if ALL Tier 1 sources fail/timeout):
*   iTunes ID / Deezer 30s preview emergency fallback.
*/
async function resolveAudioStreamMultiSource(query, preferredVideoId) {
	const trimmed = query.trim();
	if (!trimmed) return null;
	try {
		const tier1Result = await withTimeout(Promise.any([
			resolveFromYouTubeAndroidVr(trimmed, preferredVideoId),
			resolveFromSoundCloudV2(trimmed),
			resolveFromJioSaavn(trimmed)
		]), TIER1_TIMEOUT_MS);
		if (tier1Result?.url) return tier1Result;
	} catch {}
	const [itunesSettled, deezerSettled] = await Promise.allSettled([resolveFromItunesIndonesia(trimmed), resolveFromDeezer(trimmed)]);
	const orderedPreviews = [];
	if (itunesSettled.status === "fulfilled" && itunesSettled.value?.url) orderedPreviews.push(itunesSettled.value);
	if (deezerSettled.status === "fulfilled" && deezerSettled.value?.url) orderedPreviews.push(deezerSettled.value);
	if (orderedPreviews.length === 0) return null;
	const primaryPreview = orderedPreviews[0];
	const backupPreviews = [...primaryPreview.backupUrls];
	for (let i = 1; i < orderedPreviews.length; i++) {
		const alt = orderedPreviews[i];
		if (alt.url && alt.url !== primaryPreview.url && !backupPreviews.includes(alt.url)) backupPreviews.push(alt.url);
		for (const u of alt.backupUrls) if (u && u !== primaryPreview.url && !backupPreviews.includes(u)) backupPreviews.push(u);
	}
	return {
		...primaryPreview,
		backupUrls: backupPreviews
	};
}
var HOME_ERA_OPTIONS = [
	{
		id: "terkini_2026",
		label: `Terkini ${(/* @__PURE__ */ new Date()).getFullYear()}`,
		subtitle: "Chart rilis terbaru & viral saat ini"
	},
	{
		id: "pop_indo",
		label: "Pop Indo Hits",
		subtitle: "Bernadya, Tulus, Hindia, Mahalini"
	},
	{
		id: "barat_populer",
		label: "Barat Populer",
		subtitle: "Ed Sheeran, Coldplay, Bruno Mars, Billie"
	},
	{
		id: "nostalgia_90_2000",
		label: "90s–2000s Nostalgia",
		subtitle: "Sheila On 7, Dewa 19, Simple Plan, Westlife"
	},
	{
		id: "dj_remix",
		label: "DJ Remix",
		subtitle: "Full bass viral TikTok & klub"
	}
];
var PIPED_INSTANCES = [
	"https://pipedapi.kavin.rocks",
	"https://pipedapi.adminforge.de",
	"https://api.piped.yt",
	"https://api.piped.private.coffee",
	"https://pipedapi.moomoo.me"
];
var INVIDIOUS_INSTANCES = [
	"https://invidious.fdn.fr",
	"https://vid.puffyan.us",
	"https://inv.nadeko.net",
	"https://invidious.nerdvpn.de",
	"https://yewtu.be"
];
var PARALLEL_RACE_TIMEOUT_MS = 2500;
var CLIENT_STREAM_CACHE_TTL_MS = 9e5;
var MAX_STREAM_CACHE = 80;
var streamCache = /* @__PURE__ */ new Map();
function setStreamCache(key, entry) {
	if (streamCache.has(key)) streamCache.delete(key);
	streamCache.set(key, {
		...entry,
		expiresAt: entry.expiresAt ?? Date.now() + 9e5
	});
	if (streamCache.size > MAX_STREAM_CACHE) {
		const oldest = streamCache.keys().next().value;
		if (oldest !== void 0) streamCache.delete(oldest);
	}
}
function getValidCachedStreamEntry(track) {
	const now = Date.now();
	const byId = streamCache.get(track.id);
	if (byId) {
		if (byId.expiresAt > now) return byId;
		streamCache.delete(track.id);
	}
	const keyByTitle = getTrackCacheKey(track);
	const byTitle = streamCache.get(keyByTitle);
	if (byTitle) {
		if (byTitle.expiresAt > now) return byTitle;
		streamCache.delete(keyByTitle);
	}
	return null;
}
function getTrackCacheKey(track) {
	return `${track.title.toLowerCase().replace(/\s+/g, " ").trim()}::${track.artist.toLowerCase().replace(/\s+/g, " ").trim()}`;
}
function normalizeTitleDedupeKey(title, artist) {
	return normalizeTitle(title, artist);
}
function extractPrimaryArtistKey(artist) {
	return normalizeMatchText(artist.split(/,|&|\/|\bfeat\.?\b|\bft\.?\b|\bfeaturing\b|\bx\b/i)[0].trim()) || normalizeMatchText(artist);
}
function isSimilarToAnyTitle(cand, existingEntries, threshold = .8) {
	const candKey = normalizeTitleDedupeKey(cand.title, cand.artist);
	if (!candKey) return true;
	for (const ex of existingEntries) {
		if (ex.key === candKey) return true;
		if (areTitlesSimilar(ex.title, cand.title, threshold, ex.artist, cand.artist)) return true;
	}
	return false;
}
function deduplicateTracksByTitle(tracks) {
	const accepted = [];
	const out = [];
	for (const track of tracks) {
		const key = normalizeTitleDedupeKey(track.title, track.artist);
		if (!key) continue;
		if (isSimilarToAnyTitle(track, accepted, .8)) continue;
		accepted.push({
			title: track.title,
			artist: track.artist,
			key
		});
		out.push(track);
	}
	return out;
}
var NON_STUDIO_VARIANT_RE = /\b(cover|cover by|live|aransemen(?:\s+baru)?|lirik|lyrics?|karaoke|remix|sped up|slowed|reverb|acoustic|akustik|tribute|instrumental)\b/i;
var CJK_SCRIPT_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/;
function hasCjkScript(text) {
	return CJK_SCRIPT_RE.test(text);
}
function isPreviewAudioUrl(rawUrl) {
	const lower = rawUrl.toLowerCase();
	return lower.includes("itunes.apple.com") || lower.includes("audio-ssl.itunes.apple.com") || lower.includes("dzcdn.net") || lower.includes("cdnt-preview") || lower.includes("cdns-preview");
}
function scoreStudioVersionPriority(track) {
	let score = 0;
	if (track.source === "itunes" || track.source === "deezer" || track.source === "local") score += 60;
	else score += 10;
	if (!hasCjkScript(track.title) && !hasCjkScript(track.artist)) score += 24;
	if (NON_STUDIO_VARIANT_RE.test(track.title)) score -= 80;
	if (/\b(cover|lirik|lyrics|karaoke)\b/i.test(track.artist)) score -= 35;
	if (/\btopic\b/i.test(track.artist) || /\bofficial audio\b/i.test(track.title)) score += 15;
	if (track.artworkUrl && track.artworkUrl.startsWith("https://")) {
		score += 8;
		if (track.artworkUrl.includes("mzstatic.com")) score += 8;
	}
	if (track.listeners && track.listeners > 0) score += Math.min(20, Math.log10(track.listeners + 1) * 3);
	return score;
}
/**
* Groups tracks by normalized/fuzzy (>80%) song title and keeps only the single
* best official studio master per title group, preserving order.
*/
function deduplicateBestStudioByTitle(rankedTracks) {
	const clusters = [];
	rankedTracks.forEach((track, idx) => {
		const key = normalizeTitleDedupeKey(track.title, track.artist);
		if (!key) return;
		const score = scoreStudioVersionPriority(track);
		const existingCluster = clusters.find((c) => c.repKey === key || areTitlesSimilar(c.rep.title, track.title, .8, c.rep.artist, track.artist));
		if (!existingCluster) clusters.push({
			rep: track,
			repKey: key,
			best: track,
			bestScore: score,
			firstIndex: idx
		});
		else if (score > existingCluster.bestScore) {
			existingCluster.best = track;
			existingCluster.bestScore = score;
		}
	});
	return clusters.sort((a, b) => a.firstIndex - b.firstIndex).map((c) => c.best);
}
var RACE_TIMEOUT_MS = 2e3;
var inFlightResolutions = /* @__PURE__ */ new Map();
function rankAudioStreamFormat(mimeOrType, url) {
	const sig = `${mimeOrType || ""} ${url || ""}`.toLowerCase();
	if (sig.includes("audio/mp4") || sig.includes("mp4a") || sig.includes(".m4a") || sig.includes("mime=audio%2fmp4")) return 3;
	if (sig.includes("audio/mpeg") || sig.includes("audio/aac") || sig.includes(".mp3") || sig.includes(".aac")) return 2;
	if (sig.includes("webm") || sig.includes("opus")) return 0;
	return 1;
}
async function raceParallelEndpoints(runners, timeoutMs = PARALLEL_RACE_TIMEOUT_MS, externalSignal) {
	const batch = runners.slice(0, 3);
	if (batch.length === 0) throw new Error("No endpoints to race");
	if (externalSignal?.aborted) throw new DOMException("Aborted", "AbortError");
	const raceController = new AbortController();
	const timer = setTimeout(() => raceController.abort(), timeoutMs);
	const onExternalAbort = () => raceController.abort();
	externalSignal?.addEventListener("abort", onExternalAbort, { once: true });
	try {
		return await Promise.any(batch.map((run) => run(raceController.signal)));
	} finally {
		clearTimeout(timer);
		externalSignal?.removeEventListener("abort", onExternalAbort);
		raceController.abort();
	}
}
function createTimeoutAbortSignal(timeoutMs, externalSignal) {
	const hasNativeTimeout = typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function";
	if (!externalSignal) {
		if (hasNativeTimeout) return AbortSignal.timeout(timeoutMs);
		const c = new AbortController();
		setTimeout(() => c.abort(), timeoutMs);
		return c.signal;
	}
	const hasNativeAny = typeof AbortSignal !== "undefined" && typeof AbortSignal.any === "function";
	if (hasNativeTimeout && hasNativeAny) return AbortSignal.any([externalSignal, AbortSignal.timeout(timeoutMs)]);
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	const onAbort = () => {
		clearTimeout(timer);
		controller.abort();
	};
	externalSignal.addEventListener("abort", onAbort, { once: true });
	controller.signal.addEventListener("abort", () => {
		clearTimeout(timer);
		externalSignal.removeEventListener("abort", onAbort);
	}, { once: true });
	return controller.signal;
}
function isNativeCapacitorPlatform() {
	try {
		return Boolean(Capacitor?.isNativePlatform?.());
	} catch {
		return false;
	}
}
async function fetchWithTimeout(url, timeoutMs = 4500, externalSignal) {
	if (externalSignal?.aborted) throw new DOMException("Aborted", "AbortError");
	const signal = createTimeoutAbortSignal(timeoutMs, externalSignal);
	return await fetch(url, { signal });
}
async function fetchJsonWithTimeout(url, timeoutMs = 4500, externalSignal) {
	if (externalSignal?.aborted) throw new DOMException("Aborted", "AbortError");
	if (isNativeCapacitorPlatform() && typeof CapacitorHttp?.get === "function") try {
		const httpPromise = CapacitorHttp.get({
			url,
			connectTimeout: timeoutMs,
			readTimeout: timeoutMs,
			headers: { Accept: "application/json" }
		});
		const res = await new Promise((resolve, reject) => {
			let settled = false;
			const onAbort = () => {
				if (settled) return;
				settled = true;
				reject(new DOMException("Aborted", "AbortError"));
			};
			const timer = setTimeout(() => {
				if (settled) return;
				settled = true;
				reject(/* @__PURE__ */ new Error("CapacitorHttp timeout"));
			}, timeoutMs + 250);
			externalSignal?.addEventListener("abort", onAbort, { once: true });
			httpPromise.then((r) => {
				if (settled) return;
				settled = true;
				clearTimeout(timer);
				externalSignal?.removeEventListener("abort", onAbort);
				resolve(r);
			}, (err) => {
				if (settled) return;
				settled = true;
				clearTimeout(timer);
				externalSignal?.removeEventListener("abort", onAbort);
				reject(err);
			});
		});
		let parsed = null;
		if (typeof res.data === "string") try {
			parsed = JSON.parse(res.data);
		} catch {
			parsed = null;
		}
		else if (res.data !== void 0 && res.data !== null) parsed = res.data;
		return {
			ok: res.status >= 200 && res.status < 300,
			status: res.status,
			data: parsed
		};
	} catch (err) {
		if (err instanceof DOMException && err.name === "AbortError") throw err;
	}
	const res = await fetchWithTimeout(url, timeoutMs, externalSignal);
	if (!res.ok) return {
		ok: false,
		status: res.status,
		data: null
	};
	const data = await res.json();
	return {
		ok: true,
		status: res.status,
		data
	};
}
function isWebServerOrigin() {
	if (typeof window === "undefined") return false;
	if (isNativeCapacitorPlatform()) return false;
	const { protocol, origin } = window.location;
	if (protocol !== "http:" && protocol !== "https:") return false;
	if (origin.includes("capacitor://") || origin.includes("ionic://")) return false;
	return true;
}
async function searchItunesMetadata(term, limit = 15, country = "ID") {
	try {
		const res = await fetchJsonWithTimeout(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=${country}&media=music&entity=song&limit=${limit}&lang=en_us`, 5500);
		if (!res.ok || !res.data) return [];
		return (Array.isArray(res.data.results) ? res.data.results : []).map(normalizeItunesTrack).filter((t) => t !== null);
	} catch {
		return [];
	}
}
async function searchDeezerTracks(term, limit = 25) {
	try {
		const res = await fetchJsonWithTimeout(`https://api.deezer.com/search?q=${encodeURIComponent(term)}&limit=${limit}`, 4500);
		if (!res.ok || !res.data) return [];
		return (Array.isArray(res.data.data) ? res.data.data : []).map((item) => {
			const title = (item.title || item.title_short || "").trim();
			const artist = (item.artist?.name || "").trim();
			const dur = typeof item.duration === "number" ? Math.round(item.duration) : 0;
			const art = item.album?.cover_xl || item.album?.cover_big || item.album?.cover_medium || "";
			if (!item.id || !title || !artist || !art.startsWith("https://") || dur <= 45) return null;
			return {
				id: `deezer_${item.id}`,
				title,
				artist,
				artworkUrl: art,
				streamUrl: "",
				searchQuery: `${title} ${artist}`.trim(),
				source: "deezer",
				duration: dur,
				officialDuration: dur
			};
		}).filter((t) => t !== null);
	} catch {
		return [];
	}
}
async function searchLastFmTracks(term, limit = 25) {
	try {
		const res = await fetchJsonWithTimeout(`https://ws.audioscrobbler.com/2.0/?method=track.search&track=${encodeURIComponent(term)}&api_key=b25b959554ed76058ac220b7b2e0a026&format=json&limit=${limit}`, 4500);
		if (!res.ok || !res.data) return [];
		const rawTracks = res.data?.results?.trackmatches?.track;
		return (Array.isArray(rawTracks) ? rawTracks : rawTracks ? [rawTracks] : []).map((item) => {
			const title = item.name?.trim() || "";
			const artist = item.artist?.trim() || "";
			const listeners = Number(item.listeners || 0);
			if (!title || !artist) return null;
			return {
				title,
				artist,
				listeners: Number.isFinite(listeners) && listeners > 0 ? listeners : 0,
				titleNorm: normalizeMatchText(title),
				artistNorm: extractPrimaryArtistKey(artist)
			};
		}).filter((x) => x !== null);
	} catch {
		return [];
	}
}
var CHART_MIX_BLOCKLIST_RE = /\b(1\s*jam|full\s*album|nonstop|kumpulan|campuran|megamix|mixtape|medley|karaoke|instrumental|parodi|parody|cover)\b/i;
function cleanPlaylistTrackTitleAndArtist(rawTitle, rawUploader) {
	const stripped = rawTitle.replace(/\((?:official\s*(?:music\s*)?video|official\s*(?:lyric\s*video|lyrics?|lirik|audio)|lyrics?|lyric\s*video|video\s*lirik|lirik\s*(?:video|lagu)?|audio|mv|music\s*video|visualizer|live\s*session|live)[^)]*\)/gi, "").replace(/\[(?:official|lyrics?|lyric|lirik|audio|mv|music\s*video|visualizer)[^\]]*\]/gi, "").replace(/\b(?:official\s*)?(?:music\s*|lyric\s*)?(?:video|lirik)\b\s*$/gi, "").replace(/#shorts\b/gi, "").replace(/\|.*$/g, "").replace(/\s+/g, " ").trim();
	const uploaderClean = rawUploader.replace(/\s*-\s*topic$/i, "").replace(/\b(official|music|vevo)\b/gi, "").replace(/\s+/g, " ").trim();
	const stripFeaturingSuffix = (text) => text.replace(/\s*\((?:ft\.?|feat\.?|featuring)\s+[^)]*\)/gi, "").replace(/\s+(?:ft\.?|feat\.?|featuring)\s+.+$/i, "").replace(/\s+/g, " ").trim();
	const splitMatch = stripped.match(/^(.+?)\s+[-–—]\s+(.+)$/);
	if (splitMatch) {
		const cleanArtist = stripFeaturingSuffix(splitMatch[1].trim()) || splitMatch[1].trim();
		const cleanTitle = stripFeaturingSuffix(splitMatch[2].trim()) || splitMatch[2].trim();
		if (cleanArtist.length >= 2 && cleanTitle.length >= 2) return {
			artist: cleanArtist,
			title: cleanTitle
		};
	}
	const finalTitle = stripFeaturingSuffix(stripped || rawTitle.trim()) || stripped || rawTitle.trim();
	return {
		artist: stripFeaturingSuffix(uploaderClean) || uploaderClean || "Artis Indonesia",
		title: finalTitle
	};
}
async function searchPipedPlaylists(query) {
	if (isWebServerOrigin()) {
		try {
			const res = await fetchWithTimeout(`/api/piped-playlists?q=${encodeURIComponent(query)}`, 4500);
			if (res.ok) {
				const json = await res.json();
				return (Array.isArray(json.items) ? json.items : []).filter((p) => Boolean(p.id && p.name));
			}
		} catch {
			return [];
		}
		return [];
	}
	try {
		return await raceParallelEndpoints(PIPED_INSTANCES.slice(0, 3).map((instance) => async (signal) => {
			const res = await fetchJsonWithTimeout(`${instance}/search?q=${encodeURIComponent(query)}&filter=playlists`, PARALLEL_RACE_TIMEOUT_MS, signal);
			if (!res.ok || !res.data) throw new Error("Piped playlist search failed");
			const items = (Array.isArray(res.data.items) ? res.data.items : []).map((item) => {
				const m = item.url?.match(/[?&]list=([a-zA-Z0-9_-]{8,64})/);
				return m?.[1] && item.name ? {
					id: m[1],
					name: item.name.trim(),
					videos: typeof item.videos === "number" ? item.videos : 0
				} : null;
			}).filter((x) => x !== null);
			if (items.length === 0) throw new Error("No playlists");
			return items;
		}), PARALLEL_RACE_TIMEOUT_MS);
	} catch {
		return [];
	}
}
async function fetchPipedPlaylistItems(playlistId) {
	if (!playlistId) return [];
	if (isWebServerOrigin()) {
		try {
			const res = await fetchWithTimeout(`/api/piped-playlist/${encodeURIComponent(playlistId)}`, 5500);
			if (res.ok) {
				const json = await res.json();
				return (Array.isArray(json.items) ? json.items : []).filter((it) => it.title).map((it) => {
					const parsed = cleanPlaylistTrackTitleAndArtist(it.title || "", it.artist || "");
					return {
						title: parsed.title,
						artist: parsed.artist,
						duration: typeof it.duration === "number" ? it.duration : 0,
						videoId: it.videoId,
						thumbnail: it.thumbnail
					};
				});
			}
		} catch {
			return [];
		}
		return [];
	}
	try {
		return await raceParallelEndpoints(PIPED_INSTANCES.slice(0, 3).map((instance) => async (signal) => {
			const res = await fetchJsonWithTimeout(`${instance}/playlists/${encodeURIComponent(playlistId)}`, PARALLEL_RACE_TIMEOUT_MS, signal);
			if (!res.ok || !res.data) throw new Error("Piped playlist fetch failed");
			const items = (Array.isArray(res.data.relatedStreams) ? res.data.relatedStreams : []).filter((s) => s.title).map((s) => {
				const m = s.url?.match(/[?&]v=([^&]+)/) || s.url?.match(/\/watch\/([^/?]+)/);
				const parsed = cleanPlaylistTrackTitleAndArtist(s.title || "", s.uploaderName || "");
				return {
					title: parsed.title,
					artist: parsed.artist,
					duration: typeof s.duration === "number" ? Math.round(s.duration) : 0,
					videoId: m?.[1],
					thumbnail: s.thumbnail
				};
			});
			if (items.length === 0) throw new Error("Empty playlist");
			return items;
		}));
	} catch {
		return [];
	}
}
async function fetchLastFmTopTracksIndonesia(limit = 20) {
	try {
		const res = await fetchJsonWithTimeout(`https://ws.audioscrobbler.com/2.0/?method=geo.gettoptracks&country=indonesia&api_key=b25b959554ed76058ac220b7b2e0a026&format=json&limit=${limit}`, 4e3);
		if (!res.ok || !res.data) return [];
		return (Array.isArray(res.data?.tracks?.track) ? res.data.tracks.track : []).map((item) => {
			const title = item.name?.trim() || "";
			const artist = item.artist?.name?.trim() || "";
			const rawDur = Number(item.duration || 0);
			if (!title || !artist) return null;
			return {
				title,
				artist,
				duration: Number.isFinite(rawDur) && rawDur > 0 ? Math.round(rawDur) : 0
			};
		}).filter((x) => x !== null);
	} catch {
		return [];
	}
}
async function fetchPipedChartPlaylistTracks(playlistQueries, knownPlaylistIds = []) {
	const searchedLists = await Promise.allSettled(playlistQueries.map((q) => searchPipedPlaylists(q)));
	const selectedIds = [...knownPlaylistIds];
	for (const res of searchedLists) {
		if (res.status !== "fulfilled") continue;
		const preferred = res.value.filter((p) => (p.videos === 0 || p.videos >= 10) && !CHART_MIX_BLOCKLIST_RE.test(p.name));
		const pool = preferred.length > 0 ? preferred : res.value;
		for (const p of pool.slice(0, 2)) if (!selectedIds.includes(p.id)) selectedIds.push(p.id);
	}
	if (selectedIds.length === 0) return [];
	const fetched = await Promise.allSettled(selectedIds.slice(0, 3).map((id) => fetchPipedPlaylistItems(id)));
	const out = [];
	for (const r of fetched) {
		if (r.status !== "fulfilled") continue;
		for (const item of r.value) {
			if (CHART_MIX_BLOCKLIST_RE.test(`${item.title} ${item.artist}`)) continue;
			if (typeof item.duration === "number" && item.duration > 0) {
				if (item.duration <= 90 || item.duration > 600) continue;
			}
			out.push(item);
		}
	}
	return out;
}
async function enrichChartCandidatesWithItunesCovers(candidates, mood, options) {
	const seenKeys = /* @__PURE__ */ new Set();
	const uniqueCandidates = [];
	for (const cand of candidates) {
		const key = normalizeTitleDedupeKey(cand.title);
		if (!key || seenKeys.has(key)) continue;
		if (CHART_MIX_BLOCKLIST_RE.test(`${cand.title} ${cand.artist}`)) continue;
		if (BLOCKED_SPAM_KEYWORDS.some((kw) => `${cand.title} ${cand.artist}`.toLowerCase().includes(kw))) continue;
		seenKeys.add(key);
		uniqueCandidates.push(cand);
		if (uniqueCandidates.length >= 22) break;
	}
	const enriched = [];
	const batchSize = 6;
	for (let i = 0; i < uniqueCandidates.length; i += batchSize) {
		const batch = uniqueCandidates.slice(i, i + batchSize);
		const results = await Promise.allSettled(batch.map(async (cand) => {
			const bestMatch = (await searchItunesMetadata(`${cand.title} ${cand.artist}`.trim(), 3)).map((it) => ({
				it,
				score: scoreStrictTrackMatch(cand.title, cand.artist, it.title, it.artist)
			})).filter((entry) => entry.score >= 0 && isCleanQualityTrack(entry.it)).sort((a, b) => b.score - a.score)[0]?.it;
			if (bestMatch) {
				const finalDuration = bestMatch.duration > 50 ? bestMatch.duration : cand.duration && cand.duration > 90 && cand.duration <= 600 ? cand.duration : bestMatch.duration;
				const track = {
					...bestMatch,
					artworkUrl: upgradeItunesArtwork(bestMatch.artworkUrl),
					duration: finalDuration,
					mood: mood ?? bestMatch.mood,
					preferredEffect: options?.preferredEffect ?? bestMatch.preferredEffect
				};
				return isCleanQualityTrack(track) ? track : null;
			}
			if (options?.allowPipedFallback && cand.videoId && cand.thumbnail && typeof cand.duration === "number" && cand.duration > 90 && cand.duration <= 600) {
				const fallbackTrack = {
					id: `piped_${cand.videoId}`,
					title: cand.title,
					artist: cand.artist,
					artworkUrl: cand.thumbnail,
					streamUrl: "",
					pipedVideoId: cand.videoId,
					searchQuery: `${cand.title} ${cand.artist}`,
					source: "piped",
					duration: cand.duration,
					mood,
					preferredEffect: options.preferredEffect
				};
				return isCleanQualityTrack(fallbackTrack) ? fallbackTrack : null;
			}
			return null;
		}));
		for (const r of results) if (r.status === "fulfilled" && r.value) enriched.push(r.value);
		if (enriched.length >= 16) break;
	}
	return deduplicateTracksByTitle(enriched).slice(0, 18);
}
async function queryPipedSearchInstance(instance, term, limit, timeoutMs, signal) {
	const res = await fetchJsonWithTimeout(`${instance}/search?q=${encodeURIComponent(term)}&filter=music_songs`, timeoutMs, signal);
	if (!res.ok || !res.data) throw new Error("Piped search failed");
	const tracks = (Array.isArray(res.data.items) ? res.data.items.slice(0, limit) : []).map(normalizePipedTrack).filter((t) => t !== null);
	if (tracks.length === 0) throw new Error("Empty piped tracks");
	return tracks;
}
async function queryInvidiousSearchInstance(instance, term, limit, timeoutMs, signal) {
	const res = await fetchJsonWithTimeout(`${instance}/api/v1/search?q=${encodeURIComponent(term)}&type=video`, timeoutMs, signal);
	if (!res.ok || !Array.isArray(res.data)) throw new Error("Invidious search failed");
	const tracks = res.data.slice(0, limit).map((item) => normalizePipedTrack({
		url: item.videoId ? `/watch?v=${item.videoId}` : "",
		title: item.title,
		uploaderName: item.author || "YouTube Music",
		duration: item.lengthSeconds || 180,
		thumbnail: item.videoId ? `https://i.ytimg.com/vi/${encodeURIComponent(item.videoId)}/hqdefault.jpg` : ""
	})).filter((t) => t !== null);
	if (tracks.length === 0) throw new Error("Empty invidious tracks");
	return tracks;
}
async function searchPiped(term, limit = 12, signal) {
	if (isWebServerOrigin()) {
		try {
			const res = await fetchWithTimeout(`/api/piped-search?q=${encodeURIComponent(term)}`, 2400, signal);
			if (res.ok) {
				const json = await res.json();
				return (Array.isArray(json.items) ? json.items.slice(0, limit) : []).map(normalizePipedTrack).filter((t) => t !== null);
			}
		} catch {}
		return [];
	}
	const tier1Runners = [
		(sig) => queryPipedSearchInstance(PIPED_INSTANCES[0], term, limit, RACE_TIMEOUT_MS, sig),
		(sig) => queryPipedSearchInstance(PIPED_INSTANCES[1], term, limit, RACE_TIMEOUT_MS, sig),
		(sig) => queryInvidiousSearchInstance(INVIDIOUS_INSTANCES[0], term, limit, RACE_TIMEOUT_MS, sig)
	];
	try {
		return await raceParallelEndpoints(tier1Runners, RACE_TIMEOUT_MS, signal);
	} catch (err) {
		if (signal?.aborted || err instanceof DOMException && err.name === "AbortError") return [];
	}
	const tier2Runners = [
		(sig) => queryPipedSearchInstance(PIPED_INSTANCES[2], term, limit, RACE_TIMEOUT_MS, sig),
		(sig) => queryInvidiousSearchInstance(INVIDIOUS_INSTANCES[1], term, limit, RACE_TIMEOUT_MS, sig),
		(sig) => queryInvidiousSearchInstance(INVIDIOUS_INSTANCES[2], term, limit, RACE_TIMEOUT_MS, sig)
	];
	try {
		return await raceParallelEndpoints(tier2Runners, RACE_TIMEOUT_MS, signal);
	} catch {
		return [];
	}
}
async function queryPipedStreamInstance(instance, videoId, timeoutMs, signal) {
	const res = await fetchJsonWithTimeout(`${instance}/streams/${encodeURIComponent(videoId)}`, timeoutMs, signal);
	if (!res.ok || !res.data) throw new Error("Piped stream failed");
	const sorted = (Array.isArray(res.data.audioStreams) ? res.data.audioStreams : []).filter((s) => typeof s.url === "string" && /^https?:\/\//i.test(s.url)).sort((a, b) => {
		const formatDiff = rankAudioStreamFormat(b.mimeType || b.format, b.url) - rankAudioStreamFormat(a.mimeType || a.format, a.url);
		if (formatDiff !== 0) return formatDiff;
		return (b.bitrate || 0) - (a.bitrate || 0);
	});
	if (sorted.length === 0) throw new Error("No audio streams");
	return {
		urls: sorted.map((s) => s.url).slice(0, 3),
		duration: typeof res.data.duration === "number" ? Math.round(res.data.duration) : 0
	};
}
async function queryInvidiousStreamInstance(instance, videoId, timeoutMs, signal) {
	const res = await fetchJsonWithTimeout(`${instance}/api/v1/videos/${encodeURIComponent(videoId)}`, timeoutMs, signal);
	if (!res.ok || !res.data) throw new Error("Invidious stream failed");
	const sorted = (Array.isArray(res.data.adaptiveFormats) ? res.data.adaptiveFormats : []).filter((s) => typeof s.url === "string" && /^https?:\/\//i.test(s.url) && typeof s.type === "string" && s.type.startsWith("audio/")).sort((a, b) => {
		const formatDiff = rankAudioStreamFormat(b.type, b.url) - rankAudioStreamFormat(a.type, a.url);
		if (formatDiff !== 0) return formatDiff;
		return Number(b.bitrate || 0) - Number(a.bitrate || 0);
	});
	if (sorted.length === 0) throw new Error("No audio formats");
	return {
		urls: sorted.map((s) => s.url).slice(0, 3),
		duration: typeof res.data.lengthSeconds === "number" ? Math.round(res.data.lengthSeconds) : 0
	};
}
async function resolvePipedStreamWithMeta(videoId, signal) {
	if (isWebServerOrigin()) {
		try {
			const res = await fetchWithTimeout(`/api/piped-streams?id=${encodeURIComponent(videoId)}`, 2600, signal);
			if (res.ok) {
				const json = await res.json();
				const sorted = (Array.isArray(json.audioStreams) ? json.audioStreams : []).filter((s) => typeof s.url === "string" && s.url.startsWith("https://")).sort((a, b) => {
					const formatDiff = rankAudioStreamFormat(b.mimeType || b.format, b.url) - rankAudioStreamFormat(a.mimeType || a.format, a.url);
					if (formatDiff !== 0) return formatDiff;
					return (b.bitrate || 0) - (a.bitrate || 0);
				});
				if (sorted.length > 0) return {
					urls: sorted.map((s) => s.url).slice(0, 3),
					duration: typeof json.duration === "number" ? Math.round(json.duration) : 0
				};
			}
		} catch {}
		return {
			urls: [],
			duration: 0
		};
	}
	const tier1Runners = [
		(sig) => queryPipedStreamInstance(PIPED_INSTANCES[0], videoId, RACE_TIMEOUT_MS, sig),
		(sig) => queryPipedStreamInstance(PIPED_INSTANCES[1], videoId, RACE_TIMEOUT_MS, sig),
		(sig) => queryInvidiousStreamInstance(INVIDIOUS_INSTANCES[0], videoId, RACE_TIMEOUT_MS, sig)
	];
	try {
		return await raceParallelEndpoints(tier1Runners, RACE_TIMEOUT_MS, signal);
	} catch (err) {
		if (signal?.aborted || err instanceof DOMException && err.name === "AbortError") return {
			urls: [],
			duration: 0
		};
	}
	const tier2Runners = [
		(sig) => queryPipedStreamInstance(PIPED_INSTANCES[2], videoId, RACE_TIMEOUT_MS, sig),
		(sig) => queryInvidiousStreamInstance(INVIDIOUS_INSTANCES[1], videoId, RACE_TIMEOUT_MS, sig),
		(sig) => queryInvidiousStreamInstance(INVIDIOUS_INSTANCES[2], videoId, RACE_TIMEOUT_MS, sig)
	];
	try {
		return await raceParallelEndpoints(tier2Runners, RACE_TIMEOUT_MS, signal);
	} catch {
		return {
			urls: [],
			duration: 0
		};
	}
}
var CHART_CACHE_TTL_MS = 3e5;
var moodChartCache = /* @__PURE__ */ new Map();
var eraChartCache = /* @__PURE__ */ new Map();
var BLOCKED_SPAM_KEYWORDS = [
	"angel bite",
	"flower in a hurri",
	"giii rip",
	"parodi",
	"parody",
	"puting beliung",
	"prankstar",
	"ringtone",
	"karaoke",
	"siaran ulang",
	"siaran langsung",
	"podcast",
	"mixtape",
	"kompilasi",
	"compilation",
	"reaction",
	"live streaming",
	"kumpulan lagu",
	"seruni vela",
	"akustik minimal",
	"dj kane",
	"instrumental)",
	"in the style of",
	"tribute to",
	"1 jam",
	"nonstop",
	"full album",
	"medley"
];
var BLOCKED_NON_MUSIC_WORD_RE = /\b(siaran\s*ulang|siaran\s*langsung|podcast|full\s*album|mixtape|kompilasi|compilation|reaction|karaoke|replay)\b/i;
function isCleanQualityTrack(track) {
	const combined = `${track.title} ${track.artist}`.toLowerCase();
	if (BLOCKED_SPAM_KEYWORDS.some((kw) => combined.includes(kw)) || BLOCKED_NON_MUSIC_WORD_RE.test(combined)) return false;
	if (typeof track.duration !== "number" || track.duration <= 90 || track.duration > 480) return false;
	if (!track.artworkUrl || !track.artworkUrl.startsWith("https://")) return false;
	if (track.artworkUrl.includes("mzstatic.com") && !track.artworkUrl.includes("600x600bb")) return false;
	return true;
}
function filterCleanIndonesianTracks(tracks, minYear = 2018) {
	return tracks.filter((t) => {
		if (!isCleanQualityTrack(t)) return false;
		if (minYear > 0 && t.releaseDate) {
			const yr = Number(t.releaseDate.slice(0, 4));
			if (Number.isFinite(yr) && yr > 0 && yr < minYear) return false;
		}
		return true;
	});
}
function rankTracksByRecencyAndPopularity(lists, mood, freshnessJitter = 0) {
	const scored = /* @__PURE__ */ new Map();
	const msPerYear = 31536e6;
	for (const list of lists) list.forEach((track, rankIndex) => {
		if (!isCleanQualityTrack(track)) return;
		const key = normalizeTitleDedupeKey(track.title);
		if (!key) return;
		const releaseMs = track.releaseDate ? Date.parse(track.releaseDate) : NaN;
		const yearScore = Number.isFinite(releaseMs) ? releaseMs / msPerYear * 2.2 : 112;
		const popularityScore = -rankIndex * .45;
		const jitter = freshnessJitter > 0 ? (Math.random() - .5) * freshnessJitter : 0;
		const score = yearScore + popularityScore + jitter;
		const existing = scored.get(key);
		if (!existing || score > existing.score) scored.set(key, {
			track: mood ? {
				...track,
				mood
			} : track,
			score
		});
	});
	return Array.from(scored.values()).sort((a, b) => b.score - a.score).map((entry) => entry.track);
}
var YOUTUBE_TOP_100_INDONESIA_PLAYLIST_ID = "PL4fGSI1pDJn5ObxTlEPlkkornHXUiKX1z";
var MULTI_CHART_CACHE_TTL_MS = 144e5;
var CHART_SOURCE_TIMEOUT_MS = 3e3;
var MULTI_CHART_ANTI_SPAM_RE = /\b(podcast|full\s*album|kompilasi|compilation|kumpulan\s*lagu|1\s*jam|nonstop|megamix|mixtape|medley|parodi|parody|karaoke|ringtone|fancam|concert\s*cam|live\s*at|live\s*in|live\s*session|rekaman|reaction|unboxing|vlog|tutorial|episode|ep\.?\s*\d+|angel\s*bite|flower\s*in\s*a\s*hurri|giii\s*rip|puting\s*beliung|prankstar|seruni\s*vela|akustik\s*minimal|dj\s*kane|in\s*the\s*style\s*of|tribute\s*to)\b/i;
function isCleanMultiChartCandidate(cand) {
	const combined = `${cand.title} ${cand.artist}`.trim();
	if (!cand.title.trim() || !cand.artist.trim()) return false;
	if (MULTI_CHART_ANTI_SPAM_RE.test(combined)) return false;
	if (typeof cand.duration === "number" && cand.duration > 0) {
		if (cand.duration < 110 || cand.duration > 420) return false;
	}
	return true;
}
function isRecentReleaseWithin6Months(releaseDate, nowMs = Date.now()) {
	if (!releaseDate) return false;
	const ms = Date.parse(releaseDate);
	if (!Number.isFinite(ms)) return false;
	return ms <= nowMs + 6048e5 && nowMs - ms <= 158112e5;
}
function mergeAndScoreMultiPlatformCharts(candidates, nowMs = Date.now()) {
	const buckets = /* @__PURE__ */ new Map();
	for (const raw of candidates) {
		const cleaned = raw.platform === "youtube" ? cleanPlaylistTrackTitleAndArtist(raw.title, raw.artist) : {
			title: raw.title.trim(),
			artist: raw.artist.trim()
		};
		if (!isCleanMultiChartCandidate({
			title: cleaned.title,
			artist: cleaned.artist,
			duration: raw.duration
		})) continue;
		const titleKey = normalizeTitleDedupeKey(cleaned.title);
		const primaryArtistKey = extractPrimaryArtistKey(cleaned.artist);
		if (!titleKey || !primaryArtistKey) continue;
		const list = buckets.get(titleKey) || [];
		let matched = list.find((entry) => entry.primaryArtistKey === primaryArtistKey || artistsOverlap(entry.artist, cleaned.artist));
		const safeRank = raw.rank > 0 ? raw.rank : 30;
		const safeDur = typeof raw.duration === "number" && raw.duration >= 110 && raw.duration <= 420 ? Math.round(raw.duration) : 0;
		const safeArt = raw.artworkUrl && raw.artworkUrl.startsWith("https://") ? upgradeItunesArtwork(raw.artworkUrl) : "";
		if (!matched) {
			matched = {
				titleKey,
				primaryArtistKey,
				title: cleaned.title,
				artist: cleaned.artist,
				duration: safeDur,
				artworkUrl: safeArt,
				videoId: raw.videoId,
				releaseDate: raw.releaseDate,
				listeners: raw.listeners && raw.listeners > 0 ? raw.listeners : 0,
				bestRank: safeRank,
				rankSum: safeRank,
				platforms: /* @__PURE__ */ new Set([raw.platform])
			};
			list.push(matched);
			buckets.set(titleKey, list);
		} else {
			matched.platforms.add(raw.platform);
			matched.bestRank = Math.min(matched.bestRank, safeRank);
			matched.rankSum += safeRank;
			if (safeDur > 0 && matched.duration === 0) matched.duration = safeDur;
			if (raw.videoId && !matched.videoId) matched.videoId = raw.videoId;
			if (raw.releaseDate && !matched.releaseDate) matched.releaseDate = raw.releaseDate;
			if (raw.listeners && raw.listeners > matched.listeners) matched.listeners = raw.listeners;
			if (safeArt && (!matched.artworkUrl || safeArt.includes("600x600bb") && !matched.artworkUrl.includes("600x600bb"))) matched.artworkUrl = safeArt;
			if (raw.platform === "apple" || raw.platform === "deezer") {
				matched.title = cleaned.title;
				matched.artist = cleaned.artist;
			}
		}
	}
	const scored = [];
	for (const entries of buckets.values()) for (const entry of entries) {
		const platformList = Array.from(entry.platforms);
		const isRecent = isRecentReleaseWithin6Months(entry.releaseDate, nowMs);
		let score = Math.max(1, 35 - entry.bestRank);
		if (entry.platforms.size > 1) score += 50 + (entry.platforms.size - 2) * 14;
		if (entry.bestRank <= 15) score += 25;
		if (isRecent) score += 15;
		if (entry.listeners > 0) score += Math.min(18, Math.log10(entry.listeners + 1) * 2.5);
		const idBase = `${entry.titleKey}::${entry.primaryArtistKey}`.replace(/[^a-z0-9]+/g, "_").slice(0, 48);
		const track = {
			id: entry.videoId ? `chart_yt_${entry.videoId}` : `chart_${idBase}`,
			title: entry.title,
			artist: entry.artist,
			artworkUrl: entry.artworkUrl,
			streamUrl: "",
			source: entry.videoId ? "piped" : "itunes",
			duration: entry.duration || 210,
			mood: "Viral TikTok",
			searchQuery: `${entry.title} ${entry.artist}`.trim(),
			...entry.videoId ? { pipedVideoId: entry.videoId } : {},
			...entry.releaseDate ? { releaseDate: entry.releaseDate } : {},
			...entry.listeners > 0 ? { listeners: entry.listeners } : {}
		};
		scored.push({
			track,
			score,
			platforms: platformList,
			bestRank: entry.bestRank,
			isRecent
		});
	}
	return scored.sort((a, b) => {
		if (b.score !== a.score) return b.score - a.score;
		return a.bestRank - b.bestRank;
	});
}
async function fetchYoutubeMusicTrendingIndonesia() {
	if (isWebServerOrigin()) {
		try {
			const res = await fetchWithTimeout("/api/piped-trending?region=ID", CHART_SOURCE_TIMEOUT_MS);
			if (res.ok) {
				const json = await res.json();
				return (Array.isArray(json.items) ? json.items : []).filter((it) => it.title).map((it, idx) => ({
					platform: "youtube",
					title: it.title || "",
					artist: it.artist || "YouTube Music",
					duration: typeof it.duration === "number" ? it.duration : 0,
					rank: typeof it.rank === "number" && it.rank > 0 ? it.rank : idx + 1,
					videoId: it.videoId,
					artworkUrl: it.thumbnail
				}));
			}
		} catch {
			return [];
		}
		return [];
	}
	const fetchDirectTrending = async () => {
		try {
			return await Promise.any(PIPED_INSTANCES.map(async (base) => {
				const res = await fetchJsonWithTimeout(`${base}/trending?region=ID`, CHART_SOURCE_TIMEOUT_MS);
				if (!res.ok || !Array.isArray(res.data)) throw new Error("Piped trending failed");
				const items = res.data.map((it, idx) => {
					const vid = (it.url?.match(/[?&]v=([^&]+)/) || it.url?.match(/\/watch\/([^/?]+)/))?.[1];
					const dur = typeof it.duration === "number" ? Math.round(it.duration) : 0;
					if (!vid || !it.title) return null;
					if (dur > 0 && (dur < 110 || dur > 420)) return null;
					return {
						platform: "youtube",
						title: it.title,
						artist: it.uploaderName || "YouTube Music",
						duration: dur,
						rank: idx + 1,
						videoId: vid,
						artworkUrl: it.thumbnail
					};
				}).filter((x) => x !== null);
				if (items.length === 0) throw new Error("Empty trending");
				return items;
			}));
		} catch {
			return [];
		}
	};
	const [trendingRes, playlistItems] = await Promise.allSettled([fetchDirectTrending(), fetchPipedChartPlaylistTracks(["Top 100 Music Videos Indonesia", "Trending Music Indonesia"], [YOUTUBE_TOP_100_INDONESIA_PLAYLIST_ID])]);
	const out = [];
	if (trendingRes.status === "fulfilled") out.push(...trendingRes.value);
	if (playlistItems.status === "fulfilled") playlistItems.value.forEach((it, idx) => {
		out.push({
			platform: "youtube",
			title: it.title,
			artist: it.artist,
			duration: it.duration,
			rank: idx + 1,
			videoId: it.videoId,
			artworkUrl: it.thumbnail
		});
	});
	return out;
}
async function fetchDeezerTopChart() {
	if (isWebServerOrigin()) {
		try {
			const res = await fetchWithTimeout("/api/deezer-chart", CHART_SOURCE_TIMEOUT_MS);
			if (res.ok) {
				const json = await res.json();
				return (Array.isArray(json.items) ? json.items : []).filter((it) => it.title && it.artist).map((it, idx) => ({
					platform: "deezer",
					title: it.title || "",
					artist: it.artist || "",
					duration: typeof it.duration === "number" ? it.duration : 0,
					rank: typeof it.rank === "number" && it.rank > 0 ? it.rank : idx + 1,
					artworkUrl: it.thumbnail
				}));
			}
		} catch {
			return [];
		}
		return [];
	}
	try {
		const res = await fetchJsonWithTimeout("https://api.deezer.com/chart/0/tracks?limit=30", CHART_SOURCE_TIMEOUT_MS);
		if (!res.ok || !res.data) return [];
		return (Array.isArray(res.data.data) ? res.data.data : []).map((it, idx) => {
			const title = it.title?.trim() || "";
			const artist = it.artist?.name?.trim() || "";
			if (!title || !artist) return null;
			return {
				platform: "deezer",
				title,
				artist,
				duration: typeof it.duration === "number" ? Math.round(it.duration) : 0,
				rank: typeof it.position === "number" && it.position > 0 ? it.position : idx + 1,
				artworkUrl: it.album?.cover_xl || it.album?.cover_big || ""
			};
		}).filter((x) => x !== null);
	} catch {
		return [];
	}
}
async function fetchAppleItunesTop30Indonesia(limit = 30) {
	if (isWebServerOrigin() && limit === 30) try {
		const res = await fetchWithTimeout("/api/itunes-topsongs", CHART_SOURCE_TIMEOUT_MS);
		if (res.ok) {
			const json = await res.json();
			const items = (Array.isArray(json.items) ? json.items : []).filter((it) => it.title && it.artist).map((it, idx) => ({
				platform: "apple",
				title: it.title || "",
				artist: it.artist || "",
				rank: typeof it.rank === "number" && it.rank > 0 ? it.rank : idx + 1,
				artworkUrl: it.thumbnail,
				releaseDate: it.releaseDate
			}));
			if (items.length > 0) return items;
		}
	} catch {}
	try {
		const res = await fetchJsonWithTimeout(`https://itunes.apple.com/id/rss/topsongs/limit=${limit}/json`, 4500);
		if (!res.ok || !res.data) return [];
		return (Array.isArray(res.data?.feed?.entry) ? res.data.feed.entry : []).map((entry, idx) => {
			const title = entry["im:name"]?.label?.trim() || "";
			const artist = entry["im:artist"]?.label?.trim() || "";
			if (!title || !artist) return null;
			const imgs = Array.isArray(entry["im:image"]) ? entry["im:image"] : [];
			const rawThumb = imgs[imgs.length - 1]?.label || "";
			return {
				platform: "apple",
				title,
				artist,
				rank: idx + 1,
				artworkUrl: rawThumb ? upgradeItunesArtwork(rawThumb) : "",
				releaseDate: entry["im:releaseDate"]?.label
			};
		}).filter((x) => x !== null);
	} catch {
		return [];
	}
}
async function fetchLastFmMultiPlatformCharts() {
	if (isWebServerOrigin()) {
		try {
			const res = await fetchWithTimeout("/api/lastfm-charts", CHART_SOURCE_TIMEOUT_MS);
			if (res.ok) {
				const json = await res.json();
				return (Array.isArray(json.items) ? json.items : []).filter((it) => it.title && it.artist).map((it, idx) => ({
					platform: "lastfm",
					title: it.title || "",
					artist: it.artist || "",
					duration: typeof it.duration === "number" ? it.duration : 0,
					listeners: typeof it.listeners === "number" ? it.listeners : 0,
					rank: typeof it.rank === "number" && it.rank > 0 ? it.rank : idx + 1
				}));
			}
		} catch {
			return [];
		}
		return [];
	}
	const [geoRes, globalRes] = await Promise.allSettled([fetchJsonWithTimeout("https://ws.audioscrobbler.com/2.0/?method=geo.gettoptracks&country=indonesia&api_key=b25b959554ed76058ac220b7b2e0a026&format=json&limit=25", CHART_SOURCE_TIMEOUT_MS), fetchJsonWithTimeout("https://ws.audioscrobbler.com/2.0/?method=chart.gettoptracks&api_key=b25b959554ed76058ac220b7b2e0a026&format=json&limit=25", CHART_SOURCE_TIMEOUT_MS)]);
	const parseTracks = (settled) => {
		if (settled.status !== "fulfilled" || !settled.value.ok || !settled.value.data) return [];
		return (Array.isArray(settled.value.data?.tracks?.track) ? settled.value.data.tracks.track : []).map((it, idx) => {
			const title = it.name?.trim() || "";
			const artist = it.artist?.name?.trim() || "";
			const dur = Number(it.duration || 0);
			const listeners = Number(it.listeners || 0);
			if (!title || !artist) return null;
			return {
				platform: "lastfm",
				title,
				artist,
				duration: Number.isFinite(dur) && dur > 0 ? Math.round(dur) : 0,
				listeners: Number.isFinite(listeners) && listeners > 0 ? listeners : 0,
				rank: idx + 1
			};
		}).filter((x) => x !== null);
	};
	return [...parseTracks(geoRes), ...parseTracks(globalRes)];
}
async function enrichTracksWithItunesHdMetadata(entries, maxCount = 20) {
	const head = entries.slice(0, maxCount);
	return (await Promise.allSettled(head.map(async (entry) => {
		const t = entry.track;
		if (t.artworkUrl.includes("mzstatic.com") && t.artworkUrl.includes("600x600bb") && Boolean(t.releaseDate) && t.duration >= 110) return entry;
		try {
			const res = await fetchJsonWithTimeout(`https://itunes.apple.com/search?term=${encodeURIComponent(`${t.title} ${t.artist}`.trim())}&country=ID&media=music&entity=song&limit=3&lang=en_us`, CHART_SOURCE_TIMEOUT_MS);
			if (!res.ok || !res.data) return isCleanQualityTrack(t) ? entry : null;
			const bestMatch = (Array.isArray(res.data.results) ? res.data.results : []).map(normalizeItunesTrack).filter((x) => x !== null).map((it) => ({
				it,
				score: scoreStrictTrackMatch(t.title, t.artist, it.title, it.artist)
			})).filter((x) => x.score >= 0).sort((a, b) => b.score - a.score)[0]?.it;
			if (bestMatch) {
				const finalDuration = bestMatch.duration >= 110 && bestMatch.duration <= 420 ? bestMatch.duration : t.duration;
				if (finalDuration < 110 || finalDuration > 420) return null;
				const mergedTrack = {
					...bestMatch,
					artworkUrl: upgradeItunesArtwork(bestMatch.artworkUrl),
					duration: finalDuration,
					mood: "Viral TikTok",
					...t.listeners ? { listeners: t.listeners } : {}
				};
				const recentBonus = !entry.isRecent && isRecentReleaseWithin6Months(mergedTrack.releaseDate) ? 15 : 0;
				return {
					...entry,
					track: mergedTrack,
					score: entry.score + recentBonus,
					isRecent: entry.isRecent || recentBonus > 0
				};
			}
		} catch {}
		return isCleanQualityTrack(t) && t.duration >= 110 && t.duration <= 420 ? entry : null;
	}))).filter((r) => r.status === "fulfilled" && r.value !== null).map((r) => r.value).sort((a, b) => {
		if (b.score !== a.score) return b.score - a.score;
		return a.bestRank - b.bestRank;
	});
}
var VIRAL_DATA_VERSION_STORAGE_KEY = "soundway_viral_data_version_v1";
var LATIN_CATALOG_VERSION_KEY = "soundway_latin_catalog_v2";
var PRESERVED_USER_STORAGE_KEYS = /* @__PURE__ */ new Set([
	"soundway_playlists_v1",
	"soundway_search_history_v1",
	"soundway_liked_v1",
	"soundway_user_taste_profile_v1",
	"soundway_repeat_mode_v1",
	"soundway_lyrics_size_v1",
	"soundway_lyrics_tr_enabled",
	"soundway_8d_enabled",
	"soundway_volume",
	"soundway_night_comfort",
	"soundway_auto_skip",
	"soundway_home_tracks_cache_v1",
	VIRAL_DATA_VERSION_STORAGE_KEY,
	LATIN_CATALOG_VERSION_KEY
]);
function purgeStaleSearchCatalogCaches() {
	if (typeof localStorage === "undefined") return false;
	try {
		if (localStorage.getItem("soundway_latin_catalog_v2") === "2") return false;
		const keysToRemove = [];
		for (let i = 0; i < localStorage.length; i++) {
			const key = localStorage.key(i);
			if (!key) continue;
			if (key.startsWith("soundclub_") || key.startsWith("soundway_search_cache") || key.startsWith("soundway_catalog_") || key === "soundway_multi_charts_v1" || key.startsWith("soundway_") && !PRESERVED_USER_STORAGE_KEYS.has(key) && !key.startsWith("soundway_user_taste") && !key.startsWith("soundway_lyrics_")) keysToRemove.push(key);
		}
		for (const k of keysToRemove) localStorage.removeItem(k);
		streamCache.clear();
		moodChartCache.clear();
		eraChartCache.clear();
		localStorage.setItem(LATIN_CATALOG_VERSION_KEY, "2");
		return true;
	} catch {
		return false;
	}
}
var inFlightMultiCharts = null;
var inFlightViralTikTok = null;
var lastViralCacheMeta = null;
function getLastViralCacheMeta() {
	return lastViralCacheMeta;
}
function syncBrowserViralCacheVersion(dataVersion) {
	if (!dataVersion || typeof localStorage === "undefined") return false;
	try {
		if (localStorage.getItem("soundway_viral_data_version_v1") === dataVersion) return false;
		const keysToDelete = [];
		for (let i = 0; i < localStorage.length; i++) {
			const key = localStorage.key(i);
			if (key && (key.startsWith("soundclub_") || key.startsWith("soundway_") && !PRESERVED_USER_STORAGE_KEYS.has(key) && !key.startsWith("soundway_lyrics_"))) keysToDelete.push(key);
		}
		for (const k of keysToDelete) localStorage.removeItem(k);
		if (typeof sessionStorage !== "undefined") {
			const sessionKeysToDelete = [];
			for (let i = 0; i < sessionStorage.length; i++) {
				const key = sessionStorage.key(i);
				if (key && (key.startsWith("soundclub_") || key.startsWith("soundway_"))) sessionKeysToDelete.push(key);
			}
			for (const k of sessionKeysToDelete) sessionStorage.removeItem(k);
		}
		moodChartCache.clear();
		eraChartCache.clear();
		localStorage.setItem(VIRAL_DATA_VERSION_STORAGE_KEY, dataVersion);
		return true;
	} catch {
		return false;
	}
}
function getCuratedViralFallbackTracks() {
	return deduplicateTracksByTitle(filterCleanIndonesianTracks(STARTER_TRACKS_BY_MOOD["Viral TikTok"] || [], 0));
}
async function fetchCorsFriendlyItunesViralIndonesia() {
	const [rssRes, hitsIdRes] = await Promise.allSettled([fetchAppleItunesTop30Indonesia(15), searchItunesMetadata("Garam Madu Komang Sial Bernadya Mahalini", 12, "ID")]);
	const scoredRss = mergeAndScoreMultiPlatformCharts(rssRes.status === "fulfilled" ? rssRes.value : []);
	const rssTracks = (scoredRss.length > 0 ? await enrichTracksWithItunesHdMetadata(scoredRss, 15) : []).map((e) => ({
		...e.track,
		mood: "Viral TikTok"
	}));
	const directHits = hitsIdRes.status === "fulfilled" ? filterCleanIndonesianTracks(hitsIdRes.value, 2018).map((t) => ({
		...t,
		mood: "Viral TikTok"
	})) : [];
	return deduplicateTracksByTitle([
		...rssTracks,
		...directHits,
		...getCuratedViralFallbackTracks()
	]).slice(0, 15);
}
async function fetchBackendViralTikTok(forceRefresh = false) {
	if (isWebServerOrigin()) {
		const runFetch = async () => {
			try {
				const res = await fetchWithTimeout(`/api/viral-tiktok${forceRefresh ? "?refresh=1" : ""}`, 9e3);
				if (res.ok) {
					const json = await res.json();
					if (json.dataVersion) syncBrowserViralCacheVersion(json.dataVersion);
					if (typeof json.expiresAt === "number" && typeof json.updatedAt === "number") lastViralCacheMeta = {
						updatedAt: json.updatedAt,
						expiresAt: json.expiresAt,
						dataVersion: json.dataVersion || ""
					};
					const clean = deduplicateTracksByTitle((Array.isArray(json.tracks) ? json.tracks : []).filter(isCleanQualityTrack));
					if (clean.length > 0) return clean;
				}
			} catch {}
			return await fetchCorsFriendlyItunesViralIndonesia();
		};
		if (forceRefresh) return await runFetch();
		if (!inFlightViralTikTok) inFlightViralTikTok = runFetch().finally(() => {
			inFlightViralTikTok = null;
		});
		return await inFlightViralTikTok;
	}
	try {
		const multi = await buildFreshMultiPlatformCharts();
		if (multi.allRankedTracks.length >= 9) return multi.allRankedTracks;
		if (multi.allRankedTracks.length > 0) return deduplicateTracksByTitle([...multi.allRankedTracks, ...getCuratedViralFallbackTracks()]).slice(0, 18);
	} catch {}
	return await fetchCorsFriendlyItunesViralIndonesia();
}
async function buildFreshMultiPlatformCharts() {
	const [ytRes, deezerRes, appleRes, lastFmRes] = await Promise.allSettled([
		fetchYoutubeMusicTrendingIndonesia(),
		fetchDeezerTopChart(),
		fetchAppleItunesTop30Indonesia(15),
		fetchLastFmMultiPlatformCharts()
	]);
	const ytCandidates = ytRes.status === "fulfilled" ? ytRes.value : [];
	const deezerCandidates = deezerRes.status === "fulfilled" ? deezerRes.value : [];
	const appleCandidates = appleRes.status === "fulfilled" ? appleRes.value : [];
	const lastFmCandidates = lastFmRes.status === "fulfilled" ? lastFmRes.value : [];
	const enrichedAll = await enrichTracksWithItunesHdMetadata(mergeAndScoreMultiPlatformCharts([
		...appleCandidates,
		...deezerCandidates,
		...ytCandidates,
		...lastFmCandidates
	]), 24);
	const curatedFallback = getCuratedViralFallbackTracks();
	const allRankedTracks = deduplicateTracksByTitle([...enrichedAll.map((e) => e.track), ...curatedFallback]).slice(0, 18);
	const youtubeTrending = deduplicateTracksByTitle((await enrichTracksWithItunesHdMetadata(mergeAndScoreMultiPlatformCharts(ytCandidates), 14)).map((e) => e.track)).slice(0, 12);
	const crossHitsFromMerged = enrichedAll.filter((e) => e.platforms.includes("apple") || e.platforms.includes("deezer") || e.platforms.includes("lastfm")).map((e) => e.track);
	const crossPlatformHits = deduplicateTracksByTitle(crossHitsFromMerged.length > 0 ? crossHitsFromMerged : allRankedTracks).slice(0, 12);
	const consensusTop9 = allRankedTracks.slice(0, 9);
	const now = Date.now();
	return {
		consensusTop9,
		youtubeTrending: youtubeTrending.length > 0 ? youtubeTrending : consensusTop9,
		crossPlatformHits: crossPlatformHits.length > 0 ? crossPlatformHits : allRankedTracks.slice(0, 10),
		allRankedTracks,
		updatedAt: now,
		expiresAt: now + MULTI_CHART_CACHE_TTL_MS
	};
}
async function fetchMultiPlatformCharts(options) {
	if (!inFlightMultiCharts) inFlightMultiCharts = buildFreshMultiPlatformCharts().finally(() => {
		inFlightMultiCharts = null;
	});
	return await inFlightMultiCharts;
}
async function fetchLiveViralCharts(mood = "Viral TikTok") {
	if (mood === "Viral TikTok") {
		const backendViral = await fetchBackendViralTikTok();
		const resolved = backendViral.length >= 9 ? backendViral : deduplicateTracksByTitle([...backendViral, ...getCuratedViralFallbackTracks()]);
		moodChartCache.set(mood, {
			tracks: resolved,
			expiresAt: Date.now() + CHART_CACHE_TTL_MS
		});
		return resolved;
	}
	const cached = moodChartCache.get(mood);
	if (cached && cached.expiresAt > Date.now() && cached.tracks.length > 0) return cached.tracks;
	let result = [];
	if (mood === "Senang") result = await enrichChartCandidatesWithItunesCovers(await fetchPipedChartPlaylistTracks(["Pop Indonesia Hits", "Lagu Ceria Indonesia Pop"]), mood);
	else if (mood === "Bersantai") result = await enrichChartCandidatesWithItunesCovers(await fetchPipedChartPlaylistTracks(["Lagu Santai Indonesia", "Playlist Lagu Pop Indo Chill"]), mood);
	else if (mood === "Jedag-Jedug") {
		const [playlistItemsRes, pipedSearchRes] = await Promise.allSettled([fetchPipedChartPlaylistTracks(["DJ Viral TikTok Full Bass Terbaru", "DJ Remix Viral TikTok Satuan"]), searchPiped("dj remix viral tiktok indonesia full bass", 14)]);
		const plItems = playlistItemsRes.status === "fulfilled" ? playlistItemsRes.value : [];
		const searchItems = pipedSearchRes.status === "fulfilled" ? pipedSearchRes.value.filter((t) => t.duration > 90 && t.duration <= 600).map((t) => {
			const parsed = cleanPlaylistTrackTitleAndArtist(t.title, t.artist);
			return {
				title: parsed.title,
				artist: parsed.artist,
				duration: t.duration,
				videoId: t.pipedVideoId,
				thumbnail: t.artworkUrl
			};
		}) : [];
		result = await enrichChartCandidatesWithItunesCovers([...plItems, ...searchItems], mood, {
			allowPipedFallback: true,
			preferredEffect: "bass_boost"
		});
	}
	if (result.length > 0) {
		if (result.length < 9 && STARTER_TRACKS_BY_MOOD[mood]) {
			const fallback = filterCleanIndonesianTracks(STARTER_TRACKS_BY_MOOD[mood] || [], 0);
			result = deduplicateTracksByTitle([...result, ...fallback]).slice(0, 15);
		}
		moodChartCache.set(mood, {
			tracks: result,
			expiresAt: Date.now() + CHART_CACHE_TTL_MS
		});
		return result;
	}
	return deduplicateTracksByTitle(filterCleanIndonesianTracks(STARTER_TRACKS_BY_MOOD[mood] || [], 0));
}
async function fetchExploreEraOrGenre(eraId) {
	const cached = eraChartCache.get(eraId);
	if (cached && cached.expiresAt > Date.now() && cached.tracks.length > 0) return cached.tracks;
	let tracks = [];
	if (eraId === "terkini_2026") {
		const yearNow = (/* @__PURE__ */ new Date()).getFullYear();
		const [lastFmRes, pipedChartRes] = await Promise.allSettled([fetchLastFmTopTracksIndonesia(15), fetchPipedChartPlaylistTracks([`Viral TikTok Indonesia Terbaru ${yearNow}`, `Top 50 Indonesia Hits ${yearNow}`], [YOUTUBE_TOP_100_INDONESIA_PLAYLIST_ID])]);
		tracks = (await enrichChartCandidatesWithItunesCovers([...lastFmRes.status === "fulfilled" ? lastFmRes.value : [], ...pipedChartRes.status === "fulfilled" ? pipedChartRes.value : []])).slice(0, 10);
	} else if (eraId === "pop_indo") tracks = deduplicateTracksByTitle(rankTracksByRecencyAndPopularity((await Promise.allSettled([
		searchItunesMetadata("bernadya", 5),
		searchItunesMetadata("mahalini", 5),
		searchItunesMetadata("tulus", 5),
		searchItunesMetadata("juicy luicy", 5)
	])).filter((r) => r.status === "fulfilled").map((r) => filterCleanIndonesianTracks(r.value, 2016).slice(0, 4)))).slice(0, 10);
	else if (eraId === "barat_populer") tracks = deduplicateTracksByTitle((await Promise.allSettled([
		searchItunesMetadata("ed sheeran", 5),
		searchItunesMetadata("coldplay", 5),
		searchItunesMetadata("bruno mars", 5),
		searchItunesMetadata("billie eilish", 5)
	])).filter((r) => r.status === "fulfilled").map((r) => filterCleanIndonesianTracks(r.value, 2015).slice(0, 4)).flat()).slice(0, 10);
	else if (eraId === "nostalgia_90_2000") tracks = deduplicateTracksByTitle((await Promise.allSettled([
		searchItunesMetadata("sheila on 7", 5),
		searchItunesMetadata("dewa 19", 5),
		searchItunesMetadata("peterpan", 5),
		searchItunesMetadata("simple plan", 4),
		searchItunesMetadata("westlife", 4)
	])).filter((r) => r.status === "fulfilled").map((r) => filterCleanIndonesianTracks(r.value, 0).slice(0, 3)).flat()).slice(0, 10);
	else if (eraId === "dj_remix") {
		const [pipedRes, itunesRes] = await Promise.allSettled([searchPiped("dj remix viral tiktok indonesia", 8), searchItunesMetadata("dj remix viral", 8)]);
		const p = pipedRes.status === "fulfilled" ? filterCleanIndonesianTracks(pipedRes.value, 0) : [];
		const it = itunesRes.status === "fulfilled" ? filterCleanIndonesianTracks(itunesRes.value, 2018) : [];
		tracks = deduplicateTracksByTitle([...p, ...it]).slice(0, 10);
	}
	if (tracks.length > 0) eraChartCache.set(eraId, {
		tracks,
		expiresAt: Date.now() + CHART_CACHE_TTL_MS
	});
	return tracks;
}
async function fetchPersonalizedRecommendations(topArtists, topGenre, excludeIds, preferredRegion = "id") {
	const defaultQueries = preferredRegion === "global" ? [
		"Sabrina Carpenter",
		"Billie Eilish",
		"Ed Sheeran",
		"Coldplay"
	] : [
		"Bernadya",
		"Tulus",
		"Juicy Luicy",
		"Sal Priadi"
	];
	const queries = topArtists.length > 0 ? [...topArtists.slice(0, 5), topGenre !== "Pop & Barat Terpopuler" ? topGenre : ""].filter(Boolean) : defaultQueries;
	return deduplicateTracksByTitle((await Promise.allSettled(queries.map((q) => searchItunesMetadata(q, 6)))).filter((r) => r.status === "fulfilled").flatMap((r) => filterCleanIndonesianTracks(r.value, 2005).slice(0, 4))).filter((t) => !excludeIds.has(t.id)).slice(0, 10);
}
function matchesPlayedTitle(cand, playedNormalizedTitles) {
	if (!playedNormalizedTitles || playedNormalizedTitles.size === 0) return false;
	const candKey = normalizeTitleDedupeKey(cand.title, cand.artist);
	if (!candKey) return true;
	if (playedNormalizedTitles.has(candKey)) return true;
	const mashupParts = extractMashupTitleParts(cand.title, cand.artist);
	for (const part of mashupParts) if (playedNormalizedTitles.has(part)) return true;
	for (const playedKey of playedNormalizedTitles) {
		if (areTitlesSimilar(playedKey, cand.title, .8, void 0, cand.artist)) return true;
		for (const part of mashupParts) if (areTitlesSimilar(playedKey, part, .8)) return true;
	}
	return false;
}
/**
* Strictly excludes 100% of already-played track IDs AND already-played/similar (>80%) titles
* (plus the currently playing track and mashup sub-parts) to eliminate 2-song loops and same-title re-uploads across Next transitions.
*/
function filterUnplayedTracks(currentTrack, candidates, playedTrackIds, playedNormalizedTitles) {
	const currentKey = normalizeTitleDedupeKey(currentTrack.title, currentTrack.artist);
	return candidates.filter((cand) => {
		if (cand.id === currentTrack.id) return false;
		if (playedTrackIds && playedTrackIds.has(cand.id)) return false;
		const candKey = normalizeTitleDedupeKey(cand.title, cand.artist);
		if (!candKey || candKey === currentKey) return false;
		if (areTitlesSimilar(currentTrack.title, cand.title, .8, currentTrack.artist, cand.artist)) return false;
		const mashupParts = extractMashupTitleParts(cand.title, cand.artist);
		for (const part of mashupParts) if (part === currentKey || areTitlesSimilar(currentTrack.title, part, .8)) return false;
		if (matchesPlayedTitle(cand, playedNormalizedTitles)) return false;
		return true;
	});
}
function diversifyVibeOrder(tracks) {
	if (tracks.length <= 2) return tracks;
	const remaining = [...tracks];
	const ordered = [];
	let lastArtistKey = "";
	while (remaining.length > 0) {
		let pickIdx = remaining.findIndex((t) => extractPrimaryArtistKey(t.artist) !== lastArtistKey);
		if (pickIdx < 0) pickIdx = 0;
		const [picked] = remaining.splice(pickIdx, 1);
		ordered.push(picked);
		lastArtistKey = extractPrimaryArtistKey(picked.artist);
	}
	return ordered;
}
/**
* Personalized Soundway Radio Queue Builder (60% Same-Genre Diverse Artists / 40% User Taste Match):
* - Custom playlists (`isCustomPlaylist = true`) preserve user playlist order faithfully.
* - Radio mode strictly filters out played IDs, played/similar (>80%) titles, mashups ("x"), covers, live variants, and re-uploads.
* - Guarantees NO two consecutive tracks share the same primary artist.
*/
function buildPersonalizedRadioQueue(currentTrack, rawCandidates, tasteProfile, options) {
	if (options?.isCustomPlaylist) return deduplicateTracks([currentTrack, ...rawCandidates.filter((t) => t.id !== currentTrack.id)]);
	const maxUpcoming = options?.maxUpcoming ?? 15;
	const currentGenre = inferTrackGenreBucket(currentTrack);
	const currentSubVibe = inferTrackSubVibe(currentTrack);
	const currentRegion = inferTrackRegion(currentTrack);
	const currentBpm = estimateTrackBpm(currentTrack);
	const allowRemix = currentSubVibe === "dj_remix";
	const likedTracks = options?.likedTracks || [];
	const likedIdSet = new Set(likedTracks.map((t) => t.id));
	const recentTasteIds = new Set((tasteProfile.recentTracks || []).map((t) => t.id));
	const uniqueByTitle = deduplicateTracksByTitle(filterUnplayedTracks(currentTrack, [
		...rawCandidates,
		...likedTracks,
		...tasteProfile.recentTracks || []
	], options?.playedTrackIds, options?.playedNormalizedTitles).filter((t) => isCleanQualityTrack(t) && !isMashupOrVariantTitle(t.title, allowRemix)));
	const topTasteArtists = new Set(Object.entries(tasteProfile.artistScores).filter(([, sc]) => sc > 0).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name]) => name.toLowerCase()));
	const dominantGenre = tasteProfile.dominantGenre || Object.entries(tasteProfile.genreScores).filter(([, sc]) => sc > 0).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
	const scored = uniqueByTitle.map((cand) => {
		const candGenre = inferTrackGenreBucket(cand);
		const candSubVibe = inferTrackSubVibe(cand);
		const candRegion = inferTrackRegion(cand);
		const candBpm = estimateTrackBpm(cand);
		const bpmDiff = Math.abs(candBpm - currentBpm);
		const candArtists = splitCleanArtists(cand.artist).map((a) => a.toLowerCase());
		const isSameArtistAsCurrent = artistsOverlap(currentTrack.artist, cand.artist);
		const sameGenreMatch = candSubVibe === currentSubVibe || candGenre === currentGenre || candRegion === currentRegion && bpmDiff <= 25;
		let artistTasteScore = 0;
		for (const art of splitCleanArtists(cand.artist)) artistTasteScore += tasteProfile.artistScores[art] || 0;
		const isFavArtist = candArtists.some((a) => topTasteArtists.has(a)) || artistTasteScore > 0;
		const isUserTasteCandidate = likedIdSet.has(cand.id) || recentTasteIds.has(cand.id) || isFavArtist || Boolean(dominantGenre) && candGenre === dominantGenre && bpmDiff <= 22;
		let genreScore = 0;
		if (candSubVibe === currentSubVibe) genreScore += 55;
		if (candGenre === currentGenre) genreScore += 32;
		if (candRegion === currentRegion) genreScore += 16;
		genreScore += Math.max(0, 24 - bpmDiff);
		if (isSameArtistAsCurrent) genreScore -= 18;
		let tasteScore = 0;
		if (likedIdSet.has(cand.id)) tasteScore += 48;
		if (recentTasteIds.has(cand.id)) tasteScore += 28;
		tasteScore += Math.max(-25, Math.min(55, artistTasteScore * 1.5));
		if (dominantGenre && candGenre === dominantGenre) tasteScore += 22;
		if (candSubVibe === currentSubVibe || candGenre === currentGenre) tasteScore += 18;
		tasteScore += Math.max(0, 20 - bpmDiff);
		if (isSameArtistAsCurrent) tasteScore -= 10;
		return {
			track: cand,
			sameGenreMatch,
			isUserTasteCandidate,
			genreScore,
			tasteScore
		};
	});
	const genrePool = diversifyVibeOrder(scored.filter((s) => s.sameGenreMatch || !s.isUserTasteCandidate).sort((a, b) => b.genreScore - a.genreScore).map((s) => s.track));
	const tastePool = diversifyVibeOrder(scored.filter((s) => s.isUserTasteCandidate).sort((a, b) => b.tasteScore - a.tasteScore).map((s) => s.track));
	const upcoming = [];
	const usedIds = /* @__PURE__ */ new Set([currentTrack.id]);
	const usedEntries = [{
		title: currentTrack.title,
		artist: currentTrack.artist,
		key: normalizeTitleDedupeKey(currentTrack.title, currentTrack.artist)
	}];
	let lastArtistKey = extractPrimaryArtistKey(currentTrack.artist);
	const takeNextFromPool = (pool, requireDifferentArtist) => {
		for (let i = 0; i < pool.length; i++) {
			const cand = pool[i];
			if (!cand || usedIds.has(cand.id)) continue;
			const candArtistKey = extractPrimaryArtistKey(cand.artist);
			if (requireDifferentArtist && lastArtistKey && candArtistKey === lastArtistKey) continue;
			const key = normalizeTitleDedupeKey(cand.title, cand.artist);
			if (!key || isSimilarToAnyTitle(cand, usedEntries, .8)) continue;
			if (extractMashupTitleParts(cand.title, cand.artist).some((part) => usedEntries.some((ex) => ex.key === part || areTitlesSimilar(ex.title, part, .8)))) continue;
			usedIds.add(cand.id);
			usedEntries.push({
				title: cand.title,
				artist: cand.artist,
				key
			});
			lastArtistKey = candArtistKey;
			return cand;
		}
		return null;
	};
	const fallbackAllPool = scored.sort((a, b) => Math.max(b.genreScore, b.tasteScore) - Math.max(a.genreScore, a.tasteScore)).map((s) => s.track);
	while (upcoming.length < maxUpcoming) {
		let addedInCycle = false;
		for (let g = 0; g < 3 && upcoming.length < maxUpcoming; g++) {
			const picked = takeNextFromPool(genrePool, true) || takeNextFromPool(tastePool, true) || takeNextFromPool(fallbackAllPool, true);
			if (picked) {
				upcoming.push(picked);
				addedInCycle = true;
			}
		}
		for (let u = 0; u < 2 && upcoming.length < maxUpcoming; u++) {
			const picked = takeNextFromPool(tastePool, true) || takeNextFromPool(genrePool, true) || takeNextFromPool(fallbackAllPool, true);
			if (picked) {
				upcoming.push(picked);
				addedInCycle = true;
			}
		}
		if (!addedInCycle) {
			const lastResort = takeNextFromPool(genrePool, false) || takeNextFromPool(tastePool, false) || takeNextFromPool(fallbackAllPool, false);
			if (!lastResort) break;
			upcoming.push(lastResort);
		}
	}
	return [currentTrack, ...upcoming.slice(0, maxUpcoming)];
}
/**
* Fetches fresh Smart Radio candidates from iTunes Related Artists / Genre Top Tracks
* AND Piped Music Mix matching the current song's exact sub-vibe (different unplayed song titles!) + user's liked taste.
*/
async function fetchSmartAutoDjExpansion(currentTrack, tasteProfile, existingQueue, options) {
	const likedTracks = options?.likedTracks || [];
	const queries = getRelatedGenreArtistsAndQueries(currentTrack, tasteProfile, likedTracks).slice(0, 6);
	if (queries.length === 0) return [];
	const primaryArtist = splitCleanArtists(currentTrack.artist)[0] || currentTrack.artist.trim();
	const mixQuery = primaryArtist ? `${primaryArtist} lagu mix` : "";
	const [itunesSettled, pipedMixRes] = await Promise.all([Promise.allSettled(queries.map((q) => searchItunesMetadata(q, 10))), mixQuery ? searchPiped(mixQuery, 8).catch(() => []) : Promise.resolve([])]);
	const itunesTracks = itunesSettled.filter((r) => r.status === "fulfilled").flatMap((r) => filterCleanIndonesianTracks(r.value, 2005));
	const cleanedPipedMix = pipedMixRes.map((t) => {
		const parsed = cleanPlaylistTrackTitleAndArtist(t.title, t.artist);
		return {
			...t,
			title: parsed.title,
			artist: parsed.artist
		};
	}).filter((t) => isCleanQualityTrack(t));
	return buildPersonalizedRadioQueue(currentTrack, [
		...existingQueue,
		...itunesTracks,
		...cleanedPipedMix
	], tasteProfile, {
		isCustomPlaylist: false,
		playedTrackIds: options?.playedTrackIds,
		playedNormalizedTitles: options?.playedNormalizedTitles,
		likedTracks,
		maxUpcoming: 15
	});
}
function resolveNextQueueStep(params) {
	const { queue, currentTrack, currentIndex, isCustomPlaylist, fallbackPool = [], playedTrackIds, playedNormalizedTitles } = params;
	if (queue.length === 0) return null;
	if (!currentTrack) return {
		nextIndex: 0,
		nextTrack: queue[0],
		shouldTopUpTail: !isCustomPlaylist && queue.length - 1 < 3
	};
	let resolvedCurIdx = currentIndex;
	if (resolvedCurIdx < 0 || resolvedCurIdx >= queue.length || queue[resolvedCurIdx]?.id !== currentTrack.id) resolvedCurIdx = queue.findIndex((t) => t.id === currentTrack.id);
	const candidateStartIdx = resolvedCurIdx >= 0 ? resolvedCurIdx + 1 : 0;
	if (isCustomPlaylist) {
		if (candidateStartIdx < queue.length) return {
			nextIndex: candidateStartIdx,
			nextTrack: queue[candidateStartIdx],
			shouldTopUpTail: false
		};
		return {
			nextIndex: 0,
			nextTrack: queue[0],
			shouldTopUpTail: false
		};
	}
	for (let i = candidateStartIdx; i < queue.length; i++) {
		const cand = queue[i];
		if (!cand || cand.id === currentTrack.id) continue;
		if (playedTrackIds && playedTrackIds.has(cand.id)) continue;
		if (areTitlesSimilar(currentTrack.title, cand.title, .8, currentTrack.artist, cand.artist)) continue;
		if (matchesPlayedTitle(cand, playedNormalizedTitles)) continue;
		const remainingUpcoming = queue.length - 1 - i;
		return {
			nextIndex: i,
			nextTrack: cand,
			shouldTopUpTail: remainingUpcoming < 3
		};
	}
	const existingIds = new Set(queue.map((t) => t.id));
	const existingEntries = queue.map((t) => ({
		title: t.title,
		artist: t.artist,
		key: normalizeTitleDedupeKey(t.title, t.artist)
	}));
	const freshFallback = filterUnplayedTracks(currentTrack, fallbackPool, playedTrackIds, playedNormalizedTitles).filter((cand) => {
		if (existingIds.has(cand.id)) return false;
		return !isSimilarToAnyTitle(cand, existingEntries, .8);
	});
	if (freshFallback.length > 0) {
		const appended = deduplicateTracksByTitle(freshFallback).slice(0, 10);
		const nextTrack = appended[0];
		const remainingUpcoming = appended.length - 1;
		return {
			nextIndex: queue.length,
			nextTrack,
			shouldTopUpTail: remainingUpcoming < 3,
			appendedFallbackTracks: appended
		};
	}
	const resetTrack = queue.find((t) => t.id !== currentTrack.id && !areTitlesSimilar(currentTrack.title, t.title, .8, currentTrack.artist, t.artist)) || queue[0];
	const resetIdx = queue.findIndex((t) => t.id === resetTrack.id);
	return {
		nextIndex: resetIdx >= 0 ? resetIdx : 0,
		nextTrack: resetTrack,
		shouldTopUpTail: true,
		didWrapReset: true
	};
}
function resolvePrevQueueStep(params) {
	const { queue, currentTrack, currentIndex } = params;
	if (queue.length === 0) return null;
	if (!currentTrack) return {
		prevIndex: 0,
		prevTrack: queue[0],
		wasAtStart: true
	};
	let resolvedCurIdx = currentIndex;
	if (resolvedCurIdx < 0 || resolvedCurIdx >= queue.length || queue[resolvedCurIdx]?.id !== currentTrack.id) resolvedCurIdx = queue.findIndex((t) => t.id === currentTrack.id);
	if (resolvedCurIdx > 0) {
		const prevIndex = resolvedCurIdx - 1;
		return {
			prevIndex,
			prevTrack: queue[prevIndex],
			wasAtStart: false
		};
	}
	const wrapIdx = queue.length - 1;
	return {
		prevIndex: wrapIdx,
		prevTrack: queue[wrapIdx],
		wasAtStart: true
	};
}
function appendRecommendationsToQueueTail(currentQueue, recommendations, options) {
	const maxTotal = options?.maxTotalLength ?? 30;
	if (currentQueue.length >= maxTotal || recommendations.length === 0) return currentQueue;
	const existingIds = new Set(currentQueue.map((t) => t.id));
	const existingEntries = currentQueue.map((t) => ({
		title: t.title,
		artist: t.artist,
		key: normalizeTitleDedupeKey(t.title, t.artist)
	}));
	const additions = [];
	for (const cand of recommendations) {
		if (currentQueue.length + additions.length >= maxTotal) break;
		if (existingIds.has(cand.id)) continue;
		if (options?.playedTrackIds?.has(cand.id)) continue;
		if (matchesPlayedTitle(cand, options?.playedNormalizedTitles)) continue;
		const titleKey = normalizeTitleDedupeKey(cand.title, cand.artist);
		if (!titleKey) continue;
		if (isSimilarToAnyTitle(cand, existingEntries, .8)) continue;
		existingIds.add(cand.id);
		existingEntries.push({
			title: cand.title,
			artist: cand.artist,
			key: titleKey
		});
		additions.push(cand);
	}
	return additions.length > 0 ? [...currentQueue, ...additions] : currentQueue;
}
function artistsOverlap(a, b) {
	const pa = extractPrimaryArtistKey(a);
	const pb = extractPrimaryArtistKey(b);
	if (!pa || !pb) return false;
	return pa === pb || pa.includes(pb) || pb.includes(pa);
}
var DEMOTED_VERSION_RULES = [
	{
		label: "cover",
		queryRe: /\b(cover|covers|dinyanyikan ulang)\b/i,
		trackRe: /\b(cover|cover by|originally performed by|lullaby version)\b/i
	},
	{
		label: "karaoke",
		queryRe: /\bkaraoke\b/i,
		trackRe: /\bkaraoke\b/i
	},
	{
		label: "tribute",
		queryRe: /\btribute\b/i,
		trackRe: /\b(tribute|tribute to|in the style of)\b/i
	},
	{
		label: "instrumental",
		queryRe: /\binstrumental\b/i,
		trackRe: /\binstrumental\b/i
	},
	{
		label: "ringtone",
		queryRe: /\bringtone\b/i,
		trackRe: /\bringtone\b/i
	},
	{
		label: "8-bit",
		queryRe: /\b8[\s-]?bit\b/i,
		trackRe: /\b8[\s-]?bit\b/i
	}
];
var SECONDARY_MODIFIER_RE = /\b(acoustic|akustik|live|remix|sped up|slowed|reverb|nightcore|8d audio|music box|lullaby|demo|mashup|edit)\b/i;
function isDemotedNonOriginalTrack(track, rawQuery) {
	const combined = `${track.title} ${track.artist}`;
	return DEMOTED_VERSION_RULES.some((rule) => !rule.queryRe.test(rawQuery) && rule.trackRe.test(combined));
}
function findLastFmListenerCount(track, lastFmMatches, isModifiedOrDemoted) {
	let maxListeners = track.listeners && track.listeners > 0 ? track.listeners : 0;
	if (lastFmMatches.length === 0) return maxListeners;
	const titleNorm = normalizeMatchText(track.title);
	const titleBaseNorm = normalizeMatchText(track.title.replace(/\(.*?\)|\[.*?\]/g, " "));
	const artistKey = extractPrimaryArtistKey(track.artist);
	const fullArtistNorm = normalizeMatchText(track.artist);
	for (const match of lastFmMatches) {
		const exactTitleMatch = match.titleNorm === titleNorm;
		const baseTitleMatch = Boolean(titleBaseNorm) && match.titleNorm === titleBaseNorm;
		if (!exactTitleMatch && !baseTitleMatch) continue;
		if (!exactTitleMatch && isModifiedOrDemoted) continue;
		if ((artistsOverlap(track.artist, match.artist) || match.artistNorm === artistKey || match.artistNorm.length >= 3 && fullArtistNorm.includes(match.artistNorm) || artistKey.length >= 3 && match.artistNorm.includes(artistKey)) && match.listeners > maxListeners) maxListeners = match.listeners;
	}
	return maxListeners;
}
function rankSearchResults(tracks, rawQuery, options) {
	const queryNorm = normalizeMatchText(rawQuery);
	const queryWords = queryNorm.split(" ").filter(Boolean);
	const queryHasSecondaryModifier = SECONDARY_MODIFIER_RE.test(rawQuery);
	const lastFmMatches = options?.lastFmMatches || [];
	const idRanks = options?.idRanks;
	const usRanks = options?.usRanks;
	const byTitleArtist = /* @__PURE__ */ new Map();
	tracks.forEach((track, idx) => {
		const titleNorm = normalizeMatchText(track.title);
		const titleBaseNorm = normalizeMatchText(track.title.replace(/\(.*?\)|\[.*?\]/g, " "));
		const artistKey = extractPrimaryArtistKey(track.artist);
		const fullArtistNorm = normalizeMatchText(track.artist);
		const dedupeKey = `${titleBaseNorm || titleNorm}::${artistKey}`;
		const isDemoted = isDemotedNonOriginalTrack(track, rawQuery);
		const hasSecondaryModifier = !queryHasSecondaryModifier && SECONDARY_MODIFIER_RE.test(`${track.title} ${track.artist}`);
		let score = 0;
		const titleWordTokens = (titleBaseNorm || titleNorm).split(" ").filter(Boolean);
		const allTitleWordsInQuery = titleWordTokens.length > 0 && titleWordTokens.every((w) => queryWords.includes(w));
		const artistInQuery = Boolean(artistKey) && (queryNorm.includes(artistKey) || artistKey.split(" ").some((aw) => aw.length >= 3 && queryWords.includes(aw)));
		if (titleBaseNorm === queryNorm || titleNorm === queryNorm) {
			score += 125;
			if (titleNorm === queryNorm && !hasSecondaryModifier) score += 18;
		} else if (queryWords.length >= 2 && allTitleWordsInQuery && artistInQuery) score += 138;
		else if (titleBaseNorm.startsWith(queryNorm) || titleNorm.startsWith(queryNorm)) score += 75;
		else {
			const hitCount = queryWords.filter((w) => titleNorm.includes(w) || fullArtistNorm.includes(w)).length;
			score += hitCount * 22;
		}
		const listeners = findLastFmListenerCount(track, lastFmMatches, isDemoted || hasSecondaryModifier);
		if (listeners > 0) {
			score += Math.log10(listeners + 1) * 16;
			if (listeners >= 5e5) score += 16;
			else if (listeners >= 1e5) score += 8;
		}
		const idRank = idRanks?.get(dedupeKey) ?? idRanks?.get(track.id);
		const usRank = usRanks?.get(dedupeKey) ?? usRanks?.get(track.id);
		if (typeof idRank === "number") score += Math.max(8, 48 - idRank * 2);
		if (typeof usRank === "number") score += Math.max(8, 44 - usRank * 2);
		if (typeof idRank === "number" && typeof usRank === "number") score += 18;
		else if (idRank === void 0 && usRank === void 0) {
			if (track.source === "itunes" || track.source === "deezer") score += Math.max(10, 44 - idx * 2);
			else if (track.source === "piped") score += Math.max(0, 20 - idx * 1.6);
			else score += Math.max(0, 10 - idx * 1.2);
		}
		if (hasSecondaryModifier) score -= 48;
		if (isDemoted) score -= 180;
		if (!hasCjkScript(rawQuery) && (hasCjkScript(track.title) || hasCjkScript(track.artist))) score -= 140;
		if (track.artworkUrl && track.artworkUrl.startsWith("https://")) score += 8;
		const enrichedTrack = listeners > 0 && listeners !== track.listeners ? {
			...track,
			listeners
		} : track;
		const existing = byTitleArtist.get(dedupeKey);
		if (!existing) byTitleArtist.set(dedupeKey, {
			track: enrichedTrack,
			score,
			demoted: isDemoted
		});
		else if (existing.demoted !== isDemoted) {
			if (!isDemoted) byTitleArtist.set(dedupeKey, {
				track: enrichedTrack,
				score,
				demoted: false
			});
		} else if (score > existing.score) byTitleArtist.set(dedupeKey, {
			track: enrichedTrack,
			score,
			demoted: isDemoted
		});
	});
	return Array.from(byTitleArtist.values()).sort((a, b) => {
		if (a.demoted !== b.demoted) return a.demoted ? 1 : -1;
		return b.score - a.score;
	}).map((entry) => entry.track);
}
function buildTrackRankMap(tracks) {
	const rankMap = /* @__PURE__ */ new Map();
	tracks.forEach((track, idx) => {
		const titleBaseNorm = normalizeMatchText(track.title.replace(/\(.*?\)|\[.*?\]/g, " "));
		const titleNorm = normalizeMatchText(track.title);
		const artistKey = extractPrimaryArtistKey(track.artist);
		const dedupeKey = `${titleBaseNorm || titleNorm}::${artistKey}`;
		if (!rankMap.has(dedupeKey)) rankMap.set(dedupeKey, idx);
		if (!rankMap.has(track.id)) rankMap.set(track.id, idx);
	});
	return rankMap;
}
async function fetchServerCatalogSearch(term) {
	if (!isWebServerOrigin()) return null;
	try {
		const res = await fetchWithTimeout(`/api/search?q=${encodeURIComponent(term)}`, 5e3);
		if (!res.ok) return null;
		const json = await res.json();
		const items = Array.isArray(json.items) ? json.items : [];
		if (items.length === 0) return null;
		const idTracks = [];
		const usTracks = [];
		const deezerTracks = [];
		for (const item of items) {
			if (!item.id || !item.title || !item.artworkUrl) continue;
			const cleanTrack = {
				id: item.id,
				title: item.title,
				artist: item.artist,
				artworkUrl: item.artworkUrl,
				streamUrl: "",
				searchQuery: item.searchQuery || `${item.title} ${item.artist}`.trim(),
				source: item.source === "deezer" ? "deezer" : "itunes",
				duration: item.duration,
				...item.officialDuration ? { officialDuration: item.officialDuration } : {},
				...item.genre ? { genre: item.genre } : {},
				...item.releaseDate ? { releaseDate: item.releaseDate } : {}
			};
			if (item.storefront === "DEEZER" || item.source === "deezer") deezerTracks.push(cleanTrack);
			else if (item.storefront === "US") usTracks.push(cleanTrack);
			else idTracks.push(cleanTrack);
		}
		return {
			idTracks,
			usTracks,
			deezerTracks
		};
	} catch {
		return null;
	}
}
async function searchAllCatalogs(term) {
	const clean = term.trim();
	if (!clean) return [];
	const [serverSearchRes, lastFmRes, pipedRes] = await Promise.allSettled([
		fetchServerCatalogSearch(clean),
		searchLastFmTracks(clean, 25),
		searchPiped(clean, 12)
	]);
	let itunesIdTracks = [];
	let itunesUsTracks = [];
	let deezerTracks = [];
	if (serverSearchRes.status === "fulfilled" && serverSearchRes.value) {
		itunesIdTracks = serverSearchRes.value.idTracks;
		itunesUsTracks = serverSearchRes.value.usTracks;
		deezerTracks = serverSearchRes.value.deezerTracks;
	} else {
		const [idDirectRes, usDirectRes, dzDirectRes] = await Promise.allSettled([
			searchItunesMetadata(clean, 25, "ID"),
			searchItunesMetadata(clean, 25, "US"),
			searchDeezerTracks(clean, 25)
		]);
		itunesIdTracks = idDirectRes.status === "fulfilled" ? idDirectRes.value : [];
		itunesUsTracks = usDirectRes.status === "fulfilled" ? usDirectRes.value : [];
		deezerTracks = dzDirectRes.status === "fulfilled" ? dzDirectRes.value : [];
	}
	const lastFmMatches = lastFmRes.status === "fulfilled" ? lastFmRes.value : [];
	const pipedTracks = pipedRes.status === "fulfilled" ? pipedRes.value : [];
	const idRanks = buildTrackRankMap(itunesIdTracks);
	const usRanks = buildTrackRankMap([...itunesUsTracks, ...deezerTracks]);
	const allStudioTracks = [
		...itunesIdTracks,
		...itunesUsTracks,
		...deezerTracks
	];
	let combined = deduplicateTracks([
		...itunesIdTracks,
		...itunesUsTracks,
		...deezerTracks,
		...pipedTracks
	]);
	if (combined.length < 6) {
		const expansionQueries = [`${clean} official audio`, `${clean} song`];
		const expansionResults = await Promise.allSettled(expansionQueries.map((eq) => searchPiped(eq, 6)));
		for (const res of expansionResults) if (res.status === "fulfilled" && res.value.length > 0) combined = deduplicateTracks([...combined, ...res.value]);
	}
	const queryIsLatin = !hasCjkScript(clean);
	const latinStudioPool = allStudioTracks.filter((t) => !hasCjkScript(t.title) && !hasCjkScript(t.artist));
	return deduplicateBestStudioByTitle(rankSearchResults(combined.filter((t) => isCleanQualityTrack(t)).map((t) => {
		if (t.source === "itunes" || t.source === "deezer") {
			if (queryIsLatin && (hasCjkScript(t.title) || hasCjkScript(t.artist))) {
				const latinMatch = latinStudioPool.find((lat) => lat.id === t.id || Math.abs(lat.duration - t.duration) <= 3 && scoreStrictTrackMatch(lat.title, lat.artist, t.title, t.artist) >= 0);
				if (latinMatch) return {
					...t,
					title: latinMatch.title,
					artist: latinMatch.artist,
					searchQuery: `${latinMatch.title} ${latinMatch.artist}`.trim()
				};
				if (latinStudioPool.length > 0) return null;
			}
			return t;
		}
		const parsed = cleanPlaylistTrackTitleAndArtist(t.title, t.artist);
		const cleanedTrack = {
			...t,
			title: parsed.title || t.title,
			artist: parsed.artist || t.artist
		};
		if (queryIsLatin && (hasCjkScript(cleanedTrack.title) || hasCjkScript(cleanedTrack.artist))) {
			const latinMatch = latinStudioPool.find((lat) => Math.abs(lat.duration - cleanedTrack.duration) <= 3 && scoreStrictTrackMatch(lat.title, lat.artist, cleanedTrack.title, cleanedTrack.artist) >= 0);
			if (latinMatch) return {
				...cleanedTrack,
				title: latinMatch.title,
				artist: latinMatch.artist,
				artworkUrl: latinMatch.artworkUrl || cleanedTrack.artworkUrl,
				officialDuration: latinMatch.officialDuration || latinMatch.duration
			};
			if (latinStudioPool.length > 0) return null;
		}
		const tTitleNorm = normalizeTitleDedupeKey(cleanedTrack.title, cleanedTrack.artist);
		const matchingStudio = allStudioTracks.find((it) => it.artworkUrl && normalizeTitleDedupeKey(it.title, it.artist) === tTitleNorm && artistsOverlap(cleanedTrack.artist, it.artist));
		if (matchingStudio?.artworkUrl) return {
			...cleanedTrack,
			artworkUrl: matchingStudio.artworkUrl,
			...matchingStudio.officialDuration ? { officialDuration: matchingStudio.officialDuration } : {}
		};
		return cleanedTrack;
	}).filter((t) => t !== null), clean, {
		lastFmMatches,
		idRanks,
		usRanks
	}));
}
function mergeVideoIds(...lists) {
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const list of lists) {
		if (!list) continue;
		for (const id of list) if (id && !seen.has(id)) {
			seen.add(id);
			out.push(id);
		}
	}
	return out;
}
async function resolveOfficialStudioDurationClient(track) {
	if (typeof track.officialDuration === "number" && track.officialDuration > 45) return Math.round(track.officialDuration);
	if ((track.source === "itunes" || track.source === "deezer") && track.duration > 45) return Math.round(track.duration);
	const term = `${track.title} ${track.artist}`.trim();
	if (!term) return 0;
	try {
		const [idRes, usRes, dzRes] = await Promise.allSettled([
			searchItunesMetadata(term, 5, "ID"),
			searchItunesMetadata(term, 5, "US"),
			searchDeezerTracks(term, 5)
		]);
		const pool = [
			...idRes.status === "fulfilled" ? idRes.value : [],
			...usRes.status === "fulfilled" ? usRes.value : [],
			...dzRes.status === "fulfilled" ? dzRes.value : []
		];
		let bestScore = -1;
		let bestDur = 0;
		for (const m of pool) {
			if (!m.duration || m.duration <= 45) continue;
			const sc = scoreStrictTrackMatch(track.title, track.artist, m.title, m.artist);
			if (sc >= 0 && sc > bestScore) {
				bestScore = sc;
				bestDur = Math.round(m.duration);
			}
		}
		if (bestDur > 45) return bestDur;
	} catch {}
	return 0;
}
async function resolveTrackInternal(track, signal) {
	if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
	const studioQueries = buildStudioStreamSearchQueries(track.title, track.artist);
	const query = studioQueries[0] || `${track.artist} - ${track.title} Topic`.trim() || track.searchQuery || track.title;
	const collectedUrls = [];
	const serverVideoIds = [];
	let officialDuration = typeof track.officialDuration === "number" && track.officialDuration > 45 ? Math.round(track.officialDuration) : (track.source === "itunes" || track.source === "deezer") && track.duration > 45 ? Math.round(track.duration) : 0;
	let resolvedDuration = officialDuration || track.duration;
	if (isWebServerOrigin()) try {
		const params = new URLSearchParams({
			q: query,
			title: track.title,
			artist: track.artist
		});
		if (officialDuration > 45) {
			params.set("duration", String(officialDuration));
			params.set("verified", "1");
		} else if (track.duration > 45) params.set("duration", String(Math.round(track.duration)));
		if (track.source === "piped" && !track.artist && track.pipedVideoId) params.set("videoId", track.pipedVideoId);
		const res = await fetchWithTimeout(`/api/stream?${params.toString()}`, 5500, signal);
		if (res.ok) {
			const json = await res.json();
			if (typeof json.officialDuration === "number" && json.officialDuration > 45) officialDuration = Math.round(json.officialDuration);
			if (Array.isArray(json.urls)) {
				const fullUrls = [];
				const previewFallbacks = [];
				for (const u of json.urls) {
					if (!u) continue;
					if (isPreviewAudioUrl(u)) {
						if (!previewFallbacks.includes(u)) previewFallbacks.push(u);
					} else if (!fullUrls.includes(u)) fullUrls.push(u);
				}
				for (const u of [...fullUrls, ...previewFallbacks]) if (!collectedUrls.includes(u)) collectedUrls.push(u);
			}
			if (Array.isArray(json.videoIds)) {
				for (const vid of json.videoIds) if (vid && !serverVideoIds.includes(vid)) serverVideoIds.push(vid);
			}
			if (typeof json.duration === "number" && json.duration >= 50) resolvedDuration = json.duration;
		}
	} catch (err) {
		if (signal?.aborted || err instanceof DOMException && err.name === "AbortError") throw new DOMException("Aborted", "AbortError");
	}
	if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
	const collectedVideoIds = mergeVideoIds(serverVideoIds, officialDuration > 20 && collectedUrls.length > 0 ? void 0 : track.candidateVideoIds, serverVideoIds.length === 0 && officialDuration <= 20 && track.source === "piped" ? [track.pipedVideoId] : void 0);
	let multiSourceClientPromise = null;
	if (collectedUrls.length === 0 && !isWebServerOrigin()) {
		multiSourceClientPromise = resolveAudioStreamMultiSource(`${track.title} ${track.artist}`.trim(), collectedVideoIds[0] || (track.source === "piped" ? track.pipedVideoId : void 0)).catch(() => null);
		if (officialDuration <= 20) {
			officialDuration = await resolveOfficialStudioDurationClient(track);
			if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
		}
		const targetDuration = officialDuration > 20 ? officialDuration : track.source !== "piped" && track.duration > 20 ? Math.round(track.duration) : 0;
		if (officialDuration > 20) resolvedDuration = officialDuration;
		const runClientSearchTier = async (queries, maxDiffSec) => {
			const settled = await Promise.allSettled(queries.filter(Boolean).slice(0, 2).map((q) => searchPiped(q, 8, signal)));
			if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
			const ranked = selectStudioAudioCandidates(deduplicateTracks(settled.flatMap((r) => r.status === "fulfilled" ? r.value : [])).filter((cand) => Boolean(cand.pipedVideoId)).map((cand) => ({
				vid: cand.pipedVideoId,
				title: cand.title,
				uploader: cand.artist,
				rawDuration: cand.duration
			})), track.title, track.artist, targetDuration, maxDiffSec);
			const ids = [];
			for (const entry of ranked.slice(0, 4)) if (!ids.includes(entry.videoId)) ids.push(entry.videoId);
			return ids;
		};
		const verifyClientCandidateStreams = async (vids, tightToleranceSec) => {
			const batch = vids.slice(0, 3);
			if (batch.length === 0) return null;
			let bestWithin4s = null;
			const batchCtrl = new AbortController();
			const onOuterAbort = () => batchCtrl.abort();
			signal?.addEventListener("abort", onOuterAbort, { once: true });
			try {
				return await Promise.any(batch.map(async (vid) => {
					const candidate = await resolvePipedStreamWithMeta(vid, batchCtrl.signal);
					if (candidate.urls.length === 0) throw new Error("Empty streams");
					if (!isStrictVerifiedStreamDuration(candidate.duration, targetDuration, 4)) throw new Error("Duration outside ±4s ceiling");
					if (!bestWithin4s || targetDuration > 20 && Math.abs(candidate.duration - targetDuration) < Math.abs(bestWithin4s.duration - targetDuration)) bestWithin4s = candidate;
					if (!isStrictVerifiedStreamDuration(candidate.duration, targetDuration, tightToleranceSec)) throw new Error("Outside tight tolerance");
					return candidate;
				}));
			} catch {
				if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
				return bestWithin4s;
			} finally {
				signal?.removeEventListener("abort", onOuterAbort);
				batchCtrl.abort();
			}
		};
		const resolveJioSaavnStreamClient = async () => {
			const cleanQuery = [track.artist, track.title].filter(Boolean).join(" ").trim() || query;
			if (!cleanQuery || signal?.aborted) return null;
			const saavnEndpoints = [`https://saavn.dev/api/search/songs?query=${encodeURIComponent(cleanQuery)}&limit=5`, `https://jiosaavn-api-privatecvc2.vercel.app/search/songs?query=${encodeURIComponent(cleanQuery)}&limit=5`];
			try {
				return await raceParallelEndpoints(saavnEndpoints.map((endpoint) => async (raceSig) => {
					const res = await fetchJsonWithTimeout(endpoint, PARALLEL_RACE_TIMEOUT_MS, raceSig);
					if (!res.ok || !res.data) throw new Error("JioSaavn unavailable");
					const list = Array.isArray(res.data.data?.results) ? res.data.data.results : [];
					for (const item of list) {
						const songName = (item.name || "").trim();
						const artistName = item.artists?.primary?.map((a) => a.name).filter(Boolean).join(", ") || item.primaryArtists || "";
						const durSec = Math.round(Number(item.duration || 0));
						if (!songName || durSec <= 60) continue;
						if (scoreStrictTrackMatch(track.title, track.artist, songName, artistName) < 12) continue;
						if (!isStrictVerifiedStreamDuration(durSec, targetDuration, 4)) continue;
						const urls = (item.downloadUrl || []).map((d) => ({
							url: (d.url || d.link || "").replace(/^http:\/\//i, "https://"),
							qScore: Number((d.quality || "").replace(/\D+/g, "")) || 0
						})).filter((d) => d.url.startsWith("https://")).sort((a, b) => {
							const fmtDiff = rankAudioStreamFormat(void 0, b.url) - rankAudioStreamFormat(void 0, a.url);
							return fmtDiff !== 0 ? fmtDiff : b.qScore - a.qScore;
						}).map((d) => d.url).slice(0, 3);
						if (urls.length > 0) return {
							urls,
							duration: durSec
						};
					}
					throw new Error("No JioSaavn stream match");
				}), PARALLEL_RACE_TIMEOUT_MS, signal);
			} catch (err) {
				if (signal?.aborted || err instanceof DOMException && err.name === "AbortError") throw new DOMException("Aborted", "AbortError");
				return null;
			}
		};
		const jioSaavnClientPromise = resolveJioSaavnStreamClient();
		const resolveAudiusStreamClient = async () => {
			try {
				const cleanQuery = `${track.title} ${track.artist}`.trim();
				const res = await fetchJsonWithTimeout(`https://api.audius.co/v1/tracks/search?query=${encodeURIComponent(cleanQuery)}&app_name=Soundway`, PARALLEL_RACE_TIMEOUT_MS, signal);
				if (!res.ok || !res.data?.data?.length) return null;
				for (const item of res.data.data.slice(0, 5)) {
					if (!item.id) continue;
					const dur = Number(item.duration) || 0;
					if (dur <= 60) continue;
					if (officialDuration > 20 && !isStrictVerifiedStreamDuration(dur, officialDuration, 4)) continue;
					const normItemTitle = (item.title || "").toLowerCase();
					const normTrackTitle = track.title.toLowerCase().split("(")[0].trim();
					if (normItemTitle.includes(normTrackTitle) || normTrackTitle.includes(normItemTitle)) return {
						urls: [`https://api.audius.co/v1/tracks/${item.id}/stream?app_name=Soundway`],
						duration: dur || officialDuration || track.duration
					};
				}
				return null;
			} catch (err) {
				if (signal?.aborted || err instanceof DOMException && err.name === "AbortError") throw new DOMException("Aborted", "AbortError");
				return null;
			}
		};
		const audiusClientPromise = resolveAudiusStreamClient();
		let tierIds = collectedVideoIds.length > 0 ? [...collectedVideoIds] : [];
		const tier1PipedTask = (async () => {
			if (tierIds.length === 0) tierIds = await runClientSearchTier([studioQueries[0] || query, studioQueries[1] || ""], 1.5);
			if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
			if (tierIds.length === 0) throw new Error("No tier1 video candidates");
			const res = await verifyClientCandidateStreams(tierIds, 1.5);
			if (!res || res.urls.length === 0) throw new Error("No tier1 Piped/Invidious stream");
			return res;
		})();
		let chosenMeta = null;
		try {
			chosenMeta = await Promise.any([
				multiSourceClientPromise.then((res) => {
					if (!res?.url || isPreviewAudioUrl(res.url)) throw new Error("No full-track multiSource stream");
					return {
						urls: [res.url, ...res.backupUrls].filter((u) => !isPreviewAudioUrl(u)),
						duration: res.durationSec || officialDuration || track.duration
					};
				}),
				tier1PipedTask,
				jioSaavnClientPromise.then((res) => {
					if (!res || res.urls.length === 0) throw new Error("No JioSaavn stream");
					return res;
				}),
				audiusClientPromise.then((res) => {
					if (!res || res.urls.length === 0) throw new Error("No Audius stream");
					return res;
				})
			]);
		} catch {
			chosenMeta = null;
		}
		if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
		if (!chosenMeta && !signal?.aborted) {
			const tier2Ids = await runClientSearchTier([studioQueries[2] || studioQueries[0] || "", studioQueries[3] || ""], 4);
			for (const vid of tier2Ids) if (!collectedVideoIds.includes(vid)) collectedVideoIds.push(vid);
			if (tier2Ids.length > 0) chosenMeta = await verifyClientCandidateStreams(tier2Ids, 4);
		} else for (const vid of tierIds) if (!collectedVideoIds.includes(vid)) collectedVideoIds.push(vid);
		const mergedClientUrls = [];
		const appendCandidateUrl = (u) => {
			if (u && !mergedClientUrls.includes(u)) mergedClientUrls.push(u);
		};
		const multiResolved = multiSourceClientPromise ? await multiSourceClientPromise.catch(() => null) : null;
		if (multiResolved?.url && !isPreviewAudioUrl(multiResolved.url)) {
			appendCandidateUrl(multiResolved.url);
			for (const b of multiResolved.backupUrls) if (!isPreviewAudioUrl(b)) appendCandidateUrl(b);
			if (multiResolved.durationSec && multiResolved.durationSec >= 50) resolvedDuration = multiResolved.durationSec;
		}
		if (chosenMeta && chosenMeta.urls.length > 0) {
			for (const u of chosenMeta.urls) if (!isPreviewAudioUrl(u)) appendCandidateUrl(u);
			if (!resolvedDuration && chosenMeta.duration >= 50) resolvedDuration = chosenMeta.duration;
		}
		if (multiResolved?.url) {
			appendCandidateUrl(multiResolved.url);
			for (const b of multiResolved.backupUrls) appendCandidateUrl(b);
			if (!resolvedDuration && multiResolved.durationSec) resolvedDuration = multiResolved.durationSec;
		}
		if (chosenMeta && chosenMeta.urls.length > 0) for (const u of chosenMeta.urls) appendCandidateUrl(u);
		const fullTrackUrls = mergedClientUrls.filter((u) => !isPreviewAudioUrl(u));
		const previewBackupUrls = mergedClientUrls.filter((u) => isPreviewAudioUrl(u));
		for (const u of [...fullTrackUrls, ...previewBackupUrls]) if (!collectedUrls.includes(u)) collectedUrls.push(u);
	}
	if (collectedUrls.length === 0 && !signal?.aborted) try {
		const fallbackResolved = await resolveAudioStreamMultiSource(`${track.title} ${track.artist}`.trim(), collectedVideoIds[0] || (track.source === "piped" ? track.pipedVideoId : void 0));
		if (fallbackResolved?.url) {
			collectedUrls.push(fallbackResolved.url);
			for (const b of fallbackResolved.backupUrls) if (b && !collectedUrls.includes(b)) collectedUrls.push(b);
			if (!resolvedDuration && fallbackResolved.durationSec) resolvedDuration = fallbackResolved.durationSec;
		}
	} catch {}
	if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
	const keyByTitle = getTrackCacheKey(track);
	const finalOfficialDuration = officialDuration > 20 ? officialDuration : track.officialDuration;
	const finalDuration = finalOfficialDuration && finalOfficialDuration > 20 ? finalOfficialDuration : resolvedDuration || track.duration;
	if (collectedUrls.length > 0) {
		const entry = {
			streamUrl: collectedUrls[0],
			fallbackUrls: collectedUrls.slice(1),
			candidateVideoIds: collectedVideoIds,
			artworkUrl: track.artworkUrl,
			duration: finalDuration,
			...finalOfficialDuration ? { officialDuration: finalOfficialDuration } : {},
			expiresAt: Date.now() + CLIENT_STREAM_CACHE_TTL_MS
		};
		setStreamCache(track.id, entry);
		setStreamCache(keyByTitle, entry);
		return {
			...track,
			streamUrl: entry.streamUrl,
			fallbackUrls: entry.fallbackUrls,
			candidateVideoIds: collectedVideoIds,
			duration: finalDuration,
			...finalOfficialDuration ? { officialDuration: finalOfficialDuration } : {}
		};
	}
	if (collectedVideoIds.length > 0) return {
		...track,
		streamUrl: "",
		fallbackUrls: [],
		candidateVideoIds: collectedVideoIds,
		duration: finalDuration,
		...finalOfficialDuration ? { officialDuration: finalOfficialDuration } : {}
	};
	return finalOfficialDuration ? {
		...track,
		duration: finalDuration,
		officialDuration: finalOfficialDuration
	} : track;
}
function hasCachedStream(track) {
	if (track.source === "local") return true;
	return Boolean(getValidCachedStreamEntry(track));
}
function getCachedPlayableTrack(track) {
	if (track.source === "local") return track;
	const cached = getValidCachedStreamEntry(track);
	if (!cached || !cached.streamUrl) return null;
	const officialDuration = track.officialDuration ?? cached.officialDuration;
	return {
		...track,
		streamUrl: cached.streamUrl,
		fallbackUrls: cached.fallbackUrls,
		candidateVideoIds: mergeVideoIds(cached.candidateVideoIds, track.candidateVideoIds, !cached.candidateVideoIds?.length && track.source === "piped" ? [track.pipedVideoId] : void 0),
		artworkUrl: track.artworkUrl || cached.artworkUrl || "",
		duration: officialDuration || cached.duration || track.duration,
		...officialDuration ? { officialDuration } : {}
	};
}
async function resolveFreshBackupStreams(track) {
	if (track.source === "local") return null;
	const keyByTitle = getTrackCacheKey(track);
	streamCache.delete(track.id);
	streamCache.delete(keyByTitle);
	const officialDuration = typeof track.officialDuration === "number" && track.officialDuration > 20 ? Math.round(track.officialDuration) : track.source === "itunes" && track.duration > 20 ? Math.round(track.duration) : 0;
	const candidateVideoIds = mergeVideoIds(track.candidateVideoIds, track.source === "piped" ? [track.pipedVideoId] : void 0);
	const collectedUrls = [];
	const verifiedVideoIds = [];
	let resolvedDuration = officialDuration || track.duration;
	const multiSourcePromise = resolveAudioStreamMultiSource(`${track.title} ${track.artist}`.trim(), candidateVideoIds[0]).catch(() => null);
	if (candidateVideoIds.length > 0) {
		const backupCtrl = new AbortController();
		const timer = setTimeout(() => backupCtrl.abort(), PARALLEL_RACE_TIMEOUT_MS);
		try {
			const winner = await Promise.any(candidateVideoIds.slice(0, 3).map(async (vid) => {
				const meta = await resolvePipedStreamWithMeta(vid, backupCtrl.signal);
				if (meta.urls.length === 0) throw new Error("Empty backup stream");
				if (officialDuration > 20 && !isStrictVerifiedStreamDuration(meta.duration, officialDuration, 4)) throw new Error("Duration mismatch");
				return {
					vid,
					meta
				};
			}));
			verifiedVideoIds.push(winner.vid);
			for (const u of winner.meta.urls) if (u && !collectedUrls.includes(u)) collectedUrls.push(u);
			if (winner.meta.duration >= 50 && !resolvedDuration) resolvedDuration = winner.meta.duration;
		} catch {} finally {
			clearTimeout(timer);
			backupCtrl.abort();
		}
	}
	const multiBackup = await multiSourcePromise;
	if (multiBackup?.url) {
		for (const u of [multiBackup.url, ...multiBackup.backupUrls]) if (u && !collectedUrls.includes(u)) collectedUrls.push(u);
		if (multiBackup.durationSec && !resolvedDuration) resolvedDuration = multiBackup.durationSec;
	}
	if (collectedUrls.length > 1) {
		const fullFirst = collectedUrls.filter((u) => !isPreviewAudioUrl(u));
		const previewAfter = collectedUrls.filter((u) => isPreviewAudioUrl(u));
		collectedUrls.splice(0, collectedUrls.length, ...fullFirst, ...previewAfter);
	}
	if (collectedUrls.length === 0) return null;
	const entry = {
		streamUrl: collectedUrls[0],
		fallbackUrls: collectedUrls.slice(1),
		candidateVideoIds: verifiedVideoIds.length > 0 ? verifiedVideoIds : candidateVideoIds,
		artworkUrl: track.artworkUrl,
		duration: resolvedDuration,
		...officialDuration > 20 ? { officialDuration } : {},
		expiresAt: Date.now() + CLIENT_STREAM_CACHE_TTL_MS
	};
	setStreamCache(track.id, entry);
	setStreamCache(keyByTitle, entry);
	return {
		urls: collectedUrls,
		videoIds: entry.candidateVideoIds || candidateVideoIds,
		duration: resolvedDuration
	};
}
async function resolveTrackPlayable(track, signal) {
	if (track.source === "local") return track;
	if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
	const keyByTitle = getTrackCacheKey(track);
	const cached = getValidCachedStreamEntry(track);
	if (cached) {
		const officialDuration = track.officialDuration ?? cached.officialDuration;
		return {
			...track,
			streamUrl: cached.streamUrl,
			fallbackUrls: cached.fallbackUrls,
			candidateVideoIds: mergeVideoIds(cached.candidateVideoIds, track.candidateVideoIds, !cached.candidateVideoIds?.length && track.source === "piped" ? [track.pipedVideoId] : void 0),
			artworkUrl: track.artworkUrl || cached.artworkUrl || "",
			duration: officialDuration || cached.duration || track.duration,
			...officialDuration ? { officialDuration } : {}
		};
	}
	let entry = inFlightResolutions.get(track.id) || inFlightResolutions.get(keyByTitle);
	if (!entry) {
		const controller = new AbortController();
		entry = {
			promise: resolveTrackInternal(track, controller.signal).finally(() => {
				if (inFlightResolutions.get(track.id) === entry) inFlightResolutions.delete(track.id);
				if (inFlightResolutions.get(keyByTitle) === entry) inFlightResolutions.delete(keyByTitle);
			}),
			controller,
			waiters: 0
		};
		inFlightResolutions.set(track.id, entry);
		inFlightResolutions.set(keyByTitle, entry);
	}
	entry.waiters += 1;
	if (!signal) return entry.promise.finally(() => {
		entry.waiters = Math.max(0, entry.waiters - 1);
	});
	return await new Promise((resolve, reject) => {
		let settled = false;
		const cleanupWaiter = () => {
			entry.waiters = Math.max(0, entry.waiters - 1);
			if (entry.waiters === 0) {
				entry.controller.abort();
				if (inFlightResolutions.get(track.id) === entry) inFlightResolutions.delete(track.id);
				if (inFlightResolutions.get(keyByTitle) === entry) inFlightResolutions.delete(keyByTitle);
			}
		};
		const onAbort = () => {
			if (settled) return;
			settled = true;
			cleanupWaiter();
			reject(new DOMException("Aborted", "AbortError"));
		};
		signal.addEventListener("abort", onAbort, { once: true });
		entry.promise.then((res) => {
			if (settled) return;
			settled = true;
			signal.removeEventListener("abort", onAbort);
			entry.waiters = Math.max(0, entry.waiters - 1);
			resolve(res);
		}, (err) => {
			if (settled) return;
			settled = true;
			signal.removeEventListener("abort", onAbort);
			entry.waiters = Math.max(0, entry.waiters - 1);
			reject(err);
		});
	});
}
var prefetchJobSeq = 0;
function prefetchTracksInBackground(tracks) {
	const jobSeq = ++prefetchJobSeq;
	const targets = tracks.filter((t) => !hasCachedStream(t)).slice(0, 5);
	if (targets.length === 0) return;
	(async () => {
		const immediateBatch = targets.slice(0, 3);
		const remaining = targets.slice(3);
		if (immediateBatch.length > 0 && jobSeq === prefetchJobSeq) await Promise.allSettled(immediateBatch.map((t) => resolveTrackPlayable(t).catch(() => {})));
		const queue = [...remaining];
		const workers = Array.from({ length: 2 }, async () => {
			while (queue.length > 0 && jobSeq === prefetchJobSeq) {
				const next = queue.shift();
				if (next && !hasCachedStream(next)) await resolveTrackPlayable(next).catch(() => {});
			}
		});
		await Promise.allSettled(workers);
	})();
}
// src/utils/capsuleDisplay.ts
var CAPSULE_MODE_STORAGE_KEY = "soundway_capsule_mode";
var CAPSULE_CORNER_STORAGE_KEY = "soundway_capsule_corner";
var CAPSULE_AUTO_SHRINK_MS = 4e3;
var CAPSULE_EXPANDED_AUTO_COLLAPSE_MS = 5e3;
function readSafeAreaTopPx() {
	if (typeof window === "undefined" || typeof document === "undefined") return 0;
	try {
		const probe = document.createElement("div");
		probe.style.position = "fixed";
		probe.style.top = "0";
		probe.style.paddingTop = "env(safe-area-inset-top)";
		probe.style.visibility = "hidden";
		probe.style.pointerEvents = "none";
		document.body.appendChild(probe);
		const val = parseFloat(window.getComputedStyle(probe).paddingTop || "0");
		document.body.removeChild(probe);
		return Number.isFinite(val) ? val : 0;
	} catch {
		return 0;
	}
}
function isDynamicIslandIphoneDimensions(w, h) {
	const shortSide = Math.min(w, h);
	const longSide = Math.max(w, h);
	return shortSide === 393 && longSide === 852 || shortSide === 430 && longSide === 932 || shortSide === 402 && longSide === 874 || shortSide === 440 && longSide === 956;
}
/**
* Detects whether the user's device natively exposes a system Dynamic Island / Live Alerts capsule
* (modern iOS with Dynamic Island / MediaSession, or modern Android 13+ with MediaSession / Live Alerts).
*/
function detectSystemCapsuleCapability(input) {
	const ua = input?.userAgent ?? (typeof navigator !== "undefined" ? navigator.userAgent : "");
	const platform = input?.platform ?? (typeof navigator !== "undefined" ? navigator.platform : "");
	const maxTouchPoints = input?.maxTouchPoints ?? (typeof navigator !== "undefined" ? navigator.maxTouchPoints || 0 : 0);
	const screenWidth = input?.screenWidth ?? (typeof window !== "undefined" ? window.screen?.width || window.innerWidth : 1280);
	const screenHeight = input?.screenHeight ?? (typeof window !== "undefined" ? window.screen?.height || window.innerHeight : 800);
	const dpr = input?.devicePixelRatio ?? (typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
	const safeAreaTopPx = input?.safeAreaTopPx ?? readSafeAreaTopPx();
	const hasMediaSession = input?.hasMediaSession ?? (typeof navigator !== "undefined" && "mediaSession" in navigator);
	const hasDocumentPip = input?.hasDocumentPip ?? (typeof window !== "undefined" && "documentPictureInPicture" in window);
	const isIphone = /iPhone/i.test(ua);
	const isIpad = /iPad/i.test(ua) || platform === "MacIntel" && maxTouchPoints > 1;
	const isIos = isIphone || isIpad || /iPod/i.test(ua);
	const iosVersionMatch = ua.match(/OS\s+(\d+)[._]/i);
	const iosMajor = iosVersionMatch ? Number(iosVersionMatch[1]) : 0;
	if (isIos) {
		const hasIslandGeometry = isIphone && dpr >= 2 && (isDynamicIslandIphoneDimensions(screenWidth, screenHeight) || safeAreaTopPx >= 50);
		if (hasIslandGeometry || hasMediaSession && (iosMajor >= 16 || hasIslandGeometry)) return {
			hasNativeSystemCapsule: true,
			hasMediaSession,
			hasDocumentPip,
			platformKind: "ios_island",
			detectedLabel: hasIslandGeometry ? "Dynamic Island iOS terdeteksi" : "Kapsul Media iOS terdeteksi"
		};
		return {
			hasNativeSystemCapsule: false,
			hasMediaSession,
			hasDocumentPip,
			platformKind: "standard_mobile",
			detectedLabel: "Perangkat tanpa kapsul sistem bawaan"
		};
	}
	if (/Android/i.test(ua)) return {
		hasNativeSystemCapsule: false,
		hasMediaSession,
		hasDocumentPip,
		platformKind: "standard_mobile",
		detectedLabel: "Dynamic Island Soundway Aktif (Dalam & Luar Aplikasi)"
	};
	return {
		hasNativeSystemCapsule: false,
		hasMediaSession,
		hasDocumentPip,
		platformKind: "desktop",
		detectedLabel: "Browser / Layar tanpa kapsul bawaan · Kapsul Mini aktif"
	};
}
/**
* Resolves whether Soundway should render the floating overlay capsule, rely strictly on native system
* MediaSession/Live Alerts without duplicate overlays, or keep the screen 100% clean.
*/
function resolveEffectiveCapsuleMode(mode, capability) {
	if (mode === "notification_only") return {
		showFloatingCapsule: false,
		useSystemMediaSession: true,
		showActiveLyricsInCapsule: false,
		mode,
		reasonLabel: "Hanya Panel Notifikasi & Lock Screen"
	};
	if (mode === "always_mini") return {
		showFloatingCapsule: true,
		useSystemMediaSession: true,
		showActiveLyricsInCapsule: true,
		mode,
		reasonLabel: "Kapsul Mini Soundway selalu aktif beserta lirik"
	};
	if (capability.hasNativeSystemCapsule) return {
		showFloatingCapsule: false,
		useSystemMediaSession: true,
		showActiveLyricsInCapsule: false,
		mode,
		reasonLabel: `${capability.detectedLabel} · Tanpa overlay ganda`
	};
	return {
		showFloatingCapsule: true,
		useSystemMediaSession: true,
		showActiveLyricsInCapsule: true,
		mode,
		reasonLabel: "Mode Otomatis · Kapsul Mini Melayang aktif"
	};
}
function shouldDismissCapsuleOnSwipe(deltaY, velocityY, currentCorner = "top-center") {
	if ((currentCorner === "top-center" || currentCorner.startsWith("top")) && deltaY <= -38) return true;
	if (deltaY <= -76 && velocityY < -.15) return true;
	if (velocityY <= -.5 && deltaY <= -22) return true;
	return false;
}
function readStoredCapsuleMode() {
	if (typeof window === "undefined") return "auto";
	try {
		const raw = localStorage.getItem(CAPSULE_MODE_STORAGE_KEY);
		if (raw === "auto" || raw === "always_mini" || raw === "notification_only") return raw;
	} catch {}
	return "auto";
}
function persistCapsuleMode(mode) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(CAPSULE_MODE_STORAGE_KEY, mode);
	} catch {}
}
function readStoredCapsuleCorner() {
	if (typeof window === "undefined") return "top-right";
	try {
		const raw = localStorage.getItem(CAPSULE_CORNER_STORAGE_KEY);
		if (raw === "top-left" || raw === "top-right" || raw === "bottom-left" || raw === "bottom-right") return raw;
	} catch {}
	return "top-right";
}
function persistCapsuleCorner(corner) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(CAPSULE_CORNER_STORAGE_KEY, corner);
	} catch {}
}
// src/components/ErrorBoundary.tsx
var import_jsx_runtime = require_jsx_runtime();
var ERROR_BOUNDARY_WINDOW_MS = 4e3;
function shouldAutoRecoverBoundary(recentTimestamps, nowMs) {
	return recentTimestamps.filter((ts) => nowMs - ts <= ERROR_BOUNDARY_WINDOW_MS).length <= 4;
}
var ErrorBoundary = class extends import_react.Component {
	constructor(props) {
		super(props);
		this.recentErrorTimes = [];
		this.recoverTimer = null;
		this.handleManualRecover = () => {
			this.recentErrorTimes = [];
			if (this.recoverTimer !== null && typeof window !== "undefined") {
				window.clearTimeout(this.recoverTimer);
				this.recoverTimer = null;
			}
			this.setState((prev) => ({
				hasError: false,
				isRecovering: false,
				recoveryEpoch: prev.recoveryEpoch + 1
			}));
		};
		this.state = {
			hasError: false,
			isRecovering: false,
			recoveryEpoch: 0
		};
	}
	static getDerivedStateFromError() {
		return {
			hasError: true,
			isRecovering: true
		};
	}
	componentDidCatch() {
		if (typeof window === "undefined") return;
		const now = Date.now();
		this.recentErrorTimes = [...this.recentErrorTimes.filter((ts) => now - ts <= ERROR_BOUNDARY_WINDOW_MS), now];
		if (this.recoverTimer !== null) {
			window.clearTimeout(this.recoverTimer);
			this.recoverTimer = null;
		}
		const canAutoRecover = shouldAutoRecoverBoundary(this.recentErrorTimes, now);
		const delayMs = canAutoRecover ? 48 : 2200;
		this.recoverTimer = window.setTimeout(() => {
			this.recoverTimer = null;
			if (!canAutoRecover) this.recentErrorTimes = [];
			this.setState((prev) => ({
				hasError: false,
				isRecovering: false,
				recoveryEpoch: prev.recoveryEpoch + 1
			}));
		}, delayMs);
	}
	componentWillUnmount() {
		if (this.recoverTimer !== null && typeof window !== "undefined") {
			window.clearTimeout(this.recoverTimer);
			this.recoverTimer = null;
		}
	}
	render() {
		if (this.state.hasError) {
			if (this.props.silent || this.state.isRecovering) return null;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-h-screen bg-[#0A0A0C] text-[#F4F4F5] flex flex-col items-center justify-center p-6 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-lg font-semibold mb-2",
						children: "Memulihkan Tampilan"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-[#A1A1AA] mb-5 max-w-xs",
						children: "Audio tetap berjalan. Ketuk tombol di bawah jika tampilan belum muncul kembali."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: this.handleManualRecover,
						className: "min-h-[44px] px-5 py-2.5 rounded-full bg-[#F4F4F5] text-[#0A0A0C] text-sm font-semibold active:scale-95 transition-transform",
						children: "Pulihkan Tampilan"
					})
				]
			});
		}
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: this.props.children }, this.state.recoveryEpoch);
	}
};
// src/services/karaokeSync.ts
function createInitialAutoSyncAnchorState(trackKey = "", firstWordStartSec = 0) {
	return {
		trackKey,
		firstWordStartSec,
		locked: false,
		offsetSec: 0,
		measuredVocalStartSec: null,
		onsetSpikeStreak: 0
	};
}
/**
* Automatic Zero-Control Vocal Onset Alignment (Auto-Sync Anchor):
* Monitors the 280-3500Hz vocal band within `firstWordStartSec ± 2.5s` for the first real
* vocal energy spike and silently locks `autoSyncOffset = actualVocalStart - firstWordStartSec`
* across all subsequent words in the song.
*/
function stepAutoVocalOnsetAlignment(state, input) {
	const { audioTimeSec, firstWordStartSec, vocal, frozen } = input;
	state.firstWordStartSec = firstWordStartSec;
	if (state.locked && audioTimeSec < Math.max(.05, firstWordStartSec - 2.6)) {
		state.locked = false;
		state.offsetSec = 0;
		state.measuredVocalStartSec = null;
		state.onsetSpikeStreak = 0;
	}
	if (state.locked || frozen || !vocal.hasLiveAudioData) return {
		autoSyncOffset: state.offsetSec,
		locked: state.locked,
		justLocked: false
	};
	const windowStart = Math.max(.05, firstWordStartSec - 2.5);
	const windowEnd = firstWordStartSec + 2.5;
	if (audioTimeSec < windowStart - .05) {
		state.onsetSpikeStreak = 0;
		return {
			autoSyncOffset: 0,
			locked: false,
			justLocked: false
		};
	}
	if (audioTimeSec > windowEnd) {
		state.locked = true;
		state.offsetSec = 0;
		state.measuredVocalStartSec = null;
		state.onsetSpikeStreak = 0;
		return {
			autoSyncOffset: 0,
			locked: true,
			justLocked: false
		};
	}
	const strongVocalSpike = vocal.isVocalBurst && vocal.energy >= Math.max(.09, vocal.ambientFloor * 1.45) || vocal.isVocalActive && vocal.energy >= Math.max(.11, vocal.ambientFloor * 1.65) && (vocal.spectralFlux >= .06 || vocal.vocalDelta >= .03);
	const sustainedVocalEntry = vocal.isVocalActive && vocal.energy >= Math.max(.14, vocal.ambientFloor * 1.85);
	if (strongVocalSpike || sustainedVocalEntry) state.onsetSpikeStreak += vocal.isVocalBurst ? 2 : 1;
	else state.onsetSpikeStreak = Math.max(0, state.onsetSpikeStreak - 1);
	if (state.onsetSpikeStreak >= 2) {
		const rawOffset = audioTimeSec - firstWordStartSec;
		state.offsetSec = Math.max(-2.5, Math.min(2.5, Number(rawOffset.toFixed(3))));
		state.measuredVocalStartSec = audioTimeSec;
		state.locked = true;
		return {
			autoSyncOffset: state.offsetSec,
			locked: true,
			justLocked: true
		};
	}
	return {
		autoSyncOffset: 0,
		locked: false,
		justLocked: false
	};
}
function createInitialKaraokeTrackerState() {
	return {
		lineIndex: -1,
		wordProgresses: [],
		activeWordIndex: 0,
		holdingWordIndex: -1,
		holdElapsedSec: 0,
		adaptiveShiftSec: 0,
		burstRateEma: 0,
		lastBurstAtMs: 0,
		lastCalibratedTime: -1
	};
}
function computeScheduledWordProgress(wInfo, schedule, timeSec) {
	if (schedule.hasExactTimestamp && typeof wInfo.exactStartTime === "number" && typeof wInfo.exactEndTime === "number") return computeExactEnhancedWordProgress(wInfo, timeSec);
	const span = Math.max(.06, schedule.endSec - schedule.startSec);
	return Math.max(0, Math.min(1, (timeSec - schedule.startSec) / span));
}
function stepKaraokeWordTracker(state, input) {
	const { lineIndex, wordMeta, schedules, calibratedTime, dtSec, nowMs, frozen, vocal, nextLineStartTime } = input;
	const wordCount = wordMeta.words.length;
	if (wordCount === 0 || schedules.length !== wordCount) {
		state.lineIndex = lineIndex;
		state.wordProgresses = [];
		state.activeWordIndex = 0;
		state.lastCalibratedTime = calibratedTime;
		return {
			wordProgresses: [],
			activeWordIndex: 0,
			isHoldingOnGate: false,
			isSustainingVocal: false,
			isLastWordVocalHold: false,
			sustainGlow: 0,
			vocalPulse: 0
		};
	}
	const isLineChanged = state.lineIndex !== lineIndex || state.wordProgresses.length !== wordCount;
	const isSeekJump = state.lastCalibratedTime >= 0 && Math.abs(calibratedTime - state.lastCalibratedTime) > .25;
	if (isLineChanged || isSeekJump) {
		state.lineIndex = lineIndex;
		state.adaptiveShiftSec = 0;
		state.holdingWordIndex = -1;
		state.holdElapsedSec = 0;
		const nearLineStart = calibratedTime - schedules[0].startSec <= .2;
		state.wordProgresses = wordMeta.words.map((wInfo, idx) => {
			if (idx === 0 && nearLineStart && !isSeekJump) return 0;
			return computeScheduledWordProgress(wInfo, schedules[idx], calibratedTime);
		});
		const firstPending = state.wordProgresses.findIndex((p) => p < .999);
		state.activeWordIndex = firstPending >= 0 ? firstPending : wordCount - 1;
		state.lastCalibratedTime = calibratedTime;
	}
	state.lastCalibratedTime = calibratedTime;
	if (frozen) return {
		wordProgresses: state.wordProgresses,
		activeWordIndex: state.activeWordIndex,
		isHoldingOnGate: false,
		isSustainingVocal: false,
		isLastWordVocalHold: false,
		sustainGlow: 0,
		vocalPulse: 0
	};
	const safeDt = Math.max(.001, Math.min(.08, dtSec));
	if (!vocal.hasLiveAudioData) {
		for (let i = 0; i < wordCount; i++) state.wordProgresses[i] = computeScheduledWordProgress(wordMeta.words[i], schedules[i], calibratedTime);
		const firstPending = state.wordProgresses.findIndex((p) => p < .999);
		state.activeWordIndex = firstPending >= 0 ? firstPending : wordCount - 1;
		return {
			wordProgresses: state.wordProgresses,
			activeWordIndex: state.activeWordIndex,
			isHoldingOnGate: false,
			isSustainingVocal: false,
			isLastWordVocalHold: false,
			sustainGlow: 0,
			vocalPulse: 0
		};
	}
	if (vocal.isVocalBurst) {
		state.lastBurstAtMs = nowMs;
		state.burstRateEma = Math.min(1, state.burstRateEma + .34);
	} else state.burstRateEma *= Math.exp(-safeDt * 3.8);
	const sustainThreshold = Math.max(.055, vocal.ambientFloor * 1.12);
	const isVocalHoldingEnergy = vocal.isVocalActive || vocal.energy > sustainThreshold || vocal.sustainedIntensity > .06;
	const isSustainingVocal = vocal.sustainedIntensity > .08 && !vocal.isVocalBurst;
	const sustainGlow = isSustainingVocal ? Math.min(1, vocal.sustainedIntensity * 1.15) : 0;
	let curIdx = state.wordProgresses.findIndex((p) => p < .999);
	if (curIdx < 0) curIdx = wordCount - 1;
	for (let i = 0; i < curIdx; i++) state.wordProgresses[i] = 1;
	const lastWordSched = schedules[wordCount - 1];
	const beforeNextLineCutoff = typeof nextLineStartTime !== "number" || calibratedTime < nextLineStartTime - .1;
	if (curIdx === wordCount - 1 && calibratedTime >= lastWordSched.endSec && isVocalHoldingEnergy && beforeNextLineCutoff) {
		state.wordProgresses[curIdx] = 1;
		state.activeWordIndex = curIdx;
		const holdIntensity = Math.max(.5, Math.min(1, (vocal.energy - sustainThreshold) * 3.2 + .5));
		return {
			wordProgresses: state.wordProgresses,
			activeWordIndex: curIdx,
			isHoldingOnGate: false,
			isSustainingVocal: true,
			isLastWordVocalHold: true,
			sustainGlow: holdIntensity,
			vocalPulse: Math.max(vocal.energy, vocal.peak * .65)
		};
	}
	while (curIdx < wordCount) {
		const sched = schedules[curIdx];
		const wInfo = wordMeta.words[curIdx];
		const isLastWordInLine = curIdx === wordCount - 1;
		const nextWordSched = !isLastWordInLine ? schedules[curIdx + 1] : null;
		let effectiveTime = calibratedTime - state.adaptiveShiftSec;
		if (effectiveTime < sched.startSec && sched.startSec - effectiveTime <= .18 && (vocal.isVocalBurst || vocal.isVocalActive) && state.adaptiveShiftSec > 0) {
			state.adaptiveShiftSec = Math.max(0, state.adaptiveShiftSec - (sched.startSec - effectiveTime));
			effectiveTime = calibratedTime - state.adaptiveShiftSec;
		}
		if (effectiveTime < sched.startSec) {
			state.wordProgresses[curIdx] = 0;
			state.activeWordIndex = curIdx;
			return {
				wordProgresses: state.wordProgresses,
				activeWordIndex: curIdx,
				isHoldingOnGate: false,
				isSustainingVocal,
				isLastWordVocalHold: false,
				sustainGlow,
				vocalPulse: Math.max(vocal.energy, vocal.peak * .6)
			};
		}
		if (state.wordProgresses[curIdx] <= .02) {
			const recentBurst = state.lastBurstAtMs > 0 && nowMs - state.lastBurstAtMs < 130;
			const singerSilent = !vocal.isVocalActive && !vocal.isVocalBurst && !recentBurst && vocal.energy <= vocal.ambientFloor * 1.15;
			const maxHoldSec = sched.hasExactTimestamp ? .3 : .45;
			if (singerSilent && state.holdElapsedSec < maxHoldSec) {
				if (state.holdingWordIndex !== curIdx) {
					state.holdingWordIndex = curIdx;
					state.holdElapsedSec = 0;
				}
				state.holdElapsedSec += safeDt;
				state.adaptiveShiftSec = Math.min(.45, state.adaptiveShiftSec + safeDt);
				state.wordProgresses[curIdx] = 0;
				state.activeWordIndex = curIdx;
				return {
					wordProgresses: state.wordProgresses,
					activeWordIndex: curIdx,
					isHoldingOnGate: true,
					isSustainingVocal: false,
					isLastWordVocalHold: false,
					sustainGlow: 0,
					vocalPulse: vocal.energy
				};
			}
			state.holdingWordIndex = -1;
			state.holdElapsedSec = 0;
		}
		const wordSpan = Math.max(.08, sched.endSec - sched.startSec);
		const scheduledProg = computeScheduledWordProgress(wInfo, sched, effectiveTime);
		let velMult = 1;
		if (isSustainingVocal) {
			const earlyStretch = Math.max(.36, 1 - vocal.sustainedIntensity * .62);
			velMult = scheduledProg >= .7 ? earlyStretch + (scheduledProg - .7) / .3 * (1.15 - earlyStretch) : earlyStretch;
		} else if (state.burstRateEma > .16 || vocal.isVocalBurst) velMult = 1 + Math.min(.48, state.burstRateEma * .52 + (vocal.isVocalBurst ? .14 : 0));
		else if (!vocal.isVocalActive && vocal.energy < vocal.ambientFloor) velMult = .55;
		const baseVel = 1 / wordSpan;
		let nextProg = state.wordProgresses[curIdx] + baseVel * velMult * safeDt;
		if (isSustainingVocal) {
			const lagBudget = scheduledProg < .7 ? .18 : .18 * Math.max(0, (1 - scheduledProg) / .3);
			const minLagFloor = Math.max(0, scheduledProg - lagBudget);
			const catchUpRate = scheduledProg >= .7 ? 9.5 : 2.8;
			nextProg += (scheduledProg - nextProg) * Math.min(1, safeDt * catchUpRate);
			nextProg = Math.max(minLagFloor, nextProg);
			const hasGapBeforeNextWord = nextWordSched !== null && nextWordSched.startSec - sched.endSec > .18 && effectiveTime < nextWordSched.startSec - .04;
			if (!isLastWordInLine && hasGapBeforeNextWord && nextProg > .94) nextProg = Math.min(nextProg, .96);
		} else if (velMult > 1.05) nextProg += (scheduledProg - nextProg) * Math.min(1, safeDt * 7.2);
		else nextProg += (scheduledProg - nextProg) * Math.min(1, safeDt * 8.8);
		if (scheduledProg < .98 && isVocalHoldingEnergy) nextProg = Math.min(.985, nextProg);
		nextProg = Math.max(state.wordProgresses[curIdx], Math.min(1, nextProg));
		if (isLastWordInLine) {
			if (calibratedTime >= lastWordSched.endSec && isVocalHoldingEnergy && beforeNextLineCutoff || scheduledProg >= 1 && nextProg >= .9 || effectiveTime >= sched.endSec + .08) nextProg = 1;
		} else {
			const nextStarted = nextWordSched !== null && effectiveTime >= nextWordSched.startSec;
			const holdInGap = isSustainingVocal && nextWordSched !== null && nextWordSched.startSec - sched.endSec > .18 && effectiveTime < nextWordSched.startSec - .04;
			if (nextStarted || !holdInGap && scheduledProg >= 1 && nextProg >= .88 || effectiveTime >= sched.endSec + .12) nextProg = 1;
		}
		state.wordProgresses[curIdx] = nextProg;
		if (nextProg < .999) {
			state.activeWordIndex = curIdx;
			break;
		}
		state.wordProgresses[curIdx] = 1;
		state.adaptiveShiftSec *= Math.exp(-safeDt * 4.5);
		curIdx += 1;
		if (curIdx >= wordCount) {
			state.activeWordIndex = wordCount - 1;
			break;
		}
	}
	const isFinalWordHoldNow = state.activeWordIndex === wordCount - 1 && calibratedTime >= lastWordSched.endSec && isVocalHoldingEnergy && beforeNextLineCutoff;
	if (isFinalWordHoldNow) state.wordProgresses[wordCount - 1] = 1;
	return {
		wordProgresses: state.wordProgresses,
		activeWordIndex: state.activeWordIndex,
		isHoldingOnGate: false,
		isSustainingVocal: isSustainingVocal || isFinalWordHoldNow,
		isLastWordVocalHold: isFinalWordHoldNow,
		sustainGlow: isFinalWordHoldNow ? Math.max(.5, Math.min(1, (vocal.energy - sustainThreshold) * 3.2 + .5)) : sustainGlow,
		vocalPulse: Math.max(vocal.energy, vocal.peak * .65)
	};
}
// src/components/TrackArtwork.tsx
function TrackArtwork({ src, alt, className = "", iconSize = 24 }) {
	const [failed, setFailed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setFailed(false);
	}, [src]);
	if (!src || failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `bg-gradient-to-br from-[#1C1C22] to-[#111115] flex items-center justify-center text-[#A1A1AA] border border-white/5 ${className}`,
		"aria-label": alt,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc3, {
			size: iconSize,
			strokeWidth: 1.5,
			className: "opacity-70"
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		alt,
		referrerPolicy: "no-referrer",
		loading: "lazy",
		decoding: "async",
		onError: () => setFailed(true),
		className: `object-cover bg-[#141418] ${className}`
	}, src);
}
function useAdaptiveGlowColor(artworkUrl, fallbackColor = "#71717A") {
	const [glowColor, setGlowColor] = (0, import_react.useState)(fallbackColor);
	(0, import_react.useEffect)(() => {
		setGlowColor(fallbackColor);
		if (!artworkUrl || typeof window === "undefined") return;
		let cancelled = false;
		const img = new Image();
		img.crossOrigin = "anonymous";
		img.referrerPolicy = "no-referrer";
		img.onload = () => {
			if (cancelled) return;
			try {
				const canvas = document.createElement("canvas");
				canvas.width = 16;
				canvas.height = 16;
				const ctx = canvas.getContext("2d");
				if (!ctx) return;
				ctx.drawImage(img, 0, 0, 16, 16);
				const data = ctx.getImageData(0, 0, 16, 16).data;
				let r = 0;
				let g = 0;
				let b = 0;
				let weightSum = 0;
				for (let i = 0; i < data.length; i += 4) {
					const pr = data[i];
					const pg = data[i + 1];
					const pb = data[i + 2];
					const lum = pr + pg + pb;
					if (lum > 50 && lum < 685) {
						const satWeight = 1 + (Math.max(pr, pg, pb) - Math.min(pr, pg, pb)) / 255 * 3;
						r += pr * satWeight;
						g += pg * satWeight;
						b += pb * satWeight;
						weightSum += satWeight;
					}
				}
				if (weightSum > 0) {
					const toHex = (n) => Math.min(235, Math.max(64, Math.round(n))).toString(16).padStart(2, "0");
					const hex = `#${toHex(r / weightSum)}${toHex(g / weightSum)}${toHex(b / weightSum)}`;
					setGlowColor(hex);
				}
			} catch {}
		};
		img.src = artworkUrl;
		return () => {
			cancelled = true;
		};
	}, [artworkUrl, fallbackColor]);
	return glowColor;
}
// src/components/DynamicIsland.tsx
function FluidSpectrumWaveform({ isPlaying, isLoading, effect, glowColor, barCount = 5 }) {
	const barRefs = (0, import_react.useRef)([]);
	const heightsRef = (0, import_react.useRef)([
		.28,
		.42,
		.34,
		.46,
		.3
	]);
	const phaseRef = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
		if (!isPlaying || isLoading || reducedMotion) {
			(barCount === 3 ? [
				.34,
				.62,
				.34
			] : [
				.28,
				.46,
				.68,
				.46,
				.28
			]).forEach((h, i) => {
				const el = barRefs.current[i];
				if (el) el.style.transform = `scaleY(${isPlaying ? h : .24})`;
			});
			return;
		}
		let rafId = 0;
		const speed = effect === "sped_up" ? 1.38 : effect === "slowed_reverb" ? .62 : effect === "bass_boost" ? 1.15 : .96;
		const tick = () => {
			if (document.hidden) {
				rafId = 0;
				return;
			}
			phaseRef.current += .085 * speed;
			const t = phaseRef.current;
			const liveLevels = soundclubEngine.getSpectrumLevels(barCount);
			const hasLive = liveLevels.length === barCount;
			for (let i = 0; i < barCount; i++) {
				let target = .25;
				if (hasLive) target = Math.max(.2, Math.min(1, liveLevels[i] * 1.15));
				else {
					const wave = Math.sin(t * 2.1 + i * 1.15) * .32 + Math.cos(t * 1.45 - i * .85) * .22;
					target = Math.max(.18, Math.min(1, (barCount === 3 ? i === 1 ? .58 : .4 : i === 2 ? .58 : i === 1 || i === 3 ? .48 : .36) + wave));
				}
				heightsRef.current[i] += (target - heightsRef.current[i]) * .24;
				const el = barRefs.current[i];
				if (el) el.style.transform = `scaleY(${heightsRef.current[i].toFixed(3)})`;
			}
			rafId = requestAnimationFrame(tick);
		};
		const handleVisibility = () => {
			if (document.hidden) {
				if (rafId) {
					cancelAnimationFrame(rafId);
					rafId = 0;
				}
			} else if (!rafId) rafId = requestAnimationFrame(tick);
		};
		document.addEventListener("visibilitychange", handleVisibility);
		if (!document.hidden) rafId = requestAnimationFrame(tick);
		return () => {
			document.removeEventListener("visibilitychange", handleVisibility);
			if (rafId) cancelAnimationFrame(rafId);
		};
	}, [
		isPlaying,
		isLoading,
		effect,
		barCount
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "flex items-center gap-[2.5px] h-4 shrink-0 pl-0.5",
		"aria-hidden": "true",
		children: Array.from({ length: barCount }, (_, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			ref: (el) => {
				barRefs.current[idx] = el;
			},
			className: "w-[2.5px] h-full rounded-full origin-center transition-opacity duration-200",
			style: {
				background: idx === Math.floor(barCount / 2) ? "#FFFFFF" : `linear-gradient(to top, ${glowColor}, #F4F4F5)`,
				boxShadow: isPlaying && !isLoading ? `0 0 8px ${glowColor}C0` : "none",
				opacity: isPlaying && !isLoading ? .96 : .38,
				transform: "scaleY(0.24)"
			}
		}, idx))
	});
}
var DynamicIsland = (0, import_react.memo)(function DynamicIsland({ currentTrack, isPlaying, isLoading = false, effect, deviceStatus, glowColor = "#E4E4E7", activeLyricText = "", syncedLines = [], matchedLyricDuration, trackDuration = 0, showActiveLyrics = false, onDismissTemporary, onTogglePlay, onNext, onToggleEightD }) {
	const [expanded, setExpanded] = (0, import_react.useState)(false);
	const [isCompact, setIsCompact] = (0, import_react.useState)(false);
	const [twsBannerActive, setTwsBannerActive] = (0, import_react.useState)(false);
	const [dragOffsetY, setDragOffsetY] = (0, import_react.useState)(0);
	const [isDragging, setIsDragging] = (0, import_react.useState)(false);
	const [dismissPreview, setDismissPreview] = (0, import_react.useState)(false);
	const [activeLineIdx, setActiveLineIdx] = (0, import_react.useState)(-1);
	const [isLineGap, setIsLineGap] = (0, import_react.useState)(false);
	const [liveCollapsedLyric, setLiveCollapsedLyric] = (0, import_react.useState)("");
	const shrinkTimerRef = (0, import_react.useRef)(null);
	const expandedCollapseTimerRef = (0, import_react.useRef)(null);
	const activeWordSpansRef = (0, import_react.useRef)([]);
	const karaokeTrackerRef = (0, import_react.useRef)(createInitialKaraokeTrackerState());
	const autoSyncAnchorRef = (0, import_react.useRef)(createInitialAutoSyncAnchorState());
	const vocalOnsetLockedRef = (0, import_react.useRef)(false);
	const smoothedVocalRef = (0, import_react.useRef)(0);
	const activeLineIdxRef = (0, import_react.useRef)(-1);
	const isLineGapRef = (0, import_react.useRef)(false);
	const syncSweepRef = (0, import_react.useRef)(null);
	const pointerStateRef = (0, import_react.useRef)({
		active: false,
		pointerId: -1,
		startX: 0,
		startY: 0,
		lastY: 0,
		lastTime: 0,
		vy: 0,
		moved: false,
		startedOnButton: false
	});
	const cleanSyncedLines = (0, import_react.useMemo)(() => filterMandarinLyricLines(syncedLines, currentTrack?.title, currentTrack?.artist), [
		syncedLines,
		currentTrack?.title,
		currentTrack?.artist
	]);
	(0, import_react.useEffect)(() => {
		if (!currentTrack || !showActiveLyrics || cleanSyncedLines.length === 0) {
			setLiveCollapsedLyric("");
			return;
		}
		const updateCollapsedLyric = (timeSec, durSec) => {
			const totalDur = durSec > 20 ? durSec : trackDuration > 20 ? trackDuration : currentTrack.duration;
			const offset = computeDurationDeltaOffset(durSec > 20 ? durSec : void 0, matchedLyricDuration);
			const timeline = evaluateLyricsTimeline(cleanSyncedLines, Math.max(0, timeSec - offset), totalDur);
			const next = timeline.mode === "line" && timeline.activeIndex >= 0 ? cleanSyncedLines[timeline.activeIndex]?.text?.trim() || "" : "";
			setLiveCollapsedLyric((prev) => prev === next ? prev : next);
		};
		updateCollapsedLyric(soundclubEngine.getLiveLyricsClock().time, trackDuration);
		return soundclubEngine.subscribeProgress(({ currentTime, duration }) => {
			updateCollapsedLyric(currentTime, duration);
		});
	}, [
		currentTrack,
		showActiveLyrics,
		cleanSyncedLines,
		matchedLyricDuration,
		trackDuration
	]);
	const effectiveCollapsedLyric = liveCollapsedLyric || activeLyricText;
	const cleanFallbackLyric = (0, import_react.useMemo)(() => filterMandarinPlainLyrics(effectiveCollapsedLyric, currentTrack?.title, currentTrack?.artist), [
		effectiveCollapsedLyric,
		currentTrack?.title,
		currentTrack?.artist
	]);
	const wordMetaPerLine = (0, import_react.useMemo)(() => cleanSyncedLines.map((line) => buildLineWordTimings(line.text, line.words)), [cleanSyncedLines]);
	const clearExpandedCollapseTimer = (0, import_react.useCallback)(() => {
		if (expandedCollapseTimerRef.current !== null) {
			window.clearTimeout(expandedCollapseTimerRef.current);
			expandedCollapseTimerRef.current = null;
		}
	}, []);
	const resetExpandedAutoCollapseTimer = (0, import_react.useCallback)(() => {
		clearExpandedCollapseTimer();
		if (!expanded) return;
		expandedCollapseTimerRef.current = window.setTimeout(() => {
			expandedCollapseTimerRef.current = null;
			setExpanded(false);
		}, CAPSULE_EXPANDED_AUTO_COLLAPSE_MS);
	}, [expanded, clearExpandedCollapseTimer]);
	const scheduleAutoShrink = (0, import_react.useCallback)(() => {
		if (shrinkTimerRef.current !== null) {
			window.clearTimeout(shrinkTimerRef.current);
			shrinkTimerRef.current = null;
		}
		if (expanded) return;
		shrinkTimerRef.current = window.setTimeout(() => {
			shrinkTimerRef.current = null;
			setIsCompact(true);
		}, CAPSULE_AUTO_SHRINK_MS);
	}, [expanded]);
	const wakeAndResetShrinkTimer = (0, import_react.useCallback)(() => {
		setIsCompact(false);
		scheduleAutoShrink();
	}, [scheduleAutoShrink]);
	(0, import_react.useEffect)(() => {
		karaokeTrackerRef.current = createInitialKaraokeTrackerState();
		autoSyncAnchorRef.current = createInitialAutoSyncAnchorState();
		vocalOnsetLockedRef.current = false;
		smoothedVocalRef.current = 0;
		activeLineIdxRef.current = -1;
		isLineGapRef.current = false;
		setActiveLineIdx(-1);
		setIsLineGap(false);
		wakeAndResetShrinkTimer();
	}, [currentTrack?.id, wakeAndResetShrinkTimer]);
	(0, import_react.useEffect)(() => {
		if (expanded) {
			setIsCompact(false);
			if (shrinkTimerRef.current !== null) {
				window.clearTimeout(shrinkTimerRef.current);
				shrinkTimerRef.current = null;
			}
			resetExpandedAutoCollapseTimer();
		} else {
			clearExpandedCollapseTimer();
			scheduleAutoShrink();
		}
	}, [
		expanded,
		scheduleAutoShrink,
		resetExpandedAutoCollapseTimer,
		clearExpandedCollapseTimer
	]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (shrinkTimerRef.current !== null) window.clearTimeout(shrinkTimerRef.current);
			clearExpandedCollapseTimer();
		};
	}, [clearExpandedCollapseTimer]);
	(0, import_react.useEffect)(() => {
		if (deviceStatus.twsConnected) {
			setTwsBannerActive(true);
			setIsCompact(false);
			const timer = setTimeout(() => {
				setTwsBannerActive(false);
				scheduleAutoShrink();
			}, 4200);
			return () => clearTimeout(timer);
		} else setTwsBannerActive(false);
	}, [
		deviceStatus.twsConnected,
		deviceStatus.deviceLabel,
		scheduleAutoShrink
	]);
	(0, import_react.useEffect)(() => {
		if (!expanded || !currentTrack || cleanSyncedLines.length === 0) {
			syncSweepRef.current = null;
			return;
		}
		let rafId = 0;
		let anchorRawTime = -1;
		let anchorPerfAt = performance.now();
		let lastFramePerfAt = anchorPerfAt;
		let lastDirectRawTime = -1;
		let lastLiveTime = 0;
		const resetWordSpans = () => {
			const spans = activeWordSpansRef.current;
			for (let i = 0; i < spans.length; i++) {
				const s = spans[i];
				if (!s) continue;
				s.style.setProperty("--p", "0%");
				s.style.filter = "";
			}
		};
		const runFrame = () => {
			const audioEl = soundclubEngine.getActiveAudioElement();
			const clock = soundclubEngine.getLiveLyricsClock();
			const now = performance.now();
			const frameDtSec = Math.max(.001, Math.min(.08, (now - lastFramePerfAt) / 1e3));
			lastFramePerfAt = now;
			const frozen = !clock.isPlaying || clock.isBuffering;
			const directRawTime = clock.time;
			const jumpDelta = lastDirectRawTime >= 0 ? Math.abs(directRawTime - lastDirectRawTime) : 1;
			if (frozen || anchorRawTime < 0 || jumpDelta > .16) {
				anchorRawTime = directRawTime;
				anchorPerfAt = now;
				lastLiveTime = directRawTime;
			} else if (Math.abs(directRawTime - anchorRawTime) > .002) {
				anchorRawTime = directRawTime;
				anchorPerfAt = now;
			}
			lastDirectRawTime = directRawTime;
			const deltaSec = !frozen ? Math.min(.06, Math.max(0, (now - anchorPerfAt) / 1e3)) * clock.playbackRate : 0;
			const rawInterpolated = Math.max(0, anchorRawTime + deltaSec);
			const liveTime = frozen || jumpDelta > .16 ? rawInterpolated : rawInterpolated < lastLiveTime && lastLiveTime - rawInterpolated < .045 ? lastLiveTime : rawInterpolated;
			lastLiveTime = liveTime;
			const measuredEngineDur = (audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 20 ? audioEl.duration : 0) || (trackDuration > 20 ? trackDuration : 0);
			const totalDur = measuredEngineDur || currentTrack.duration;
			const durationOffset = computeDurationDeltaOffset(measuredEngineDur, matchedLyricDuration);
			const vocalMetrics = frozen ? {
				energy: 0,
				peak: 0,
				bassEnergy: 0,
				vocalDelta: 0,
				spectralFlux: 0,
				ambientFloor: .06,
				isVocalActive: false,
				isVocalBurst: false,
				sustainedIntensity: 0,
				hasLiveAudioData: false
			} : soundclubEngine.getVocalBandMetrics();
			if (frozen) smoothedVocalRef.current = 0;
			else {
				const targetVocal = Math.max(vocalMetrics.energy, vocalMetrics.peak * .65);
				const coeff = targetVocal > smoothedVocalRef.current ? .44 : .18;
				smoothedVocalRef.current += (targetVocal - smoothedVocalRef.current) * coeff;
			}
			const firstWordStartSec = cleanSyncedLines[0]?.words?.[0]?.startTime ?? cleanSyncedLines[0].time;
			if (autoSyncAnchorRef.current.trackKey !== currentTrack.id) autoSyncAnchorRef.current = createInitialAutoSyncAnchorState(currentTrack.id, firstWordStartSec);
			const anchorStatus = stepAutoVocalOnsetAlignment(autoSyncAnchorRef.current, {
				audioTimeSec: liveTime,
				firstWordStartSec,
				vocal: vocalMetrics,
				frozen
			});
			const effectiveAutoOffset = anchorStatus.locked && autoSyncAnchorRef.current.measuredVocalStartSec !== null ? anchorStatus.autoSyncOffset : durationOffset;
			const calibratedTime = Math.max(0, liveTime - effectiveAutoOffset);
			if (calibratedTime < Math.max(.35, cleanSyncedLines[0].time - .25)) vocalOnsetLockedRef.current = false;
			else if (!vocalMetrics.hasLiveAudioData || vocalMetrics.isVocalActive && calibratedTime >= Math.max(0, cleanSyncedLines[0].time - .8) || calibratedTime >= cleanSyncedLines[0].time + .45) vocalOnsetLockedRef.current = true;
			const sustainThreshold = Math.max(.055, vocalMetrics.ambientFloor * 1.12);
			const isVocalHoldingNote = !frozen && vocalMetrics.hasLiveAudioData && (vocalMetrics.isVocalActive || vocalMetrics.energy > sustainThreshold || vocalMetrics.sustainedIntensity > .06);
			const timeline = evaluateLyricsTimeline(cleanSyncedLines, calibratedTime, totalDur, {
				hasLiveVocalData: vocalMetrics.hasLiveAudioData,
				isVocalActive: vocalMetrics.isVocalActive,
				isVocalSustaining: isVocalHoldingNote,
				vocalEnergy: vocalMetrics.energy,
				sustainThreshold,
				vocalOnsetLocked: vocalOnsetLockedRef.current,
				inInterlude: isLineGapRef.current
			});
			if (timeline.activeIndex !== activeLineIdxRef.current) {
				activeLineIdxRef.current = timeline.activeIndex;
				setActiveLineIdx(timeline.activeIndex);
				resetWordSpans();
			}
			const nextIsGap = timeline.mode !== "line";
			if (nextIsGap !== isLineGapRef.current) {
				isLineGapRef.current = nextIsGap;
				setIsLineGap(nextIsGap);
			}
			const meta = timeline.activeIndex >= 0 ? wordMetaPerLine[timeline.activeIndex] : void 0;
			if (meta && meta.words.length > 0 && timeline.mode === "line") {
				const schedules = resolveLineWordSchedules(meta, cleanSyncedLines[timeline.activeIndex].time, timeline.singDuration);
				const stepRes = stepKaraokeWordTracker(karaokeTrackerRef.current, {
					lineIndex: timeline.activeIndex,
					wordMeta: meta,
					schedules,
					calibratedTime,
					dtSec: frameDtSec,
					nowMs: now,
					frozen,
					vocal: vocalMetrics,
					nextLineStartTime: timeline.nextLineStartTime
				});
				const spans = activeWordSpansRef.current;
				const env = frozen ? 0 : smoothedVocalRef.current;
				const wordCount = stepRes.wordProgresses.length;
				for (let wPos = 0; wPos < wordCount; wPos++) {
					const span = spans[wPos];
					if (!span) continue;
					const isLastWordHold = wPos === wordCount - 1 && stepRes.isLastWordVocalHold;
					const wordProg = isLastWordHold ? 1 : stepRes.wordProgresses[wPos];
					const pct = (Math.max(0, Math.min(1, wordProg)) * 100).toFixed(2);
					span.style.setProperty("--p", `${pct}%`);
					if (isLastWordHold || wordProg > .01 && wordProg < .99) {
						const glowAlpha = Math.min(.96, (isLastWordHold ? .52 : .36) + env * .58 + stepRes.sustainGlow * .24).toFixed(2);
						const glowColorStr = isLastWordHold || stepRes.isSustainingVocal ? `rgba(255,240,198,${glowAlpha})` : `rgba(255,255,255,${glowAlpha})`;
						const glowRadius = Math.round((isLastWordHold ? 7 : 4) + env * 10 + stepRes.sustainGlow * 6);
						span.style.filter = `brightness(${((isLastWordHold ? 1.12 : 1.06) + env * .22 + stepRes.sustainGlow * .14).toFixed(2)}) drop-shadow(0 0 ${glowRadius}px ${glowColorStr})`;
					} else span.style.filter = "";
				}
			} else if (timeline.mode !== "line") {
				const spans = activeWordSpansRef.current;
				for (let i = 0; i < spans.length; i++) if (spans[i]) spans[i].style.filter = "";
			}
		};
		syncSweepRef.current = runFrame;
		const tick = () => {
			if (document.hidden) {
				rafId = 0;
				return;
			}
			runFrame();
			rafId = requestAnimationFrame(tick);
		};
		const handleVisibility = () => {
			if (document.hidden) {
				if (rafId) {
					cancelAnimationFrame(rafId);
					rafId = 0;
				}
			} else if (!rafId) rafId = requestAnimationFrame(tick);
		};
		document.addEventListener("visibilitychange", handleVisibility);
		if (!document.hidden) rafId = requestAnimationFrame(tick);
		return () => {
			syncSweepRef.current = null;
			document.removeEventListener("visibilitychange", handleVisibility);
			if (rafId) cancelAnimationFrame(rafId);
		};
	}, [
		expanded,
		currentTrack,
		cleanSyncedLines,
		wordMetaPerLine,
		matchedLyricDuration,
		trackDuration
	]);
	(0, import_react.useLayoutEffect)(() => {
		if (!expanded) return;
		syncSweepRef.current?.();
	}, [
		expanded,
		activeLineIdx,
		isLineGap,
		cleanSyncedLines
	]);
	const handlePointerDown = (e) => {
		const targetEl = e.target;
		const startedOnButton = Boolean(targetEl?.closest("button"));
		if (expanded) resetExpandedAutoCollapseTimer();
		if (startedOnButton && expanded) return;
		const now = performance.now();
		pointerStateRef.current = {
			active: true,
			pointerId: e.pointerId,
			startX: e.clientX,
			startY: e.clientY,
			lastY: e.clientY,
			lastTime: now,
			vy: 0,
			moved: false,
			startedOnButton
		};
		if (!expanded && shrinkTimerRef.current !== null) {
			window.clearTimeout(shrinkTimerRef.current);
			shrinkTimerRef.current = null;
		}
		try {
			e.currentTarget.setPointerCapture(e.pointerId);
		} catch {}
	};
	const handlePointerMove = (e) => {
		const st = pointerStateRef.current;
		if (!st.active || st.pointerId !== e.pointerId) return;
		const dy = e.clientY - st.startY;
		const dx = e.clientX - st.startX;
		const now = performance.now();
		const dt = Math.max(8, now - st.lastTime);
		st.vy = (e.clientY - st.lastY) / dt;
		st.lastY = e.clientY;
		st.lastTime = now;
		if (!st.moved && Math.hypot(dx, dy) >= 8) {
			st.moved = true;
			setIsDragging(true);
		}
		if (st.moved) {
			setDragOffsetY(Math.max(-72, Math.min(18, dy)));
			setDismissPreview(shouldDismissCapsuleOnSwipe(dy, st.vy, "top-center"));
		}
	};
	const finishPointerInteraction = (e, cancelled = false) => {
		const st = pointerStateRef.current;
		if (!st.active || st.pointerId !== e.pointerId) return;
		st.active = false;
		try {
			if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
		} catch {}
		const dy = e.clientY - st.startY;
		const wasMoved = st.moved;
		const vy = st.vy;
		setIsDragging(false);
		setDragOffsetY(0);
		setDismissPreview(false);
		if (cancelled) {
			if (expanded) resetExpandedAutoCollapseTimer();
			else scheduleAutoShrink();
			return;
		}
		if (!wasMoved) {
			if (!expanded) {
				setIsCompact(false);
				setExpanded(true);
			} else resetExpandedAutoCollapseTimer();
			return;
		}
		if (shouldDismissCapsuleOnSwipe(dy, vy, "top-center")) {
			if (expanded) setExpanded(false);
			else if (onDismissTemporary) onDismissTemporary();
			return;
		}
		if (expanded) resetExpandedAutoCollapseTimer();
		else wakeAndResetShrinkTimer();
	};
	const primaryLineIndex = activeLineIdx >= 0 ? isLineGap ? Math.min(cleanSyncedLines.length - 1, activeLineIdx + 1) : activeLineIdx : 0;
	const secondaryLineIndex = cleanSyncedLines.length > primaryLineIndex + 1 ? primaryLineIndex + 1 : -1;
	const primaryLine = cleanSyncedLines.length > 0 ? cleanSyncedLines[primaryLineIndex] : void 0;
	const secondaryLine = secondaryLineIndex >= 0 ? cleanSyncedLines[secondaryLineIndex] : void 0;
	const primaryMeta = cleanSyncedLines.length > 0 ? wordMetaPerLine[primaryLineIndex] : void 0;
	const hasLiveLyricPreview = Boolean(showActiveLyrics) && Boolean(cleanFallbackLyric.trim()) && Boolean(currentTrack) && !twsBannerActive;
	const activeDeviceSummary = deviceStatus.twsConnected ? `${deviceStatus.deviceLabel || "TWS Terhubung"} · 8D Ready` : "Speaker Perangkat";
	if (!currentTrack) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": "Ketuk area luar untuk menutup Dynamic Island",
		onClick: () => setExpanded(false),
		className: "fixed inset-0 z-[45] bg-black/30 cursor-default"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed top-3 left-1/2 -translate-x-1/2 z-50 flex justify-center w-[calc(100vw-24px)] max-w-[392px] pointer-events-none",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
			layout: !isDragging,
			onPointerDown: handlePointerDown,
			onPointerMove: handlePointerMove,
			onPointerUp: (e) => finishPointerInteraction(e, false),
			onPointerCancel: (e) => finishPointerInteraction(e, true),
			transition: {
				duration: .45,
				ease: [
					.22,
					1,
					.36,
					1
				]
			},
			style: {
				transformOrigin: "top center",
				backgroundColor: "rgba(18, 18, 21, 0.95)",
				transform: isDragging ? `translate3d(0px, ${dragOffsetY}px, 0) scale(${dismissPreview ? .94 : 1.01})` : void 0,
				opacity: dismissPreview ? .55 : 1,
				touchAction: "none",
				borderColor: currentTrack ? `${glowColor}38` : "rgba(255, 255, 255, 0.14)",
				boxShadow: "0 10px 24px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255,255,255,0.1)"
			},
			className: `pointer-events-auto bg-[#121215]/95 border overflow-hidden select-none ${isDragging || expanded ? "will-change-transform" : ""} ${isDragging ? "" : "transition-[box-shadow,opacity,border-color] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)]"} ${expanded ? "w-full rounded-[28px] p-4" : isCompact ? "w-fit max-w-full rounded-full px-3 py-1.5 cursor-pointer" : hasLiveLyricPreview ? "w-fit max-w-[310px] sm:max-w-[348px] rounded-[22px] px-3.5 py-2 cursor-pointer" : "w-fit max-w-[290px] sm:max-w-[320px] rounded-full px-3.5 py-2 cursor-pointer"}`,
			children: !expanded ? isCompact ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "button",
				tabIndex: 0,
				"aria-label": "Perluas Dynamic Island Soundway",
				onKeyDown: (e) => {
					if (e.key === "Enter" || e.key === " ") {
						e.preventDefault();
						setIsCompact(false);
						setExpanded(true);
					}
				},
				className: "flex items-center justify-center gap-2 min-h-[22px] max-w-full min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-full",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-5 h-5 rounded-full overflow-hidden shrink-0 ring-1 ring-white/25 animate-slow-spin",
						style: { animationPlayState: isPlaying && !isLoading ? "running" : "paused" },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
							src: currentTrack.artworkUrl,
							alt: currentTrack.title,
							className: "w-full h-full",
							iconSize: 11
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium text-[#F4F4F5] tracking-tight whitespace-nowrap truncate max-w-[140px]",
						children: currentTrack.title
					}),
					isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-1 pr-0.5 shrink-0",
						"aria-hidden": "true",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-1 h-1 rounded-full bg-white/85 micro-wave-dot",
								style: { animationDelay: "0ms" }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-1 h-1 rounded-full bg-white/85 micro-wave-dot",
								style: { animationDelay: "150ms" }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-1 h-1 rounded-full bg-white/85 micro-wave-dot",
								style: { animationDelay: "300ms" }
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FluidSpectrumWaveform, {
						isPlaying,
						isLoading,
						effect,
						glowColor,
						barCount: 3
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "button",
				tabIndex: 0,
				"aria-label": "Buka panggung lirik live Dynamic Island Soundway",
				onKeyDown: (e) => {
					if (e.key === "Enter" || e.key === " ") {
						e.preventDefault();
						setExpanded(true);
					}
				},
				className: "flex items-center justify-center gap-2.5 text-left min-h-[24px] max-w-full min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-full",
				children: dismissPreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F4F5] whitespace-nowrap px-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, {
						size: 14,
						className: "shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Lepas untuk sembunyikan" })]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-center gap-2.5 min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-5 h-5 rounded-full overflow-hidden shrink-0 ring-1 ring-white/25 animate-slow-spin",
							style: { animationPlayState: isPlaying && !isLoading ? "running" : "paused" },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
								src: currentTrack.artworkUrl,
								alt: currentTrack.title,
								className: "w-full h-full",
								iconSize: 11
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-medium text-[#F4F4F5] tracking-tight whitespace-nowrap truncate max-w-[140px]",
								children: currentTrack.title
							}), twsBannerActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-[#D4D4D8] truncate max-w-[180px] leading-tight mt-0.5 flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, {
									size: 10,
									className: "shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "truncate",
									children: [deviceStatus.deviceLabel, deviceStatus.eightDActive ? " · 8D Ready" : " Terhubung"]
								})]
							}) : hasLiveLyricPreview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-[#D4D4D8] truncate max-w-[215px] sm:max-w-[245px] leading-tight mt-0.5",
								children: cleanFallbackLyric
							})]
						}),
						isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1 pr-0.5 shrink-0",
							"aria-hidden": "true",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-1 h-1 rounded-full bg-white/85 micro-wave-dot",
									style: { animationDelay: "0ms" }
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-1 h-1 rounded-full bg-white/85 micro-wave-dot",
									style: { animationDelay: "150ms" }
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-1 h-1 rounded-full bg-white/85 micro-wave-dot",
									style: { animationDelay: "300ms" }
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FluidSpectrumWaveform, {
							isPlaying,
							isLoading,
							effect,
							glowColor,
							barCount: 5
						})
					]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, {
				mode: "wait",
				initial: false,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
					initial: {
						opacity: 0,
						y: 4
					},
					animate: {
						opacity: 1,
						y: 0
					},
					exit: {
						opacity: 0,
						y: -4
					},
					transition: {
						duration: .45,
						ease: [
							.22,
							1,
							.36,
							1
						]
					},
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 flex-1 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `w-10 h-10 rounded-full overflow-hidden shrink-0 ring-1 ring-white/25 ${currentTrack ? "animate-slow-spin" : ""}`,
									style: { animationPlayState: currentTrack && isPlaying && !isLoading ? "running" : "paused" },
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
										src: currentTrack?.artworkUrl,
										alt: currentTrack?.title || "Soundway",
										className: "w-full h-full",
										iconSize: 16
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold text-[#F4F4F5] truncate leading-tight",
										children: currentTrack ? currentTrack.title : "Soundway"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-[#A1A1AA] truncate mt-0.5 leading-tight",
										children: currentTrack ? currentTrack.artist : deviceStatus.twsConnected ? `${deviceStatus.deviceLabel} · 8D Ready` : "Pilih lagu untuk mulai memutar"
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center shrink-0 pl-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FluidSpectrumWaveform, {
									isPlaying: isPlaying && Boolean(currentTrack),
									isLoading,
									effect,
									glowColor,
									barCount: 5
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 bg-white/[0.05] border border-white/10 rounded-2xl px-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, {
										size: 13,
										className: deviceStatus.twsConnected ? "text-[#F4F4F5] shrink-0" : "text-[#A1A1AA] shrink-0",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-medium text-[#E4E4E7] truncate",
										children: activeDeviceSummary
									}),
									deviceStatus.twsConnected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											resetExpandedAutoCollapseTimer();
											onToggleEightD();
										},
										"aria-pressed": deviceStatus.eightDActive,
										"aria-label": deviceStatus.eightDActive ? "Matikan 8D Audio" : "Nyalakan 8D Audio",
										className: `px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all shrink-0 inline-flex items-center gap-1 ${deviceStatus.eightDActive ? "bg-[#F4F4F5] text-[#0A0A0C]" : "bg-white/10 text-[#D4D4D8] hover:bg-white/15"}`,
										children: deviceStatus.eightDActive ? "8D ON" : "8D Ready"
									})
								]
							}), currentTrack && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										resetExpandedAutoCollapseTimer();
										onTogglePlay();
									},
									"aria-label": isPlaying ? "Jeda lagu" : "Putar lagu",
									className: "w-8 h-8 rounded-full bg-[#F4F4F5] text-[#0A0A0C] flex items-center justify-center active:scale-95 transition-transform",
									children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center justify-center gap-0.5",
										"aria-hidden": "true",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot",
												style: { animationDelay: "0ms" }
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot",
												style: { animationDelay: "150ms" }
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot",
												style: { animationDelay: "300ms" }
											})
										]
									}) : isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { size: 14 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
										size: 14,
										className: "ml-0.5"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										resetExpandedAutoCollapseTimer();
										onNext();
									},
									"aria-label": "Lagu berikutnya",
									className: "w-8 h-8 rounded-full bg-white/10 text-[#F4F4F5] flex items-center justify-center hover:bg-white/16 active:scale-95 transition-all",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipForward, { size: 14 })
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-live": "polite",
							className: "rounded-2xl bg-white/[0.04] border border-white/[0.08] px-3.5 py-2.5 min-h-[60px] flex flex-col justify-center gap-1",
							children: currentTrack && primaryLine ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `text-[13.5px] font-semibold leading-snug transition-all duration-300 ${isLineGap ? "text-white/55 scale-[0.99]" : "text-white scale-100"}`,
								children: primaryMeta && primaryMeta.words.length > 0 ? (() => {
									let wSlot = 0;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: primaryMeta.tokens.map((tok, tIdx) => {
										if (tok.trim().length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tok }, tIdx);
										const wIdx = wSlot++;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											ref: (el) => {
												activeWordSpansRef.current[wIdx] = el;
											},
											className: "inline-block",
											style: {
												["--p"]: isLineGap ? "0%" : "0%",
												transition: "filter 240ms ease-out",
												backgroundImage: "linear-gradient(90deg, #ffffff calc(var(--p, 0%) * 1.12 - 12%), rgba(255,255,255,0.36) calc(var(--p, 0%) * 1.12))",
												WebkitBackgroundClip: "text",
												backgroundClip: "text",
												color: "transparent",
												WebkitTextFillColor: "transparent"
											},
											children: tok
										}, `${primaryLineIndex}_${tIdx}`);
									}) });
								})() : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: isLineGap ? "text-white/55" : "text-white",
									children: primaryLine.text
								})
							}), secondaryLine ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-white/45 leading-snug truncate",
								children: secondaryLine.text
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-white/35 leading-snug truncate",
								children: isLineGap ? "♪ Menunggu bait berikutnya..." : "♪ Live Lyrics"
							})] }) : currentTrack && cleanFallbackLyric ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[13.5px] font-semibold text-white leading-snug line-clamp-2",
								children: cleanFallbackLyric
							}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col justify-center gap-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium text-white/75 leading-snug",
									children: currentTrack ? isLoading ? "Menyiapkan lirik lagu..." : "Lirik real-time belum tersedia untuk lagu ini" : "Ketuk lagu untuk menampilkan lirik live"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-white/40 leading-snug",
									children: "Geser ke atas atau ketuk luar untuk memperkecil"
								})]
							})
						})
					]
				}, currentTrack?.id || "idle_expanded")
			})
		})
	})] });
});
// src/components/HomeView.tsx
var HomeView = (0, import_react.memo)(function HomeView({ selectedMood, onSelectMood, tracks, youtubeTrendingTracks, crossPlatformHitTracks, personalizedTracks, personalizedSubtitle, isPersonalizedLoading = false, selectedEra, onSelectEra, eraTracks, isEraLoading = false, currentTrack, isPlaying, isLoading, isHomeLoading = false, effect, deviceStatus, onPlayTrack, onTogglePlay, onOpenEffects, onOpenFullPlayer }) {
	const activeMoodTracks = tracks.length > 0 ? tracks : STARTER_TRACKS_BY_MOOD[selectedMood]?.length ? STARTER_TRACKS_BY_MOOD[selectedMood] : STARTER_TRACKS_BY_MOOD["Viral TikTok"];
	const speedDialTracks = activeMoodTracks.slice(0, 9);
	const handleCardMainTap = (track, queue) => {
		if (currentTrack?.id === track.id) onOpenFullPlayer();
		else onPlayTrack(track, queue);
	};
	const handleRightPlayButtonTap = (track, queue) => {
		if (currentTrack?.id === track.id) onTogglePlay();
		else onPlayTrack(track, queue);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-7 pb-36",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center justify-between gap-4 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-[28px] sm:text-3xl font-bold tracking-tight text-[#F4F4F5] truncate",
					children: "Beranda"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-0.5 shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onOpenEffects,
						"aria-label": "Pengaturan Efek Suara",
						className: "min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[#D4D4D8] hover:text-white hover:bg-white/[0.06] active:scale-[0.94] active:opacity-75 transition-all duration-150",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
							size: 20,
							strokeWidth: 1.8
						})
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5",
				role: "tablist",
				"aria-label": "Filter suasana musik",
				children: MOOD_CATEGORIES.map((mood) => {
					const active = selectedMood === mood;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						role: "tab",
						"aria-selected": active,
						onClick: () => onSelectMood(mood),
						className: `px-3.5 py-2 rounded-full text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 min-h-[36px] transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96] ${active ? "bg-[#F4F4F5] text-[#0A0A0C]" : "bg-white/[0.08] text-[#A1A1AA] hover:bg-white/[0.14] hover:text-[#F4F4F5]"}`,
						children: mood
					}, mood);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "lg:col-span-7 space-y-3",
					"aria-label": "Grid Utama 9 Kotak Cepat",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base sm:text-lg font-bold text-[#F4F4F5] tracking-tight leading-snug",
						children: selectedMood === "Viral TikTok" ? "Viral TikTok Hari Ini" : `Pilihan ${selectedMood}`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-[#71717A] mt-0.5",
						children: selectedMood === "Viral TikTok" ? "Pilihan Teratas · Diperbarui Otomatis" : "9 Kotak Cepat"
					})] }), isHomeLoading && speedDialTracks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "aspect-square w-full max-w-sm mx-auto flex flex-col items-center justify-center bg-white/[0.03] rounded-2xl space-y-3 p-6 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
								size: 30,
								className: "animate-spin text-[#F4F4F5]"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium text-[#F4F4F5]",
								children: "Memuat lagu pilihan Soundway..."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#71717A]",
								children: "Menyiapkan lagu terpopuler yang paling banyak diputar"
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-3 gap-2.5 sm:gap-3.5",
						"data-testid": "speed-dial-grid",
						children: speedDialTracks.map((track, idx) => {
							const isCurrent = currentTrack?.id === track.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								style: { "--stagger-delay": `${idx * 30}ms` },
								className: "group min-w-0 w-full relative animate-stagger-in perf-dial-card",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-label": isCurrent ? `Buka pemutar penuh untuk ${track.title}` : `Putar ${track.title} oleh ${track.artist}`,
									onClick: () => handleCardMainTap(track, activeMoodTracks),
									className: "w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-[10px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `relative aspect-square w-full rounded-[10px] overflow-hidden bg-[#141418] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-active:scale-[0.96] ${isCurrent ? "ring-1 ring-white/45 shadow-[0_10px_28px_rgba(0,0,0,0.62)]" : ""}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
												src: track.artworkUrl,
												alt: track.title,
												className: "w-full h-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]",
												iconSize: 26
											}),
											isCurrent && isPlaying && !isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "absolute top-1.5 left-1.5 px-1.5 py-1 rounded bg-black/75 flex items-end gap-[2px] h-4",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-1" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-2" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#D4D4D8] rounded-full eq-bar-3" })
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `pointer-events-none absolute inset-0 transition-opacity duration-200 ${isCurrent ? "bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-100" : "bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 group-hover:opacity-100"}` })
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-1.5 space-y-0.5 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[11px] font-mono tabular-nums text-[#71717A] shrink-0",
												children: [idx + 1, "."]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: `text-[13px] font-medium truncate leading-snug ${isCurrent ? "text-white" : "text-[#E4E4E7]"}`,
												children: track.title
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-[#71717A] truncate leading-tight pl-4",
											children: track.artist
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: (e) => {
										e.stopPropagation();
										handleRightPlayButtonTap(track, activeMoodTracks);
									},
									"aria-label": isCurrent && isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`,
									className: `absolute right-1.5 bottom-[46px] w-7 h-7 rounded-full bg-[#F4F4F5] text-[#0A0A0C] flex items-center justify-center shadow-md transition-all active:scale-90 ${isCurrent ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100"}`,
									children: isCurrent && isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center justify-center gap-0.5",
										"aria-hidden": "true",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot",
												style: { animationDelay: "0ms" }
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot",
												style: { animationDelay: "150ms" }
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot",
												style: { animationDelay: "300ms" }
											})
										]
									}) : isCurrent && isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { size: 12 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
										size: 12,
										className: "ml-0.5"
									})
								})]
							}, track.id);
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "hidden lg:flex lg:col-span-5 flex-col gap-4 bg-white/[0.03] rounded-2xl p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-base font-semibold tracking-tight text-[#F4F4F5]",
								children: currentTrack ? "Sedang Diputar" : "Siap Diputar"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-[#71717A]",
								children: getEffectLabel(effect)
							})]
						}),
						currentTrack ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onOpenFullPlayer,
							className: "flex items-center gap-3.5 text-left p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] active:scale-[0.98] transition-all duration-150",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
								src: currentTrack.artworkUrl,
								alt: currentTrack.title,
								className: "w-18 h-18 rounded-lg shrink-0",
								iconSize: 24
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-base font-semibold text-[#F4F4F5] truncate",
										children: currentTrack.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-[#A1A1AA] truncate mt-0.5",
										children: currentTrack.artist
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-[#71717A] mt-1.5",
										children: "Ketuk untuk buka layar penuh"
									})
								]
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-3.5 rounded-xl bg-white/[0.02] text-sm text-[#A1A1AA]",
							children: "Pilih salah satu dari 9 lagu pilihan di samping atau jelajahi lagu viral dan rekomendasi personal di bawah."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#71717A]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2 truncate",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, {
									size: 14,
									className: deviceStatus.twsConnected ? "text-[#E4E4E7] shrink-0" : "shrink-0"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: deviceStatus.deviceLabel
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0",
								children: deviceStatus.twsConnected ? deviceStatus.eightDActive ? "8D Audio Aktif" : "Siap 8D · Stereo" : "Stereo Normal"
							})]
						})
					]
				})]
			}),
			youtubeTrendingTracks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				"aria-label": "Sedang Viral di TikTok",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base sm:text-lg font-bold text-[#F4F4F5] tracking-tight truncate",
						children: "Sedang Viral di TikTok"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-[#71717A] truncate mt-0.5",
						children: "Lagu paling viral di TikTok Indonesia & Global saat ini"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-1 snap-x",
					children: youtubeTrendingTracks.slice(0, 12).map((track, idx) => {
						const isCurrent = currentTrack?.id === track.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							style: { "--stagger-delay": `${Math.min(idx, 10) * 30}ms` },
							className: `snap-start w-[244px] sm:w-[264px] shrink-0 rounded-xl p-2 flex items-center gap-2.5 animate-stagger-in perf-dial-card active:scale-[0.97] transition-all duration-150 ${isCurrent ? "bg-white/[0.10]" : "bg-white/[0.04] hover:bg-white/[0.07]"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleCardMainTap(track, youtubeTrendingTracks),
								className: "flex items-center gap-2.5 flex-1 min-w-0 text-left min-h-[44px]",
								"aria-label": isCurrent ? `Buka pemutar penuh ${track.title}` : `Putar ${track.title}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
									src: track.artworkUrl,
									alt: track.title,
									className: "w-12 h-12 rounded-lg shrink-0",
									iconSize: 18
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[13px] font-medium text-[#E4E4E7] truncate leading-snug",
										children: track.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-[#71717A] truncate mt-0.5 tabular-nums",
										children: [
											"#",
											idx + 1,
											" · ",
											track.artist,
											" · ",
											formatDuration(track.duration)
										]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => handleRightPlayButtonTap(track, youtubeTrendingTracks),
								"aria-label": isCurrent && isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`,
								className: "min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center shrink-0 text-[#E4E4E7] hover:text-white hover:bg-white/[0.08] active:scale-95 transition-all",
								children: isCurrent && isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center justify-center gap-0.5",
									"aria-hidden": "true",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
											style: { animationDelay: "0ms" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
											style: { animationDelay: "150ms" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
											style: { animationDelay: "300ms" }
										})
									]
								}) : isCurrent && isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { size: 15 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
									size: 15,
									className: "ml-0.5"
								})
							})]
						}, `yt_trending_${track.id}`);
					})
				})]
			}),
			crossPlatformHitTracks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				"aria-label": "Soundway Top Hits",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base sm:text-lg font-bold text-[#F4F4F5] tracking-tight truncate",
						children: "Soundway Top Hits"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-[#71717A] truncate mt-0.5",
						children: "Lagu terpopuler yang paling banyak diputar saat ini"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-1.5",
					children: crossPlatformHitTracks.slice(0, 10).map((track, idx) => {
						const isCurrent = currentTrack?.id === track.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							style: { "--stagger-delay": `${Math.min(idx, 10) * 30}ms` },
							className: `flex items-center gap-2.5 px-2.5 py-2 rounded-xl animate-stagger-in perf-track-card active:scale-[0.98] transition-all duration-150 ${isCurrent ? "bg-white/[0.09]" : "hover:bg-white/[0.05]"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleCardMainTap(track, crossPlatformHitTracks),
								className: "flex items-center gap-3 flex-1 min-w-0 text-left min-h-[44px]",
								"aria-label": isCurrent ? `Buka pemutar penuh ${track.title}` : `Putar ${track.title}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "w-5 text-xs font-mono tabular-nums text-[#71717A] text-center shrink-0",
										children: idx + 1
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
										src: track.artworkUrl,
										alt: track.title,
										className: "w-11 h-11 rounded-lg shrink-0",
										iconSize: 18
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: `text-sm font-medium truncate ${isCurrent ? "text-white" : "text-[#E4E4E7]"}`,
											children: track.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-[#71717A] truncate mt-0.5 tabular-nums",
											children: [
												track.artist,
												" · ",
												formatDuration(track.duration)
											]
										})]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => handleRightPlayButtonTap(track, crossPlatformHitTracks),
								"aria-label": isCurrent && isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`,
								className: "min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center shrink-0 text-[#D4D4D8] hover:text-white hover:bg-white/[0.08] active:scale-95 transition-all",
								children: isCurrent && isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center justify-center gap-0.5",
									"aria-hidden": "true",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
											style: { animationDelay: "0ms" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
											style: { animationDelay: "150ms" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
											style: { animationDelay: "300ms" }
										})
									]
								}) : isCurrent && isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { size: 15 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
									size: 15,
									className: "ml-0.5"
								})
							})]
						}, `cross_hit_${track.id}`);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				"aria-label": "Untuk Kamu",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base sm:text-lg font-bold text-[#F4F4F5] tracking-tight truncate",
						children: "Untuk Kamu"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-[#71717A] truncate mt-0.5",
						children: personalizedSubtitle
					})]
				}), isPersonalizedLoading && personalizedTracks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white/[0.03] rounded-2xl p-6 flex items-center justify-center gap-2.5 text-xs text-[#A1A1AA]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
						size: 16,
						className: "animate-spin text-[#F4F4F5]"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Menyiapkan rekomendasi sesuai seleramu..." })]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-1.5",
					children: personalizedTracks.slice(0, 8).map((track, idx) => {
						const isCurrent = currentTrack?.id === track.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							style: { "--stagger-delay": `${Math.min(idx, 8) * 30}ms` },
							className: `flex items-center gap-2.5 px-2.5 py-2 rounded-xl animate-stagger-in perf-track-card active:scale-[0.98] transition-all duration-150 ${isCurrent ? "bg-white/[0.09]" : "hover:bg-white/[0.05]"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleCardMainTap(track, personalizedTracks),
								className: "flex items-center gap-3 flex-1 min-w-0 text-left min-h-[44px]",
								"aria-label": isCurrent ? `Buka pemutar penuh ${track.title}` : `Putar ${track.title}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
									src: track.artworkUrl,
									alt: track.title,
									className: "w-11 h-11 rounded-lg shrink-0",
									iconSize: 18
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 min-w-0",
										children: [isCurrent && isPlaying && !isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-end gap-[2px] h-3 shrink-0",
											"aria-hidden": "true",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-1" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-2" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#D4D4D8] rounded-full eq-bar-3" })
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: `text-sm font-medium truncate ${isCurrent ? "text-white" : "text-[#E4E4E7]"}`,
											children: track.title
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-[#71717A] truncate mt-0.5 tabular-nums",
										children: [
											track.artist,
											" · ",
											formatDuration(track.duration)
										]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => handleRightPlayButtonTap(track, personalizedTracks),
								"aria-label": isCurrent && isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`,
								className: "min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center shrink-0 text-[#D4D4D8] hover:text-white hover:bg-white/[0.08] active:scale-95 transition-all",
								children: isCurrent && isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center justify-center gap-0.5",
									"aria-hidden": "true",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
											style: { animationDelay: "0ms" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
											style: { animationDelay: "150ms" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
											style: { animationDelay: "300ms" }
										})
									]
								}) : isCurrent && isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { size: 15 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
									size: 15,
									className: "ml-0.5"
								})
							})]
						}, `for_you_${track.id}`);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				"aria-label": "Jelajahi Era dan Genre",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base sm:text-lg font-bold text-[#F4F4F5] tracking-tight truncate",
							children: "Jelajahi Era & Genre"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#71717A] truncate mt-0.5",
							children: HOME_ERA_OPTIONS.find((e) => e.id === selectedEra)?.subtitle
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5",
						children: HOME_ERA_OPTIONS.map((era) => {
							const active = selectedEra === era.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onSelectEra(era.id),
								className: `px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 min-h-[36px] transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96] ${active ? "bg-[#F4F4F5] text-[#0A0A0C]" : "bg-white/[0.08] text-[#A1A1AA] hover:bg-white/[0.14] hover:text-[#F4F4F5]"}`,
								children: era.label
							}, era.id);
						})
					}),
					isEraLoading && eraTracks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white/[0.03] rounded-2xl p-6 flex items-center justify-center gap-2.5 text-xs text-[#A1A1AA]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							size: 16,
							className: "animate-spin text-[#F4F4F5]"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Memuat koleksi lagu pilihan..." })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-white/[0.05]",
						children: eraTracks.slice(0, 8).map((track, idx) => {
							const isCurrent = currentTrack?.id === track.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								style: { "--stagger-delay": `${Math.min(idx, 8) * 30}ms` },
								className: `flex items-center gap-3 px-2 py-2.5 rounded-xl animate-stagger-in perf-track-card active:scale-[0.98] transition-all duration-150 ${isCurrent ? "bg-white/[0.08]" : "hover:bg-white/[0.04]"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleCardMainTap(track, eraTracks),
									className: "flex items-center gap-3 flex-1 min-w-0 text-left min-h-[44px]",
									"aria-label": isCurrent ? `Buka pemutar penuh ${track.title}` : `Putar ${track.title}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
										src: track.artworkUrl,
										alt: track.title,
										className: "w-11 h-11 rounded-lg shrink-0",
										iconSize: 17
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 min-w-0",
											children: [isCurrent && isPlaying && !isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-end gap-[2px] h-3 shrink-0",
												"aria-hidden": "true",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-1" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-2" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#D4D4D8] rounded-full eq-bar-3" })
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: `text-sm font-medium truncate ${isCurrent ? "text-white" : "text-[#E4E4E7]"}`,
												children: track.title
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-[#71717A] truncate mt-0.5 tabular-nums",
											children: [
												track.artist,
												" · ",
												formatDuration(track.duration)
											]
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleRightPlayButtonTap(track, eraTracks),
									"aria-label": isCurrent && isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`,
									className: "min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#D4D4D8] hover:text-white hover:bg-white/[0.08] active:scale-95 transition-all shrink-0",
									children: isCurrent && isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center justify-center gap-0.5",
										"aria-hidden": "true",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
												style: { animationDelay: "0ms" }
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
												style: { animationDelay: "150ms" }
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
												style: { animationDelay: "300ms" }
											})
										]
									}) : isCurrent && isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { size: 16 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
										size: 16,
										className: "ml-0.5"
									})
								})]
							}, `era_${selectedEra}_${track.id}`);
						})
					})
				]
			})
		]
	});
});
// src/components/ViralEmblem.tsx
function ViralEmblem({ size = 18 }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "relative inline-flex items-center justify-center shrink-0 w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 text-white",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			width: size,
			height: size,
			viewBox: "0 0 24 24",
			fill: "none",
			xmlns: "http://www.w3.org/2000/svg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "3",
					y: "9.5",
					width: "2.2",
					height: "5",
					rx: "1.1",
					fill: "currentColor",
					fillOpacity: "0.6"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "7",
					y: "5.5",
					width: "2.2",
					height: "13",
					rx: "1.1",
					fill: "currentColor",
					fillOpacity: "0.88"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "11",
					y: "3",
					width: "2.2",
					height: "18",
					rx: "1.1",
					fill: "currentColor"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "15",
					y: "6.5",
					width: "2.2",
					height: "11",
					rx: "1.1",
					fill: "currentColor",
					fillOpacity: "0.88"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "19",
					y: "10",
					width: "2.2",
					height: "4",
					rx: "1.1",
					fill: "currentColor",
					fillOpacity: "0.6"
				})
			]
		})
	});
}
// src/components/SearchView.tsx
var SearchView = (0, import_react.memo)(function SearchView({ query, onQueryChange, onSearchSubmit, onClearSearch, results, viralTracks: incomingViralTracks = [], isSearching, hasSearched, history, onRemoveHistory, onClearHistory, currentTrack, isPlaying, isLoading, likedTrackIds, onToggleLike, onPlayTrack, onTogglePlay, onOpenFullPlayer, onSaveTrackToPlaylist }) {
	const [focused, setFocused] = (0, import_react.useState)(false);
	const [activeGenreTitle, setActiveGenreTitle] = (0, import_react.useState)(null);
	const viralTracks = incomingViralTracks.slice(0, 6);
	const handleSubmit = (e) => {
		e.preventDefault();
		if (query.trim()) {
			setActiveGenreTitle(null);
			onSearchSubmit(query.trim());
		}
	};
	const handleGenreClick = (genre) => {
		setActiveGenreTitle(genre.title);
		onQueryChange(genre.query);
		onSearchSubmit(genre.query);
	};
	const handleResetToDiscover = () => {
		setActiveGenreTitle(null);
		onClearSearch();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "pt-2 space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F5]",
					children: "Cari"
				}), (isSearching || hasSearched) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: handleResetToDiscover,
					className: "inline-flex items-center gap-1 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] min-h-[36px] px-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { size: 15 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Jelajahi" })]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSubmit,
				className: "relative",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
						size: 18,
						className: "absolute left-4 top-1/2 -translate-y-1/2 text-[#A1A1AA] pointer-events-none"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						inputMode: "search",
						value: query,
						onChange: (e) => {
							const val = e.target.value;
							onQueryChange(val);
							if (!val.trim()) {
								setActiveGenreTitle(null);
								onClearSearch();
							}
						},
						onFocus: () => setFocused(true),
						onBlur: () => setFocused(false),
						placeholder: "Cari lagu Indo, DJ TikTok, atau lagu luar...",
						"aria-label": "Cari lagu Indo, DJ TikTok, atau lagu luar",
						className: `w-full h-12 sm:h-13 pl-11 pr-12 rounded-full bg-[#141418] text-sm sm:text-base text-[#F4F4F5] placeholder:text-[#71717A] border transition-colors focus:outline-none ${focused ? "border-white/30 bg-[#18181E]" : "border-white/10"}`
					}),
					query && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: handleResetToDiscover,
						"aria-label": "Bersihkan kolom pencarian",
						className: "absolute right-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#A1A1AA] hover:text-[#F4F4F5]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { size: 16 })
					})
				]
			})]
		}), isSearching ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col items-center justify-center py-14 text-center space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
				size: 24,
				className: "animate-spin text-[#F4F4F5]"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-[#A1A1AA]",
				children: activeGenreTitle ? `Memuat daftar lagu ${activeGenreTitle}...` : "Mencari lagu di katalog Indo & global..."
			})]
		}) : hasSearched && results.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-[#121216] border border-white/6 rounded-2xl p-8 text-center space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-[#F4F4F5]",
				children: "Lagu tidak ditemukan"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-[#A1A1AA]",
				children: "Coba kata kunci lain seperti nama penyanyi atau judul lagu yang lebih singkat."
			})]
		}) : hasSearched && results.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "space-y-3",
			"aria-label": "Hasil pencarian",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-semibold text-[#F4F4F5]",
					children: activeGenreTitle || "Hasil Pencarian"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-[#71717A] tabular-nums",
					children: [results.length, " lagu"]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-white/[0.05] surface-obsidian rounded-2xl ring-1 ring-white/[0.05] overflow-hidden",
				children: results.map((track, idx) => {
					const isCurrent = currentTrack?.id === track.id;
					const isLiked = likedTrackIds.has(track.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						style: { "--stagger-delay": `${Math.min(idx, 12) * 35}ms` },
						className: `flex items-center gap-1.5 px-3 py-2.5 animate-stagger-in perf-track-card active:scale-[0.98] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${isCurrent ? "bg-white/[0.08]" : "hover:bg-white/[0.04]"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => isCurrent ? onOpenFullPlayer() : onPlayTrack(track, []),
								"aria-label": isCurrent ? `Buka pemutar penuh untuk ${track.title}` : `Putar ${track.title} oleh ${track.artist}`,
								className: "flex items-center gap-3 flex-1 min-w-0 text-left min-h-[48px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
									src: track.artworkUrl,
									alt: track.title,
									className: "w-12 h-12 rounded-xl shrink-0",
									iconSize: 18
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 min-w-0",
										children: [isCurrent && isPlaying && !isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-end gap-[2px] h-3 shrink-0",
											"aria-hidden": "true",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-1" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-2" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#D4D4D8] rounded-full eq-bar-3" })
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium text-[#F4F4F5] truncate",
											children: track.title
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-[#A1A1AA] truncate mt-0.5 tabular-nums",
										children: [
											track.artist,
											" · ",
											formatDuration(track.duration),
											idx === 0 ? " · Teratas" : ""
										]
									})]
								})]
							}),
							isCurrent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onTogglePlay,
								"aria-label": isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`,
								className: "min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#F4F4F5] hover:bg-white/10 active:scale-95 transition-all shrink-0",
								children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center justify-center gap-0.5",
									"aria-hidden": "true",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
											style: { animationDelay: "0ms" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
											style: { animationDelay: "150ms" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
											style: { animationDelay: "300ms" }
										})
									]
								}) : isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { size: 16 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
									size: 16,
									className: "ml-0.5"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onToggleLike(track),
								"aria-label": isLiked ? `Hapus ${track.title} dari lagu disukai` : `Sukai ${track.title}`,
								className: `min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center transition-colors shrink-0 ${isLiked ? "text-rose-400 hover:bg-white/10" : "text-[#71717A] hover:text-[#F4F4F5] hover:bg-white/10"}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
									size: 17,
									fill: isLiked ? "currentColor" : "none"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onSaveTrackToPlaylist(track),
								"aria-label": `Simpan ${track.title} ke playlist`,
								className: "min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/10 active:scale-95 transition-all shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { size: 18 })
							})
						]
					}, track.id);
				})
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-7",
			children: [
				history.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-2.5",
					"aria-label": "Riwayat pencarian",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold text-[#A1A1AA]",
							children: "Pencarian Terakhir"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClearHistory,
							className: "text-xs text-[#71717A] hover:text-[#F4F4F5] py-1 px-2",
							children: "Hapus Semua"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: history.map((term) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center rounded-full bg-[#141418] border border-white/8 pl-3.5 pr-1.5 py-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setActiveGenreTitle(null);
									onQueryChange(term);
									onSearchSubmit(term);
								},
								className: "text-xs font-medium text-[#E4E4E7] hover:text-white pr-1.5 py-1",
								children: term
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onRemoveHistory(term),
								"aria-label": `Hapus riwayat ${term}`,
								className: "w-6 h-6 rounded-full flex items-center justify-center text-[#71717A] hover:text-[#F4F4F5]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { size: 12 })
							})]
						}, term))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					"aria-label": "Kategori dan Genre",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-bold text-[#F4F4F5] tracking-tight",
						children: "Kategori Suasana & Genre"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 sm:grid-cols-3 gap-3",
						children: SEARCH_GENRE_CARDS.map((genre) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => handleGenreClick(genre),
							className: `group relative overflow-hidden rounded-2xl p-4 text-left border border-white/10 bg-gradient-to-br ${genre.gradient} min-h-[104px] flex flex-col justify-between hover:border-white/25 active:scale-[0.97] transition-all shadow-md perf-dial-card`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								"aria-hidden": "true",
								className: "pointer-events-none absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-white/[0.06] group-hover:bg-white/[0.12] transition-colors"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative z-10 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm sm:text-base font-bold text-[#F4F4F5] leading-snug",
									children: genre.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-[#D4D4D8]/85 line-clamp-2 leading-relaxed",
									children: genre.subtitle
								})]
							})]
						}, genre.id))
					})]
				}),
				viralTracks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					"aria-label": "Sedang Viral di TikTok",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ViralEmblem, { size: 17 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-bold text-[#F4F4F5] tracking-tight",
							children: "Sedang Viral di TikTok"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
						children: viralTracks.map((track, idx) => {
							const isCurrent = currentTrack?.id === track.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								style: { "--stagger-delay": `${idx * 35}ms` },
								className: `flex items-center gap-3 p-2.5 rounded-2xl animate-stagger-in perf-track-card active:scale-[0.96] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${isCurrent ? "bg-[#1A1A22] ring-1 ring-white/25 shadow-lg" : "surface-obsidian surface-obsidian-hover ring-1 ring-white/[0.05]"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => isCurrent ? onOpenFullPlayer() : onPlayTrack(track, viralTracks),
									className: "flex items-center gap-3 flex-1 min-w-0 text-left",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
										src: track.artworkUrl,
										alt: track.title,
										className: "w-13 h-13 rounded-xl shrink-0",
										iconSize: 20
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 min-w-0",
											children: [isCurrent && isPlaying && !isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-end gap-[2px] h-3 shrink-0",
												"aria-hidden": "true",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-1" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-2" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#D4D4D8] rounded-full eq-bar-3" })
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold text-[#F4F4F5] truncate",
												children: track.title
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-[#A1A1AA] truncate mt-0.5",
											children: track.artist
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => isCurrent ? onTogglePlay() : onPlayTrack(track, viralTracks),
									"aria-label": isCurrent && isPlaying ? `Jeda ${track.title}` : `Putar cepat ${track.title}`,
									className: "w-10 h-10 rounded-full bg-[#F4F4F5] text-[#0A0A0C] flex items-center justify-center shrink-0 hover:bg-white active:scale-95 transition-all shadow-sm",
									children: isCurrent && isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center justify-center gap-0.5",
										"aria-hidden": "true",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot",
												style: { animationDelay: "0ms" }
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot",
												style: { animationDelay: "150ms" }
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot",
												style: { animationDelay: "300ms" }
											})
										]
									}) : isCurrent && isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { size: 15 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
										size: 15,
										className: "ml-0.5"
									})
								})]
							}, track.id);
						})
					})]
				})
			]
		})]
	});
});
// src/version.ts
var APP_VERSION = "4.6.6";
var CHANGELOG = [
	{
		version: "4.6.4",
		date: "Desember 2026",
		title: "Audio Full-Track Instan, Lirik Presisi & Pemutar Tanpa Kedipan",
		notes: [
			"Resolusi stream paralel 3 mirror sekaligus berbatas waktu ketat 2 detik dengan pre-fetch otomatis 3 lagu Beranda dan 2 lagu antrean berikutnya.",
			"Pencocokan lirik tersinkronisasi yang lebih akurat berdasarkan judul, artis, dan toleransi durasi maksimal 10 detik agar lirik tidak tertukar.",
			"Layanan pemutaran latar belakang Android dengan kontrol notifikasi aktif dan ketahanan layar terkunci.",
			"Transisi pemutar penuh dan pergantian sampul ke panel lirik yang mulus tanpa kedipan serta tampilan kontrol audio yang lebih bersih."
		]
	},
	{
		version: "4.6.3",
		date: "Desember 2026",
		title: "Optimasi Pemutar Instan & Performa 60fps Android",
		notes: [
			"Resolusi stream paralel 3 server sekaligus dengan batas waktu 2,5 detik dan prioritas format M4A agar lagu cepat berbunyi.",
			"Pemulihan otomatis instan ke pratinjau cadangan saat stream gagal atau tersendat lebih dari 2,5 detik.",
			"Isolasi progres pemutar dan pengurangan lapisan blur berat agar navigasi dan animasi tetap mulus 60fps di Android WebView."
		]
	},
	{
		version: "4.6.2",
		date: "Desember 2026",
		title: "Identitas Resmi Soundway & Ikon Studio",
		notes: [
			"Penyempurnaan nama resmi Soundway di seluruh antarmuka, peluncur, dan paket rilis.",
			"Logo serta ikon adaptif baru Soundway bernuansa Warm Obsidian dengan jalur gelombang suara geometris.",
			"Layar pembuka native berlatar #0A0A0C tanpa kedipan layar putih saat aplikasi diluncurkan.",
			"Pembaruan aplikasi otomatis terintegrasi untuk merilis dan memasang pembaruan APK dengan mulus."
		]
	},
	{
		version: "4.6.1",
		date: "Desember 2026",
		title: "Rilis Perdana Soundway Studio",
		notes: [
			"Pembuka Organic Studio Splash Screen bernuansa Warm Obsidian Matte.",
			"Pemutaran lagu penuh berdurasi studio asli tanpa pratinjau pendek maupun audio sintetis.",
			"Katalog pencarian internasional bersih berhuruf Latin dan terverifikasi studio global.",
			"Streaming audio dengan proxy Range stabil, perpindahan node otomatis, serta kontrol anti-auto-pause.",
			"Pembaruan aplikasi otomatis langsung di dalam aplikasi dengan unduhan paket rilis terintegrasi."
		]
	},
	{
		version: "1.0.0",
		date: "Desember 2026",
		title: "Fondasi Mesin Audio Soundway",
		notes: [
			"Tampilan monokrom Obsidian Matte dengan Dynamic Island interaktif.",
			"Mesin audio Web Audio API dengan efek Original, Sped Up (1.18x), Slowed + Reverb (0.85x), dan Bass Boost.",
			"Deteksi headset/TWS otomatis untuk mengaktifkan 8D Spatial Audio.",
			"Playlist lokal otomatis tersimpan dengan cadangan opsional Google."
		]
	}
];
// src/components/LibraryView.tsx
var PLAYLIST_GRADIENTS = [
	"from-zinc-700/80 via-zinc-900/80 to-[#141418]",
	"from-amber-600/75 via-stone-900/75 to-[#141418]",
	"from-emerald-600/75 via-teal-950/75 to-[#141418]",
	"from-sky-600/75 via-slate-900/75 to-[#141418]",
	"from-rose-600/75 via-zinc-900/75 to-[#141418]"
];
function getPlaylistGradient(name) {
	let sum = 0;
	for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
	return PLAYLIST_GRADIENTS[sum % PLAYLIST_GRADIENTS.length];
}
function PlaylistCollage({ tracks, name }) {
	if (tracks.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `w-13 h-13 rounded-xl bg-gradient-to-br ${getPlaylistGradient(name)} border border-white/15 flex items-center justify-center text-[#F4F4F5] shrink-0 shadow-[0_6px_18px_rgba(0,0,0,0.45)]`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListMusic, { size: 20 })
	});
	if (tracks.length === 1) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
		src: tracks[0].track.artworkUrl,
		alt: name,
		className: "w-13 h-13 rounded-xl shrink-0",
		iconSize: 20
	});
	const fourTracks = tracks.slice(0, 4);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "w-13 h-13 rounded-xl overflow-hidden grid grid-cols-2 grid-rows-2 gap-[1px] bg-white/10 border border-white/10 shrink-0",
		children: Array.from({ length: 4 }).map((_, idx) => {
			const item = fourTracks[idx] || fourTracks[idx % fourTracks.length];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
				src: item.track.artworkUrl,
				alt: item.track.title,
				className: "w-full h-full",
				iconSize: 10
			}, idx);
		})
	});
}
var LibraryView = (0, import_react.memo)(function LibraryView({ playlists, likedTracks, currentTrack, isPlaying, isLoading, onCreatePlaylist, onDeletePlaylist, onRemoveTrack, onToggleLike, onTogglePlay, onOpenFullPlayer, onPlayTrackWithEffect }) {
	const [selectedView, setSelectedView] = (0, import_react.useState)("list");
	const [isCreating, setIsCreating] = (0, import_react.useState)(false);
	const [newName, setNewName] = (0, import_react.useState)("");
	const activePlaylist = selectedView !== "list" && selectedView !== "liked" ? playlists.find((p) => p.id === selectedView) || null : null;
	const handleCreateSubmit = (e) => {
		e.preventDefault();
		if (!newName.trim()) return;
		onCreatePlaylist(newName.trim());
		setNewName("");
		setIsCreating(false);
	};
	if (selectedView === "liked") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "pt-2 flex items-center justify-between gap-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setSelectedView("list"),
					className: "inline-flex items-center gap-1.5 text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5] min-h-[44px] pr-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { size: 18 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Koleksi" })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-16 h-16 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-white shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
						size: 28,
						fill: "currentColor",
						className: "text-rose-400"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-bold text-[#F4F4F5]",
						children: "Lagu Disukai"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-[#A1A1AA] tabular-nums",
						children: [likedTracks.length, " lagu tersimpan otomatis"]
					})]
				})]
			}),
			likedTracks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#121216] border border-white/6 rounded-2xl p-8 text-center space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
						size: 28,
						className: "mx-auto text-[#71717A]",
						strokeWidth: 1.5
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-[#F4F4F5]",
						children: "Belum ada lagu yang disukai"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-[#A1A1AA]",
						children: "Ketuk ikon hati pada pemutar lagu atau hasil pencarian untuk menyimpannya di sini."
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-white/[0.05] surface-obsidian rounded-2xl ring-1 ring-white/[0.05] overflow-hidden",
				children: likedTracks.map((track) => {
					const isCurrent = currentTrack?.id === track.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `flex items-center gap-2 px-3 py-2.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${isCurrent ? "bg-white/[0.08]" : "hover:bg-white/[0.04]"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => isCurrent ? onOpenFullPlayer() : onPlayTrackWithEffect(track, "original", likedTracks),
								className: "flex items-center gap-3 flex-1 min-w-0 text-left min-h-[48px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
									src: track.artworkUrl,
									alt: track.title,
									className: "w-12 h-12 rounded-xl shrink-0",
									iconSize: 18
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 min-w-0",
										children: [isCurrent && isPlaying && !isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-end gap-[2px] h-3 shrink-0",
											"aria-hidden": "true",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-1" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-2" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#D4D4D8] rounded-full eq-bar-3" })
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium text-[#F4F4F5] truncate",
											children: track.title
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-[#A1A1AA] truncate mt-0.5 tabular-nums",
										children: [
											track.artist,
											" · ",
											formatDuration(track.duration)
										]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => isCurrent ? onTogglePlay() : onPlayTrackWithEffect(track, "original", likedTracks),
								"aria-label": isCurrent && isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`,
								className: "min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#F4F4F5] hover:bg-white/10 shrink-0",
								children: isCurrent && isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center justify-center gap-0.5",
									"aria-hidden": "true",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
											style: { animationDelay: "0ms" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
											style: { animationDelay: "150ms" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
											style: { animationDelay: "300ms" }
										})
									]
								}) : isCurrent && isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { size: 16 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
									size: 16,
									className: "text-[#A1A1AA] ml-0.5"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onToggleLike(track),
								"aria-label": `Hapus ${track.title} dari lagu disukai`,
								className: "min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-rose-400 hover:bg-white/10",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
									size: 16,
									fill: "currentColor"
								})
							})
						]
					}, track.id);
				})
			})
		]
	});
	if (activePlaylist) {
		const queue = activePlaylist.tracks.map((item) => ({
			...item.track,
			preferredEffect: item.savedEffect
		}));
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "pt-2 flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setSelectedView("list"),
						className: "inline-flex items-center gap-1.5 text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5] min-h-[44px] pr-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { size: 18 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Koleksi" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							onDeletePlaylist(activePlaylist.id);
							setSelectedView("list");
						},
						"aria-label": `Hapus playlist ${activePlaylist.name}`,
						className: "min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#A1A1AA] hover:text-red-400 hover:bg-white/6 transition-colors",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { size: 18 })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaylistCollage, {
						tracks: activePlaylist.tracks,
						name: activePlaylist.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-bold text-[#F4F4F5] break-words",
							children: activePlaylist.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-[#A1A1AA] tabular-nums",
							children: [activePlaylist.tracks.length, " lagu · Efek suara tersimpan otomatis"]
						})]
					})]
				}),
				activePlaylist.tracks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#121216] border border-white/6 rounded-2xl p-8 text-center space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-[#F4F4F5]",
						children: "Playlist masih kosong"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-[#A1A1AA]",
						children: "Cari lagu di tab Cari atau buka Pemutar Penuh lalu tekan ikon + untuk menyimpan lagu beserta efek suaranya."
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-white/[0.05] surface-obsidian rounded-2xl ring-1 ring-white/[0.05] overflow-hidden",
					children: activePlaylist.tracks.map((item) => {
						const isCurrent = currentTrack?.id === item.track.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `flex items-center gap-2 px-3 py-2.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${isCurrent ? "bg-white/[0.08]" : "hover:bg-white/[0.04]"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => isCurrent ? onOpenFullPlayer() : onPlayTrackWithEffect(item.track, item.savedEffect, queue, true),
									className: "flex items-center gap-3 flex-1 min-w-0 text-left min-h-[48px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
										src: item.track.artworkUrl,
										alt: item.track.title,
										className: "w-12 h-12 rounded-xl shrink-0",
										iconSize: 18
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 min-w-0",
											children: [isCurrent && isPlaying && !isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-end gap-[2px] h-3 shrink-0",
												"aria-hidden": "true",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-1" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-2" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[2px] h-full bg-[#D4D4D8] rounded-full eq-bar-3" })
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-medium text-[#F4F4F5] truncate",
												children: item.track.title
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-[#A1A1AA] truncate mt-0.5",
											children: [
												item.track.artist,
												" · ",
												getEffectLabel(item.savedEffect)
											]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => isCurrent ? onTogglePlay() : onPlayTrackWithEffect(item.track, item.savedEffect, queue, true),
									"aria-label": isCurrent && isPlaying ? `Jeda ${item.track.title}` : `Putar ${item.track.title}`,
									className: "min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#F4F4F5] hover:bg-white/10 shrink-0",
									children: isCurrent && isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center justify-center gap-0.5",
										"aria-hidden": "true",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
												style: { animationDelay: "0ms" }
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
												style: { animationDelay: "150ms" }
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
												style: { animationDelay: "300ms" }
											})
										]
									}) : isCurrent && isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { size: 16 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
										size: 16,
										className: "text-[#A1A1AA] ml-0.5"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onRemoveTrack(activePlaylist.id, item.track.id),
									"aria-label": `Hapus ${item.track.title} dari playlist`,
									className: "min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#71717A] hover:text-red-400",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { size: 15 })
								})
							]
						}, item.track.id);
					})
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "pt-2 flex items-center justify-between gap-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-[28px] sm:text-3xl font-bold tracking-tight text-[#F4F4F5]",
					children: "Koleksi"
				})
			}),
			!isCreating ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setIsCreating(true),
				className: "w-full h-12 rounded-2xl bg-[#F4F4F5] text-[#0A0A0C] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-white active:scale-[0.99] transition-all",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { size: 18 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Buat Playlist Baru" })]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleCreateSubmit,
				className: "bg-[#121216] border border-white/10 rounded-2xl p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: "new-playlist-name",
						className: "block text-xs font-medium text-[#A1A1AA]",
						children: "Nama Playlist"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "new-playlist-name",
						type: "text",
						autoFocus: true,
						maxLength: 80,
						value: newName,
						onChange: (e) => setNewName(e.target.value),
						placeholder: "Misal: Malam Santai / JJ Mobil",
						className: "w-full h-11 px-3.5 rounded-xl bg-[#0A0A0C] border border-white/12 text-sm text-[#F4F4F5] placeholder:text-[#71717A] focus:outline-none focus:border-white/30"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setIsCreating(false);
								setNewName("");
							},
							className: "px-4 py-2 rounded-xl text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] min-h-[40px]",
							children: "Batal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: !newName.trim(),
							className: "px-5 py-2 rounded-xl bg-[#F4F4F5] text-[#0A0A0C] text-xs font-semibold disabled:opacity-40 min-h-[40px]",
							children: "Simpan"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setSelectedView("liked"),
				className: "w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl surface-obsidian surface-obsidian-hover ring-1 ring-white/[0.05] active:scale-[0.96] text-left",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3.5 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-13 h-13 rounded-xl bg-white/[0.06] ring-1 ring-white/[0.08] flex items-center justify-center text-white shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
							size: 22,
							fill: "currentColor",
							className: "text-rose-400"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm sm:text-base font-semibold text-[#F4F4F5] truncate",
							children: "Lagu Disukai"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-[#A1A1AA] mt-0.5 tabular-nums",
							children: [likedTracks.length, " lagu disukai"]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
					size: 18,
					className: "text-[#71717A] shrink-0"
				})]
			}),
			playlists.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#121216] border border-white/8 rounded-3xl p-7 text-center space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative w-24 h-24 mx-auto flex items-center justify-center",
						"aria-hidden": "true",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-2 rounded-full bg-white/10 blur-xl motion-safe:animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							viewBox: "0 0 100 100",
							className: "relative w-24 h-24 text-[#F4F4F5] motion-safe:animate-[spin_10s_linear_infinite]",
							fill: "none",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "50",
									cy: "50",
									r: "44",
									fill: "#18181D",
									stroke: "currentColor",
									strokeOpacity: "0.22",
									strokeWidth: "1.5"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "50",
									cy: "50",
									r: "35",
									stroke: "currentColor",
									strokeOpacity: "0.12",
									strokeWidth: "1"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "50",
									cy: "50",
									r: "27",
									stroke: "currentColor",
									strokeOpacity: "0.1",
									strokeWidth: "1"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "50",
									cy: "50",
									r: "19",
									stroke: "currentColor",
									strokeOpacity: "0.14",
									strokeWidth: "1"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "50",
									cy: "50",
									r: "13",
									fill: "url(#soundwayVinylLabel)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "50",
									cy: "50",
									r: "3.5",
									fill: "#0A0A0C"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
									id: "soundwayVinylLabel",
									x1: "37",
									y1: "37",
									x2: "63",
									y2: "63",
									gradientUnits: "userSpaceOnUse",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										stopColor: "#F4F4F5",
										stopOpacity: "0.85"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "1",
										stopColor: "#A1A1AA",
										stopOpacity: "0.55"
									})]
								}) })
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base font-semibold text-[#F4F4F5]",
							children: "Mulai Koleksi Musikmu"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#A1A1AA] max-w-xs mx-auto leading-relaxed",
							children: "Simpan lagu favorit beserta efek suara Sped Up atau Slowed + Reverb pilihanmu dalam satu playlist rapi."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setIsCreating(true),
						className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/16 text-[#F4F4F5] text-xs font-semibold transition-colors min-h-[42px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { size: 15 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Buat Playlist Pertamamu" })]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2.5",
				"aria-label": "Daftar Playlist",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-semibold text-[#A1A1AA]",
					children: "Playlist Saya"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-white/[0.05] surface-obsidian rounded-2xl ring-1 ring-white/[0.05] overflow-hidden",
					children: playlists.map((pl) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setSelectedView(pl.id),
						className: "w-full flex items-center justify-between gap-3 px-3.5 py-3 text-left hover:bg-white/[0.04] active:scale-[0.98] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] min-h-[72px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3.5 flex-1 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaylistCollage, {
								tracks: pl.tracks,
								name: pl.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm sm:text-base font-semibold text-[#F4F4F5] truncate",
									children: pl.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-[#A1A1AA] mt-0.5 tabular-nums",
									children: [pl.tracks.length, " lagu"]
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
							size: 18,
							className: "text-[#71717A] shrink-0"
						})]
					}, pl.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "pt-2 pb-1 flex items-center justify-between gap-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-xs text-[#71717A] font-mono tabular-nums whitespace-nowrap",
					children: ["Soundway · v", APP_VERSION]
				})
			})
		]
	});
});
// src/components/MiniPlayer.tsx
var RING_SIZE = 44;
var RING_STROKE = 2.4;
var RING_RADIUS = (RING_SIZE - RING_STROKE * 2) / 2;
var RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
function getSonicModeLabel(effect, eightDActive) {
	if (eightDActive) return "8D Spatial";
	if (effect === "original") return "Studio";
	return getEffectLabel(effect);
}
function LiveMicroEqualizer({ isPlaying, isLoading, effect, glowColor }) {
	const barRefs = (0, import_react.useRef)([]);
	const levelsRef = (0, import_react.useRef)([
		.28,
		.45,
		.35,
		.42
	]);
	const phaseRef = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		const reducedMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
		if (!isPlaying || isLoading || reducedMotion) {
			(isPlaying ? [
				.42,
				.78,
				.56,
				.68
			] : [
				.24,
				.32,
				.26,
				.3
			]).forEach((h, idx) => {
				const el = barRefs.current[idx];
				if (el) el.style.transform = `scaleY(${h})`;
			});
			return;
		}
		let rafId = 0;
		const speed = effect === "sped_up" ? 1.35 : effect === "slowed_reverb" ? .64 : effect === "bass_boost" ? 1.18 : 1;
		const tick = () => {
			if (document.hidden) {
				rafId = 0;
				return;
			}
			phaseRef.current += .09 * speed;
			const t = phaseRef.current;
			const spectrum = soundclubEngine.getSpectrumLevels(4);
			const hasLive = spectrum.length === 4;
			for (let i = 0; i < 4; i++) {
				let target = .24;
				if (hasLive) target = Math.max(.22, Math.min(1, spectrum[i] * 1.18));
				else {
					const wave = Math.sin(t * 2.25 + i * 1.2) * .3 + Math.cos(t * 1.55 - i * .9) * .22;
					target = Math.max(.2, Math.min(1, (i === 1 || i === 2 ? .54 : .42) + wave));
				}
				const coeff = target > levelsRef.current[i] ? .34 : .18;
				levelsRef.current[i] += (target - levelsRef.current[i]) * coeff;
				const el = barRefs.current[i];
				if (el) el.style.transform = `scaleY(${levelsRef.current[i].toFixed(3)})`;
			}
			rafId = requestAnimationFrame(tick);
		};
		const handleVisibility = () => {
			if (document.hidden) {
				if (rafId) {
					cancelAnimationFrame(rafId);
					rafId = 0;
				}
			} else if (!rafId) rafId = requestAnimationFrame(tick);
		};
		document.addEventListener("visibilitychange", handleVisibility);
		if (!document.hidden) rafId = requestAnimationFrame(tick);
		return () => {
			document.removeEventListener("visibilitychange", handleVisibility);
			if (rafId) cancelAnimationFrame(rafId);
		};
	}, [
		isPlaying,
		isLoading,
		effect
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "inline-flex items-end gap-[2px] h-3 shrink-0 pr-0.5",
		"aria-hidden": "true",
		children: [
			0,
			1,
			2,
			3
		].map((idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			ref: (el) => {
				barRefs.current[idx] = el;
			},
			className: "w-[2px] h-full rounded-full origin-bottom transition-opacity duration-200",
			style: {
				background: `linear-gradient(to top, ${glowColor}, #F4F4F5)`,
				opacity: isPlaying && !isLoading ? .95 : .38,
				transform: "scaleY(0.26)"
			}
		}, idx))
	});
}
function MiniPlayerProgressRing({ trackId, initialPercent = 0 }) {
	const circleRef = (0, import_react.useRef)(null);
	const initialOffset = RING_CIRCUMFERENCE * (1 - Math.min(100, Math.max(0, initialPercent)) / 100);
	(0, import_react.useEffect)(() => {
		return soundclubEngine.subscribeProgress(({ currentTime, duration }) => {
			const el = circleRef.current;
			if (!el) return;
			const pct = duration > 0 ? Math.min(100, Math.max(0, currentTime / duration * 100)) : 0;
			el.style.strokeDashoffset = (RING_CIRCUMFERENCE * (1 - pct / 100)).toFixed(2);
		});
	}, [trackId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: RING_SIZE,
		height: RING_SIZE,
		viewBox: `0 0 ${RING_SIZE} ${RING_SIZE}`,
		"aria-hidden": "true",
		className: "absolute inset-0 -rotate-90 pointer-events-none",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: RING_SIZE / 2,
			cy: RING_SIZE / 2,
			r: RING_RADIUS,
			fill: "rgba(255,255,255,0.05)",
			stroke: "rgba(255,255,255,0.14)",
			strokeWidth: RING_STROKE
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			ref: circleRef,
			cx: RING_SIZE / 2,
			cy: RING_SIZE / 2,
			r: RING_RADIUS,
			fill: "none",
			stroke: "#F4F4F5",
			strokeWidth: RING_STROKE,
			strokeLinecap: "round",
			strokeDasharray: RING_CIRCUMFERENCE,
			strokeDashoffset: initialOffset,
			style: { transition: "stroke-dashoffset 180ms linear" }
		})]
	});
}
var MiniPlayer = (0, import_react.memo)(function MiniPlayer({ track, isPlaying, isLoading, effect, eightDActive = false, progressPercent = 0, duration = 0, glowColor = "#E4E4E7", onExpand, onTogglePlay, onNext, onPrev }) {
	const modeLabel = (0, import_react.useMemo)(() => getSonicModeLabel(effect, eightDActive), [effect, eightDActive]);
	const underglowRef = (0, import_react.useRef)(null);
	const bassSmoothedRef = (0, import_react.useRef)(0);
	const bassPhaseRef = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		const el = underglowRef.current;
		if (!el) return;
		const reducedMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
		if (!isPlaying || isLoading || reducedMotion) {
			el.style.opacity = isPlaying ? "0.52" : "0.32";
			el.style.transform = "scale(0.985)";
			return;
		}
		let rafId = 0;
		const pulseSpeed = effect === "sped_up" ? 1.32 : effect === "slowed_reverb" ? .68 : effect === "bass_boost" ? 1.15 : .96;
		const tick = () => {
			if (document.hidden) {
				rafId = 0;
				return;
			}
			bassPhaseRef.current += .055 * pulseSpeed;
			const bass = soundclubEngine.getLowBassLevel();
			let target = .14;
			if (bass.hasLiveAudioData) target = Math.pow(bass.level, 1.25);
			else target = .22 + .16 * (.5 + .5 * Math.sin(bassPhaseRef.current * 2.1));
			const coeff = target > bassSmoothedRef.current ? .38 : .13;
			bassSmoothedRef.current += (target - bassSmoothedRef.current) * coeff;
			const energy = bassSmoothedRef.current;
			const opacity = Math.min(.96, .34 + energy * .62);
			const scale = .98 + energy * .065;
			el.style.opacity = opacity.toFixed(3);
			el.style.transform = `scale(${scale.toFixed(4)})`;
			rafId = requestAnimationFrame(tick);
		};
		const handleVisibility = () => {
			if (document.hidden) {
				if (rafId) {
					cancelAnimationFrame(rafId);
					rafId = 0;
				}
			} else if (!rafId) rafId = requestAnimationFrame(tick);
		};
		document.addEventListener("visibilitychange", handleVisibility);
		if (!document.hidden) rafId = requestAnimationFrame(tick);
		return () => {
			document.removeEventListener("visibilitychange", handleVisibility);
			if (rafId) cancelAnimationFrame(rafId);
		};
	}, [
		isPlaying,
		isLoading,
		effect,
		track.id
	]);
	const [lyricsData, setLyricsData] = (0, import_react.useState)(() => getCachedLyrics(track.title, track.artist));
	const [activeLyricLine, setActiveLyricLine] = (0, import_react.useState)("");
	const [showArtistSlice, setShowArtistSlice] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const cached = getCachedLyrics(track.title, track.artist);
		setLyricsData(cached);
		setActiveLyricLine("");
		setShowArtistSlice(false);
		if (cached) return;
		const controller = new AbortController();
		fetchTrackLyrics(track.title, track.artist, controller.signal, track.duration).then((res) => {
			if (!controller.signal.aborted) setLyricsData(res);
		}).catch(() => {});
		return () => controller.abort();
	}, [
		track.id,
		track.title,
		track.artist,
		track.duration
	]);
	(0, import_react.useEffect)(() => {
		const lines = lyricsData?.syncedLines;
		if (!lines || lines.length === 0 || !isPlaying || isLoading) {
			setActiveLyricLine("");
			return;
		}
		const updateActiveLine = (progTime, progDur) => {
			const clock = soundclubEngine.getLiveLyricsClock();
			const timeSec = progTime !== void 0 ? progTime : clock.time;
			const effDur = progDur && progDur > 20 ? progDur : duration;
			const totalDur = effDur > 20 ? effDur : track.duration;
			const durationOffset = computeDurationDeltaOffset(effDur > 20 ? effDur : void 0, lyricsData?.matchedDuration);
			const calibratedTime = Math.max(0, timeSec - durationOffset);
			const timeline = evaluateLyricsTimeline(lines, calibratedTime, totalDur);
			if (timeline.mode === "line" && timeline.activeIndex >= 0) {
				const lineText = lines[timeline.activeIndex]?.text?.trim() || "";
				setActiveLyricLine((prev) => prev === lineText ? prev : lineText);
			} else setActiveLyricLine((prev) => prev === "" ? prev : "");
		};
		updateActiveLine();
		return soundclubEngine.subscribeProgress(({ currentTime, duration: progDur }) => {
			updateActiveLine(currentTime, progDur);
		});
	}, [
		lyricsData,
		isPlaying,
		isLoading,
		duration,
		track.duration
	]);
	(0, import_react.useEffect)(() => {
		if (!activeLyricLine || !isPlaying || isLoading) {
			setShowArtistSlice(false);
			return;
		}
		let timeoutId = 0;
		const cycle = (showArtistNext) => {
			setShowArtistSlice(showArtistNext);
			timeoutId = window.setTimeout(() => cycle(!showArtistNext), showArtistNext ? 2500 : 7600);
		};
		timeoutId = window.setTimeout(() => cycle(true), 7600);
		return () => window.clearTimeout(timeoutId);
	}, [
		Boolean(activeLyricLine),
		isPlaying,
		isLoading,
		track.id
	]);
	const dragX = useMotionValue(0);
	const prevHintOpacity = useTransform(dragX, [14, 56], [0, 1]);
	const nextHintOpacity = useTransform(dragX, [-56, -14], [1, 0]);
	const isDraggingRef = (0, import_react.useRef)(false);
	const [isDraggingCapsule, setIsDraggingCapsule] = (0, import_react.useState)(false);
	const handleDragStart = () => {
		isDraggingRef.current = true;
		setIsDraggingCapsule(true);
	};
	const handleDragEnd = (_event, info) => {
		setIsDraggingCapsule(false);
		if (info.offset.x <= -54 || info.velocity.x <= -360) onNext();
		else if (info.offset.x >= 54 || info.velocity.x >= 360) onPrev();
		window.setTimeout(() => {
			isDraggingRef.current = false;
		}, 120);
	};
	const handleExpandClick = () => {
		if (isDraggingRef.current) return;
		onExpand();
	};
	const displayingLyric = Boolean(isPlaying && !isLoading && activeLyricLine && !showArtistSlice);
	const subtitleKey = isLoading ? "loading" : displayingLyric ? `lyric:${activeLyricLine}` : `meta:${track.id}:${modeLabel}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: underglowRef,
				"aria-hidden": "true",
				className: `pointer-events-none absolute -inset-x-1 -bottom-2 top-1.5 rounded-full transition-colors duration-500 ${isPlaying && !isLoading ? "will-change-transform" : ""}`,
				style: {
					background: `radial-gradient(62% 115% at 18% 60%, ${glowColor}5C 0%, ${glowColor}24 44%, rgba(10,10,12,0) 76%)`,
					opacity: .38,
					transform: "scale(0.985)"
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
				"aria-hidden": "true",
				style: { opacity: prevHintOpacity },
				className: "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[11px] font-medium text-[#E4E4F5]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipBack, { size: 13 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Prev" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
				"aria-hidden": "true",
				style: { opacity: nextHintOpacity },
				className: "pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[11px] font-medium text-[#E4E4F5]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Next" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipForward, { size: 13 })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
				drag: "x",
				dragConstraints: {
					left: 0,
					right: 0
				},
				dragElastic: .34,
				dragMomentum: false,
				dragSnapToOrigin: true,
				onDragStart: handleDragStart,
				onDragEnd: handleDragEnd,
				whileDrag: { scale: .985 },
				transition: {
					type: "spring",
					stiffness: 420,
					damping: 28,
					mass: .75
				},
				style: {
					x: dragX,
					border: "1px solid rgba(255,255,255,0.12)",
					backgroundImage: `radial-gradient(circle at 12% 50%, ${glowColor}26 0%, transparent 56%)`,
					boxShadow: "0 10px 24px rgba(0, 0, 0, 0.72)"
				},
				className: `relative rounded-full bg-[#121215]/95 overflow-hidden touch-pan-y select-none cursor-grab active:cursor-grabbing transition-[background-image,box-shadow] duration-500 ${isDraggingCapsule ? "will-change-transform" : ""}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"aria-hidden": "true",
					className: "pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2.5 pl-2 pr-2 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleExpandClick,
						"aria-label": `Buka pemutar penuh untuk ${track.title}. Geser kiri untuk lagu berikutnya, kanan untuk sebelumnya.`,
						className: "flex items-center gap-3 flex-1 min-w-0 text-left min-h-[44px] rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative w-11 h-11 rounded-full shrink-0 p-[1.5px] bg-gradient-to-br from-white/25 via-white/8 to-transparent shadow-[0_4px_14px_rgba(0,0,0,0.65)]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative w-full h-full rounded-full overflow-hidden bg-[#0A0A0C] animate-vinyl-spin",
									style: { animationPlayState: isPlaying && !isLoading ? "running" : "paused" },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, {
										mode: "popLayout",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
											initial: { opacity: 0 },
											animate: { opacity: 1 },
											exit: { opacity: 0 },
											transition: {
												duration: .4,
												ease: [
													.22,
													1,
													.36,
													1
												]
											},
											className: "w-full h-full",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
												src: track.artworkUrl,
												alt: track.title,
												className: "w-full h-full rounded-full",
												iconSize: 16
											})
										}, track.id)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										"aria-hidden": "true",
										className: "pointer-events-none absolute inset-0 rounded-full",
										style: { background: "repeating-radial-gradient(circle at center, transparent 0px, transparent 3px, rgba(0,0,0,0.22) 3.5px, transparent 4px)" }
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									className: "pointer-events-none absolute inset-0 m-auto w-2.5 h-2.5 rounded-full bg-[#0A0A0C] ring-1 ring-white/40 shadow-[0_0_4px_rgba(0,0,0,0.9)]"
								}),
								isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									"aria-hidden": "true",
									className: "pointer-events-none absolute inset-0 rounded-full overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "animate-shimmer absolute inset-y-0 left-0 w-[70%]",
										style: { background: "linear-gradient(110deg, transparent 20%, rgba(255,255,255,0.34) 50%, transparent 80%)" }
									})
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1 pr-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[13.5px] font-semibold text-[#F4F4F5] truncate leading-tight tracking-tight",
								children: track.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 min-w-0 mt-0.5 h-4 overflow-hidden",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LiveMicroEqualizer, {
									isPlaying,
									isLoading,
									effect,
									glowColor
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "min-w-0 flex-1 overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, {
										mode: "wait",
										initial: false,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.p, {
											initial: {
												opacity: 0,
												y: 5
											},
											animate: {
												opacity: 1,
												y: 0
											},
											exit: {
												opacity: 0,
												y: -5
											},
											transition: {
												duration: .24,
												ease: [
													.22,
													1,
													.36,
													1
												]
											},
											className: `text-xs truncate leading-tight ${displayingLyric ? "text-[#F4F4F5]/92 font-medium" : "text-[#A1A1AA]"}`,
											children: isLoading ? "Menyiapkan audio..." : displayingLyric ? activeLyricLine : `${track.artist} · ${modeLabel}`
										}, subtitleKey)
									})
								})]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onPointerDown: (e) => e.stopPropagation(),
						onClick: onTogglePlay,
						"aria-label": isLoading ? "Menyiapkan audio" : isPlaying ? "Jeda lagu" : "Putar lagu",
						className: "relative w-11 h-11 rounded-full flex items-center justify-center text-[#F4F4F5] hover:bg-white/[0.06] active:scale-95 transition-transform shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniPlayerProgressRing, {
							trackId: track.id,
							initialPercent: progressPercent
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "relative z-10 flex items-center justify-center",
							children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center justify-center gap-0.5",
								"aria-hidden": "true",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
										style: { animationDelay: "0ms" }
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
										style: { animationDelay: "150ms" }
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot",
										style: { animationDelay: "300ms" }
									})
								]
							}) : isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {
								size: 16,
								fill: "currentColor",
								strokeWidth: 1.8
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
								size: 16,
								fill: "currentColor",
								strokeWidth: 1.8,
								className: "ml-0.5"
							})
						})]
					})]
				})]
			})
		]
	});
});
// src/components/AmbientMeshGlow.tsx
function AmbientMeshGlow({ glowColor, isPlaying, isLoading = false, variant = "hero" }) {
	const containerRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const el = containerRef.current;
		if (!el) return;
		const reducedMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
		if (!isPlaying || isLoading || reducedMotion) {
			el.style.transform = "scale(1) translate3d(0, 0, 0)";
			return;
		}
		let rafId = 0;
		let smoothedBass = 0;
		const tick = () => {
			if (document.hidden) {
				rafId = 0;
				return;
			}
			const { level, hasLiveAudioData } = soundclubEngine.getLowBassLevel();
			smoothedBass += ((hasLiveAudioData ? level : .14) - smoothedBass) * .18;
			const scale = 1 + smoothedBass * .085;
			const translateY = smoothedBass * -6;
			el.style.transform = `scale(${scale.toFixed(4)}) translate3d(0, ${translateY.toFixed(2)}px, 0)`;
			rafId = requestAnimationFrame(tick);
		};
		const handleVisibility = () => {
			if (document.hidden) {
				if (rafId) {
					cancelAnimationFrame(rafId);
					rafId = 0;
				}
			} else if (!rafId) rafId = requestAnimationFrame(tick);
		};
		document.addEventListener("visibilitychange", handleVisibility);
		if (!document.hidden) rafId = requestAnimationFrame(tick);
		return () => {
			document.removeEventListener("visibilitychange", handleVisibility);
			if (rafId) cancelAnimationFrame(rafId);
		};
	}, [isPlaying, isLoading]);
	const activeAnimating = isPlaying && !isLoading;
	const meshStyle = {
		opacity: .34,
		transition: "background 450ms cubic-bezier(0.22, 1, 0.36, 1), opacity 450ms cubic-bezier(0.22, 1, 0.36, 1)",
		background: `radial-gradient(circle at 26% 24%, ${glowColor}55 0%, ${glowColor}1A 34%, transparent 62%), radial-gradient(circle at 76% 32%, ${glowColor}45 0%, ${glowColor}14 32%, transparent 58%), radial-gradient(circle at 52% 68%, ${glowColor}38 0%, transparent 62%)`
	};
	if (variant === "fullscreen") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"aria-hidden": "true",
		className: "pointer-events-none fixed inset-0 overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			ref: containerRef,
			style: meshStyle,
			className: `absolute -inset-24 origin-center ${activeAnimating ? "will-change-transform" : ""}`
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-b from-black/20 via-[#0A0A0C]/55 to-[#0A0A0C]/95" })]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"aria-hidden": "true",
		className: "pointer-events-none fixed inset-x-0 top-0 h-[420px] overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			ref: containerRef,
			style: meshStyle,
			className: `absolute -inset-x-16 -top-24 h-[420px] origin-top ${activeAnimating ? "will-change-transform" : ""}`
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-b from-transparent via-[#0A0A0C]/35 to-[#0A0A0C]" })]
	});
}
// src/components/FullPlayer.tsx
var COVER_SLIDE_VARIANTS = {
	enter: (dir) => ({
		opacity: 0,
		x: dir >= 0 ? 54 : -54,
		scale: .9
	}),
	center: {
		opacity: 1,
		x: 0,
		scale: 1
	},
	exit: (dir) => ({
		opacity: 0,
		x: dir >= 0 ? -42 : 42,
		scale: .93
	})
};
var EFFECT_CARDS = [
	{
		id: "original",
		label: "Original",
		caption: "Studio Master • Multi-band Clarity EQ & Limiter"
	},
	{
		id: "sped_up",
		label: "Sped Up",
		caption: "1.18x Viral Pitch • Punchy Drum Boost"
	},
	{
		id: "slowed_reverb",
		label: "Slowed + Reverb",
		caption: "0.85x Slowed • Cathedral Reverb 2.2s"
	},
	{
		id: "bass_boost",
		label: "Bass Boost",
		caption: "Sub-Bass 65Hz +7dB • Mode Jedag-Jedug"
	}
];
function parseHexRgb(hex) {
	const clean = hex.replace("#", "");
	if (clean.length === 3) return {
		r: parseInt(clean[0] + clean[0], 16) || 160,
		g: parseInt(clean[1] + clean[1], 16) || 160,
		b: parseInt(clean[2] + clean[2], 16) || 180
	};
	if (clean.length === 6) return {
		r: parseInt(clean.slice(0, 2), 16) || 160,
		g: parseInt(clean.slice(2, 4), 16) || 160,
		b: parseInt(clean.slice(4, 6), 16) || 180
	};
	return {
		r: 160,
		g: 160,
		b: 185
	};
}
function rgbaStr({ r, g, b }, alpha) {
	return `rgba(${Math.max(0, Math.min(255, Math.round(r)))}, ${Math.max(0, Math.min(255, Math.round(g)))}, ${Math.max(0, Math.min(255, Math.round(b)))}, ${alpha})`;
}
function SmoothLiquidAuroraWave({ trackId, isPlaying, isLoading, paused = false, effect, glowColor, onBassBeat }) {
	const canvasRef = (0, import_react.useRef)(null);
	const phaseRef = (0, import_react.useRef)(0);
	const orbSpringRef = (0, import_react.useRef)({
		scale: 1,
		vel: 0
	});
	const pointerOffsetRef = (0, import_react.useRef)({
		x: 0,
		y: 0,
		active: false
	});
	const ripplesRef = (0, import_react.useRef)([]);
	const smoothedBandsRef = (0, import_react.useRef)([
		.25,
		.25,
		.25
	]);
	const bassPulseRef = (0, import_react.useRef)(1);
	const blinkTimerRef = (0, import_react.useRef)(0);
	const lastRippleAtRef = (0, import_react.useRef)(0);
	const wasLoadingRef = (0, import_react.useRef)(isLoading);
	const prevTrackIdRef = (0, import_react.useRef)(trackId);
	const burstEnergyRef = (0, import_react.useRef)(0);
	const onBassBeatRef = (0, import_react.useRef)(onBassBeat);
	(0, import_react.useEffect)(() => {
		onBassBeatRef.current = onBassBeat;
	}, [onBassBeat]);
	const triggerRippleAndHaptic = (clientX, clientY, vibrateMs = 15) => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const rect = canvas.getBoundingClientRect();
		const x = Math.max(24, Math.min(rect.width - 24, clientX - rect.left));
		const y = Math.max(16, Math.min(rect.height - 16, clientY - rect.top));
		ripplesRef.current.push({
			x,
			y,
			radius: 10,
			maxRadius: 86,
			alpha: .78
		}, {
			x,
			y,
			radius: 4,
			maxRadius: 56,
			alpha: .55
		});
		if (ripplesRef.current.length > 10) ripplesRef.current = ripplesRef.current.slice(-10);
		orbSpringRef.current.vel += .24;
		if (vibrateMs > 0 && typeof window !== "undefined" && navigator.vibrate) try {
			navigator.vibrate(vibrateMs);
		} catch {}
	};
	const handlePointerDown = (e) => {
		const rect = e.currentTarget.getBoundingClientRect();
		const dx = Math.max(-44, Math.min(44, e.clientX - rect.left - rect.width / 2));
		const dy = Math.max(-14, Math.min(14, e.clientY - rect.top - rect.height / 2));
		pointerOffsetRef.current = {
			x: dx * .45,
			y: dy * .45,
			active: true
		};
		triggerRippleAndHaptic(e.clientX, e.clientY, 15);
	};
	const handlePointerMove = (e) => {
		if (!pointerOffsetRef.current.active) return;
		const rect = e.currentTarget.getBoundingClientRect();
		const dx = Math.max(-48, Math.min(48, e.clientX - rect.left - rect.width / 2));
		const dy = Math.max(-16, Math.min(16, e.clientY - rect.top - rect.height / 2));
		pointerOffsetRef.current.x = dx * .45;
		pointerOffsetRef.current.y = dy * .45;
		const now = performance.now();
		if (now - lastRippleAtRef.current > 110) {
			lastRippleAtRef.current = now;
			triggerRippleAndHaptic(e.clientX, e.clientY, 0);
		}
	};
	const handlePointerUp = () => {
		pointerOffsetRef.current.active = false;
	};
	(0, import_react.useEffect)(() => {
		if (prevTrackIdRef.current !== trackId) {
			prevTrackIdRef.current = trackId;
			burstEnergyRef.current = .85;
			orbSpringRef.current.vel += .26;
			ripplesRef.current.push({
				x: 190,
				y: 46,
				radius: 10,
				maxRadius: 135,
				alpha: .65
			}, {
				x: 190,
				y: 46,
				radius: 4,
				maxRadius: 85,
				alpha: .45
			});
			if (ripplesRef.current.length > 10) ripplesRef.current = ripplesRef.current.slice(-10);
		}
	}, [trackId]);
	(0, import_react.useEffect)(() => {
		if (wasLoadingRef.current && !isLoading && isPlaying) {
			burstEnergyRef.current = 1;
			orbSpringRef.current.vel += .34;
			ripplesRef.current.push({
				x: 190,
				y: 46,
				radius: 14,
				maxRadius: 150,
				alpha: .85
			}, {
				x: 190,
				y: 46,
				radius: 6,
				maxRadius: 98,
				alpha: .68
			});
		}
		wasLoadingRef.current = isLoading;
	}, [isLoading, isPlaying]);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		let rafId = 0;
		const cssWidth = 380;
		const cssHeight = 92;
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		canvas.width = cssWidth * dpr;
		canvas.height = cssHeight * dpr;
		const baseRgb = parseHexRgb(glowColor);
		const silkHighlight = {
			r: Math.min(255, baseRgb.r * .65 + 115),
			g: Math.min(255, baseRgb.g * .65 + 115),
			b: Math.min(255, baseRgb.b * .65 + 125)
		};
		const auroraAccent = {
			r: Math.min(255, baseRgb.b * .45 + baseRgb.r * .55 + 45),
			g: Math.min(255, baseRgb.r * .35 + baseRgb.g * .65 + 55),
			b: Math.min(255, baseRgb.g * .35 + baseRgb.b * .65 + 90)
		};
		let orbOffsetX = 0;
		let orbOffsetY = 0;
		const drawSmoothSilkWave = (amplitude, frequency, phaseShift, verticalBias, topColor, bottomColor) => {
			const steps = 42;
			const centerY = cssHeight * .52 + verticalBias;
			const pts = [];
			for (let i = 0; i <= steps; i++) {
				const norm = i / steps;
				const x = norm * cssWidth;
				const edgeFade = Math.pow(Math.sin(norm * Math.PI), 1.35);
				const y = centerY + (Math.sin(norm * Math.PI * frequency + phaseShift) * .68 + Math.sin(norm * Math.PI * (frequency * 1.65) - phaseShift * .72) * .32) * amplitude * edgeFade;
				pts.push({
					x,
					y
				});
			}
			ctx.beginPath();
			ctx.moveTo(0, cssHeight);
			ctx.lineTo(pts[0].x, pts[0].y);
			for (let i = 0; i < pts.length - 1; i++) {
				const midX = (pts[i].x + pts[i + 1].x) * .5;
				const midY = (pts[i].y + pts[i + 1].y) * .5;
				ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
			}
			const last = pts[pts.length - 1];
			ctx.lineTo(last.x, last.y);
			ctx.lineTo(cssWidth, cssHeight);
			ctx.closePath();
			const grad = ctx.createLinearGradient(0, centerY - amplitude - 10, 0, cssHeight);
			grad.addColorStop(0, topColor);
			grad.addColorStop(.55, bottomColor);
			grad.addColorStop(1, "rgba(10, 10, 12, 0)");
			ctx.fillStyle = grad;
			ctx.fill();
			ctx.beginPath();
			ctx.moveTo(pts[0].x, pts[0].y);
			for (let i = 0; i < pts.length - 1; i++) {
				const midX = (pts[i].x + pts[i + 1].x) * .5;
				const midY = (pts[i].y + pts[i + 1].y) * .5;
				ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
			}
			ctx.lineTo(last.x, last.y);
			ctx.strokeStyle = topColor;
			ctx.lineWidth = 1.4;
			ctx.stroke();
		};
		const tick = () => {
			ctx.save();
			ctx.scale(dpr, dpr);
			ctx.clearRect(0, 0, cssWidth, cssHeight);
			const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
			phaseRef.current += isPlaying || isLoading ? (isLoading ? .42 : effect === "sped_up" ? 1.38 : effect === "slowed_reverb" ? .55 : effect === "bass_boost" ? 1.08 : .92) * .042 : .01;
			const t = phaseRef.current;
			burstEnergyRef.current *= .92;
			const burst = burstEnergyRef.current;
			const realLevels = soundclubEngine.getSpectrumLevels(24);
			let lowTarget = .14;
			let midTarget = .12;
			let highTarget = .1;
			if (isLoading) {
				lowTarget = .14 + Math.sin(t * 1.4) * .04;
				midTarget = .12 + Math.cos(t * 1.1) * .035;
				highTarget = .1 + Math.sin(t * 1.7 + 1) * .03;
			} else if (!reducedMotion && isPlaying && realLevels.length >= 24) {
				lowTarget = realLevels.slice(0, 6).reduce((a, b) => a + b, 0) / 6;
				midTarget = realLevels.slice(6, 15).reduce((a, b) => a + b, 0) / 9;
				highTarget = realLevels.slice(15, 24).reduce((a, b) => a + b, 0) / 9;
			} else if (isPlaying) {
				lowTarget = .36 + Math.pow(Math.max(0, Math.sin(t * 2.7)), 2) * .44;
				midTarget = .28 + (Math.sin(t * 1.9 + 1.1) * .5 + .5) * .34;
				highTarget = .22 + (Math.cos(t * 2.4 + .5) * .5 + .5) * .28;
			}
			const bands = smoothedBandsRef.current;
			bands[0] += (lowTarget - bands[0]) * .14;
			bands[1] += (midTarget - bands[1]) * .16;
			bands[2] += (highTarget - bands[2]) * .18;
			const bassIntensity = isLoading ? .08 + Math.sin(t * 2) * .04 : isPlaying ? Math.min(1.15, bands[0] * (effect === "bass_boost" ? 1.25 : 1) + burst * .45) : 0;
			bassPulseRef.current += (1 + bassIntensity * .045 - bassPulseRef.current) * .2;
			onBassBeatRef.current?.(bassPulseRef.current);
			ctx.save();
			ctx.globalCompositeOperation = "lighter";
			const ampBoost = isLoading ? .46 : isPlaying ? 1 + burst * .55 : .38;
			drawSmoothSilkWave((14 + bands[0] * 24) * ampBoost, isLoading ? 1.6 : 2.1, t * 1.35, 4, rgbaStr(baseRgb, isLoading ? .34 : isPlaying ? .52 : .22), rgbaStr(baseRgb, isLoading ? .12 : .14));
			drawSmoothSilkWave((11 + bands[1] * 20) * ampBoost, isLoading ? 2.2 : 3, -t * 1.75 + 1.8, 0, rgbaStr(auroraAccent, isLoading ? .3 : isPlaying ? .44 : .18), rgbaStr(auroraAccent, .12));
			drawSmoothSilkWave((8 + bands[2] * 17) * ampBoost, isLoading ? 2.6 : 3.8, t * 2.15 + 3.4, -3, rgbaStr(silkHighlight, isLoading ? .26 : isPlaying ? .38 : .15), rgbaStr(silkHighlight, .08));
			const nextRipples = [];
			for (const rp of ripplesRef.current) {
				rp.radius += (rp.maxRadius - rp.radius) * .11 + 1.2;
				rp.alpha *= .91;
				if (rp.alpha > .02 && rp.radius < rp.maxRadius) {
					ctx.beginPath();
					ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
					ctx.strokeStyle = rgbaStr(silkHighlight, rp.alpha);
					ctx.lineWidth = 2;
					ctx.stroke();
					nextRipples.push(rp);
				}
			}
			ripplesRef.current = nextRipples;
			ctx.restore();
			const targetScale = 1 + bassIntensity * .22;
			const spring = orbSpringRef.current;
			const force = (targetScale - spring.scale) * .22;
			spring.vel = (spring.vel + force) * .74;
			spring.scale = Math.max(.88, Math.min(1.45, spring.scale + spring.vel));
			const targetOffX = pointerOffsetRef.current.active ? pointerOffsetRef.current.x : 0;
			const targetOffY = pointerOffsetRef.current.active ? pointerOffsetRef.current.y : 0;
			orbOffsetX += (targetOffX - orbOffsetX) * .18;
			orbOffsetY += (targetOffY - orbOffsetY) * .18;
			const orbX = cssWidth * .5 + orbOffsetX;
			const orbY = cssHeight * .5 + Math.sin(t * 2.1) * 2.6 + orbOffsetY;
			const orbRadius = 18.5 * spring.scale;
			const auraGrad = ctx.createRadialGradient(orbX, orbY, orbRadius * .4, orbX, orbY, orbRadius * 2.1);
			auraGrad.addColorStop(0, rgbaStr(silkHighlight, isPlaying ? .38 : .18));
			auraGrad.addColorStop(.6, rgbaStr(baseRgb, isPlaying ? .18 : .08));
			auraGrad.addColorStop(1, "rgba(10, 10, 12, 0)");
			ctx.fillStyle = auraGrad;
			ctx.beginPath();
			ctx.arc(orbX, orbY, orbRadius * 2.1, 0, Math.PI * 2);
			ctx.fill();
			ctx.save();
			const glassGrad = ctx.createRadialGradient(orbX - orbRadius * .32, orbY - orbRadius * .35, orbRadius * .12, orbX, orbY, orbRadius);
			glassGrad.addColorStop(0, "rgba(255, 255, 255, 0.52)");
			glassGrad.addColorStop(.45, rgbaStr(silkHighlight, .28));
			glassGrad.addColorStop(.85, rgbaStr(baseRgb, .22));
			glassGrad.addColorStop(1, "rgba(255, 255, 255, 0.14)");
			ctx.shadowBlur = 18;
			ctx.shadowColor = rgbaStr(baseRgb, .55);
			ctx.beginPath();
			ctx.arc(orbX, orbY, orbRadius, 0, Math.PI * 2);
			ctx.fillStyle = glassGrad;
			ctx.fill();
			ctx.shadowBlur = 0;
			ctx.strokeStyle = "rgba(255, 255, 255, 0.58)";
			ctx.lineWidth = 1.25;
			ctx.stroke();
			ctx.beginPath();
			ctx.arc(orbX, orbY, orbRadius * .76, Math.PI * 1.12, Math.PI * 1.68);
			ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
			ctx.lineWidth = 1.6;
			ctx.lineCap = "round";
			ctx.stroke();
			blinkTimerRef.current += 1;
			const isBlinking = blinkTimerRef.current % 210 > 198;
			const eyeOffsetX = 5.4 * Math.min(1.15, spring.scale);
			const eyeY = orbY - .5;
			ctx.strokeStyle = "rgba(255, 255, 255, 0.94)";
			ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
			ctx.lineCap = "round";
			if (isLoading || !isPlaying || effect === "slowed_reverb") {
				ctx.lineWidth = 1.7;
				ctx.beginPath();
				ctx.arc(orbX - eyeOffsetX, eyeY + 1, 2.5, Math.PI * 1.15, Math.PI * 1.85);
				ctx.stroke();
				ctx.beginPath();
				ctx.arc(orbX + eyeOffsetX, eyeY + 1, 2.5, Math.PI * 1.15, Math.PI * 1.85);
				ctx.stroke();
			} else if (isBlinking) {
				ctx.lineWidth = 1.6;
				ctx.beginPath();
				ctx.moveTo(orbX - eyeOffsetX - 2.2, eyeY);
				ctx.lineTo(orbX - eyeOffsetX + 2.2, eyeY);
				ctx.moveTo(orbX + eyeOffsetX - 2.2, eyeY);
				ctx.lineTo(orbX + eyeOffsetX + 2.2, eyeY);
				ctx.stroke();
			} else {
				const eyeHeight = effect === "sped_up" ? 5.2 : 4.2;
				const eyeWidth = effect === "bass_boost" ? 3.2 : 2.6;
				const drawPillEye = (cx, cy) => {
					ctx.beginPath();
					ctx.roundRect(cx - eyeWidth / 2, cy - eyeHeight / 2, eyeWidth, eyeHeight, eyeWidth / 2);
					ctx.fill();
				};
				drawPillEye(orbX - eyeOffsetX, eyeY);
				drawPillEye(orbX + eyeOffsetX, eyeY);
			}
			ctx.restore();
			ctx.restore();
			if (!paused && document.visibilityState !== "hidden") rafId = requestAnimationFrame(tick);
			else rafId = 0;
		};
		const startOrRenderOnce = () => {
			if (rafId) {
				cancelAnimationFrame(rafId);
				rafId = 0;
			}
			if (document.visibilityState === "hidden") return;
			rafId = requestAnimationFrame(tick);
		};
		const handleVisibilityChange = () => {
			if (document.visibilityState === "visible" && !paused && !rafId) rafId = requestAnimationFrame(tick);
			else if (document.visibilityState === "hidden" && rafId) {
				cancelAnimationFrame(rafId);
				rafId = 0;
			}
		};
		document.addEventListener("visibilitychange", handleVisibilityChange);
		startOrRenderOnce();
		return () => {
			document.removeEventListener("visibilitychange", handleVisibilityChange);
			if (rafId) cancelAnimationFrame(rafId);
		};
	}, [
		isPlaying,
		isLoading,
		paused,
		effect,
		glowColor
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full flex flex-col items-center justify-center py-0.5 select-none",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
			ref: canvasRef,
			role: "button",
			tabIndex: 0,
			"aria-label": "Smooth Liquid Aurora Visualizer - Sentuh atau geser orb cahaya",
			onPointerDown: handlePointerDown,
			onPointerMove: handlePointerMove,
			onPointerUp: handlePointerUp,
			onPointerCancel: handlePointerUp,
			onPointerLeave: handlePointerUp,
			onKeyDown: (e) => {
				if (e.key === "Enter" || e.key === " ") {
					const rect = e.currentTarget.getBoundingClientRect();
					triggerRippleAndHaptic(rect.left + rect.width / 2, rect.top + rect.height / 2, 15);
				}
			},
			className: "w-full max-w-[380px] h-[92px] mx-auto cursor-pointer touch-none"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-4 flex items-center justify-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.p, {
				initial: {
					opacity: 0,
					y: 4
				},
				animate: {
					opacity: 1,
					y: 0
				},
				exit: {
					opacity: 0,
					y: -4
				},
				transition: {
					duration: .25,
					ease: [
						.22,
						1,
						.36,
						1
					]
				},
				className: "text-[11px] font-medium tracking-wide text-white/65",
				children: "Menyiapkan audio..."
			}, "audio-prep-status") })
		})]
	});
}
function FullPlayerScrubber({ trackId, fallbackDuration, initialCurrentTime = 0, onSeek }) {
	const scrubberTrackRef = (0, import_react.useRef)(null);
	const fillBarRef = (0, import_react.useRef)(null);
	const thumbRef = (0, import_react.useRef)(null);
	const tooltipRef = (0, import_react.useRef)(null);
	const elapsedTextRef = (0, import_react.useRef)(null);
	const durationTextRef = (0, import_react.useRef)(null);
	const liveTimeRef = (0, import_react.useRef)(initialCurrentTime);
	const liveDurationRef = (0, import_react.useRef)(fallbackDuration > 0 ? fallbackDuration : 210);
	const isScrubbingRef = (0, import_react.useRef)(false);
	const scrubPreviewRef = (0, import_react.useRef)(null);
	const [isScrubbing, setIsScrubbing] = (0, import_react.useState)(false);
	const [isScrubHover, setIsScrubHover] = (0, import_react.useState)(false);
	const paintScrubberDom = (0, import_react.useCallback)((timeSec, durSec) => {
		const safeDur = durSec > 0 ? durSec : 210;
		const clampedTime = Math.max(0, Math.min(safeDur, timeSec));
		const ratio = Math.max(0, Math.min(1, clampedTime / safeDur));
		const pct = `${(ratio * 100).toFixed(3)}%`;
		const formattedTime = formatDuration(clampedTime);
		if (fillBarRef.current) fillBarRef.current.style.transform = `scaleX(${ratio.toFixed(5)})`;
		if (thumbRef.current) thumbRef.current.style.left = pct;
		if (tooltipRef.current) {
			tooltipRef.current.style.left = pct;
			tooltipRef.current.textContent = formattedTime;
		}
		if (elapsedTextRef.current) elapsedTextRef.current.textContent = formattedTime;
		if (durationTextRef.current) durationTextRef.current.textContent = formatDuration(safeDur);
		if (scrubberTrackRef.current) {
			scrubberTrackRef.current.setAttribute("aria-valuemax", String(Math.round(safeDur)));
			scrubberTrackRef.current.setAttribute("aria-valuenow", String(Math.round(clampedTime)));
		}
	}, []);
	(0, import_react.useEffect)(() => {
		const nextDur = fallbackDuration > 0 ? fallbackDuration : 210;
		liveDurationRef.current = nextDur;
		paintScrubberDom(scrubPreviewRef.current !== null ? scrubPreviewRef.current : liveTimeRef.current, nextDur);
	}, [
		fallbackDuration,
		trackId,
		paintScrubberDom
	]);
	(0, import_react.useEffect)(() => {
		liveTimeRef.current = initialCurrentTime;
		paintScrubberDom(initialCurrentTime, liveDurationRef.current);
	}, [
		trackId,
		initialCurrentTime,
		paintScrubberDom
	]);
	(0, import_react.useEffect)(() => {
		return soundclubEngine.subscribeProgress(({ currentTime, duration }) => {
			liveTimeRef.current = currentTime;
			if (duration > 0) liveDurationRef.current = duration;
			if (!isScrubbingRef.current) paintScrubberDom(currentTime, liveDurationRef.current);
		});
	}, [trackId, paintScrubberDom]);
	const safeDuration = liveDurationRef.current > 0 ? liveDurationRef.current : fallbackDuration > 0 ? fallbackDuration : 210;
	const initialClamped = Math.max(0, Math.min(safeDuration, initialCurrentTime));
	const initialRatio = Math.max(0, Math.min(1, initialClamped / safeDuration));
	const initialPct = `${(initialRatio * 100).toFixed(3)}%`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: scrubberTrackRef,
			role: "slider",
			tabIndex: 0,
			"aria-label": "Geser posisi lagu",
			"aria-valuemin": 0,
			"aria-valuemax": Math.round(safeDuration),
			"aria-valuenow": Math.round(initialClamped),
			onPointerEnter: () => setIsScrubHover(true),
			onPointerLeave: () => {
				if (!isScrubbingRef.current) setIsScrubHover(false);
			},
			onPointerDown: (e) => {
				e.currentTarget.setPointerCapture(e.pointerId);
				const rect = e.currentTarget.getBoundingClientRect();
				const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
				const dur = liveDurationRef.current > 0 ? liveDurationRef.current : safeDuration;
				const targetSec = frac * dur;
				isScrubbingRef.current = true;
				scrubPreviewRef.current = targetSec;
				setIsScrubbing(true);
				paintScrubberDom(targetSec, dur);
			},
			onPointerMove: (e) => {
				if (!isScrubbingRef.current) return;
				const rect = e.currentTarget.getBoundingClientRect();
				const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
				const dur = liveDurationRef.current > 0 ? liveDurationRef.current : safeDuration;
				const targetSec = frac * dur;
				scrubPreviewRef.current = targetSec;
				paintScrubberDom(targetSec, dur);
			},
			onPointerUp: (e) => {
				if (!isScrubbingRef.current) return;
				const rect = e.currentTarget.getBoundingClientRect();
				const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
				const dur = liveDurationRef.current > 0 ? liveDurationRef.current : safeDuration;
				const targetSec = frac * dur;
				isScrubbingRef.current = false;
				scrubPreviewRef.current = null;
				setIsScrubbing(false);
				liveTimeRef.current = targetSec;
				paintScrubberDom(targetSec, dur);
				onSeek(targetSec);
			},
			onPointerCancel: () => {
				isScrubbingRef.current = false;
				scrubPreviewRef.current = null;
				setIsScrubbing(false);
				paintScrubberDom(liveTimeRef.current, liveDurationRef.current);
			},
			onKeyDown: (e) => {
				const dur = liveDurationRef.current > 0 ? liveDurationRef.current : safeDuration;
				if (e.key === "ArrowRight") {
					e.preventDefault();
					onSeek(Math.min(dur, liveTimeRef.current + 5));
				} else if (e.key === "ArrowLeft") {
					e.preventDefault();
					onSeek(Math.max(0, liveTimeRef.current - 5));
				}
			},
			className: "relative py-3 cursor-pointer touch-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-lg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: tooltipRef,
				"aria-hidden": "true",
				style: { left: initialPct },
				className: `pointer-events-none absolute -top-4 -translate-x-1/2 px-2 py-0.5 rounded-md bg-[#18181E]/95 ring-1 ring-white/15 text-[11px] font-mono tabular-nums text-[#F4F4F5] shadow-md transition-opacity duration-150 ${isScrubbing || isScrubHover ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-1 scale-95"}`,
				children: formatDuration(initialClamped)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `relative w-full rounded-full bg-white/[0.14] overflow-visible transition-[height] duration-150 ${isScrubbing || isScrubHover ? "h-2" : "h-1"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					ref: fillBarRef,
					style: {
						transform: `scaleX(${initialRatio.toFixed(5)})`,
						transformOrigin: "left center",
						willChange: "transform"
					},
					className: "w-full h-full rounded-full bg-[#F4F4F5]"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					ref: thumbRef,
					"aria-hidden": "true",
					style: { left: initialPct },
					className: `absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F4F4F5] shadow-sm transition-[width,height,opacity] duration-150 ${isScrubbing ? "w-4 h-4 ring-4 ring-white/25" : isScrubHover ? "w-3.5 h-3.5 ring-2 ring-white/20" : "w-2.5 h-2.5 opacity-90"}`
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between text-xs text-[#A1A1AA] font-mono tabular-nums",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				ref: elapsedTextRef,
				children: formatDuration(initialClamped)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				ref: durationTextRef,
				children: formatDuration(safeDuration)
			})]
		})]
	});
}
function SmartHookButton({ smartHookActive, initialRemainingSec = null, onToggleSmartHook }) {
	const [remainingSec, setRemainingSec] = (0, import_react.useState)(initialRemainingSec);
	(0, import_react.useEffect)(() => {
		if (!smartHookActive) {
			setRemainingSec(null);
			return;
		}
		return soundclubEngine.subscribeProgress(({ smartHookRemainingSec }) => {
			setRemainingSec(smartHookRemainingSec);
		});
	}, [smartHookActive]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: onToggleSmartHook,
		"aria-pressed": smartHookActive,
		className: `min-h-[42px] px-3 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${smartHookActive ? "bg-[#F4F4F5] text-[#0A0A0C] border-white shadow-[0_0_20px_rgba(255,255,255,0.22)]" : "bg-white/[0.04] text-[#E4E4E7] border-white/10 hover:bg-white/[0.09]"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, {
			size: 14,
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "whitespace-nowrap font-sans",
			children: smartHookActive ? remainingSec !== null ? `Reff · ${remainingSec}d` : "Reff · Aktif" : "Putar Reff Saja"
		})]
	});
}
var FullPlayer = (0, import_react.memo)(function FullPlayer({ track, transitionDirection = 1, isPlaying, isLoading, currentTime = 0, duration, effect, deviceStatus, isLiked, repeatMode, lyricsTextSize, autoDjMixActive, smartHookActive, smartHookRemainingSec = null, sleepTimerLabel, onToggleLike, onToggleEightD, onCycleRepeat, onToggleAutoDjMix, onToggleSmartHook, onOpenSettings, onClose, onTogglePlay, onNext, onPrev, onSeek, onSelectEffect, onSaveToPlaylist }) {
	const glowColor = useAdaptiveGlowColor(track.artworkUrl, track.fallbackColor || "#71717A");
	const safeDuration = duration > 0 ? duration : track.duration > 0 ? track.duration : 210;
	const [coverScale, setCoverScale] = (0, import_react.useState)(1);
	const [tiltStyle, setTiltStyle] = (0, import_react.useState)({
		rotateX: 0,
		rotateY: 0
	});
	const [lyricsOpen, setLyricsOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const onCloseLyrics = () => setLyricsOpen(false);
		window.addEventListener("soundway:close-lyrics", onCloseLyrics);
		return () => window.removeEventListener("soundway:close-lyrics", onCloseLyrics);
	}, []);
	const [lyricsLoading, setLyricsLoading] = (0, import_react.useState)(false);
	const [lyricsData, setLyricsData] = (0, import_react.useState)(() => getCachedLyrics(track.title, track.artist));
	const [translateIdEnabled, setTranslateIdEnabled] = (0, import_react.useState)(() => {
		try {
			return localStorage.getItem("soundway_lyrics_tr_enabled") === "true";
		} catch {
			return false;
		}
	});
	const [translationLoading, setTranslationLoading] = (0, import_react.useState)(false);
	const [translationData, setTranslationData] = (0, import_react.useState)(() => getCachedTranslation(track.title, track.artist));
	const lyricsScrollRef = (0, import_react.useRef)(null);
	const lyricLineRefs = (0, import_react.useRef)([]);
	const lineWordSpanRefs = (0, import_react.useRef)([]);
	const lineWholeSpanRefs = (0, import_react.useRef)([]);
	const userScrollingUntilRef = (0, import_react.useRef)(0);
	const relockTimerRef = (0, import_react.useRef)(null);
	const needsInstantJumpRef = (0, import_react.useRef)(true);
	const vocalOnsetLockedRef = (0, import_react.useRef)(false);
	const smoothedVocalRef = (0, import_react.useRef)(0);
	const karaokeTrackerRef = (0, import_react.useRef)(createInitialKaraokeTrackerState());
	const autoSyncAnchorRef = (0, import_react.useRef)(createInitialAutoSyncAnchorState());
	const prevPaintedLineRef = (0, import_react.useRef)(-1);
	const [activeLyricIndex, setActiveLyricIndex] = (0, import_react.useState)(-1);
	const activeLyricIndexRef = (0, import_react.useRef)(-1);
	const [isLyricGap, setIsLyricGap] = (0, import_react.useState)(false);
	const isLyricGapRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem("soundway_lyrics_tr_enabled", String(translateIdEnabled));
		} catch {}
	}, [translateIdEnabled]);
	const expectedDurationRef = (0, import_react.useRef)(duration > 20 ? duration : track.duration);
	(0, import_react.useEffect)(() => {
		expectedDurationRef.current = duration > 20 ? duration : track.duration;
	}, [duration, track.duration]);
	(0, import_react.useEffect)(() => {
		lyricLineRefs.current = [];
		lineWordSpanRefs.current = [];
		lineWholeSpanRefs.current = [];
		userScrollingUntilRef.current = 0;
		needsInstantJumpRef.current = true;
		vocalOnsetLockedRef.current = false;
		smoothedVocalRef.current = 0;
		karaokeTrackerRef.current = createInitialKaraokeTrackerState();
		autoSyncAnchorRef.current = createInitialAutoSyncAnchorState(track.id);
		prevPaintedLineRef.current = -1;
		activeLyricIndexRef.current = -1;
		isLyricGapRef.current = false;
		setActiveLyricIndex(-1);
		setIsLyricGap(false);
		setLyricsLoading(false);
		setTranslationLoading(false);
		setLyricsData(getCachedLyrics(track.title, track.artist));
		setTranslationData(getCachedTranslation(track.title, track.artist));
		if (lyricsScrollRef.current) lyricsScrollRef.current.scrollTop = 0;
	}, [
		track.id,
		track.title,
		track.artist
	]);
	const syncWordSweepRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!lyricsOpen) return;
		userScrollingUntilRef.current = 0;
		needsInstantJumpRef.current = true;
		const audioEl = soundclubEngine.getActiveAudioElement();
		const expectedDur = (audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 20 ? audioEl.duration : 0) || expectedDurationRef.current || 0;
		const cached = getCachedLyrics(track.title, track.artist);
		if (cached && (!expectedDur || expectedDur <= 20 || !cached.matchedDuration || Math.abs(cached.matchedDuration - expectedDur) <= 2)) {
			setLyricsData(cached);
			setLyricsLoading(false);
			return;
		}
		const controller = new AbortController();
		setLyricsLoading(true);
		fetchTrackLyrics(track.title, track.artist, controller.signal, expectedDur).then((res) => {
			if (!controller.signal.aborted) {
				setLyricsData(res);
				needsInstantJumpRef.current = true;
			}
		}).catch(() => {
			if (!controller.signal.aborted) setLyricsData({
				syncedLines: [],
				plainLyrics: ""
			});
		}).finally(() => {
			if (!controller.signal.aborted) setLyricsLoading(false);
		});
		return () => controller.abort();
	}, [
		lyricsOpen,
		track.id,
		track.title,
		track.artist
	]);
	const plainLinesArray = (0, import_react.useMemo)(() => {
		if (!lyricsData?.plainLyrics) return [];
		return lyricsData.plainLyrics.split(/\r?\n/);
	}, [lyricsData?.plainLyrics]);
	const lyricSourceLines = (0, import_react.useMemo)(() => {
		if (lyricsData?.syncedLines && lyricsData.syncedLines.length > 0) return lyricsData.syncedLines.map((l) => l.text);
		return plainLinesArray;
	}, [lyricsData, plainLinesArray]);
	(0, import_react.useEffect)(() => {
		if (!lyricsOpen || !translateIdEnabled || lyricSourceLines.length === 0) {
			setTranslationLoading(false);
			return;
		}
		const cachedTr = getCachedTranslation(track.title, track.artist);
		if (cachedTr && cachedTr.lines.length === lyricSourceLines.length) {
			setTranslationData(cachedTr);
			setTranslationLoading(false);
			return;
		}
		const controller = new AbortController();
		setTranslationLoading(true);
		translateLyricsToIndonesian(track.title, track.artist, lyricSourceLines, controller.signal).then((tr) => {
			if (!controller.signal.aborted) setTranslationData(tr);
		}).catch(() => {}).finally(() => {
			if (!controller.signal.aborted) setTranslationLoading(false);
		});
		return () => controller.abort();
	}, [
		lyricsOpen,
		translateIdEnabled,
		lyricSourceLines,
		track.id,
		track.title,
		track.artist
	]);
	const wordMetaPerLine = (0, import_react.useMemo)(() => {
		return (lyricsData?.syncedLines || []).map((line) => buildLineWordTimings(line.text, line.words));
	}, [lyricsData?.syncedLines]);
	(0, import_react.useEffect)(() => {
		const lines = lyricsData?.syncedLines;
		if (!lyricsOpen || !lines || lines.length === 0) {
			syncWordSweepRef.current = null;
			return;
		}
		let rafId = 0;
		let anchorRawTime = -1;
		let anchorPerfAt = performance.now();
		let lastFramePerfAt = anchorPerfAt;
		let lastDirectRawTime = -1;
		let lastLiveTime = 0;
		const clearLineSpans = (lineIdx) => {
			if (lineIdx < 0) return;
			const spans = lineWordSpanRefs.current[lineIdx];
			if (spans) for (let i = 0; i < spans.length; i++) {
				const s = spans[i];
				if (!s) continue;
				s.style.setProperty("--p", "0%");
				s.style.filter = "";
			}
			const wholeEl = lineWholeSpanRefs.current[lineIdx];
			if (wholeEl) {
				wholeEl.style.filter = "";
				wholeEl.style.textShadow = "";
			}
		};
		const runFrame = () => {
			if (document.visibilityState === "hidden") return;
			const audioEl = soundclubEngine.getActiveAudioElement();
			const clock = soundclubEngine.getLiveLyricsClock();
			const hardwareLatency = soundclubEngine.getHardwareOutputLatency();
			const now = performance.now();
			const frameDtSec = Math.max(.001, Math.min(.08, (now - lastFramePerfAt) / 1e3));
			lastFramePerfAt = now;
			const frozen = !clock.isPlaying || clock.isBuffering;
			const directRawTime = audioEl && Number.isFinite(audioEl.currentTime) ? Math.max(0, audioEl.currentTime - hardwareLatency) : Math.max(0, clock.time);
			const jumpDelta = lastDirectRawTime >= 0 ? Math.abs(directRawTime - lastDirectRawTime) : 1;
			if (frozen || anchorRawTime < 0 || jumpDelta > .16) {
				anchorRawTime = directRawTime;
				anchorPerfAt = now;
				lastLiveTime = directRawTime;
			} else if (Math.abs(directRawTime - anchorRawTime) > .002) {
				anchorRawTime = directRawTime;
				anchorPerfAt = now;
			}
			lastDirectRawTime = directRawTime;
			const deltaSec = !frozen ? Math.min(.06, Math.max(0, (now - anchorPerfAt) / 1e3)) * clock.playbackRate : 0;
			const rawInterpolated = Math.max(0, anchorRawTime + deltaSec);
			const liveTime = frozen || jumpDelta > .16 ? rawInterpolated : rawInterpolated < lastLiveTime && lastLiveTime - rawInterpolated < .045 ? lastLiveTime : rawInterpolated;
			lastLiveTime = liveTime;
			const measuredEngineDur = (audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 20 ? audioEl.duration : 0) || (duration > 20 ? duration : 0);
			const totalDur = measuredEngineDur || track.duration;
			const durationOffset = computeDurationDeltaOffset(measuredEngineDur, lyricsData?.matchedDuration);
			const vocalMetrics = frozen ? {
				energy: 0,
				peak: 0,
				bassEnergy: 0,
				vocalDelta: 0,
				spectralFlux: 0,
				ambientFloor: .06,
				isVocalActive: false,
				isVocalBurst: false,
				sustainedIntensity: 0,
				hasLiveAudioData: false
			} : soundclubEngine.getVocalBandMetrics();
			if (frozen) smoothedVocalRef.current = 0;
			else {
				const targetVocal = Math.max(vocalMetrics.energy, vocalMetrics.peak * .65);
				const coeff = targetVocal > smoothedVocalRef.current ? .44 : .18;
				smoothedVocalRef.current += (targetVocal - smoothedVocalRef.current) * coeff;
			}
			const firstWordStartSec = lyricsData?.wordTimeline?.[0]?.start ?? lines[0]?.words?.[0]?.startTime ?? lines[0].time;
			if (autoSyncAnchorRef.current.trackKey !== track.id) autoSyncAnchorRef.current = createInitialAutoSyncAnchorState(track.id, firstWordStartSec);
			const anchorStatus = stepAutoVocalOnsetAlignment(autoSyncAnchorRef.current, {
				audioTimeSec: liveTime,
				firstWordStartSec,
				vocal: vocalMetrics,
				frozen
			});
			const effectiveAutoOffset = anchorStatus.locked && autoSyncAnchorRef.current.measuredVocalStartSec !== null ? anchorStatus.autoSyncOffset : durationOffset;
			const calibratedTime = Math.max(0, liveTime - effectiveAutoOffset);
			if (calibratedTime < Math.max(.35, lines[0].time - .25)) vocalOnsetLockedRef.current = false;
			else if (!vocalMetrics.hasLiveAudioData || vocalMetrics.isVocalActive && calibratedTime >= Math.max(0, lines[0].time - .8) || calibratedTime >= lines[0].time + .45) vocalOnsetLockedRef.current = true;
			const sustainThreshold = Math.max(.06, vocalMetrics.ambientFloor * 1.12);
			const isVocalHoldingNote = !frozen && vocalMetrics.hasLiveAudioData && (vocalMetrics.isVocalActive || vocalMetrics.energy > sustainThreshold || vocalMetrics.sustainedIntensity > .08);
			const timeline = evaluateLyricsTimeline(lines, calibratedTime, totalDur, {
				hasLiveVocalData: vocalMetrics.hasLiveAudioData,
				isVocalActive: vocalMetrics.isVocalActive,
				isVocalSustaining: isVocalHoldingNote,
				vocalEnergy: vocalMetrics.energy,
				sustainThreshold,
				vocalOnsetLocked: vocalOnsetLockedRef.current,
				inInterlude: isLyricGapRef.current
			});
			if (timeline.activeIndex !== activeLyricIndexRef.current) {
				activeLyricIndexRef.current = timeline.activeIndex;
				setActiveLyricIndex(timeline.activeIndex);
			}
			const nextIsGap = timeline.mode !== "line";
			if (nextIsGap !== isLyricGapRef.current) {
				isLyricGapRef.current = nextIsGap;
				setIsLyricGap(nextIsGap);
			}
			if (prevPaintedLineRef.current >= 0 && prevPaintedLineRef.current !== timeline.activeIndex) clearLineSpans(prevPaintedLineRef.current);
			const meta = timeline.activeIndex >= 0 ? wordMetaPerLine[timeline.activeIndex] : void 0;
			if (meta && meta.words.length > 0 && timeline.mode === "line") {
				prevPaintedLineRef.current = timeline.activeIndex;
				const schedules = resolveLineWordSchedules(meta, lines[timeline.activeIndex].time, timeline.singDuration);
				const stepRes = stepKaraokeWordTracker(karaokeTrackerRef.current, {
					lineIndex: timeline.activeIndex,
					wordMeta: meta,
					schedules,
					calibratedTime,
					dtSec: frameDtSec,
					nowMs: now,
					frozen,
					vocal: vocalMetrics,
					nextLineStartTime: timeline.nextLineStartTime
				});
				const activeSpans = lineWordSpanRefs.current[timeline.activeIndex];
				if (activeSpans) {
					const env = frozen ? 0 : smoothedVocalRef.current;
					const wordCount = stepRes.wordProgresses.length;
					for (let wPos = 0; wPos < wordCount; wPos++) {
						const span = activeSpans[wPos];
						if (!span) continue;
						const isLastWordHold = wPos === wordCount - 1 && stepRes.isLastWordVocalHold;
						const wordProg = isLastWordHold ? 1 : stepRes.wordProgresses[wPos];
						const pct = (Math.max(0, Math.min(1, wordProg)) * 100).toFixed(2);
						span.style.setProperty("--p", `${pct}%`);
						if (isLastWordHold || wordProg > .01 && wordProg < .99) {
							const glowAlpha = Math.min(.96, (isLastWordHold ? .52 : .36) + env * .58 + stepRes.sustainGlow * .24).toFixed(2);
							const glowColorStr = isLastWordHold || stepRes.isSustainingVocal ? `rgba(255,240,198,${glowAlpha})` : `rgba(255,255,255,${glowAlpha})`;
							const glowRadius = Math.round((isLastWordHold ? 8 : 5) + env * 12 + stepRes.sustainGlow * 7);
							span.style.filter = `brightness(${((isLastWordHold ? 1.12 : 1.06) + env * .25 + stepRes.sustainGlow * .16).toFixed(2)}) drop-shadow(0 0 ${glowRadius}px ${glowColorStr})`;
						} else span.style.filter = "";
					}
				}
			} else if (timeline.activeIndex >= 0 && timeline.mode === "line") {
				prevPaintedLineRef.current = timeline.activeIndex;
				const wholeEl = lineWholeSpanRefs.current[timeline.activeIndex];
				if (wholeEl) {
					const env = frozen ? .12 : smoothedVocalRef.current;
					const glowAlpha = Math.min(.65, .16 + env * .52).toFixed(2);
					wholeEl.style.textShadow = `0 0 ${Math.round(8 + env * 18)}px rgba(255,255,255,${glowAlpha})`;
					wholeEl.style.filter = `brightness(${(1 + env * .18).toFixed(2)})`;
				}
			} else if (timeline.mode !== "line" && timeline.activeIndex >= 0) {
				const spans = lineWordSpanRefs.current[timeline.activeIndex];
				if (spans) {
					for (let i = 0; i < spans.length; i++) if (spans[i]) spans[i].style.filter = "";
				}
				const wholeEl = lineWholeSpanRefs.current[timeline.activeIndex];
				if (wholeEl) {
					wholeEl.style.filter = "";
					wholeEl.style.textShadow = "";
				}
			} else if (timeline.mode !== "line") prevPaintedLineRef.current = -1;
		};
		syncWordSweepRef.current = runFrame;
		const tick = () => {
			runFrame();
			if (document.visibilityState !== "hidden") rafId = requestAnimationFrame(tick);
			else rafId = 0;
		};
		const handleVis = () => {
			if (document.visibilityState === "visible" && !rafId) rafId = requestAnimationFrame(tick);
			else if (document.visibilityState === "hidden" && rafId) {
				cancelAnimationFrame(rafId);
				rafId = 0;
			}
		};
		const unsubProgress = soundclubEngine.subscribeProgress(() => {
			runFrame();
		});
		document.addEventListener("visibilitychange", handleVis);
		if (document.visibilityState !== "hidden") rafId = requestAnimationFrame(tick);
		else runFrame();
		return () => {
			syncWordSweepRef.current = null;
			document.removeEventListener("visibilitychange", handleVis);
			unsubProgress();
			if (rafId) cancelAnimationFrame(rafId);
		};
	}, [
		lyricsOpen,
		lyricsData?.syncedLines,
		lyricsData?.matchedDuration,
		lyricsData?.wordTimeline,
		wordMetaPerLine,
		duration,
		track.id,
		track.duration
	]);
	(0, import_react.useLayoutEffect)(() => {
		if (!lyricsOpen) return;
		syncWordSweepRef.current?.();
	}, [
		activeLyricIndex,
		isLyricGap,
		lyricsOpen,
		lyricsData
	]);
	const scrollToActiveLyric = (0, import_react.useCallback)((behavior) => {
		if (!lyricsOpen) return;
		const container = lyricsScrollRef.current;
		const targetEl = activeLyricIndex >= 0 ? lyricLineRefs.current[activeLyricIndex] : null;
		if (!container || !targetEl) return;
		if (behavior === "auto") {
			const cRect = container.getBoundingClientRect();
			const eRect = targetEl.getBoundingClientRect();
			if (cRect.height === 0) return;
			container.scrollTop = Math.max(0, container.scrollTop + (eRect.top - cRect.top) - container.clientHeight / 2 + eRect.height / 2);
			return;
		}
		if (Date.now() < userScrollingUntilRef.current) return;
		targetEl.scrollIntoView({
			behavior: "smooth",
			block: "center"
		});
	}, [activeLyricIndex, lyricsOpen]);
	const registerUserLyricScroll = (0, import_react.useCallback)(() => {
		userScrollingUntilRef.current = Date.now() + 3e3;
		if (relockTimerRef.current !== null) window.clearTimeout(relockTimerRef.current);
		relockTimerRef.current = window.setTimeout(() => {
			relockTimerRef.current = null;
			if (Date.now() >= userScrollingUntilRef.current) scrollToActiveLyric("smooth");
		}, 3050);
	}, [scrollToActiveLyric]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (relockTimerRef.current !== null) window.clearTimeout(relockTimerRef.current);
		};
	}, []);
	(0, import_react.useLayoutEffect)(() => {
		if (!lyricsOpen || lyricsLoading) return;
		if (activeLyricIndex < 0) return;
		if (!needsInstantJumpRef.current) return;
		const raf1 = requestAnimationFrame(() => {
			const raf2 = requestAnimationFrame(() => {
				scrollToActiveLyric("auto");
				needsInstantJumpRef.current = false;
			});
			return () => cancelAnimationFrame(raf2);
		});
		return () => cancelAnimationFrame(raf1);
	}, [
		lyricsOpen,
		lyricsLoading,
		lyricsData,
		activeLyricIndex,
		scrollToActiveLyric
	]);
	(0, import_react.useEffect)(() => {
		if (!lyricsOpen || lyricsLoading) return;
		if (activeLyricIndex < 0) return;
		if (needsInstantJumpRef.current) return;
		if (Date.now() < userScrollingUntilRef.current) return;
		scrollToActiveLyric("smooth");
	}, [
		activeLyricIndex,
		lyricsOpen,
		lyricsLoading,
		translationData,
		scrollToActiveLyric
	]);
	const handleMouseMove = (e) => {
		const rect = e.currentTarget.getBoundingClientRect();
		const x = e.clientX - rect.left - rect.width / 2;
		const y = e.clientY - rect.top - rect.height / 2;
		setTiltStyle({
			rotateX: -y / (rect.height / 2) * 8,
			rotateY: x / (rect.width / 2) * 8
		});
	};
	const handleMouseLeave = () => {
		setTiltStyle({
			rotateX: 0,
			rotateY: 0
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
		initial: { transform: "translate3d(0, 100%, 0)" },
		animate: { transform: "translate3d(0, 0, 0)" },
		exit: { transform: "translate3d(0, 100%, 0)" },
		transition: {
			duration: .3,
			ease: [
				.22,
				1,
				.36,
				1
			]
		},
		style: {
			willChange: "transform",
			backfaceVisibility: "hidden",
			WebkitBackfaceVisibility: "hidden"
		},
		className: "fixed inset-0 z-50 bg-[#121215]/95 flex flex-col overflow-y-auto touch-pan-y overscroll-y-contain",
		role: "dialog",
		"aria-label": "Pemutar Lagu Penuh",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AmbientMeshGlow, {
			glowColor,
			isPlaying,
			isLoading,
			variant: "fullscreen"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 w-full max-w-lg mx-auto flex-1 flex flex-col justify-between px-6 pt-8 pb-7 gap-3 min-h-[680px]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							"aria-label": "Tutup pemutar penuh",
							className: "min-w-[44px] min-h-[44px] rounded-full bg-[#18181D]/95 border border-white/12 flex items-center justify-center text-[#F4F4F5] hover:bg-white/16 transition-colors shadow-sm shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { size: 22 })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center min-w-0 px-1.5 flex-1 flex flex-col items-center justify-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-center gap-1.5 max-w-full",
								children: [deviceStatus.twsConnected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, {
									size: 13,
									className: "text-[#F4F4F5] shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium text-[#E4E4E7] truncate",
									children: deviceStatus.twsConnected ? `${deviceStatus.deviceLabel}${deviceStatus.eightDActive ? " · 8D Audio" : " · Siap 8D"}` : "Pemutar Soundway"
								})]
							}), sleepTimerLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onOpenSettings("sleep"),
								"aria-label": "Sleep Timer aktif, ketuk untuk mengatur",
								className: "mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-mono tabular-nums text-[#F4F4F5] hover:bg-white/18 transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, {
									size: 10,
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: sleepTimerLabel })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 shrink-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setLyricsOpen((prev) => !prev),
									"aria-label": lyricsOpen ? "Tutup lirik lagu" : "Tampilkan lirik lagu",
									"aria-pressed": lyricsOpen,
									className: `min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center transition-all shadow-sm active:scale-95 ${lyricsOpen ? "bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.3)]" : "bg-[#18181D]/95 border-white/12 text-[#F4F4F5] hover:bg-white/16"}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicVocal, { size: 18 })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onSaveToPlaylist(track),
									"aria-label": "Simpan lagu ke playlist",
									className: "min-w-[44px] min-h-[44px] rounded-full bg-[#18181D]/95 border border-white/12 flex items-center justify-center text-[#F4F4F5] hover:bg-white/16 transition-colors shadow-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { size: 19 })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onOpenSettings("settings"),
									"aria-label": "Pengaturan pemutar dan timer tidur",
									className: "min-w-[44px] min-h-[44px] rounded-full bg-[#18181D]/95 border border-white/12 flex items-center justify-center text-[#F4F4F5] hover:bg-white/16 transition-colors shadow-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { size: 18 })
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "shrink-0 relative w-full h-[356px] sm:h-[398px] flex items-center justify-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						"data-lyrics-panel": lyricsOpen ? "open" : "closed",
						"aria-hidden": !lyricsOpen,
						style: {
							opacity: lyricsOpen ? 1 : 0,
							visibility: lyricsOpen ? "visible" : "hidden",
							pointerEvents: lyricsOpen ? "auto" : "none"
						},
						className: "absolute inset-0 w-full h-full rounded-3xl bg-[#121215]/95 ring-1 ring-white/[0.06] shadow-xl flex flex-col overflow-hidden transition-[opacity,visibility] duration-200 ease-out",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3 px-4 sm:px-5 py-2.5 border-b border-white/10 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-semibold tracking-wide text-white/95 truncate",
								children: "Lirik Lagu"
							}), !lyricsLoading && lyricSourceLines.length > 0 && !isIndonesianLyricsOrTrack(lyricSourceLines, track.title, track.artist, translationData?.sourceLang) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setTranslateIdEnabled((prev) => !prev),
								"aria-pressed": translateIdEnabled,
								"aria-label": "Aktifkan atau matikan terjemahan lirik Bahasa Indonesia",
								className: `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium transition-all shrink-0 active:scale-95 h-7 ${translateIdEnabled ? "bg-white text-black shadow-sm" : "bg-white/10 text-white/85 hover:bg-white/18 border border-white/12"}`,
								children: [translationLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
									size: 12,
									className: "animate-spin"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Languages, { size: 12 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "whitespace-nowrap",
									children: "Terjemahan ID"
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							ref: lyricsScrollRef,
							onWheel: registerUserLyricScroll,
							onTouchStart: registerUserLyricScroll,
							onTouchMove: registerUserLyricScroll,
							style: {
								maskImage: "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)",
								WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)"
							},
							className: "relative flex-1 overflow-y-auto px-5 py-5 no-scrollbar",
							children: lyricsLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "h-full flex flex-col items-center justify-center gap-2.5 text-white/70",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
									size: 24,
									className: "animate-spin text-white"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium",
									children: "Memuat lirik lagu..."
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, {
								mode: "wait",
								initial: false,
								children: lyricsData && lyricsData.syncedLines.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
									initial: {
										opacity: 0,
										y: 8
									},
									animate: {
										opacity: 1,
										y: 0
									},
									exit: {
										opacity: 0,
										y: -8
									},
									transition: {
										duration: .45,
										ease: [
											.22,
											1,
											.36,
											1
										]
									},
									className: "space-y-3.5 py-14",
									children: lyricsData.syncedLines.map((line, idx) => {
										const isLineActive = idx === activeLyricIndex;
										const isSingingLine = isLineActive && !isLyricGap;
										if (!lineWordSpanRefs.current[idx]) lineWordSpanRefs.current[idx] = [];
										const trText = translateIdEnabled && translationData?.sourceLang !== "id" && translationData?.lines[idx] ? translationData.lines[idx] : "";
										const meta = wordMetaPerLine[idx];
										let wordSlotCounter = 0;
										const activeSizeCls = lyricsTextSize === "small" ? "text-base sm:text-lg" : lyricsTextSize === "large" ? "text-2xl sm:text-[26px]" : "text-xl sm:text-[22px]";
										const inactiveSizeCls = lyricsTextSize === "small" ? "text-sm sm:text-base" : lyricsTextSize === "large" ? "text-lg sm:text-xl" : "text-base sm:text-lg";
										const trSizeCls = lyricsTextSize === "small" ? "text-xs" : lyricsTextSize === "large" ? "text-[15px]" : "text-sm";
										const distance = activeLyricIndex >= 0 ? Math.abs(idx - activeLyricIndex) : 99;
										const dofCls = isSingingLine ? `${activeSizeCls} font-bold text-white scale-[1.03] opacity-100 leading-snug` : isLineActive && isLyricGap ? `${inactiveSizeCls} font-semibold text-white/45 scale-[0.98] leading-snug` : distance === 1 ? `${inactiveSizeCls} font-medium text-white/42 scale-[0.985] hover:text-white/85` : distance === 2 ? `${inactiveSizeCls} font-medium text-white/24 scale-[0.97] hover:text-white/85` : `${inactiveSizeCls} font-medium text-white/14 scale-[0.96] hover:text-white/85`;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											ref: (el) => {
												lyricLineRefs.current[idx] = el;
												if (el && isLineActive && needsInstantJumpRef.current) requestAnimationFrame(() => {
													if (needsInstantJumpRef.current) {
														scrollToActiveLyric("auto");
														needsInstantJumpRef.current = false;
													}
												});
											},
											type: "button",
											onClick: () => {
												userScrollingUntilRef.current = 0;
												vocalOnsetLockedRef.current = idx > 0;
												onSeek(Math.max(0, line.time));
											},
											style: { transition: "all 300ms ease-out" },
											className: `block w-full text-left transition-all duration-300 ease-out origin-left cursor-pointer active:scale-[0.98] ${dofCls}`,
											children: [meta && meta.words.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `block leading-snug transition-opacity duration-300 ease-out ${isLineActive && isLyricGap ? "opacity-45" : "opacity-100"}`,
												children: meta.tokens.map((tok, tIdx) => {
													if (tok.trim().length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tok }, tIdx);
													const wIdx = wordSlotCounter++;
													return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														ref: (el) => {
															if (!lineWordSpanRefs.current[idx]) lineWordSpanRefs.current[idx] = [];
															lineWordSpanRefs.current[idx][wIdx] = el;
														},
														className: "inline-block",
														style: {
															["--p"]: "0%",
															["--word-rest"]: isLineActive && isLyricGap ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.34)",
															transition: "filter 300ms ease-out",
															backgroundImage: "linear-gradient(90deg, #ffffff calc(var(--p, 0%) * 1.12 - 12%), var(--word-rest, rgba(255,255,255,0.34)) calc(var(--p, 0%) * 1.12))",
															WebkitBackgroundClip: "text",
															backgroundClip: "text",
															color: "transparent",
															WebkitTextFillColor: "transparent"
														},
														children: tok
													}, tIdx);
												})
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												ref: (el) => {
													lineWholeSpanRefs.current[idx] = el;
												},
												className: "block leading-snug transition-colors duration-300",
												children: line.text
											}), trText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `block ${trSizeCls} text-white/60 italic mt-0.5 leading-snug font-normal`,
												children: trText
											})]
										}, `${line.time}_${idx}`);
									})
								}, track.id) : plainLinesArray.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
									initial: {
										opacity: 0,
										y: 8
									},
									animate: {
										opacity: 1,
										y: 0
									},
									exit: {
										opacity: 0,
										y: -8
									},
									transition: {
										duration: .45,
										ease: [
											.22,
											1,
											.36,
											1
										]
									},
									className: "space-y-3.5 py-6",
									children: plainLinesArray.map((lineText, idx) => {
										const cleanLine = lineText.trim();
										if (!cleanLine) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-2" }, idx);
										const trText = translateIdEnabled && translationData?.sourceLang !== "id" && translationData?.lines[idx] ? translationData.lines[idx] : "";
										const plainSizeCls = lyricsTextSize === "small" ? "text-sm" : lyricsTextSize === "large" ? "text-lg" : "text-base";
										const trSizeCls = lyricsTextSize === "small" ? "text-xs" : lyricsTextSize === "large" ? "text-[15px]" : "text-sm";
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-left",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: `${plainSizeCls} leading-relaxed text-white/88 font-normal`,
												children: cleanLine
											}), trText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: `${trSizeCls} text-white/60 italic mt-0.5 leading-snug`,
												children: trText
											})]
										}, idx);
									})
								}, `${track.id}_plain`) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
									initial: { opacity: 0 },
									animate: { opacity: 1 },
									exit: { opacity: 0 },
									transition: {
										duration: .45,
										ease: [
											.22,
											1,
											.36,
											1
										]
									},
									className: "h-full flex flex-col items-center justify-center text-center px-4 gap-2.5 text-white/55",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicVocal, {
											size: 26,
											className: "opacity-45"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium text-white/75",
											children: lyricsData?.instrumental ? "Track instrumental tanpa lirik" : "Lirik belum tersedia untuk lagu ini"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-white/45",
											children: "Ketuk ikon mikrofon di atas untuk kembali ke sampul album"
										})
									]
								}, `${track.id}_empty`)
							})
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						"aria-hidden": lyricsOpen,
						style: {
							opacity: lyricsOpen ? 0 : 1,
							visibility: lyricsOpen ? "hidden" : "visible",
							pointerEvents: lyricsOpen ? "none" : "auto"
						},
						className: "w-full h-full space-y-2 flex flex-col items-center justify-center transition-[opacity,visibility] duration-200 ease-out",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							onMouseMove: handleMouseMove,
							onMouseLeave: handleMouseLeave,
							className: "relative w-full max-w-[244px] sm:max-w-[288px] aspect-square rounded-3xl overflow-hidden ring-1 ring-white/20 transition-transform duration-200 cursor-pointer perspective-1000",
							style: {
								transform: `perspective(800px) rotateX(${tiltStyle.rotateX}deg) rotateY(${tiltStyle.rotateY}deg) scale(${coverScale})`,
								boxShadow: `0 18px 40px -12px ${glowColor}55`
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, {
								mode: "popLayout",
								custom: transitionDirection,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
									custom: transitionDirection,
									variants: COVER_SLIDE_VARIANTS,
									initial: "enter",
									animate: "center",
									exit: "exit",
									transition: {
										x: {
											duration: .45,
											ease: [
												.22,
												1,
												.36,
												1
											]
										},
										scale: {
											duration: .45,
											ease: [
												.22,
												1,
												.36,
												1
											]
										},
										opacity: {
											duration: .45,
											ease: [
												.22,
												1,
												.36,
												1
											]
										}
									},
									className: "w-full h-full",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackArtwork, {
										src: track.artworkUrl,
										alt: track.title,
										className: "w-full h-full object-cover",
										iconSize: 52
									})
								}, track.id)
							}), isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								"aria-hidden": "true",
								className: "pointer-events-none absolute inset-0 overflow-hidden bg-black/15",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "animate-shimmer absolute inset-y-0 left-0 w-[68%]",
									style: { background: "linear-gradient(110deg, transparent 15%, rgba(255,255,255,0.16) 45%, rgba(255,255,255,0.34) 50%, rgba(255,255,255,0.16) 55%, transparent 85%)" }
								})
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SmoothLiquidAuroraWave, {
							trackId: track.id,
							isPlaying,
							isLoading,
							paused: lyricsOpen || !isPlaying && !isLoading,
							effect,
							glowColor,
							onBassBeat: setCoverScale
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl sm:text-2xl font-bold text-[#F4F4F5] truncate",
								children: track.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-[#A1A1AA] truncate mt-0.5",
								children: track.artist
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 shrink-0",
							children: [deviceStatus.twsConnected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onToggleEightD,
								"aria-pressed": deviceStatus.eightDActive,
								"aria-label": deviceStatus.eightDActive ? "Matikan 8D Audio" : "Nyalakan 8D Audio",
								className: `min-h-[40px] px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold border transition-all active:scale-95 ${deviceStatus.eightDActive ? "bg-white text-black border-white shadow-[0_0_18px_rgba(255,255,255,0.3)]" : "bg-white/10 text-[#F4F4F5] border-white/15 hover:bg-white/16"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, {
									size: 14,
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "whitespace-nowrap",
									children: "8D Audio"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onToggleLike(track),
								"aria-label": isLiked ? "Hapus dari Lagu Disukai" : "Sukai lagu ini",
								className: `min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-all active:scale-[0.96] shadow-sm ${isLiked ? "text-rose-400 bg-rose-500/20 border border-rose-500/30" : "text-[#A1A1AA] bg-white/8 border border-white/10 hover:text-[#F4F4F5]"}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
									size: 20,
									fill: isLiked ? "currentColor" : "none"
								})
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FullPlayerScrubber, {
						trackId: track.id,
						fallbackDuration: safeDuration,
						initialCurrentTime: currentTime,
						onSeek
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-5 items-center justify-items-center max-w-[330px] w-full mx-auto shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onCycleRepeat,
							"aria-label": repeatMode === "one" ? "Mode Repeat One aktif, ketuk untuk matikan" : repeatMode === "all" ? "Mode Repeat All aktif, ketuk untuk Repeat One" : "Mode Repeat mati, ketuk untuk Repeat All",
							className: `relative min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-all active:scale-95 ${repeatMode === "off" ? "text-[#71717A] hover:text-[#F4F4F5] hover:bg-white/10" : "text-[#F4F4F5] bg-white/12 border border-white/18 shadow-sm"}`,
							children: [repeatMode === "one" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Repeat1, { size: 20 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Repeat, { size: 20 }), repeatMode === "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute -bottom-0.5 w-1.5 h-1.5 rounded-full bg-[#F4F4F5]",
								"aria-hidden": "true"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onPrev,
							"aria-label": "Lagu sebelumnya",
							className: "min-w-[48px] min-h-[48px] rounded-full flex items-center justify-center text-[#F4F4F5] hover:bg-white/10 active:scale-95 transition-all",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipBack, { size: 26 })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-center justify-center",
							children: [isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "sonar-ring-1 pointer-events-none absolute w-18 h-18 rounded-full border-2",
								style: {
									borderColor: glowColor,
									boxShadow: `0 0 22px ${glowColor}88`
								}
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "sonar-ring-2 pointer-events-none absolute w-18 h-18 rounded-full border",
								style: {
									borderColor: "rgba(255,255,255,0.65)",
									boxShadow: `0 0 16px ${glowColor}66`
								}
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onTogglePlay,
								"aria-label": isLoading ? "Menyiapkan audio" : isPlaying ? "Jeda lagu" : "Putar lagu",
								className: "relative z-10 w-18 h-18 rounded-full bg-[#F4F4F5] text-[#0A0A0C] flex items-center justify-center hover:bg-white active:scale-95 transition-all",
								style: { boxShadow: `0 0 38px ${glowColor}70, 0 10px 30px rgba(0, 0, 0, 0.55)` },
								children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center justify-center gap-1.5",
									"aria-hidden": "true",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1.5 h-1.5 rounded-full bg-[#0A0A0C] micro-wave-dot",
											style: { animationDelay: "0ms" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1.5 h-1.5 rounded-full bg-[#0A0A0C] micro-wave-dot",
											style: { animationDelay: "150ms" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-1.5 h-1.5 rounded-full bg-[#0A0A0C] micro-wave-dot",
											style: { animationDelay: "300ms" }
										})
									]
								}) : isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { size: 28 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
									size: 28,
									className: "ml-1"
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onNext,
							"aria-label": "Lagu berikutnya",
							className: "min-w-[48px] min-h-[48px] rounded-full flex items-center justify-center text-[#F4F4F5] hover:bg-white/10 active:scale-95 transition-all",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipForward, { size: 26 })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onOpenSettings("sleep"),
							"aria-label": sleepTimerLabel ? `Timer tidur aktif (${sleepTimerLabel})` : "Buka timer tidur",
							className: `min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-all active:scale-95 ${sleepTimerLabel ? "text-[#F4F4F5] bg-white/12 border border-white/18 shadow-sm" : "text-[#71717A] hover:text-[#F4F4F5] hover:bg-white/10"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, { size: 19 })
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onToggleAutoDjMix,
						"aria-pressed": autoDjMixActive,
						className: `min-h-[42px] px-3 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${autoDjMixActive ? "bg-[#F4F4F5] text-[#0A0A0C] border-white shadow-[0_0_20px_rgba(255,255,255,0.22)]" : "bg-white/[0.04] text-[#E4E4E7] border-white/10 hover:bg-white/[0.09]"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disc3, {
							size: 14,
							className: autoDjMixActive && isPlaying ? "animate-spin" : "",
							style: autoDjMixActive && isPlaying ? { animationDuration: "4s" } : void 0,
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "whitespace-nowrap",
							children: autoDjMixActive ? "Mix Lagu · Aktif" : "Mix Lagu"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SmartHookButton, {
						smartHookActive,
						initialRemainingSec: smartHookRemainingSec,
						onToggleSmartHook
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2 shrink-0 pb-2",
					role: "group",
					"aria-label": "Pilihan efek suara",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-1.5 bg-white/[0.04] border border-white/10 rounded-2xl p-1.5",
						children: EFFECT_CARDS.map((card) => {
							const active = effect === card.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onSelectEffect(card.id),
								className: `h-11 rounded-xl px-3 flex items-center justify-center text-xs sm:text-[13px] tracking-tight transition-all duration-200 active:scale-[0.98] ${active ? "bg-white text-black font-semibold shadow-sm" : "text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.04] font-medium"}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "whitespace-nowrap",
									children: card.label
								})
							}, card.id);
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-[11px] text-[#A1A1AA] tracking-tight",
						children: EFFECT_CARDS.find((p) => p.id === effect)?.caption
					})]
				})
			]
		})]
	});
});
// src/components/StudioSplashScreen.tsx
var SPLASH_SEEN_SESSION_KEY = "soundway_splash_seen_v1";
var STUDIO_EASE = [
	.22,
	1,
	.36,
	1
];
function shouldShowStudioSplashThisSession() {
	try {
		if (typeof sessionStorage === "undefined") return false;
		return sessionStorage.getItem(SPLASH_SEEN_SESSION_KEY) !== "1";
	} catch {
		return false;
	}
}
function markStudioSplashSeenThisSession() {
	try {
		if (typeof sessionStorage !== "undefined") sessionStorage.setItem(SPLASH_SEEN_SESSION_KEY, "1");
	} catch {}
}
function StudioSplashScreen({ onComplete }) {
	const prefersReducedMotion = useReducedMotion();
	const [isExiting, setIsExiting] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		markStudioSplashSeenThisSession();
		if (prefersReducedMotion) {
			const exitTimer = window.setTimeout(() => setIsExiting(true), 120);
			const doneTimer = window.setTimeout(() => onComplete(), 240);
			return () => {
				window.clearTimeout(exitTimer);
				window.clearTimeout(doneTimer);
			};
		}
		const exitTimer = window.setTimeout(() => setIsExiting(true), 190);
		const doneTimer = window.setTimeout(() => onComplete(), 350);
		return () => {
			window.clearTimeout(exitTimer);
			window.clearTimeout(doneTimer);
		};
	}, [onComplete, prefersReducedMotion]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
		"aria-label": "Soundway Studio Splash",
		role: "presentation",
		initial: { opacity: 1 },
		animate: { opacity: isExiting ? 0 : 1 },
		exit: { opacity: 0 },
		transition: {
			duration: .2,
			ease: STUDIO_EASE
		},
		className: `fixed inset-0 z-[100] bg-[#0A0A0C] flex items-center justify-center overflow-hidden select-none will-change-[opacity] ${isExiting ? "pointer-events-none" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
			"aria-hidden": "true",
			initial: {
				opacity: .2,
				scale: .78
			},
			animate: {
				opacity: isExiting ? 0 : .88,
				scale: isExiting ? 1.24 : 1.04
			},
			transition: {
				duration: 1.15,
				ease: STUDIO_EASE
			},
			className: "absolute w-[30rem] h-[30rem] max-w-[90vw] max-h-[90vw] rounded-full will-change-transform",
			style: { background: "radial-gradient(circle, rgba(244,244,245,0.11) 0%, rgba(161,161,170,0.04) 40%, rgba(10,10,12,0) 70%)" }
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex flex-col items-center justify-center px-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex items-center justify-center w-36 h-36",
				children: [!prefersReducedMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
					"aria-hidden": "true",
					initial: {
						opacity: 0,
						scale: .72
					},
					animate: {
						opacity: isExiting ? 0 : [
							0,
							.42,
							0
						],
						scale: [.76, 1.55]
					},
					transition: {
						duration: 1.18,
						delay: .12,
						ease: STUDIO_EASE
					},
					className: "absolute w-24 h-24 rounded-[32px] border border-[#F4F4F5]/20 will-change-transform"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
					"aria-hidden": "true",
					initial: {
						opacity: 0,
						scale: .78
					},
					animate: {
						opacity: isExiting ? 0 : [
							0,
							.28,
							0
						],
						scale: [.84, 1.82]
					},
					transition: {
						duration: 1.26,
						delay: .28,
						ease: STUDIO_EASE
					},
					className: "absolute w-24 h-24 rounded-[34px] border border-[#A1A1AA]/20 will-change-transform"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
					initial: prefersReducedMotion ? {
						opacity: 1,
						scale: 1
					} : {
						opacity: 0,
						scale: .76
					},
					animate: isExiting ? {
						opacity: 0,
						scale: 1.03
					} : {
						opacity: 1,
						scale: 1
					},
					transition: prefersReducedMotion || isExiting ? {
						duration: .32,
						ease: STUDIO_EASE
					} : {
						type: "spring",
						stiffness: 250,
						damping: 22,
						mass: .9
					},
					className: "relative z-10 w-24 h-24 rounded-[26px] overflow-hidden border border-white/[0.08] bg-[#0A0A0C] shadow-md will-change-transform",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "/logo.png",
						alt: "Soundway",
						loading: "eager",
						decoding: "async",
						referrerPolicy: "no-referrer",
						className: "w-full h-full object-cover"
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
				initial: prefersReducedMotion ? {
					opacity: 1,
					y: 0
				} : {
					opacity: 0,
					y: 12
				},
				animate: isExiting ? {
					opacity: 0,
					y: -4
				} : {
					opacity: 1,
					y: 0
				},
				transition: {
					duration: isExiting ? .28 : .56,
					delay: prefersReducedMotion || isExiting ? 0 : .22,
					ease: STUDIO_EASE
				},
				className: "mt-4 text-center will-change-transform",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-display text-[26px] sm:text-3xl font-semibold tracking-[-0.025em] text-[#F4F4F5] whitespace-nowrap",
					children: "Soundway"
				})
			})]
		})]
	});
}
// src/services/appUpdateService.ts
var SoundwayUpdater = registerPlugin("SoundwayUpdater");
async function getInstalledAppVersion() {
	if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android") try {
		const info = await SoundwayUpdater.getInstalledVersion();
		if (info?.versionName && info.versionName.trim()) return normalizeVersionString(info.versionName);
	} catch {}
	return APP_VERSION;
}
var GITHUB_RELEASES_LATEST_URL = "https://api.github.com/repos/FAIB-Creat/Sounway/releases/latest";
function normalizeVersionString(rawVersion) {
	return rawVersion.trim().replace(/^v/i, "");
}
function parseSemVerCore(rawVersion) {
	const [corePart, prePart = ""] = normalizeVersionString(rawVersion).split("-", 2);
	const parts = corePart.split(".").map((segment) => {
		const match = segment.match(/^\d+/);
		return match ? Number(match[0]) : 0;
	});
	return {
		nums: [
			parts[0] || 0,
			parts[1] || 0,
			parts[2] || 0
		],
		prerelease: prePart.trim()
	};
}
function compareSemVer(versionA, versionB) {
	const a = parseSemVerCore(versionA);
	const b = parseSemVerCore(versionB);
	for (let i = 0; i < 3; i++) {
		if (a.nums[i] > b.nums[i]) return 1;
		if (a.nums[i] < b.nums[i]) return -1;
	}
	if (!a.prerelease && b.prerelease) return 1;
	if (a.prerelease && !b.prerelease) return -1;
	if (a.prerelease && b.prerelease) return a.prerelease.localeCompare(b.prerelease, void 0, { numeric: true });
	return 0;
}
function isNewerVersion(remoteTag, currentVersion = APP_VERSION) {
	const cleanRemote = normalizeVersionString(remoteTag);
	const cleanCurrent = normalizeVersionString(currentVersion);
	if (!cleanRemote || !cleanCurrent) return false;
	return compareSemVer(cleanRemote, cleanCurrent) > 0;
}
function findApkDownloadAsset(assets) {
	if (!Array.isArray(assets)) return null;
	const apk = assets.find((a) => typeof a?.name === "string" && a.name.toLowerCase().endsWith(".apk") && typeof a.browser_download_url === "string" && a.browser_download_url.startsWith("https://"));
	if (!apk || !apk.name || !apk.browser_download_url) return null;
	return {
		name: apk.name.trim(),
		url: apk.browser_download_url,
		size: typeof apk.size === "number" && Number.isFinite(apk.size) ? apk.size : 0
	};
}
function parseReleaseNotesLines(body) {
	if (!body || typeof body !== "string") return [];
	return body.split(/\r?\n/).map((line) => line.trim().replace(/^#{1,6}\s+/, "").replace(/^[-*•]\s+/, "").replace(/^\d+\.\s+/, "").replace(/\*\*(.*?)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1").trim()).filter((line) => line.length > 0 && !/^[-*_]{3,}$/.test(line)).slice(0, 12);
}
async function checkAppUpdate(options) {
	const currentVersion = options?.currentVersion || await getInstalledAppVersion();
	const fetchFn = options?.fetchImpl || fetch;
	const controller = new AbortController();
	const timer = typeof setTimeout === "function" ? setTimeout(() => controller.abort(), 6e3) : null;
	const onExternalAbort = () => controller.abort();
	options?.signal?.addEventListener("abort", onExternalAbort, { once: true });
	try {
		const res = await fetchFn(GITHUB_RELEASES_LATEST_URL, {
			headers: { Accept: "application/vnd.github+json" },
			signal: controller.signal
		});
		if (!res.ok) return {
			status: "error",
			currentVersion
		};
		const data = await res.json();
		if (!data || typeof data.tag_name !== "string" || !data.tag_name.trim() || data.draft) return {
			status: "up_to_date",
			currentVersion
		};
		const tagName = data.tag_name.trim();
		const version = normalizeVersionString(tagName);
		const apkAsset = findApkDownloadAsset(data.assets);
		const body = typeof data.body === "string" ? data.body.trim() : "";
		const release = {
			tagName: tagName.startsWith("v") || tagName.startsWith("V") ? tagName : `v${version}`,
			version,
			title: (data.name || `Soundway v${version}`).trim(),
			body,
			notes: parseReleaseNotesLines(body),
			htmlUrl: typeof data.html_url === "string" && data.html_url.startsWith("https://") ? data.html_url : "https://github.com/FAIB-Creat/Sounway/releases/latest",
			publishedAt: typeof data.published_at === "string" ? data.published_at : void 0,
			apkAsset
		};
		if (isNewerVersion(tagName, currentVersion)) return {
			status: "update_available",
			currentVersion,
			release
		};
		return {
			status: "up_to_date",
			currentVersion,
			release
		};
	} catch {
		return {
			status: "error",
			currentVersion
		};
	} finally {
		if (timer !== null) clearTimeout(timer);
		options?.signal?.removeEventListener("abort", onExternalAbort);
	}
}
function isAndroidDeviceRuntime() {
	if (typeof navigator === "undefined") return false;
	return /android/i.test(navigator.userAgent || "");
}
function triggerAnchorDownload(href, fileName) {
	if (typeof document === "undefined") return;
	const link = document.createElement("a");
	link.href = href;
	if (fileName) link.download = fileName;
	link.rel = "noopener noreferrer";
	link.style.display = "none";
	document.body.appendChild(link);
	link.click();
	window.setTimeout(() => {
		try {
			document.body.removeChild(link);
		} catch {}
	}, 400);
}
async function downloadAndInstallReleaseApk(params) {
	const { release, onProgress, signal } = params;
	const targetUrl = release.apkAsset?.url || release.htmlUrl;
	const apkName = release.apkAsset?.name || `Soundway-v${release.version}.apk`;
	onProgress(4);
	if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android" && release.apkAsset?.url) {
		let progressHandle = null;
		try {
			progressHandle = await SoundwayUpdater.addListener("downloadProgress", (payload) => {
				if (signal?.aborted) return;
				const pct = typeof payload?.percent === "number" ? payload.percent : 0;
				onProgress(Math.max(0, Math.min(100, Math.round(pct))));
			});
			await SoundwayUpdater.downloadAndInstallApk({
				url: release.apkAsset.url,
				fileName: apkName
			});
			if (!signal?.aborted) onProgress(100);
			return { mode: "native_android_installer" };
		} catch (err) {
			if (signal?.aborted) throw err;
		} finally {
			if (progressHandle) await progressHandle.remove().catch(() => {});
		}
	}
	if (release.apkAsset?.url && !isAndroidDeviceRuntime()) try {
		const response = await fetch(release.apkAsset.url, { signal });
		if (response.ok && response.body) {
			const totalHeader = Number(response.headers.get("content-length") || "0");
			const totalBytes = totalHeader > 0 ? totalHeader : release.apkAsset.size || 0;
			const reader = response.body.getReader();
			const chunks = [];
			let received = 0;
			while (true) {
				const { done, value } = await reader.read();
				if (done) break;
				if (value) {
					chunks.push(new Uint8Array(value));
					received += value.byteLength;
					if (totalBytes > 0) onProgress(Math.min(99, Math.max(6, Math.round(received / totalBytes * 100))));
					else onProgress(Math.min(92, Math.max(12, Math.round(12 + received / 18e4))));
				}
			}
			const blob = new Blob(chunks, { type: "application/vnd.android.package-archive" });
			const blobUrl = URL.createObjectURL(blob);
			onProgress(100);
			triggerAnchorDownload(blobUrl, apkName);
			window.setTimeout(() => URL.revokeObjectURL(blobUrl), 6e4);
			return { mode: "apk_blob" };
		}
	} catch (err) {
		if (signal?.aborted) throw err;
	}
	for (const step of [
		22,
		48,
		74,
		92,
		100
	]) {
		if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
		await new Promise((resolve) => window.setTimeout(resolve, 140));
		onProgress(step);
	}
	if (isAndroidDeviceRuntime() && release.apkAsset?.url) triggerAnchorDownload(release.apkAsset.url, apkName);
	else triggerAnchorDownload(targetUrl, release.apkAsset ? apkName : void 0);
	return { mode: "direct_link" };
}
// \0vite/preload-helper.js
var scriptRel = "modulepreload";
var assetsURL = function(dep) {
	return "/" + dep;
};
var seen = {};
var failedCssLinks = {};
var isCssPreloadUrl = function isCssPreloadUrl(url) {
	return url.pathname.endsWith(".css");
};
var preloadOnce = function preloadOnce(seen, href, preload) {
	if (href in seen) return seen[href];
	const promise = preload();
	if (!promise) {
		seen[href] = void 0;
		return;
	}
	const preloadPromise = promise.then(() => {
		seen[href] = void 0;
	}, (err) => {
		delete seen[href];
		throw err;
	});
	seen[href] = preloadPromise;
	return preloadPromise;
};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		let preloadedHrefs;
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises) {
			return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
				status: "fulfilled",
				value
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		function importMetaResolve(specifier) {
			if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
			return new URL(
				specifier,
				/** #__KEEP__ */
				import.meta.url
			);
		}
		promise = allSettled(deps.map((depString) => {
			depString = assetsURL(depString, importerUrl);
			const dep = importMetaResolve(depString);
			const isCss = isCssPreloadUrl(dep);
			return preloadOnce(seen, dep.href, () => {
				if (preloadedHrefs === void 0) {
					preloadedHrefs = {
						all: /* @__PURE__ */ new Set(),
						styles: /* @__PURE__ */ new Set()
					};
					const links = document.getElementsByTagName("link");
					for (let i = links.length - 1; i >= 0; i--) {
						const link = links[i];
						preloadedHrefs.all.add(link.href);
						if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
					}
				}
				const preloadedHrefSet = isCss ? preloadedHrefs.styles : preloadedHrefs.all;
				const failedCssLink = isCss ? failedCssLinks[dep.href] : void 0;
				if (!failedCssLink && preloadedHrefSet.has(dep.href)) return;
				const link = document.createElement("link");
				link.rel = isCss ? "stylesheet" : scriptRel;
				if (!isCss) link.as = "script";
				link.crossOrigin = "";
				link.href = dep.href;
				if (cspNonce) link.setAttribute("nonce", cspNonce);
				if (failedCssLink) delete failedCssLinks[dep.href];
				if (failedCssLink?.isConnected) failedCssLink.replaceWith(link);
				else document.head.appendChild(link);
				if (isCss) return new Promise((res, rej) => {
					const handleSettle = (e) => {
						link.removeEventListener("load", handleSettle);
						link.removeEventListener("error", handleSettle);
						if (e.type === "error") {
							failedCssLinks[dep.href] = link;
							rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`));
						} else res(e);
					};
					link.addEventListener("load", handleSettle);
					link.addEventListener("error", handleSettle);
				});
			});
		}).filter((p) => p !== void 0));
	}
	function handlePreloadError(err) {
		const e = new Event("vite:preloadError", { cancelable: true });
		e.payload = err;
		window.dispatchEvent(e);
		if (!e.defaultPrevented) throw err;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};
// src/App.tsx
var EffectsModal = (0, import_react.lazy)(() => __vitePreload(() => import("./EffectsModal-BH5YjxDM.js").then((m) => ({ default: m.EffectsModal })), __vite__mapDeps([0,1,2])));
var AddToPlaylistModal = (0, import_react.lazy)(() => __vitePreload(() => import("./AddToPlaylistModal-BRuwpTk6.js").then((m) => ({ default: m.AddToPlaylistModal })), __vite__mapDeps([3,2,1,4])));
var PlayerSettingsSheet = (0, import_react.lazy)(() => __vitePreload(() => import("./PlayerSettingsSheet-B_4lZLdJ.js").then((m) => ({ default: m.PlayerSettingsSheet })), __vite__mapDeps([5,2,1])));
var ReleaseUpdateSheet = (0, import_react.lazy)(() => __vitePreload(() => import("./ReleaseUpdateSheet-CwyL0m1o.js").then((m) => ({ default: m.ReleaseUpdateSheet })), __vite__mapDeps([6,2,1,4])));
var STORAGE_PLAYLISTS_KEY = "soundway_playlists_v1";
var STORAGE_HISTORY_KEY = "soundway_search_history_v1";
var STORAGE_LIKED_KEY = "soundway_liked_v1";
var STORAGE_TASTE_KEY = "soundway_user_taste";
var STORAGE_REPEAT_KEY = "soundway_repeat_mode_v1";
var STORAGE_LYRICS_SIZE_KEY = "soundway_lyrics_size_v1";
var STORAGE_VOLUME_KEY = "soundway_volume";
var DEFAULT_MASTER_VOLUME = .8;
var LEGACY_USER_KEY_MIGRATIONS = [
	["soundclub_playlists_v1", STORAGE_PLAYLISTS_KEY],
	["soundclub_search_history_v1", STORAGE_HISTORY_KEY],
	["soundclub_liked_v1", STORAGE_LIKED_KEY],
	["soundclub_user_taste_profile_v1", STORAGE_TASTE_KEY],
	["soundway_user_taste_profile_v1", STORAGE_TASTE_KEY],
	["soundclub_repeat_mode_v1", STORAGE_REPEAT_KEY],
	["soundclub_lyrics_size_v1", STORAGE_LYRICS_SIZE_KEY],
	["soundclub_lyrics_tr_enabled", "soundway_lyrics_tr_enabled"],
	["soundclub_lyrics_tr_v1", "soundway_lyrics_tr_v1"],
	["soundclub_8d_enabled", "soundway_8d_enabled"],
	["soundclub_master_volume", STORAGE_VOLUME_KEY],
	["soundway_master_volume", STORAGE_VOLUME_KEY],
	["soundclub_night_comfort", "soundway_night_comfort"],
	["soundclub_auto_skip", "soundway_auto_skip"]
];
function readWithLegacyFallback(newKey, legacyKey) {
	const current = localStorage.getItem(newKey);
	if (current !== null) return current;
	const legacy = localStorage.getItem(legacyKey);
	if (legacy !== null) {
		localStorage.setItem(newKey, legacy);
		return legacy;
	}
	return null;
}
function readStoredMasterVolume() {
	try {
		const raw = readWithLegacyFallback(STORAGE_VOLUME_KEY, "soundway_master_volume") ?? readWithLegacyFallback(STORAGE_VOLUME_KEY, "soundclub_master_volume");
		if (raw !== null) {
			const parsed = Number(raw);
			if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) return parsed;
		}
	} catch {}
	return DEFAULT_MASTER_VOLUME;
}
function readStoredRepeatMode() {
	try {
		const raw = readWithLegacyFallback(STORAGE_REPEAT_KEY, "soundclub_repeat_mode_v1");
		if (raw === "off" || raw === "all" || raw === "one") return raw;
	} catch {}
	return "off";
}
function readStoredLyricsSize() {
	try {
		const raw = readWithLegacyFallback(STORAGE_LYRICS_SIZE_KEY, "soundclub_lyrics_size_v1");
		if (raw === "small" || raw === "medium" || raw === "large") return raw;
	} catch {}
	return "medium";
}
function isLegacyOrBlockedTrack(track) {
	if (!track || typeof track !== "object") return true;
	const t = track;
	if (!t.id || !t.title) return true;
	if (t.source === "audius" || String(t.id).startsWith("audius_")) return true;
	if (t.source !== "local" && !isCleanQualityTrack(t)) return true;
	return false;
}
function readStoredPlaylists() {
	try {
		const raw = readWithLegacyFallback(STORAGE_PLAYLISTS_KEY, "soundclub_playlists_v1");
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.map((pl) => ({
			...pl,
			tracks: Array.isArray(pl.tracks) ? pl.tracks.filter((item) => !isLegacyOrBlockedTrack(item?.track)) : []
		}));
	} catch {
		return [];
	}
}
function readStoredHistory() {
	try {
		const raw = readWithLegacyFallback(STORAGE_HISTORY_KEY, "soundclub_search_history_v1");
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
function readStoredLiked() {
	try {
		const raw = readWithLegacyFallback(STORAGE_LIKED_KEY, "soundclub_liked_v1");
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed.filter((t) => !isLegacyOrBlockedTrack(t)) : [];
	} catch {
		return [];
	}
}
var HOME_VIRAL_CACHE_KEY = "soundway_home_tracks_cache_v1";
var HOME_VIRAL_CACHE_TTL_MS = 216e5;
function readFreshHomeViralCache() {
	try {
		const raw = localStorage.getItem(HOME_VIRAL_CACHE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (parsed && typeof parsed.timestamp === "number" && Date.now() - parsed.timestamp < HOME_VIRAL_CACHE_TTL_MS && Array.isArray(parsed.tracks) && parsed.tracks.length >= 6) return {
			tracks: parsed.tracks,
			expiresAt: parsed.timestamp + HOME_VIRAL_CACHE_TTL_MS
		};
	} catch {}
	return null;
}
function writeHomeViralCache(tracks) {
	if (tracks.length < 6) return;
	try {
		localStorage.setItem(HOME_VIRAL_CACHE_KEY, JSON.stringify({
			timestamp: Date.now(),
			tracks
		}));
	} catch {}
}
function App() {
	const [activeTab, setActiveTab] = (0, import_react.useState)("beranda");
	const [selectedMood, setSelectedMood] = (0, import_react.useState)("Viral TikTok");
	const [homeTracks, setHomeTracks] = (0, import_react.useState)(() => {
		return readFreshHomeViralCache()?.tracks || STARTER_TRACKS_BY_MOOD["Viral TikTok"] || [];
	});
	const [isHomeLoading, setIsHomeLoading] = (0, import_react.useState)(false);
	const [youtubeTrendingTracks, setYoutubeTrendingTracks] = (0, import_react.useState)(() => {
		return readFreshHomeViralCache()?.tracks || STARTER_TRACKS_BY_MOOD["Viral TikTok"] || [];
	});
	const [crossPlatformHitTracks, setCrossPlatformHitTracks] = (0, import_react.useState)([]);
	const [userTaste, setUserTaste] = (0, import_react.useState)(() => readUserTasteProfile());
	const userTasteRef = (0, import_react.useRef)(userTaste);
	(0, import_react.useEffect)(() => {
		userTasteRef.current = userTaste;
	}, [userTaste]);
	const [personalizedTracks, setPersonalizedTracks] = (0, import_react.useState)([]);
	const [isPersonalizedLoading, setIsPersonalizedLoading] = (0, import_react.useState)(false);
	const [selectedEra, setSelectedEra] = (0, import_react.useState)("terkini_2026");
	const [eraTracks, setEraTracks] = (0, import_react.useState)([]);
	const [isEraLoading, setIsEraLoading] = (0, import_react.useState)(false);
	const [queue, setQueue] = (0, import_react.useState)([]);
	const queueRef = (0, import_react.useRef)([]);
	const currentQueueIndexRef = (0, import_react.useRef)(0);
	const queueContextIdRef = (0, import_react.useRef)(0);
	const queueTopUpInFlightRef = (0, import_react.useRef)(false);
	const syncQueue = (0, import_react.useCallback)((nextQueue) => {
		queueRef.current = nextQueue;
		setQueue(nextQueue);
	}, []);
	const [currentTrack, setCurrentTrack] = (0, import_react.useState)(null);
	const currentTrackRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		currentTrackRef.current = currentTrack;
	}, [currentTrack]);
	const homeTracksRef = (0, import_react.useRef)(homeTracks);
	const viralTracksRef = (0, import_react.useRef)(youtubeTrendingTracks);
	const personalizedTracksRef = (0, import_react.useRef)(personalizedTracks);
	(0, import_react.useEffect)(() => {
		homeTracksRef.current = homeTracks;
	}, [homeTracks]);
	(0, import_react.useEffect)(() => {
		viralTracksRef.current = deduplicateTracks([...youtubeTrendingTracks, ...crossPlatformHitTracks]);
	}, [youtubeTrendingTracks, crossPlatformHitTracks]);
	(0, import_react.useEffect)(() => {
		personalizedTracksRef.current = personalizedTracks;
	}, [personalizedTracks]);
	const queueIsCustomPlaylistRef = (0, import_react.useRef)(false);
	const historyStackRef = (0, import_react.useRef)([]);
	const playedTrackIdsRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const playedNormalizedTitlesRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const playSessionRef = (0, import_react.useRef)({
		trackId: "",
		maxSec: 0,
		duration: 0,
		credited: false,
		penalized: false,
		ready: false
	});
	(0, import_react.useEffect)(() => {
		try {
			purgeStaleSearchCatalogCaches();
			for (const [legacyKey, nextKey] of LEGACY_USER_KEY_MIGRATIONS) if (localStorage.getItem(nextKey) === null) {
				const val = localStorage.getItem(legacyKey);
				if (val !== null) localStorage.setItem(nextKey, val);
			}
			const preservedUserKeys = /* @__PURE__ */ new Set([
				STORAGE_PLAYLISTS_KEY,
				STORAGE_HISTORY_KEY,
				STORAGE_LIKED_KEY,
				STORAGE_TASTE_KEY,
				STORAGE_REPEAT_KEY,
				STORAGE_LYRICS_SIZE_KEY,
				STORAGE_VOLUME_KEY,
				"soundway_lyrics_tr_enabled",
				"soundway_8d_enabled",
				"soundway_night_comfort",
				"soundway_auto_skip",
				CAPSULE_MODE_STORAGE_KEY,
				CAPSULE_CORNER_STORAGE_KEY,
				"soundway_overlay_prompt_dismissed_v1",
				VIRAL_DATA_VERSION_STORAGE_KEY,
				LATIN_CATALOG_VERSION_KEY,
				HOME_VIRAL_CACHE_KEY
			]);
			const keysToRemove = [];
			for (let i = 0; i < localStorage.length; i++) {
				const key = localStorage.key(i);
				if (key && (key.startsWith("soundclub_") || key.startsWith("soundway_") && !preservedUserKeys.has(key) && !key.startsWith("soundway_user_taste") && !key.startsWith("soundway_lyrics_"))) keysToRemove.push(key);
			}
			for (const k of keysToRemove) localStorage.removeItem(k);
			if (typeof sessionStorage !== "undefined") {
				const sessionKeysToRemove = [];
				for (let i = 0; i < sessionStorage.length; i++) {
					const key = sessionStorage.key(i);
					if (key && key !== "soundway_splash_seen_v1" && (key.startsWith("soundclub_") || key.startsWith("soundway_"))) sessionKeysToRemove.push(key);
				}
				for (const k of sessionKeysToRemove) sessionStorage.removeItem(k);
			}
		} catch {}
	}, []);
	const selectedMoodRef = (0, import_react.useRef)(selectedMood);
	(0, import_react.useEffect)(() => {
		selectedMoodRef.current = selectedMood;
	}, [selectedMood]);
	const applyMultiPlatformCharts = (0, import_react.useCallback)((multi) => {
		if (multi.crossPlatformHits.length > 0) setCrossPlatformHitTracks(multi.crossPlatformHits);
	}, []);
	(0, import_react.useEffect)(() => {
		let active = true;
		const refreshBerandaCharts = () => {
			fetchBackendViralTikTok().then((viralTracks) => {
				if (!active || viralTracks.length === 0) return;
				writeHomeViralCache(viralTracks);
				setYoutubeTrendingTracks(viralTracks);
				if (selectedMoodRef.current === "Viral TikTok") {
					setHomeTracks(viralTracks);
					if (!currentTrackRef.current) {
						currentQueueIndexRef.current = 0;
						syncQueue(viralTracks);
					}
					prefetchTracksInBackground(viralTracks.slice(0, 3));
				}
			}).catch(() => {}).finally(() => {
				if (active && selectedMoodRef.current === "Viral TikTok") setIsHomeLoading(false);
			});
			fetchMultiPlatformCharts().then((multi) => {
				if (active) applyMultiPlatformCharts(multi);
			}).catch(() => {});
		};
		const cachedHome = readFreshHomeViralCache();
		if (cachedHome) {
			if (!currentTrackRef.current && queueRef.current.length === 0) {
				currentQueueIndexRef.current = 0;
				syncQueue(cachedHome.tracks);
			}
			prefetchTracksInBackground(cachedHome.tracks.slice(0, 3));
		} else {
			const initialStarter = STARTER_TRACKS_BY_MOOD["Viral TikTok"] || [];
			if (initialStarter.length > 0) prefetchTracksInBackground(initialStarter.slice(0, 3));
			refreshBerandaCharts();
		}
		const handleVisibilityOrTimer = () => {
			if (document.visibilityState === "hidden") return;
			if (!readFreshHomeViralCache()) refreshBerandaCharts();
		};
		const intervalId = window.setInterval(() => {
			const fresh = readFreshHomeViralCache();
			const meta = getLastViralCacheMeta();
			if (!fresh && (!meta || Date.now() >= meta.expiresAt)) refreshBerandaCharts();
		}, 3e5);
		document.addEventListener("visibilitychange", handleVisibilityOrTimer);
		return () => {
			active = false;
			window.clearInterval(intervalId);
			document.removeEventListener("visibilitychange", handleVisibilityOrTimer);
		};
	}, [applyMultiPlatformCharts, syncQueue]);
	(0, import_react.useEffect)(() => {
		let active = true;
		if (selectedMood === "Viral TikTok") {
			const stableViral = readFreshHomeViralCache()?.tracks || youtubeTrendingTracks;
			if (stableViral.length >= 6) {
				setHomeTracks(stableViral);
				if (!currentTrackRef.current && queueRef.current.length === 0) {
					currentQueueIndexRef.current = 0;
					syncQueue(stableViral);
				}
				setIsHomeLoading(false);
				return () => {
					active = false;
				};
			}
		}
		const instantStarter = STARTER_TRACKS_BY_MOOD[selectedMood] || [];
		if (instantStarter.length > 0) {
			setHomeTracks(instantStarter);
			setIsHomeLoading(false);
		} else setIsHomeLoading(true);
		fetchLiveViralCharts(selectedMood).then((tracks) => {
			if (active && tracks.length > 0) {
				setHomeTracks(tracks);
				if (selectedMood === "Viral TikTok") {
					writeHomeViralCache(tracks);
					setYoutubeTrendingTracks(tracks);
				}
				if (!currentTrackRef.current) {
					currentQueueIndexRef.current = 0;
					syncQueue(tracks);
				}
				prefetchTracksInBackground(tracks.slice(0, 3));
			}
		}).catch(() => {}).finally(() => {
			if (active) setIsHomeLoading(false);
		});
		return () => {
			active = false;
		};
	}, [
		selectedMood,
		syncQueue,
		youtubeTrendingTracks
	]);
	const prefSummary = (0, import_react.useMemo)(() => getTopPreferencesSummary(userTaste), [userTaste]);
	const prefKey = `${prefSummary.topArtists.join(",")}::${prefSummary.topGenre}::${prefSummary.preferredRegion}`;
	(0, import_react.useEffect)(() => {
		let active = true;
		setIsPersonalizedLoading(true);
		const excludeIds = new Set(homeTracks.slice(0, 9).map((t) => t.id));
		fetchPersonalizedRecommendations(prefSummary.topArtists, prefSummary.topGenre, excludeIds, prefSummary.preferredRegion).then((tracks) => {
			if (active && tracks.length > 0) setPersonalizedTracks(tracks);
		}).catch(() => {}).finally(() => {
			if (active) setIsPersonalizedLoading(false);
		});
		return () => {
			active = false;
		};
	}, [prefKey]);
	const personalizedSubtitle = (0, import_react.useMemo)(() => {
		if (!prefSummary.hasHistory) return "Pilihan populer Indonesia & global untukmu";
		return `Berdasarkan ${prefSummary.topArtists.slice(0, 2).join(", ")} · ${prefSummary.topGenre}`;
	}, [prefSummary]);
	(0, import_react.useEffect)(() => {
		let active = true;
		setIsEraLoading(true);
		fetchExploreEraOrGenre(selectedEra).then((tracks) => {
			if (active && tracks.length > 0) {
				setEraTracks(tracks);
				prefetchTracksInBackground(tracks.slice(0, 3));
			}
		}).catch(() => {}).finally(() => {
			if (active) setIsEraLoading(false);
		});
		return () => {
			active = false;
		};
	}, [selectedEra]);
	const [fullPlayerOpen, setFullPlayerOpen] = (0, import_react.useState)(false);
	const [trackTransitionDir, setTrackTransitionDir] = (0, import_react.useState)(1);
	const masterVolumeRef = (0, import_react.useRef)(readStoredMasterVolume());
	const [masterVolume, setMasterVolume] = (0, import_react.useState)(() => masterVolumeRef.current);
	const [engineState, setEngineState] = (0, import_react.useState)({
		isPlaying: false,
		isLoading: false,
		currentTime: 0,
		duration: 0,
		effect: "original",
		deviceStatus: {
			twsConnected: false,
			deviceLabel: "Speaker Perangkat",
			eightDActive: false
		},
		usingFallbackSynth: false,
		masterVolume: masterVolumeRef.current,
		nightComfortActive: false,
		autoSkipIntroOutro: true,
		autoDjMixActive: false,
		smartHookActive: false,
		smartHookRemainingSec: null
	});
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [searchResults, setSearchResults] = (0, import_react.useState)([]);
	const [isSearching, setIsSearching] = (0, import_react.useState)(false);
	const [hasSearched, setHasSearched] = (0, import_react.useState)(false);
	const [searchHistory, setSearchHistory] = (0, import_react.useState)(readStoredHistory);
	const [playlists, setPlaylists] = (0, import_react.useState)(readStoredPlaylists);
	const [likedTracks, setLikedTracks] = (0, import_react.useState)(readStoredLiked);
	const likedTracksRef = (0, import_react.useRef)(likedTracks);
	(0, import_react.useEffect)(() => {
		likedTracksRef.current = likedTracks;
	}, [likedTracks]);
	const [showStudioSplash, setShowStudioSplash] = (0, import_react.useState)(() => shouldShowStudioSplashThisSession());
	const [trackToSave, setTrackToSave] = (0, import_react.useState)(null);
	const [effectsOpen, setEffectsOpen] = (0, import_react.useState)(false);
	const [playerSettingsOpen, setPlayerSettingsOpen] = (0, import_react.useState)(false);
	const [playerSettingsTab, setPlayerSettingsTab] = (0, import_react.useState)("settings");
	const [updateSheetOpen, setUpdateSheetOpen] = (0, import_react.useState)(false);
	const [updateSheetMode, setUpdateSheetMode] = (0, import_react.useState)("whats_new");
	const [availableRelease, setAvailableRelease] = (0, import_react.useState)(null);
	const [isCheckingUpdates, setIsCheckingUpdates] = (0, import_react.useState)(false);
	const [updateCheckStatus, setUpdateCheckStatus] = (0, import_react.useState)("idle");
	const deferredUpdateTagRef = (0, import_react.useRef)(null);
	const runAppUpdateCheck = (0, import_react.useCallback)(async (source, signal) => {
		if (source === "manual") {
			setIsCheckingUpdates(true);
			setUpdateCheckStatus("checking");
		}
		const res = await checkAppUpdate({ signal });
		if (signal?.aborted) return;
		if (res.status === "update_available" && res.release) {
			setAvailableRelease(res.release);
			setUpdateCheckStatus("update_available");
			if (source === "manual" || deferredUpdateTagRef.current !== res.release.tagName) {
				setUpdateSheetMode("update");
				setUpdateSheetOpen(true);
			}
		} else setUpdateCheckStatus(res.status === "error" ? "error" : "up_to_date");
		if (source === "manual") setIsCheckingUpdates(false);
	}, []);
	(0, import_react.useEffect)(() => {
		const controller = new AbortController();
		const timer = window.setTimeout(() => {
			runAppUpdateCheck("background", controller.signal);
		}, 2e3);
		return () => {
			window.clearTimeout(timer);
			controller.abort();
		};
	}, [runAppUpdateCheck]);
	const handleDeferUpdate = (0, import_react.useCallback)(() => {
		if (availableRelease) deferredUpdateTagRef.current = availableRelease.tagName;
		setUpdateSheetOpen(false);
	}, [availableRelease]);
	const [repeatMode, setRepeatMode] = (0, import_react.useState)(readStoredRepeatMode);
	const repeatModeRef = (0, import_react.useRef)(repeatMode);
	(0, import_react.useEffect)(() => {
		repeatModeRef.current = repeatMode;
		try {
			localStorage.setItem(STORAGE_REPEAT_KEY, repeatMode);
		} catch {}
	}, [repeatMode]);
	const [lyricsTextSize, setLyricsTextSize] = (0, import_react.useState)(readStoredLyricsSize);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(STORAGE_LYRICS_SIZE_KEY, lyricsTextSize);
		} catch {}
	}, [lyricsTextSize]);
	const [capsuleDisplayMode, setCapsuleDisplayMode] = (0, import_react.useState)(readStoredCapsuleMode);
	const [capsuleCorner, setCapsuleCorner] = (0, import_react.useState)(readStoredCapsuleCorner);
	const [capsuleDismissedTemp, setCapsuleDismissedTemp] = (0, import_react.useState)(false);
	const isNativeAndroid = (0, import_react.useMemo)(() => isNativeAndroidPlatform(), []);
	const [nativeIslandCap, setNativeIslandCap] = (0, import_react.useState)(null);
	const [overlayPermissionGranted, setOverlayPermissionGranted] = (0, import_react.useState)(false);
	const [overlayPromptOpen, setOverlayPromptOpen] = (0, import_react.useState)(false);
	const overlayPromptShownRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		const handleBack = (ev) => {
			if (ev.defaultPrevented) return;
			if (overlayPromptOpen) {
				try {
					localStorage.setItem("soundway_overlay_prompt_dismissed_v1", "1");
				} catch {}
				setOverlayPromptOpen(false);
				return;
			}
			if (trackToSave) {
				setTrackToSave(null);
				return;
			}
			if (effectsOpen) {
				setEffectsOpen(false);
				return;
			}
			if (playerSettingsOpen) {
				setPlayerSettingsOpen(false);
				return;
			}
			if (updateSheetOpen) {
				setUpdateSheetOpen(false);
				return;
			}
			if (fullPlayerOpen) {
				if (document.querySelector("[data-lyrics-panel=\"open\"]")) {
					window.dispatchEvent(new CustomEvent("soundway:close-lyrics"));
					return;
				}
				setFullPlayerOpen(false);
				setActiveTab("beranda");
				return;
			}
			if (activeTab !== "beranda") {
				setActiveTab("beranda");
				return;
			}
			moveNativeAppToBackground();
		};
		window.addEventListener("soundway:back", handleBack);
		return () => window.removeEventListener("soundway:back", handleBack);
	}, [
		overlayPromptOpen,
		trackToSave,
		effectsOpen,
		playerSettingsOpen,
		updateSheetOpen,
		fullPlayerOpen,
		activeTab
	]);
	const [activeTrackLyrics, setActiveTrackLyrics] = (0, import_react.useState)([]);
	const [activeMatchedLyricDuration, setActiveMatchedLyricDuration] = (0, import_react.useState)(void 0);
	const activeTrackLyricsRef = (0, import_react.useRef)(activeTrackLyrics);
	const activeMatchedLyricDurationRef = (0, import_react.useRef)(activeMatchedLyricDuration);
	(0, import_react.useEffect)(() => {
		activeTrackLyricsRef.current = activeTrackLyrics;
		activeMatchedLyricDurationRef.current = activeMatchedLyricDuration;
		if (activeTrackLyrics.length === 0) syncNativeLyricLine("");
	}, [activeTrackLyrics, activeMatchedLyricDuration]);
	const pipWindowRef = (0, import_react.useRef)(null);
	const maybePromptOverlayPermission = (0, import_react.useCallback)((forceShow = false) => {
		if (!isNativeAndroid) return;
		canDrawOverlayPermission().then((granted) => {
			setOverlayPermissionGranted(granted);
			if (granted) {
				setOverlayPromptOpen(false);
				return;
			}
			if (forceShow) {
				setOverlayPromptOpen(true);
				return;
			}
			if (overlayPromptShownRef.current) return;
			try {
				if (localStorage.getItem("soundway_overlay_prompt_dismissed_v1") === "1") return;
			} catch {}
			overlayPromptShownRef.current = true;
			setOverlayPromptOpen(true);
		});
	}, [isNativeAndroid]);
	const refreshOverlayCapability = (0, import_react.useCallback)(() => {
		if (!isNativeAndroid) return;
		getNativeIslandCapability().then((cap) => {
			if (cap) {
				setNativeIslandCap(cap);
				setOverlayPermissionGranted(Boolean(cap.canDrawOverlay));
				if (cap.canDrawOverlay) setOverlayPromptOpen(false);
			}
		});
		canDrawOverlayPermission().then((granted) => {
			setOverlayPermissionGranted(granted);
			if (granted) setOverlayPromptOpen(false);
		});
	}, [isNativeAndroid]);
	(0, import_react.useEffect)(() => {
		refreshOverlayCapability();
		const handleVis = () => {
			if (document.visibilityState === "visible") refreshOverlayCapability();
		};
		document.addEventListener("visibilitychange", handleVis);
		return () => document.removeEventListener("visibilitychange", handleVis);
	}, [refreshOverlayCapability]);
	const baseCapsuleCapability = (0, import_react.useMemo)(() => detectSystemCapsuleCapability(), []);
	const capsuleCapability = (0, import_react.useMemo)(() => {
		if (!nativeIslandCap) return baseCapsuleCapability;
		return {
			...baseCapsuleCapability,
			hasNativeSystemCapsule: false
		};
	}, [baseCapsuleCapability, nativeIslandCap]);
	(0, import_react.useMemo)(() => isDocumentPipSupported(), []);
	const effectiveCapsule = (0, import_react.useMemo)(() => resolveEffectiveCapsuleMode(capsuleDisplayMode, capsuleCapability), [capsuleDisplayMode, capsuleCapability]);
	(0, import_react.useEffect)(() => {
		persistCapsuleMode(capsuleDisplayMode);
		syncNativeCapsuleMode(capsuleDisplayMode);
	}, [capsuleDisplayMode]);
	(0, import_react.useEffect)(() => {
		persistCapsuleCorner(capsuleCorner);
	}, [capsuleCorner]);
	const [sleepTimerState, setSleepTimerState] = (0, import_react.useState)(null);
	const sleepTimerRef = (0, import_react.useRef)(sleepTimerState);
	(0, import_react.useEffect)(() => {
		sleepTimerRef.current = sleepTimerState;
	}, [sleepTimerState]);
	const engineDurationRef = (0, import_react.useRef)(0);
	const engineEffectRef = (0, import_react.useRef)(engineState.effect);
	const engineIsLoadingRef = (0, import_react.useRef)(engineState.isLoading);
	const engineIsPlayingRef = (0, import_react.useRef)(engineState.isPlaying);
	(0, import_react.useEffect)(() => {
		engineDurationRef.current = engineState.duration;
		engineEffectRef.current = engineState.effect;
		engineIsLoadingRef.current = engineState.isLoading;
		engineIsPlayingRef.current = engineState.isPlaying;
	}, [
		engineState.duration,
		engineState.effect,
		engineState.isLoading,
		engineState.isPlaying
	]);
	const [backupMessage, setBackupMessage] = (0, import_react.useState)(null);
	const [audioToast, setAudioToast] = (0, import_react.useState)(null);
	const audioToastTimerRef = (0, import_react.useRef)(null);
	const audioOutputDevice = useAudioOutputDevice();
	const showAudioToast = (0, import_react.useCallback)((message) => {
		setAudioToast(message);
		if (audioToastTimerRef.current !== null) window.clearTimeout(audioToastTimerRef.current);
		audioToastTimerRef.current = window.setTimeout(() => {
			audioToastTimerRef.current = null;
			setAudioToast(null);
		}, 3600);
	}, []);
	const handleToggleEightD = (0, import_react.useCallback)(() => {
		if (soundclubEngine.toggleEightD().blockedByNoTws) showAudioToast("Hubungkan TWS atau headset terlebih dahulu untuk menikmati efek 8D Audio.");
	}, [showAudioToast]);
	const handleCycleRepeat = (0, import_react.useCallback)(() => {
		setRepeatMode((prev) => {
			const next = prev === "off" ? "all" : prev === "all" ? "one" : "off";
			if (next === "all") showAudioToast("Repeat All · Putar antrean berulang");
			else if (next === "one") showAudioToast("Repeat One · Ulangi lagu ini");
			else showAudioToast("Repeat dimatikan");
			return next;
		});
	}, [showAudioToast]);
	const handleToggleSmartHook = (0, import_react.useCallback)(() => {
		const next = !engineState.smartHookActive;
		soundclubEngine.setSmartHookEnabled(next);
		showAudioToast(next ? "Putar Reff Saja aktif · Sorotan 35 detik tiap lagu" : "Mode Putar Reff Saja dimatikan");
	}, [engineState.smartHookActive, showAudioToast]);
	const handleSelectSleepTimer = (0, import_react.useCallback)((preset) => {
		soundclubEngine.setSleepFadeFactor(1);
		if (preset === "end_of_track") {
			const curDur = engineDurationRef.current > 0 ? engineDurationRef.current : currentTrackRef.current?.duration || 210;
			const curTime = soundclubEngine.getLiveLyricsClock().time;
			const remMs = Math.max(5e3, (curDur - curTime) * 1e3);
			setSleepTimerState({
				preset: "end_of_track",
				totalMs: remMs,
				endsAtMs: 0,
				remainingMs: remMs
			});
			showAudioToast("Sleep Timer · Berhenti di akhir lagu ini");
			return;
		}
		const totalMs = preset * 60 * 1e3;
		setSleepTimerState({
			preset,
			totalMs,
			endsAtMs: Date.now() + totalMs,
			remainingMs: totalMs
		});
		showAudioToast(`Sleep Timer diatur ke ${preset} menit`);
	}, [showAudioToast]);
	const handleCancelSleepTimer = (0, import_react.useCallback)(() => {
		setSleepTimerState(null);
		soundclubEngine.setSleepFadeFactor(1);
		showAudioToast("Sleep Timer dimatikan");
	}, [showAudioToast]);
	(0, import_react.useEffect)(() => {
		if (!sleepTimerState) {
			soundclubEngine.setSleepFadeFactor(1);
			return;
		}
		const tickSleep = () => {
			const active = sleepTimerRef.current;
			if (!active) return;
			if (active.preset === "end_of_track") {
				const curDur = engineDurationRef.current > 0 ? engineDurationRef.current : currentTrackRef.current?.duration || 210;
				const curTime = soundclubEngine.getLiveLyricsClock().time;
				const remMs = Math.max(0, (curDur - curTime) * 1e3);
				soundclubEngine.setSleepFadeFactor(computeSleepTimerVolumeFactor(remMs, 15e3));
				setSleepTimerState((prev) => prev && prev.preset === "end_of_track" ? {
					...prev,
					remainingMs: remMs,
					totalMs: Math.max(prev.totalMs, remMs)
				} : prev);
				return;
			}
			const remMs = Math.max(0, active.endsAtMs - Date.now());
			if (remMs <= 0) {
				userIntentPlayRef.current = false;
				shouldAutoPlayRef.current = false;
				soundclubEngine.setUserIntentPlay(false);
				soundclubEngine.pausePlayback();
				soundclubEngine.setSleepFadeFactor(1);
				setSleepTimerState(null);
				showAudioToast("Sleep Timer selesai · Musik dijeda");
				return;
			}
			soundclubEngine.setSleepFadeFactor(computeSleepTimerVolumeFactor(remMs, 15e3));
			setSleepTimerState((prev) => prev && prev.preset !== "end_of_track" ? {
				...prev,
				remainingMs: remMs
			} : prev);
		};
		tickSleep();
		const timerId = window.setInterval(tickSleep, 250);
		return () => window.clearInterval(timerId);
	}, [Boolean(sleepTimerState), showAudioToast]);
	const sleepTimerLabel = (0, import_react.useMemo)(() => {
		if (!sleepTimerState) return null;
		if (sleepTimerState.preset === "end_of_track") return "Akhir Lagu";
		const totalSec = Math.max(0, Math.ceil(sleepTimerState.remainingMs / 1e3));
		const mins = Math.floor(totalSec / 60);
		const secs = totalSec % 60;
		return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
	}, [sleepTimerState]);
	const playSessionIdRef = (0, import_react.useRef)(0);
	const userIntentPlayRef = (0, import_react.useRef)(false);
	const shouldAutoPlayRef = (0, import_react.useRef)(false);
	const playAbortControllerRef = (0, import_react.useRef)(null);
	const skipDebounceTimerRef = (0, import_react.useRef)(null);
	const lastTrackDispatchAtRef = (0, import_react.useRef)(0);
	const mainScrollRef = (0, import_react.useRef)(null);
	const playlistsRef = (0, import_react.useRef)(playlists);
	(0, import_react.useEffect)(() => {
		playlistsRef.current = playlists;
	}, [playlists]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (skipDebounceTimerRef.current !== null) window.clearTimeout(skipDebounceTimerRef.current);
			if (audioToastTimerRef.current !== null) window.clearTimeout(audioToastTimerRef.current);
			playAbortControllerRef.current?.abort();
		};
	}, []);
	(0, import_react.useEffect)(() => {
		mainScrollRef.current?.scrollTo({ top: 0 });
	}, [activeTab]);
	(0, import_react.useEffect)(() => {
		soundclubEngine.setBackupStreamResolver(resolveFreshBackupStreams);
		const unsubEngine = soundclubEngine.subscribe((snap) => {
			masterVolumeRef.current = snap.masterVolume;
			setMasterVolume(snap.masterVolume);
			const guardedSnap = userIntentPlayRef.current && soundclubEngine.getUserIntentPlay() && !snap.isPlaying && currentTrackRef.current && soundclubEngine.hasActiveSourceForTrack(currentTrackRef.current.id) ? {
				...snap,
				isPlaying: true
			} : snap;
			setEngineState(guardedSnap);
		});
		const unsubAutoDisable = soundclubEngine.subscribeEightDAutoDisable((msg) => {
			showAudioToast(msg);
		});
		const unsubPlaybackError = soundclubEngine.subscribePlaybackError((msg) => {
			showAudioToast(msg);
		});
		return () => {
			soundclubEngine.setBackupStreamResolver(null);
			unsubEngine();
			unsubAutoDisable();
			unsubPlaybackError();
		};
	}, [showAudioToast]);
	const handleChangeMasterVolume = (0, import_react.useCallback)((vol) => {
		const clamped = Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : masterVolumeRef.current));
		masterVolumeRef.current = clamped;
		setMasterVolume(clamped);
		try {
			localStorage.setItem(STORAGE_VOLUME_KEY, String(clamped));
		} catch {}
		soundclubEngine.setMasterVolume(clamped);
	}, []);
	(0, import_react.useEffect)(() => {
		soundclubEngine.syncDetectedAudioDevice({
			isHeadsetConnected: audioOutputDevice.isHeadsetConnected,
			deviceLabel: audioOutputDevice.deviceLabel,
			outputCount: audioOutputDevice.outputCount,
			hasHiddenLabels: audioOutputDevice.hasHiddenLabels
		});
	}, [
		audioOutputDevice.isHeadsetConnected,
		audioOutputDevice.deviceLabel,
		audioOutputDevice.outputCount,
		audioOutputDevice.hasHiddenLabels
	]);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(STORAGE_PLAYLISTS_KEY, JSON.stringify(playlists));
		} catch {}
	}, [playlists]);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(STORAGE_LIKED_KEY, JSON.stringify(likedTracks));
		} catch {}
	}, [likedTracks]);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(searchHistory));
		} catch {}
	}, [searchHistory]);
	const likedTrackIds = (0, import_react.useMemo)(() => new Set(likedTracks.map((t) => t.id)), [likedTracks]);
	const lastMediaPosSyncRef = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		return soundclubEngine.subscribeProgress(({ currentTime, duration }) => {
			if (duration > 0) engineDurationRef.current = duration;
			const track = currentTrackRef.current;
			if (!track) return;
			const session = playSessionRef.current;
			const effectiveDur = duration > 10 ? duration : engineDurationRef.current > 10 ? engineDurationRef.current : track.duration || 210;
			if (session.trackId === track.id) {
				session.maxSec = Math.max(session.maxSec, currentTime || 0);
				session.duration = effectiveDur;
				if (!engineIsLoadingRef.current && (engineIsPlayingRef.current || currentTime > .3)) session.ready = true;
				if (!session.credited && effectiveDur > 20 && session.maxSec / effectiveDur > .7) {
					session.credited = true;
					setUserTaste(recordTrackCompletionOrLike(track, engineEffectRef.current, null));
				}
			}
			const lines = activeTrackLyricsRef.current;
			let activeLyricLine = "";
			if (lines.length > 0) {
				const durOffset = computeDurationDeltaOffset(effectiveDur > 20 ? effectiveDur : void 0, activeMatchedLyricDurationRef.current);
				const timeline = evaluateLyricsTimeline(lines, Math.max(0, currentTime - durOffset), effectiveDur);
				if (timeline.mode === "line" && timeline.activeIndex >= 0) activeLyricLine = lines[timeline.activeIndex]?.text?.trim() || "";
				syncNativeLyricLine(activeLyricLine);
			}
			if (effectiveDur > 0) {
				const now = Date.now();
				if (now - lastMediaPosSyncRef.current >= 900) {
					lastMediaPosSyncRef.current = now;
					const clock = soundclubEngine.getLiveLyricsClock();
					syncMediaSessionPosition(effectiveDur, currentTime, clock.playbackRate);
					const idx = queueRef.current.findIndex((t) => t.id === track.id);
					const nextItem = idx >= 0 && queueRef.current[idx + 1] ? queueRef.current[idx + 1] : queueRef.current[0] || null;
					const nextTrack = nextItem && nextItem.id !== track.id ? nextItem : null;
					const nextCached = nextTrack ? getCachedPlayableTrack(nextTrack) : null;
					syncNativePlaybackState(track, {
						isPlaying: engineIsPlayingRef.current || clock.isPlaying,
						streamUrl: soundclubEngine.getActiveStreamUrl() || track.streamUrl || "",
						backupUrls: track.fallbackUrls || [],
						positionSec: currentTime,
						durationSec: effectiveDur,
						playbackSpeed: clock.playbackRate,
						lyricLine: activeLyricLine,
						nextTrack,
						nextStreamUrl: nextCached?.streamUrl || ""
					});
				}
			}
		});
	}, []);
	const handleToggleLike = (0, import_react.useCallback)((track) => {
		const wasLiked = likedTracks.some((t) => t.id === track.id);
		setLikedTracks((prev) => {
			if (prev.some((t) => t.id === track.id)) return prev.filter((t) => t.id !== track.id);
			return [track, ...prev];
		});
		if (!wasLiked) setUserTaste(recordTrackCompletionOrLike(track, engineState.effect, null));
	}, [likedTracks, engineState.effect]);
	const topUpQueueTailInBackground = (0, import_react.useCallback)((seedTrack, contextId) => {
		if (queueIsCustomPlaylistRef.current || queueTopUpInFlightRef.current) return;
		queueTopUpInFlightRef.current = true;
		fetchSmartAutoDjExpansion(seedTrack, userTasteRef.current, queueRef.current, {
			playedTrackIds: playedTrackIdsRef.current,
			playedNormalizedTitles: playedNormalizedTitlesRef.current,
			likedTracks: likedTracksRef.current
		}).then((expanded) => {
			if (contextId !== queueContextIdRef.current || expanded.length <= 1) return;
			const seedSubVibe = inferTrackSubVibe(seedTrack);
			const matchingSubVibeCount = queueRef.current.slice(1).filter((t) => inferTrackSubVibe(t) === seedSubVibe).length;
			if (currentTrackRef.current?.id === seedTrack.id && currentQueueIndexRef.current === 0 && matchingSubVibeCount < 4) {
				const upcomingList = engineState.autoDjMixActive ? sortTracksForAutoDjMix(seedTrack, expanded.slice(1)) : expanded.slice(1);
				syncQueue([seedTrack, ...upcomingList]);
				return;
			}
			const appendedQueue = appendRecommendationsToQueueTail(queueRef.current, expanded.slice(1), {
				playedTrackIds: playedTrackIdsRef.current,
				playedNormalizedTitles: playedNormalizedTitlesRef.current
			});
			if (appendedQueue !== queueRef.current) syncQueue(appendedQueue);
		}).catch(() => {}).finally(() => {
			if (contextId === queueContextIdRef.current) queueTopUpInFlightRef.current = false;
		});
	}, [engineState.autoDjMixActive, syncQueue]);
	const startLockedTrackPlayback = (0, import_react.useCallback)((track, effectOverride, debounceMs = 0, options) => {
		const prevTrack = currentTrackRef.current;
		const prevSession = playSessionRef.current;
		if (prevTrack && prevSession.trackId === prevTrack.id && !prevSession.credited && !prevSession.penalized && prevSession.ready && prevSession.maxSec >= .4 && prevSession.maxSec < 15) {
			prevSession.penalized = true;
			setUserTaste(recordTrackQuickSkip(prevTrack, null));
		}
		if (prevTrack && prevTrack.id !== track.id) {
			historyStackRef.current = [...historyStackRef.current.slice(-19), prevTrack];
			playedTrackIdsRef.current.add(prevTrack.id);
			const prevTitleKey = normalizeTitleDedupeKey(prevTrack.title, prevTrack.artist);
			if (prevTitleKey) playedNormalizedTitlesRef.current.add(prevTitleKey);
		}
		playedTrackIdsRef.current.add(track.id);
		const currentTitleKey = normalizeTitleDedupeKey(track.title, track.artist);
		if (currentTitleKey) playedNormalizedTitlesRef.current.add(currentTitleKey);
		if (skipDebounceTimerRef.current !== null) {
			window.clearTimeout(skipDebounceTimerRef.current);
			skipDebounceTimerRef.current = null;
		}
		const sessionId = ++playSessionIdRef.current;
		playAbortControllerRef.current?.abort();
		const controller = new AbortController();
		playAbortControllerRef.current = controller;
		const resolvedEffect = effectOverride ?? track.preferredEffect;
		playSessionRef.current = {
			trackId: track.id,
			maxSec: 0,
			duration: track.duration || 210,
			credited: false,
			penalized: false,
			ready: false
		};
		setTrackTransitionDir(options?.direction ?? 1);
		currentTrackRef.current = track;
		setCurrentTrack(track);
		soundclubEngine.lockMasterVolume(masterVolumeRef.current);
		if (options?.transitionMode === "auto_crossfade") soundclubEngine.prepareAutoCrossfade(track, sessionId, resolvedEffect);
		else soundclubEngine.prepareUiForPendingTrack(track, sessionId, resolvedEffect);
		const executeResolveAndPlay = async () => {
			if (controller.signal.aborted || sessionId !== playSessionIdRef.current) return;
			const cachedLyrics = getCachedLyrics(track.title, track.artist);
			setActiveTrackLyrics(cachedLyrics?.syncedLines || []);
			setActiveMatchedLyricDuration(cachedLyrics?.matchedDuration);
			let lockedLyricDuration = cachedLyrics?.matchedDuration && cachedLyrics.matchedDuration > 45 ? cachedLyrics.matchedDuration : 0;
			let lyricsReadyPromise = null;
			if (cachedLyrics && cachedLyrics.syncedLines.length > 0) soundclubEngine.setTrackLyricBounds(track.id, extractLyricBoundaryTimes(cachedLyrics), sessionId, cachedLyrics.syncedLines, lockedLyricDuration || track.officialDuration);
			else lyricsReadyPromise = fetchTrackLyrics(track.title, track.artist, controller.signal, track.officialDuration || track.duration).then((res) => {
				if (!controller.signal.aborted && sessionId === playSessionIdRef.current) {
					setActiveTrackLyrics(res.syncedLines || []);
					setActiveMatchedLyricDuration(res.matchedDuration);
					const resolvedOfficialDur = track.officialDuration && track.officialDuration > 45 ? track.officialDuration : res.matchedDuration && res.matchedDuration > 45 ? res.matchedDuration : void 0;
					soundclubEngine.setTrackLyricBounds(track.id, extractLyricBoundaryTimes(res), sessionId, res.syncedLines, resolvedOfficialDur);
					if (res.matchedDuration && res.matchedDuration > 45) {
						lockedLyricDuration = res.matchedDuration;
						return res.matchedDuration;
					}
				}
				return 0;
			}).catch(() => 0);
			try {
				const effectiveOfficialInitial = lockedLyricDuration > 45 ? lockedLyricDuration : track.officialDuration && track.officialDuration > 45 ? track.officialDuration : void 0;
				const cachedReady = getCachedPlayableTrack(effectiveOfficialInitial ? {
					...track,
					duration: effectiveOfficialInitial,
					officialDuration: effectiveOfficialInitial
				} : track);
				if (cachedReady) {
					if (controller.signal.aborted || sessionId !== playSessionIdRef.current) return;
					const cappedReady = effectiveOfficialInitial ? {
						...cachedReady,
						duration: cachedReady.officialDuration || effectiveOfficialInitial,
						officialDuration: cachedReady.officialDuration || effectiveOfficialInitial
					} : cachedReady;
					currentTrackRef.current = cappedReady;
					setCurrentTrack(cappedReady);
					if (cappedReady.officialDuration && cappedReady.officialDuration > 45) soundclubEngine.setTrackOfficialDuration(cappedReady.id, cappedReady.officialDuration, sessionId);
					soundclubEngine.lockMasterVolume(masterVolumeRef.current);
					await soundclubEngine.playTrack(cappedReady, resolvedEffect, sessionId);
					return;
				}
				if (!lockedLyricDuration && lyricsReadyPromise) {
					const fastDur = await Promise.race([lyricsReadyPromise, new Promise((resolve) => window.setTimeout(() => resolve(0), 380))]);
					if (controller.signal.aborted || sessionId !== playSessionIdRef.current) return;
					if (fastDur > 45) lockedLyricDuration = fastDur;
				}
				const effectiveOfficialDur = track.officialDuration && track.officialDuration > 45 ? track.officialDuration : lockedLyricDuration > 45 ? lockedLyricDuration : void 0;
				const resolved = await resolveTrackPlayable(effectiveOfficialDur ? {
					...track,
					duration: effectiveOfficialDur,
					officialDuration: effectiveOfficialDur
				} : track, controller.signal);
				if (controller.signal.aborted || sessionId !== playSessionIdRef.current) return;
				const finalOfficialDur = (resolved.officialDuration && resolved.officialDuration > 45 ? resolved.officialDuration : void 0) || effectiveOfficialDur || (lockedLyricDuration > 45 ? lockedLyricDuration : void 0);
				const finalTrack = finalOfficialDur ? {
					...resolved,
					duration: finalOfficialDur,
					officialDuration: finalOfficialDur
				} : resolved;
				currentTrackRef.current = finalTrack;
				setCurrentTrack(finalTrack);
				if (finalOfficialDur && finalOfficialDur > 45) soundclubEngine.setTrackOfficialDuration(finalTrack.id, finalOfficialDur, sessionId);
				soundclubEngine.lockMasterVolume(masterVolumeRef.current);
				await soundclubEngine.playTrack(finalTrack, resolvedEffect, sessionId);
			} catch (err) {
				if (controller.signal.aborted || sessionId !== playSessionIdRef.current || err instanceof DOMException && err.name === "AbortError") return;
				soundclubEngine.lockMasterVolume(masterVolumeRef.current);
				await soundclubEngine.playTrack(track, resolvedEffect, sessionId);
			}
		};
		if (debounceMs > 0) skipDebounceTimerRef.current = window.setTimeout(() => {
			skipDebounceTimerRef.current = null;
			executeResolveAndPlay();
		}, debounceMs);
		else executeResolveAndPlay();
	}, []);
	const handlePlayTrack = (0, import_react.useCallback)(async (track, nextQueue, effectOverride, isCustomPlaylist = false) => {
		if (currentTrackRef.current?.id === track.id) {
			if (skipDebounceTimerRef.current === null && soundclubEngine.isTrackLoading(track.id)) {
				userIntentPlayRef.current = true;
				shouldAutoPlayRef.current = true;
				soundclubEngine.unlockAudioForUserGesture();
				return;
			}
			if (soundclubEngine.hasActiveSourceForTrack(track.id)) {
				if (soundclubEngine.getLiveLyricsClock().isPlaying) {
					userIntentPlayRef.current = false;
					shouldAutoPlayRef.current = false;
					soundclubEngine.setUserIntentPlay(false);
				} else {
					userIntentPlayRef.current = true;
					shouldAutoPlayRef.current = true;
					soundclubEngine.unlockAudioForUserGesture();
				}
				if (effectOverride) soundclubEngine.setEffect(effectOverride);
				soundclubEngine.togglePlayPause();
				return;
			}
		}
		userIntentPlayRef.current = true;
		shouldAutoPlayRef.current = true;
		soundclubEngine.unlockAudioForUserGesture();
		const now = Date.now();
		const isRapidTap = now - lastTrackDispatchAtRef.current < 180;
		lastTrackDispatchAtRef.current = now;
		queueContextIdRef.current += 1;
		queueTopUpInFlightRef.current = false;
		queueIsCustomPlaylistRef.current = Boolean(isCustomPlaylist);
		if (isCustomPlaylist) {
			const playlistQueue = deduplicateTracks(nextQueue && nextQueue.length > 0 ? nextQueue : [track]);
			const startIdx = playlistQueue.findIndex((t) => t.id === track.id);
			currentQueueIndexRef.current = startIdx >= 0 ? startIdx : 0;
			syncQueue(playlistQueue);
		} else {
			const smartQueueRaw = buildPersonalizedRadioQueue(track, [
				...nextQueue && nextQueue.length > 0 ? nextQueue : [],
				...personalizedTracksRef.current,
				...viralTracksRef.current,
				...homeTracksRef.current,
				...likedTracksRef.current
			], userTasteRef.current, {
				isCustomPlaylist: false,
				playedTrackIds: playedTrackIdsRef.current,
				playedNormalizedTitles: playedNormalizedTitlesRef.current,
				likedTracks: likedTracksRef.current,
				maxUpcoming: 15
			});
			const smartQueue = engineState.autoDjMixActive ? [track, ...sortTracksForAutoDjMix(track, smartQueueRaw.slice(1))] : smartQueueRaw;
			currentQueueIndexRef.current = 0;
			syncQueue(smartQueue);
			const seedSubVibe = inferTrackSubVibe(track);
			const matchingSubVibeCount = smartQueue.slice(1).filter((t) => inferTrackSubVibe(t) === seedSubVibe).length;
			const hasEnoughRadioQueries = getRelatedGenreArtistsAndQueries(track, userTasteRef.current, likedTracksRef.current).length > 0;
			if (smartQueue.length - 1 < 6 || hasEnoughRadioQueries && matchingSubVibeCount < 4) topUpQueueTailInBackground(track, queueContextIdRef.current);
		}
		if (effectiveCapsule.showFloatingCapsule) maybePromptOverlayPermission(false);
		startLockedTrackPlayback(track, effectOverride, isRapidTap ? 180 : 0, {
			transitionMode: "manual",
			direction: 1
		});
	}, [
		effectiveCapsule.showFloatingCapsule,
		engineState.autoDjMixActive,
		maybePromptOverlayPermission,
		startLockedTrackPlayback,
		syncQueue,
		topUpQueueTailInBackground
	]);
	(0, import_react.useEffect)(() => {
		if (!currentTrack) return;
		const candidates = [];
		const upcomingPool = queueIsCustomPlaylistRef.current ? queue : filterUnplayedTracks(currentTrack, queue, playedTrackIdsRef.current, playedNormalizedTitlesRef.current);
		if (upcomingPool.length > 0) {
			const idx = queue.findIndex((t) => t.id === currentTrack.id);
			const upcomingOrdered = idx >= 0 ? [...queue.slice(idx + 1), ...upcomingPool] : [...upcomingPool];
			for (const rawItem of upcomingOrdered) {
				if (!rawItem || rawItem.id === currentTrack.id) continue;
				if (candidates.some((c) => c.id === rawItem.id)) continue;
				if (!queueIsCustomPlaylistRef.current && filterUnplayedTracks(currentTrack, [rawItem], playedTrackIdsRef.current, playedNormalizedTitlesRef.current).length === 0) continue;
				candidates.push(rawItem);
				if (candidates.length >= 2) break;
			}
		}
		const screenList = activeTab === "cari" && searchResults.length > 0 ? searchResults : activeTab === "beranda" ? homeTracks : queue;
		for (const item of screenList.slice(0, 4)) {
			if (item.id !== currentTrack.id && !candidates.some((c) => c.id === item.id)) candidates.push(item);
			if (candidates.length >= 4) break;
		}
		if (candidates.length > 0) {
			prefetchTracksInBackground(candidates);
			for (const upcoming of candidates.slice(0, 2)) if (!getCachedLyrics(upcoming.title, upcoming.artist)) fetchTrackLyrics(upcoming.title, upcoming.artist, void 0, upcoming.duration).catch(() => {});
		}
	}, [
		currentTrack,
		queue,
		activeTab,
		homeTracks,
		searchResults
	]);
	const handleTogglePlay = (0, import_react.useCallback)(() => {
		if (skipDebounceTimerRef.current !== null || soundclubEngine.isTrackLoading()) return;
		const activeTrack = currentTrackRef.current;
		if (soundclubEngine.hasActiveSourceForTrack(activeTrack?.id)) {
			if (soundclubEngine.getLiveLyricsClock().isPlaying) {
				userIntentPlayRef.current = false;
				shouldAutoPlayRef.current = false;
				soundclubEngine.setUserIntentPlay(false);
			} else {
				userIntentPlayRef.current = true;
				shouldAutoPlayRef.current = true;
				soundclubEngine.unlockAudioForUserGesture();
			}
			soundclubEngine.togglePlayPause();
			return;
		}
		if (activeTrack) {
			userIntentPlayRef.current = true;
			shouldAutoPlayRef.current = true;
			soundclubEngine.unlockAudioForUserGesture();
			handlePlayTrack(activeTrack, queueRef.current, void 0, queueIsCustomPlaylistRef.current);
		}
	}, [handlePlayTrack]);
	const handleToggleAutoDjMix = (0, import_react.useCallback)(() => {
		const next = !engineState.autoDjMixActive;
		soundclubEngine.setAutoDjMixEnabled(next);
		if (next && currentTrackRef.current) {
			const current = currentTrackRef.current;
			const activeQueue = queueRef.current;
			const curIdx = currentQueueIndexRef.current;
			const prefix = curIdx >= 0 ? activeQueue.slice(0, curIdx + 1) : [current];
			const sortedUpcoming = sortTracksForAutoDjMix(current, filterUnplayedTracks(current, [
				...curIdx >= 0 ? activeQueue.slice(curIdx + 1) : activeQueue,
				...personalizedTracksRef.current,
				...viralTracksRef.current,
				...homeTracksRef.current,
				...likedTracksRef.current
			], playedTrackIdsRef.current, playedNormalizedTitlesRef.current)).slice(0, 18);
			if (sortedUpcoming.length > 0) syncQueue([...prefix, ...sortedUpcoming]);
		}
		showAudioToast(next ? "Mix Lagu aktif · Antrean disesuaikan tempo & crossfade 4 detik" : "Mode Mix Lagu dimatikan");
	}, [
		engineState.autoDjMixActive,
		showAudioToast,
		syncQueue
	]);
	const handleNextTrack = (0, import_react.useCallback)((fromAutoEnded = false) => {
		if (!fromAutoEnded) {
			userIntentPlayRef.current = true;
			shouldAutoPlayRef.current = true;
			soundclubEngine.unlockAudioForUserGesture();
		}
		if (fromAutoEnded && sleepTimerRef.current?.preset === "end_of_track") {
			userIntentPlayRef.current = false;
			shouldAutoPlayRef.current = false;
			soundclubEngine.setUserIntentPlay(false);
			soundclubEngine.pausePlayback();
			soundclubEngine.setSleepFadeFactor(1);
			setSleepTimerState(null);
			showAudioToast("Sleep Timer selesai · Musik dijeda");
			return;
		}
		if (fromAutoEnded && repeatModeRef.current === "one") {
			userIntentPlayRef.current = true;
			shouldAutoPlayRef.current = true;
			soundclubEngine.setUserIntentPlay(true);
			soundclubEngine.restartCurrentTrack();
			return;
		}
		const activeQueue = queueRef.current;
		if (activeQueue.length === 0) return;
		if (fromAutoEnded && repeatModeRef.current === "off" && queueIsCustomPlaylistRef.current && currentQueueIndexRef.current >= activeQueue.length - 1) {
			userIntentPlayRef.current = false;
			shouldAutoPlayRef.current = false;
			soundclubEngine.setUserIntentPlay(false);
			soundclubEngine.pausePlayback();
			return;
		}
		const step = resolveNextQueueStep({
			queue: activeQueue,
			currentTrack: currentTrackRef.current,
			currentIndex: currentQueueIndexRef.current,
			isCustomPlaylist: queueIsCustomPlaylistRef.current,
			fallbackPool: [
				...personalizedTracksRef.current,
				...viralTracksRef.current,
				...homeTracksRef.current,
				...likedTracksRef.current
			],
			playedTrackIds: playedTrackIdsRef.current,
			playedNormalizedTitles: playedNormalizedTitlesRef.current
		});
		if (!step) return;
		if (step.appendedFallbackTracks && step.appendedFallbackTracks.length > 0) syncQueue([...activeQueue, ...step.appendedFallbackTracks]);
		if (step.didWrapReset && currentTrackRef.current) {
			playedTrackIdsRef.current = /* @__PURE__ */ new Set([currentTrackRef.current.id]);
			const curKey = normalizeTitleDedupeKey(currentTrackRef.current.title, currentTrackRef.current.artist);
			playedNormalizedTitlesRef.current = curKey ? /* @__PURE__ */ new Set([curKey]) : /* @__PURE__ */ new Set();
		}
		const now = Date.now();
		const isRapidSkip = !fromAutoEnded && now - lastTrackDispatchAtRef.current < 180;
		currentQueueIndexRef.current = step.nextIndex;
		lastTrackDispatchAtRef.current = now;
		startLockedTrackPlayback(step.nextTrack, step.nextTrack.preferredEffect, isRapidSkip ? 180 : 0, {
			transitionMode: fromAutoEnded ? "auto_crossfade" : "manual",
			direction: 1
		});
		if (step.shouldTopUpTail) topUpQueueTailInBackground(step.nextTrack, queueContextIdRef.current);
	}, [
		showAudioToast,
		startLockedTrackPlayback,
		syncQueue,
		topUpQueueTailInBackground
	]);
	const handlePrevTrack = (0, import_react.useCallback)(() => {
		userIntentPlayRef.current = true;
		shouldAutoPlayRef.current = true;
		soundclubEngine.unlockAudioForUserGesture();
		const activeQueue = queueRef.current;
		if (activeQueue.length === 0) return;
		if (skipDebounceTimerRef.current === null && soundclubEngine.getLiveLyricsClock().time > 4 && currentTrackRef.current) {
			soundclubEngine.seekTo(0);
			return;
		}
		const now = Date.now();
		const debounceMs = now - lastTrackDispatchAtRef.current < 180 ? 180 : 0;
		const step = resolvePrevQueueStep({
			queue: activeQueue,
			currentTrack: currentTrackRef.current,
			currentIndex: currentQueueIndexRef.current
		});
		if (step && !step.wasAtStart) {
			currentQueueIndexRef.current = step.prevIndex;
			lastTrackDispatchAtRef.current = now;
			startLockedTrackPlayback(step.prevTrack, step.prevTrack.preferredEffect, debounceMs, {
				transitionMode: "manual",
				direction: -1
			});
			return;
		}
		const lastFromHistory = historyStackRef.current.pop();
		if (lastFromHistory) {
			const idxInQ = activeQueue.findIndex((t) => t.id === lastFromHistory.id);
			if (idxInQ >= 0) currentQueueIndexRef.current = idxInQ;
			lastTrackDispatchAtRef.current = now;
			startLockedTrackPlayback(lastFromHistory, lastFromHistory.preferredEffect, debounceMs, {
				transitionMode: "manual",
				direction: -1
			});
			return;
		}
		if (step) {
			currentQueueIndexRef.current = step.prevIndex;
			lastTrackDispatchAtRef.current = now;
			startLockedTrackPlayback(step.prevTrack, step.prevTrack.preferredEffect, debounceMs, {
				transitionMode: "manual",
				direction: -1
			});
		}
	}, [startLockedTrackPlayback]);
	(0, import_react.useEffect)(() => {
		soundclubEngine.setOnEnded(() => handleNextTrack(true));
		return () => soundclubEngine.setOnEnded(null);
	}, [handleNextTrack]);
	(0, import_react.useEffect)(() => {
		const handlers = {
			onPlay: () => {
				userIntentPlayRef.current = true;
				shouldAutoPlayRef.current = true;
				if (soundclubEngine.isNativeAndroidBackend()) {
					soundclubEngine.applyExternalNativeState(true);
					return;
				}
				soundclubEngine.unlockAudioForUserGesture();
				if (!soundclubEngine.getLiveLyricsClock().isPlaying) handleTogglePlay();
			},
			onPause: () => {
				userIntentPlayRef.current = false;
				shouldAutoPlayRef.current = false;
				if (soundclubEngine.isNativeAndroidBackend()) {
					soundclubEngine.applyExternalNativeState(false);
					return;
				}
				soundclubEngine.setUserIntentPlay(false);
				if (soundclubEngine.getLiveLyricsClock().isPlaying) soundclubEngine.pausePlayback();
			},
			onNext: () => handleNextTrack(false),
			onPrev: () => handlePrevTrack(),
			onSeekTo: (timeSec) => soundclubEngine.seekTo(timeSec),
			onSeekBy: (deltaSec) => {
				const cur = soundclubEngine.getLiveLyricsClock().time;
				soundclubEngine.seekTo(Math.max(0, cur + deltaSec));
			},
			onStop: () => {
				userIntentPlayRef.current = false;
				shouldAutoPlayRef.current = false;
				soundclubEngine.setUserIntentPlay(false);
				soundclubEngine.pausePlayback();
				stopNativePlaybackService();
			}
		};
		const unsubWebMedia = registerMediaSessionHandlers(handlers);
		const unsubNativeMedia = registerNativeMediaActionHandlers(handlers);
		return () => {
			unsubWebMedia();
			unsubNativeMedia();
		};
	}, [
		handleTogglePlay,
		handleNextTrack,
		handlePrevTrack
	]);
	(0, import_react.useEffect)(() => {
		syncMediaSessionMetadata(currentTrack, engineState.isPlaying);
		const clock = soundclubEngine.getLiveLyricsClock();
		const idx = currentTrack ? queueRef.current.findIndex((t) => t.id === currentTrack.id) : -1;
		const nextItem = currentTrack && idx >= 0 && queueRef.current[idx + 1] ? queueRef.current[idx + 1] : null;
		const nextTrack = nextItem && nextItem.id !== currentTrack?.id ? nextItem : null;
		const nextCached = nextTrack ? getCachedPlayableTrack(nextTrack) : null;
		syncNativePlaybackState(currentTrack, {
			isPlaying: engineState.isPlaying,
			streamUrl: soundclubEngine.getActiveStreamUrl() || currentTrack?.streamUrl || "",
			positionSec: clock.time,
			durationSec: engineState.duration > 0 ? engineState.duration : currentTrack?.duration || 0,
			playbackSpeed: clock.playbackRate,
			nextTrack,
			nextStreamUrl: nextCached?.streamUrl || "",
			force: true
		});
	}, [
		currentTrack,
		engineState.isPlaying,
		engineState.duration,
		effectiveCapsule.showActiveLyricsInCapsule
	]);
	(0, import_react.useEffect)(() => {
		const syncBackgroundMediaSession = () => {
			soundclubEngine.ensureBackgroundAudioKeepAlive();
			const track = currentTrackRef.current;
			if (!track) return;
			const clock = soundclubEngine.getLiveLyricsClock();
			const dur = engineState.duration > 0 ? engineState.duration : track.duration || 0;
			if (clock.isPlaying) {
				syncMediaSessionMetadata(track, true);
				syncMediaSessionPosition(dur, clock.time, clock.playbackRate);
				syncNativePlaybackState(track, {
					isPlaying: true,
					streamUrl: soundclubEngine.getActiveStreamUrl() || track.streamUrl || "",
					positionSec: clock.time,
					durationSec: dur,
					playbackSpeed: clock.playbackRate,
					force: true
				});
			}
			if (document.visibilityState === "visible") soundclubEngine.syncFromNativeSnapshot();
		};
		const handleNativeResume = () => {
			soundclubEngine.syncFromNativeSnapshot();
		};
		document.addEventListener("visibilitychange", syncBackgroundMediaSession);
		window.addEventListener("blur", syncBackgroundMediaSession);
		window.addEventListener("soundway:resume", handleNativeResume);
		return () => {
			document.removeEventListener("visibilitychange", syncBackgroundMediaSession);
			window.removeEventListener("blur", syncBackgroundMediaSession);
			window.removeEventListener("soundway:resume", handleNativeResume);
		};
	}, [engineState.duration]);
	const renderPipWindowContent = (0, import_react.useCallback)((pipWin) => {
		if (!pipWin || pipWin.closed) return;
		const doc = pipWin.document;
		if (!doc.getElementById("soundway-pip-root")) return;
		const titleEl = doc.getElementById("soundway-pip-title");
		const subEl = doc.getElementById("soundway-pip-sub");
		const lyricEl = doc.getElementById("soundway-pip-lyric");
		const playBtn = doc.getElementById("soundway-pip-play");
		const artEl = doc.getElementById("soundway-pip-art");
		if (titleEl) titleEl.textContent = currentTrack?.title || "Soundway";
		if (subEl) subEl.textContent = currentTrack?.artist || "Pemutar Musik";
		if (lyricEl) {
			let pipLyric = "";
			if (effectiveCapsule.showActiveLyricsInCapsule && currentTrack && activeTrackLyrics.length > 0) {
				const dur = engineDurationRef.current > 0 ? engineDurationRef.current : currentTrack.duration;
				const liveClockTime = soundclubEngine.getLiveLyricsClock().time;
				const state = evaluateLyricsTimeline(activeTrackLyrics, liveClockTime, dur);
				if (state.mode === "line" && state.activeIndex >= 0) pipLyric = activeTrackLyrics[state.activeIndex]?.text || "";
			}
			const showLyric = effectiveCapsule.showActiveLyricsInCapsule && Boolean(pipLyric);
			lyricEl.textContent = showLyric ? pipLyric : "";
			lyricEl.style.display = showLyric ? "block" : "none";
		}
		if (playBtn) playBtn.textContent = engineState.isPlaying ? "Jeda" : "Putar";
		if (artEl) {
			if (currentTrack?.artworkUrl) {
				artEl.src = currentTrack.artworkUrl;
				artEl.style.display = "block";
			} else artEl.style.display = "none";
		}
	}, [
		currentTrack,
		engineState.isPlaying,
		effectiveCapsule.showActiveLyricsInCapsule,
		activeTrackLyrics
	]);
	(0, import_react.useEffect)(() => {
		if (pipWindowRef.current && !pipWindowRef.current.closed) {
			if (capsuleDisplayMode === "notification_only") {
				pipWindowRef.current.close();
				pipWindowRef.current = null;
			} else renderPipWindowContent(pipWindowRef.current);
		}
	}, [capsuleDisplayMode, renderPipWindowContent]);
	(0, import_react.useCallback)(async () => {
		const pipApi = window.documentPictureInPicture;
		if (!pipApi) return;
		try {
			if (pipWindowRef.current && !pipWindowRef.current.closed) {
				pipWindowRef.current.focus();
				return;
			}
			const pipWin = await pipApi.requestWindow({
				width: 340,
				height: 136
			});
			pipWindowRef.current = pipWin;
			const doc = pipWin.document;
			doc.body.style.margin = "0";
			doc.body.style.padding = "12px";
			doc.body.style.background = "#0A0A0C";
			doc.body.style.color = "#F4F4F5";
			doc.body.style.fontFamily = "system-ui, -apple-system, sans-serif";
			const card = doc.createElement("div");
			card.id = "soundway-pip-root";
			card.style.display = "flex";
			card.style.flexDirection = "column";
			card.style.gap = "8px";
			const row = doc.createElement("div");
			row.style.display = "flex";
			row.style.alignItems = "center";
			row.style.gap = "10px";
			const img = doc.createElement("img");
			img.id = "soundway-pip-art";
			img.style.width = "40px";
			img.style.height = "40px";
			img.style.borderRadius = "9999px";
			img.style.objectFit = "cover";
			img.style.flexShrink = "0";
			img.referrerPolicy = "no-referrer";
			const meta = doc.createElement("div");
			meta.style.minWidth = "0";
			meta.style.flex = "1";
			const title = doc.createElement("div");
			title.id = "soundway-pip-title";
			title.style.fontSize = "13px";
			title.style.fontWeight = "600";
			title.style.whiteSpace = "nowrap";
			title.style.overflow = "hidden";
			title.style.textOverflow = "ellipsis";
			const sub = doc.createElement("div");
			sub.id = "soundway-pip-sub";
			sub.style.fontSize = "11px";
			sub.style.color = "#A1A1AA";
			sub.style.whiteSpace = "nowrap";
			sub.style.overflow = "hidden";
			sub.style.textOverflow = "ellipsis";
			meta.appendChild(title);
			meta.appendChild(sub);
			const controls = doc.createElement("div");
			controls.style.display = "flex";
			controls.style.gap = "6px";
			controls.style.flexShrink = "0";
			const playBtn = doc.createElement("button");
			playBtn.id = "soundway-pip-play";
			playBtn.type = "button";
			playBtn.style.padding = "6px 10px";
			playBtn.style.borderRadius = "9999px";
			playBtn.style.border = "none";
			playBtn.style.background = "#F4F4F5";
			playBtn.style.color = "#0A0A0C";
			playBtn.style.fontSize = "11px";
			playBtn.style.fontWeight = "600";
			playBtn.style.cursor = "pointer";
			playBtn.onclick = () => handleTogglePlay();
			const nextBtn = doc.createElement("button");
			nextBtn.type = "button";
			nextBtn.textContent = "Next";
			nextBtn.style.padding = "6px 10px";
			nextBtn.style.borderRadius = "9999px";
			nextBtn.style.border = "1px solid rgba(255,255,255,0.16)";
			nextBtn.style.background = "rgba(255,255,255,0.08)";
			nextBtn.style.color = "#F4F4F5";
			nextBtn.style.fontSize = "11px";
			nextBtn.style.fontWeight = "600";
			nextBtn.style.cursor = "pointer";
			nextBtn.onclick = () => handleNextTrack(false);
			controls.appendChild(playBtn);
			controls.appendChild(nextBtn);
			row.appendChild(img);
			row.appendChild(meta);
			row.appendChild(controls);
			const lyric = doc.createElement("div");
			lyric.id = "soundway-pip-lyric";
			lyric.style.fontSize = "12px";
			lyric.style.color = "#E4E4E7";
			lyric.style.whiteSpace = "nowrap";
			lyric.style.overflow = "hidden";
			lyric.style.textOverflow = "ellipsis";
			card.appendChild(row);
			card.appendChild(lyric);
			doc.body.appendChild(card);
			pipWin.addEventListener("pagehide", () => {
				if (pipWindowRef.current === pipWin) pipWindowRef.current = null;
			});
			renderPipWindowContent(pipWin);
		} catch {
			showAudioToast("Browser tidak mengizinkan jendela Picture-in-Picture saat ini.");
		}
	}, [
		handleNextTrack,
		handleTogglePlay,
		renderPipWindowContent,
		showAudioToast
	]);
	const handleChangeCapsuleDisplayMode = (0, import_react.useCallback)((mode) => {
		setCapsuleDisplayMode(mode);
		setCapsuleDismissedTemp(false);
		const nextResolved = resolveEffectiveCapsuleMode(mode, capsuleCapability);
		if (mode === "notification_only") showAudioToast("Mode bersih aktif · Hanya Panel Notifikasi & Lock Screen");
		else {
			maybePromptOverlayPermission(true);
			if (mode === "always_mini") showAudioToast("Kapsul Mini Soundway aktif beserta lirik");
			else showAudioToast(nextResolved.reasonLabel);
		}
	}, [
		capsuleCapability,
		maybePromptOverlayPermission,
		showAudioToast
	]);
	const handleDismissCapsuleTemporary = (0, import_react.useCallback)(() => {
		setCapsuleDismissedTemp(true);
		showAudioToast("Kapsul disembunyikan sementara · Lagu tetap berputar");
	}, [showAudioToast]);
	const handleSearchSubmit = (0, import_react.useCallback)(async (term) => {
		const clean = term.trim();
		if (!clean) return;
		setSearchHistory((prev) => addSearchHistoryItem(prev, clean));
		setIsSearching(true);
		setHasSearched(true);
		try {
			const tracks = await searchAllCatalogs(clean);
			setSearchResults(tracks);
		} catch {
			setSearchResults([]);
		} finally {
			setIsSearching(false);
		}
	}, []);
	const handleClearSearch = (0, import_react.useCallback)(() => {
		setSearchQuery("");
		setSearchResults([]);
		setHasSearched(false);
		setIsSearching(false);
	}, []);
	const handleCreatePlaylist = (0, import_react.useCallback)((name) => {
		const created = createPlaylistEntry(name);
		setPlaylists((prev) => [created, ...prev]);
	}, []);
	const handleDeletePlaylist = (0, import_react.useCallback)((playlistId) => {
		setPlaylists((prev) => deletePlaylistById(prev, playlistId));
	}, []);
	const handleAddTrackToPlaylist = (0, import_react.useCallback)((playlistId, track, effect) => {
		setPlaylists((prev) => addTrackToPlaylist(prev, playlistId, track, effect));
	}, []);
	const handleCreateAndAdd = (0, import_react.useCallback)((playlistName, track, effect) => {
		const created = createPlaylistEntry(playlistName);
		setPlaylists((prev) => addTrackToPlaylist([created, ...prev], created.id, track, effect));
	}, []);
	const handleRemoveTrackFromPlaylist = (0, import_react.useCallback)((playlistId, trackId) => {
		setPlaylists((prev) => removeTrackFromPlaylist(prev, playlistId, trackId));
	}, []);
	const activeGlowColor = useAdaptiveGlowColor(currentTrack?.artworkUrl, currentTrack?.fallbackColor || "#71717A");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative h-[100dvh] w-full bg-[#0A0A0C] text-[#F4F4F5] flex flex-col overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AmbientMeshGlow, {
				glowColor: currentTrack ? activeGlowColor : "#64748B",
				isPlaying: engineState.isPlaying,
				isLoading: engineState.isLoading,
				variant: "hero"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorBoundary, {
				silent: true,
				children: effectiveCapsule.showFloatingCapsule && !capsuleDismissedTemp && currentTrack && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DynamicIsland, {
					currentTrack,
					isPlaying: engineState.isPlaying,
					isLoading: engineState.isLoading,
					effect: engineState.effect,
					deviceStatus: engineState.deviceStatus,
					glowColor: activeGlowColor,
					syncedLines: activeTrackLyrics,
					matchedLyricDuration: activeMatchedLyricDuration,
					trackDuration: engineState.duration,
					showActiveLyrics: effectiveCapsule.showActiveLyricsInCapsule,
					onDismissTemporary: handleDismissCapsuleTemporary,
					onTogglePlay: handleTogglePlay,
					onNext: () => handleNextTrack(false),
					onToggleEightD: handleToggleEightD
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				ref: mainScrollRef,
				className: "flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden touch-pan-y overscroll-y-contain",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 ${effectiveCapsule.showFloatingCapsule && !capsuleDismissedTemp && currentTrack ? "pt-16" : "pt-4 sm:pt-6"} ${activeTab === "beranda" ? currentTrack ? "pb-12" : "pb-0" : currentTrack ? "pb-44" : "pb-36"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AnimatePresence, {
						mode: "wait",
						initial: false,
						children: [
							activeTab === "beranda" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
								initial: {
									opacity: 0,
									y: 8
								},
								animate: {
									opacity: 1,
									y: 0
								},
								exit: {
									opacity: 0,
									y: -6
								},
								transition: {
									duration: .2,
									ease: [
										.22,
										1,
										.36,
										1
									]
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeView, {
									selectedMood,
									onSelectMood: setSelectedMood,
									tracks: homeTracks,
									youtubeTrendingTracks,
									crossPlatformHitTracks,
									personalizedTracks,
									personalizedSubtitle,
									isPersonalizedLoading,
									selectedEra,
									onSelectEra: setSelectedEra,
									eraTracks,
									isEraLoading,
									currentTrack,
									isPlaying: engineState.isPlaying,
									isLoading: engineState.isLoading,
									isHomeLoading,
									effect: engineState.effect,
									deviceStatus: engineState.deviceStatus,
									onPlayTrack: (track, list) => void handlePlayTrack(track, list),
									onTogglePlay: handleTogglePlay,
									onOpenEffects: () => setEffectsOpen(true),
									onOpenFullPlayer: () => setFullPlayerOpen(true)
								})
							}, "tab-beranda"),
							activeTab === "cari" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
								initial: {
									opacity: 0,
									y: 8
								},
								animate: {
									opacity: 1,
									y: 0
								},
								exit: {
									opacity: 0,
									y: -6
								},
								transition: {
									duration: .2,
									ease: [
										.22,
										1,
										.36,
										1
									]
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchView, {
									query: searchQuery,
									onQueryChange: setSearchQuery,
									onSearchSubmit: (q) => void handleSearchSubmit(q),
									onClearSearch: handleClearSearch,
									results: searchResults,
									viralTracks: youtubeTrendingTracks,
									isSearching,
									hasSearched,
									history: searchHistory,
									onRemoveHistory: (term) => setSearchHistory((prev) => removeSearchHistoryItem(prev, term)),
									onClearHistory: () => setSearchHistory([]),
									currentTrack,
									isPlaying: engineState.isPlaying,
									isLoading: engineState.isLoading,
									likedTrackIds,
									onToggleLike: handleToggleLike,
									onPlayTrack: (track, list) => void handlePlayTrack(track, list),
									onTogglePlay: handleTogglePlay,
									onOpenFullPlayer: () => setFullPlayerOpen(true),
									onSaveTrackToPlaylist: (track) => setTrackToSave(track)
								})
							}, "tab-cari"),
							activeTab === "koleksi" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
								initial: {
									opacity: 0,
									y: 8
								},
								animate: {
									opacity: 1,
									y: 0
								},
								exit: {
									opacity: 0,
									y: -6
								},
								transition: {
									duration: .2,
									ease: [
										.22,
										1,
										.36,
										1
									]
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LibraryView, {
									playlists,
									likedTracks,
									currentTrack,
									isPlaying: engineState.isPlaying,
									isLoading: engineState.isLoading,
									onCreatePlaylist: handleCreatePlaylist,
									onDeletePlaylist: handleDeletePlaylist,
									onRemoveTrack: handleRemoveTrackFromPlaylist,
									onToggleLike: handleToggleLike,
									onTogglePlay: handleTogglePlay,
									onOpenFullPlayer: () => setFullPlayerOpen(true),
									onPlayTrackWithEffect: (track, savedEffect, list, isCustomPlaylist) => void handlePlayTrack(track, list, savedEffect, Boolean(isCustomPlaylist))
								})
							}, "tab-koleksi")
						]
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed bottom-0 left-0 right-0 z-40 pointer-events-none",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: currentTrack && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
					initial: {
						opacity: 0,
						y: 18,
						scale: .96
					},
					animate: {
						opacity: 1,
						y: 0,
						scale: 1
					},
					exit: {
						opacity: 0,
						y: 16,
						scale: .96
					},
					transition: {
						duration: .28,
						ease: [
							.22,
							1,
							.36,
							1
						]
					},
					className: "max-w-lg mx-auto px-3.5 pb-2.5 pointer-events-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniPlayer, {
						track: currentTrack,
						isPlaying: engineState.isPlaying,
						isLoading: engineState.isLoading,
						effect: engineState.effect,
						eightDActive: engineState.deviceStatus.eightDActive && engineState.deviceStatus.twsConnected,
						duration: engineState.duration,
						glowColor: activeGlowColor,
						onExpand: () => setFullPlayerOpen(true),
						onTogglePlay: handleTogglePlay,
						onNext: () => handleNextTrack(false),
						onPrev: handlePrevTrack
					})
				}, "floating-sonic-pill") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					"aria-label": "Navigasi utama",
					className: "pointer-events-auto bg-[#121215]/95 border-t border-white/[0.06] pb-[env(safe-area-inset-bottom)]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "max-w-lg mx-auto grid grid-cols-3 h-14",
						children: [
							{
								id: "beranda",
								label: "Beranda",
								icon: House
							},
							{
								id: "cari",
								label: "Cari",
								icon: Search
							},
							{
								id: "koleksi",
								label: "Koleksi",
								icon: Library
							}
						].map((tab) => {
							const Icon = tab.icon;
							const active = activeTab === tab.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab(tab.id),
								"aria-current": active ? "page" : void 0,
								className: `flex flex-col items-center justify-center gap-0.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.94] ${active ? "text-[#F4F4F5]" : "text-[#71717A] hover:text-[#A1A1AA]"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									size: 20,
									strokeWidth: active ? 2.2 : 1.7
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-medium tracking-tight",
									children: tab.label
								})]
							}, tab.id);
						})
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorBoundary, {
				silent: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: fullPlayerOpen && currentTrack && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FullPlayer, {
					track: currentTrack,
					transitionDirection: trackTransitionDir,
					isPlaying: engineState.isPlaying,
					isLoading: engineState.isLoading,
					duration: engineState.duration,
					effect: engineState.effect,
					deviceStatus: engineState.deviceStatus,
					isLiked: likedTrackIds.has(currentTrack.id),
					repeatMode,
					lyricsTextSize,
					autoDjMixActive: engineState.autoDjMixActive,
					smartHookActive: engineState.smartHookActive,
					sleepTimerLabel,
					onToggleLike: handleToggleLike,
					onToggleEightD: handleToggleEightD,
					onCycleRepeat: handleCycleRepeat,
					onToggleAutoDjMix: handleToggleAutoDjMix,
					onToggleSmartHook: handleToggleSmartHook,
					onOpenSettings: (tab = "settings") => {
						setPlayerSettingsTab(tab);
						setPlayerSettingsOpen(true);
					},
					onClose: () => setFullPlayerOpen(false),
					onTogglePlay: handleTogglePlay,
					onNext: () => handleNextTrack(false),
					onPrev: handlePrevTrack,
					onSeek: (sec) => soundclubEngine.seekTo(sec),
					onSelectEffect: (eff) => soundclubEngine.setEffect(eff),
					onSaveToPlaylist: (track) => setTrackToSave(track)
				}) })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorBoundary, {
				silent: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Suspense, {
					fallback: null,
					children: [
						playerSettingsOpen && currentTrack && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayerSettingsSheet, {
							open: playerSettingsOpen,
							initialTab: playerSettingsTab,
							onClose: () => setPlayerSettingsOpen(false),
							track: currentTrack,
							duration: engineState.duration,
							masterVolume,
							onChangeMasterVolume: handleChangeMasterVolume,
							lyricsTextSize,
							onChangeLyricsTextSize: setLyricsTextSize,
							nightComfortActive: engineState.nightComfortActive,
							onToggleNightComfort: (enabled) => soundclubEngine.setNightComfortMode(enabled),
							autoSkipIntroOutro: engineState.autoSkipIntroOutro,
							onToggleAutoSkipIntroOutro: (enabled) => soundclubEngine.setAutoSkipIntroOutroEnabled(enabled),
							capsuleDisplayMode,
							onChangeCapsuleDisplayMode: handleChangeCapsuleDisplayMode,
							capsuleCapability,
							capsuleDismissedTemp: effectiveCapsule.showFloatingCapsule && capsuleDismissedTemp,
							onRestoreCapsule: () => setCapsuleDismissedTemp(false),
							isNativeAndroid,
							overlayPermissionGranted,
							onRequestOverlayPermission: () => void requestOverlayPermission(),
							sleepTimer: sleepTimerState ? {
								preset: sleepTimerState.preset,
								totalMs: sleepTimerState.totalMs,
								remainingMs: sleepTimerState.remainingMs
							} : null,
							onSelectSleepTimer: handleSelectSleepTimer,
							onCancelSleepTimer: handleCancelSleepTimer
						}),
						effectsOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EffectsModal, {
							open: effectsOpen,
							onClose: () => setEffectsOpen(false),
							effect: engineState.effect,
							onSelectEffect: (eff) => soundclubEngine.setEffect(eff),
							deviceStatus: engineState.deviceStatus,
							onToggleEightD: handleToggleEightD,
							onToggleTwsDemo: (connected) => soundclubEngine.simulateTwsConnection(connected)
						}),
						trackToSave && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AddToPlaylistModal, {
							track: trackToSave,
							activeEffect: engineState.effect,
							playlists,
							onClose: () => setTrackToSave(null),
							onAddTrack: handleAddTrackToPlaylist,
							onCreateAndAdd: handleCreateAndAdd
						}),
						updateSheetOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReleaseUpdateSheet, {
							open: updateSheetOpen,
							mode: updateSheetMode,
							availableRelease,
							isChecking: isCheckingUpdates,
							checkStatus: updateCheckStatus,
							onDeferUpdate: handleDeferUpdate,
							onClose: () => setUpdateSheetOpen(false),
							onRetryCheck: () => void runAppUpdateCheck("manual")
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: showStudioSplash && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioSplashScreen, { onComplete: () => setShowStudioSplash(false) }) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: overlayPromptOpen && !overlayPermissionGranted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
				initial: { opacity: 0 },
				animate: { opacity: 1 },
				exit: { opacity: 0 },
				transition: {
					duration: .2,
					ease: [
						.22,
						1,
						.36,
						1
					]
				},
				onClick: () => {
					overlayPromptShownRef.current = true;
					try {
						localStorage.setItem("soundway_overlay_prompt_dismissed_v1", "1");
					} catch {}
					setOverlayPromptOpen(false);
				},
				className: "fixed inset-0 z-[85] bg-black/75 flex items-end sm:items-center justify-center p-4",
				role: "dialog",
				"aria-modal": "true",
				"aria-label": "Aktifkan Dynamic Island",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
					initial: {
						y: 24,
						opacity: 0,
						scale: .97
					},
					animate: {
						y: 0,
						opacity: 1,
						scale: 1
					},
					exit: {
						y: 20,
						opacity: 0,
						scale: .97
					},
					transition: {
						duration: .24,
						ease: [
							.22,
							1,
							.36,
							1
						]
					},
					onClick: (e) => e.stopPropagation(),
					className: "w-full max-w-sm rounded-3xl bg-[#0C0C0E] border border-white/10 p-5 shadow-[0_20px_48px_rgba(0,0,0,0.85)] space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-semibold text-[#F4F4F5] tracking-tight",
							children: "Aktifkan Dynamic Island"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#A1A1AA] leading-relaxed",
							children: "Izinkan Soundway tampil di atas aplikasi lain agar Dynamic Island dan lirik langsung tetap muncul di sekitar kamera depan saat kamu membuka aplikasi lain."
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								overlayPromptShownRef.current = true;
								try {
									localStorage.setItem("soundway_overlay_prompt_dismissed_v1", "1");
								} catch {}
								setOverlayPromptOpen(false);
							},
							className: "min-h-[42px] px-4 rounded-xl bg-white/[0.06] text-xs font-semibold text-[#D4D4D8] hover:bg-white/[0.1] active:scale-[0.98] transition-all",
							children: "Nanti"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								overlayPromptShownRef.current = true;
								setOverlayPromptOpen(false);
								requestOverlayPermission();
							},
							className: "min-h-[42px] px-4 rounded-xl bg-[#F4F4F5] text-xs font-semibold text-[#0A0A0C] hover:bg-white active:scale-[0.98] transition-all",
							children: "Aktifkan Dynamic Island"
						})]
					})]
				})
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: audioToast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
				initial: {
					opacity: 0,
					y: -14,
					scale: .96
				},
				animate: {
					opacity: 1,
					y: 0,
					scale: 1
				},
				exit: {
					opacity: 0,
					y: -10,
					scale: .96
				},
				transition: {
					duration: .24,
					ease: [
						.22,
						1,
						.36,
						1
					]
				},
				role: "status",
				"aria-live": "polite",
				className: "fixed top-16 left-0 right-0 z-[80] flex justify-center px-4 pointer-events-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pointer-events-auto max-w-sm w-auto rounded-2xl bg-[#121215]/95 border border-white/15 px-4 py-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.72)] flex items-center gap-2.5 text-xs font-medium text-[#F4F4F5]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, {
						size: 15,
						className: "text-[#E4E4E7] shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "leading-snug",
						children: audioToast
					})]
				})
			}, audioToast) })
		]
	}) });
}
// src/main.tsx
(0, import_client.createRoot)(document.getElementById("root")).render(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(App, {}) }));
export { formatDuration as a, SlidersHorizontal as c, Headphones as d, Disc3 as f, estimateTrackBpm as i, Plus as l, APP_VERSION as n, getEffectLabel as o, createLucideIcon as p, CHANGELOG as r, X as s, downloadAndInstallReleaseApk as t, Moon as u };
