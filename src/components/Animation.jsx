// Plays one of the LottieFiles animations stored in public/lottie.
import { DotLottieReact } from '@lottiefiles/dotlottie-react'

export default function Animation({ name, size = 120, loop = true }) {
  return (
    <div className="animation" style={{ width: size, height: size }}>
      <DotLottieReact src={`/lottie/${name}.lottie`} loop={loop} autoplay />
    </div>
  )
}
