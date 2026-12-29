// page/icons.js: the icons the page and the stickers draw, Lucide's (lucide.dev, ISC license). A sticker names one
// as lucide-cake.
const FILES = import.meta.glob(
	[
		"../node_modules/lucide-static/icons/{pin,cake,plane,pill,backpack,party-popper,volleyball,music}.svg",
		"../node_modules/lucide-static/icons/{shopping-cart,book-open,pizza,briefcase,gift,car,dog,sprout}.svg",
		"../node_modules/lucide-static/icons/{lightbulb,star,heart,phone,brush-cleaning,dumbbell,palette}.svg",
		"../node_modules/lucide-static/icons/{gamepad-2,apple,coffee,pencil,wrench,wallet,tree-pine,house,baby}.svg",
		"../node_modules/lucide-static/icons/{cat,sun,moon,snowflake,umbrella,tent,bike,train-front,ship,camera}.svg",
		"../node_modules/lucide-static/icons/{film,ticket,utensils,wine,beer,stethoscope,syringe,scissors}.svg",
		"../node_modules/lucide-static/icons/{graduation-cap,church,flag,flame,users,user,video,laptop,receipt}.svg",
		"../node_modules/lucide-static/icons/{landmark,key,bell,map-pin,trophy,footprints,palmtree,chevron-left}.svg",
		"../node_modules/lucide-static/icons/{chevron-right,image,globe,folder-open,picture-in-picture-2,x,tag}.svg",
		"../node_modules/lucide-static/icons/{circle,circle-check,trash-2,plus,copy,external-link,file-text}.svg",
		"../node_modules/lucide-static/icons/{check}.svg",
	],
	{ query: "?raw", import: "default", eager: true, exhaustive: true },
)

export const ICONS = Object.fromEntries(
	Object.entries(FILES).map(([path, picture]) => {
		return [
			path.split("/").pop().replace(".svg", ""),
			picture.replace(/<!--.*?-->/s, "").replace(/^\s*<svg[^>]*>|<\/svg>\s*$/g, ""),
		]
	}),
)
