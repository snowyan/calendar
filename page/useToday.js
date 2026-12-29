// page/useToday.js: today, which becomes tomorrow while the calendar stays open.
import { useEffect, useState } from "react"
import { today } from "../format/days.js"

export function useToday() {
	const [day, setDay] = useState(today())
	useEffect(() => {
		const timer = setInterval(() => setDay(today()), 20000)
		return () => clearInterval(timer)
	}, [])
	return day
}
