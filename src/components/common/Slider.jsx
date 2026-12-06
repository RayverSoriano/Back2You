import { useState } from 'react'
import '../../styles/slider.css'

/**
 * Sliding two-panel effect.
 *
 * Renders two panes that swap with a horizontal slide, plus a gradient
 * overlay that travels across the card. Content is fully passed in.
 *
 * Props:
 *   left / right            – pane content (ReactNode), or ({ side, setSide }) => ReactNode
 *   leftOverlay /
 *   rightOverlay            – content for the gradient overlay panels
 *   defaultSide             – 'left' | 'right' for uncontrolled use (default 'left')
 *   side / onSideChange     – controlled mode
 *   renderOverlay           – ({ side, setSide }) => ReactNode  (overrides overlay panels)
 *   className               – extra classes on the card
 */
export default function Slider({
  left,
  right,
  leftOverlay,
  rightOverlay,
  defaultSide = 'left',
  side: controlledSide,
  onSideChange,
  renderOverlay,
  className = '',
}) {
  const [uncontrolled, setUncontrolled] = useState(defaultSide)
  const side = controlledSide ?? uncontrolled

  function setSide(next) {
    if (controlledSide === undefined) setUncontrolled(next)
    onSideChange?.(next)
  }

  const render = (content) =>
    typeof content === 'function' ? content({ side, setSide }) : content

  return (
    <div className={`sp-card ${className}`} data-side={side}>
      <div className="sp-pane sp-pane-left">{render(left)}</div>
      <div className="sp-pane sp-pane-right">{render(right)}</div>

      <div className="sp-overlay-container">
        <div className="sp-overlay">
          {renderOverlay ? (
            renderOverlay({ side, setSide })
          ) : (
            <>
              <div className="sp-overlay-panel sp-overlay-left">{render(leftOverlay)}</div>
              <div className="sp-overlay-panel sp-overlay-right">{render(rightOverlay)}</div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
