// page/WidgetPane.jsx: the widget on the desktop: whether it shows, how large, whether it comes with the computer.
import { useEffect, useState } from "react"
import { changeSetting, native, readSetting } from "./native.js"
import { Icon } from "./Icon.jsx"
import { FIRST_SIZE, SIZES } from "./widgetSizes.js"

function Switch({ label, isOn, title, onSwitch }) {
	return (
		<button className="switch" role="switch" aria-checked={isOn} title={title} onClick={() => onSwitch(!isOn)}>
			<span>{label}</span>
			<i />
		</button>
	)
}

export function WidgetPane({ facts }) {
	const [setting, setSetting] = useState({})
	const [startsWithSystem, setStartsWithSystem] = useState(facts.startsWithSystem)
	useEffect(() => {
		readSetting("widget").then(setSetting)
	}, [])

	async function set(changes) {
		setSetting((before) => ({ ...before, ...changes }))
		await changeSetting("widget", changes)
	}

	async function show(isShown) {
		// a widget just shown lies on top of the windows for a moment, to be found (WidgetView.jsx)
		await set({ isShown, shownAt: isShown ? Date.now() : 0 })
		if (isShown) {
			await native.showWidget()
		} else {
			// it looks at its setting and closes itself
		}
	}

	async function resize(size) {
		await set({ size })
		await show(true)
	}

	async function start(isOn) {
		setStartsWithSystem(await native.setStartsWithSystem(isOn))
		facts.startsWithSystem = isOn
	}

	return (
		<>
			<Switch
				label="Show Widget"
				isOn={setting.isShown === true}
				onSwitch={show}
				title="On the desktop, under your other windows"
			/>
			<Switch
				label="Open at Login"
				isOn={startsWithSystem}
				onSwitch={start}
				title="Shows the widget when you sign in to the computer"
			/>
			<div className="group">
				{Object.entries(SIZES).map(([name, { label, icon }]) => (
					<button
						key={name}
						className="button"
						aria-pressed={(setting.size ?? FIRST_SIZE) === name}
						onClick={() => resize(name)}
					>
						<Icon name={icon} /> {label}
					</button>
				))}
			</div>
		</>
	)
}
