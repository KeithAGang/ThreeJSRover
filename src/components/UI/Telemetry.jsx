import { useEffect, useState } from 'react'
import useRoverStore from '../../store/useRoverStore'

export default function Telemetry() {
  const { position, speed } = useRoverStore()
  const [displaySpeed, setDisplaySpeed] = useState(0)

  useEffect(() => {
    // Convert simulation speed to m/s display
    setDisplaySpeed((Math.abs(speed) * 20).toFixed(2))
  }, [speed])

  return (
    <div className="telemetry-container">
      <div className="telemetry-panel">
        <h3>Rover Telemetry</h3>
        <div className="telemetry-item">
          <span className="label">Speed:</span>
          <span>{displaySpeed}</span> m/s
        </div>
        <div className="telemetry-item">
          <span className="label">Position:</span>
          <span>
            {position.x.toFixed(1)}, {position.y.toFixed(1)}, {position.z.toFixed(1)}
          </span>
        </div>
      </div>
    </div>
  )
}
