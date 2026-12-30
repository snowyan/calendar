// page/PhotoVideo.jsx: the video behind the cover or a month: it plays once, without sound, when one comes to its page, and stays on its
// last frame. Who asked the system for less motion sees that last frame alone.
import { useRef, useState } from "react"
import "./PhotoVideo.css"

// the video's address, "" for none, undefined while it is being read
function videoOf(photo) {
	return matchMedia("(prefers-reduced-motion: reduce)").matches ? "" : photo.video
}

// what lies behind the page: the photo itself; under a video that has no frame to show yet the picture of the page before, so the
// woman is not seen before she has walked in
export function usePictureBehind(photo) {
	const seen = useRef({ name: "", picture: "none", behind: "none" })
	const name = photo.values.picture
	const { picture, behind } = seen.current
	seen.current = { name, picture: photo.picture, behind: seen.current.name === name ? behind : picture }
	return videoOf(photo) === "" ? photo.picture : seen.current.behind
}

export function PhotoVideo({ photo }) {
	const [ready, setReady] = useState("")
	const address = videoOf(photo)
	return address ? (
		<video
			key={address}
			className={`photo_video ${ready === address ? "" : "coming_in"}`}
			src={address}
			autoPlay
			muted
			playsInline
			disablePictureInPicture
			tabIndex={-1}
			aria-hidden="true"
			onLoadedData={() => setReady(address)}
		/>
	) : null
}
