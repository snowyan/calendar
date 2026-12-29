// page/WidgetDialog.jsx: the widget on the desktop: whether it shows, how large, whether it comes with the computer.
import { useEffect, useState } from "react"
import { Dialog } from "./Dialog.jsx"
import { changeSetting, native, readSetting } from "./native.js"
import { FIRST_SIZE, SIZES } from "./widgetSizes.js"

function Switch({ label, isOn, title, onSwitch }) {
	return (
		<button className="switch" role="switch" aria-checked={isOn} title={title} onClick={() => onSwitch(!isOn)}>
			<span>{label}</span>
			<i />
		</button>
	)
}

export function WidgetDialog({ facts, onClose }) {
	const [setting, setSetting] = useState({})
	const [startsWithSystem, setStartsWithSystem] = useState(facts.startsWithSystem)
	useEffect(() => {
		readSetting("widget").then(setSetting)
	}, [])

	async function set(changes) {
		setSetting({ ...setting, ...changes })
		await changeSetting("widget", changes)
	}

	async function show(isShown) {
		await set({ isShown })
		if (isShown) {
			await native.showWidget()
		} else {
			// it looks at its setting and closes itself
		}
	}

	async function start(isOn) {
		setStartsWithSystem(await native.setStartsWithSystem(isOn))
		facts.startsWithSystem = isOn
	}

	return (
		<Dialog title="Widget" onClose={onClose}>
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
				{Object.entries(SIZES).map(([name, { label }]) => (
					<button
						key={name}
						className="button"
						aria-pressed={(setting.size ?? FIRST_SIZE) === name}
						onClick={() => set({ size: name })}
					>
						{label}
					</button>
				))}
			</div>
		</Dialog>
	)
}
