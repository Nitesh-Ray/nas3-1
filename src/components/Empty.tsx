import Chibi from './Chibi'

// Data na ho to khaali chart ki jagah ye dikhao
export default function Empty({ text = 'Is selection ke liye data nahi mila.' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center">
      <Chibi name="sleepy" size={96} />
      <p className="font-mono text-sm text-muted">{text}</p>
    </div>
  )
}
