// page/icons.js: the icons the page and the stickers draw, Lucide's (lucide.dev, ISC license). A sticker names one
// as lucide-cake.
const FOR_STICKERS = import.meta.glob(
	[
		"../node_modules/lucide-static/icons/{pin,cake,plane,pill,backpack,party-popper,volleyball,music}.svg",
		"../node_modules/lucide-static/icons/{shopping-cart,book-open,pizza,briefcase,gift,car,dog,sprout}.svg",
		"../node_modules/lucide-static/icons/{lightbulb,star,heart,phone,brush-cleaning,dumbbell,palette}.svg",
		"../node_modules/lucide-static/icons/{gamepad-2,apple,coffee,pencil,wrench,wallet,tree-pine,house,baby}.svg",
		"../node_modules/lucide-static/icons/{cat,sun,moon,snowflake,umbrella,tent,bike,train-front,ship,camera}.svg",
		"../node_modules/lucide-static/icons/{film,ticket,utensils,wine,beer,stethoscope,syringe,scissors}.svg",
		"../node_modules/lucide-static/icons/{graduation-cap,church,flag,flame,users,user,video,laptop,receipt}.svg",
		"../node_modules/lucide-static/icons/{landmark,key,bell,map-pin,trophy,footprints,palmtree}.svg",
	],
	{ query: "?raw", import: "default", eager: true, exhaustive: true },
)

const FOR_PAGE = import.meta.glob(
	[
		"../node_modules/lucide-static/icons/{chevron-left,chevron-right,x,tag,circle,circle-check,trash-2,plus,copy}.svg",
		"../node_modules/lucide-static/icons/{external-link,file-text,check,settings,square,square-check,paperclip}.svg",
		"../node_modules/lucide-static/icons/{image,image-plus,layout-grid,calendar,calendar-days,calendar-range}.svg",
		"../node_modules/lucide-static/icons/{calendar-plus,rotate-ccw,ban,panel-top,panel-bottom,panel-left}.svg",
		"../node_modules/lucide-static/icons/{panel-right,download,file-archive,import,folder-open,save,undo-2}.svg",
		"../node_modules/lucide-static/icons/{rectangle-horizontal,pipette,chart-column,clapperboard,quote}.svg",
	],
	{ query: "?raw", import: "default", eager: true, exhaustive: true },
)

function nameOf(path) {
	return path.split("/").pop().replace(".svg", "")
}

// the ones to pick from for a new sticker
export const STICKER_ICONS = Object.keys(FOR_STICKERS).map(nameOf)

export const ICONS = Object.fromEntries(
	Object.entries({ ...FOR_STICKERS, ...FOR_PAGE }).map(([path, picture]) => {
		return [
			nameOf(path),
			picture.replace(/<!--.*?-->/s, "").replace(/^\s*<svg[^>]*>|<\/svg>\s*$/g, ""),
		]
	}),
)
