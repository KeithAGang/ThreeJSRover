import { useEffect, useState } from 'react'
import useRoverStore from '../../store/useRoverStore'

function SensorBar({ value, maxValue, label, sensorId }) {
  const percentage = Math.min((value / maxValue) * 100, 100)

  let barClass = 'bar-fill'
  let valueClass = 'sensor-value safe'

  if (value > maxValue * 0.5) {
    barClass = 'bar-fill danger'
    valueClass = 'sensor-value danger'
  } else if (value > maxValue * 0.25) {
    barClass = 'bar-fill warning'
    valueClass = 'sensor-value warning'
  }

  return (
    <div className="sensor-item">
      <span className="label">{label}:</span>
      <span className={valueClass}>{value}</span> ppm
      <div className="sensor-bar">
        <div className={barClass} style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  )
}

export default function GasSensors() {
  const { sensors } = useRoverStore()
  const [warnings, setWarnings] = useState([])

  useEffect(() => {
    const newWarnings = []

    if (sensors.co > 100) {
      newWarnings.push('⚠ DANGER: High CO levels!')
    }
    if (sensors.methane > 250) {
      newWarnings.push('⚠ DANGER: Explosive methane levels!')
    }
    if (sensors.smoke > 75) {
      newWarnings.push('⚠ WARNING: High smoke detected!')
    }

    setWarnings(newWarnings)
  }, [sensors])

  return (
    <div style={{ position: 'absolute', top: '120px', right: '10px', width: '300px', zIndex: 100 }}>
      <div className="sensor-panel">
        <h3>Gas Sensors</h3>
        <SensorBar
          value={sensors.co}
          maxValue={200}
          label="CO (MQ-7)"
          sensorId="co"
        />
        <SensorBar
          value={sensors.methane}
          maxValue={500}
          label="Methane (MQ-4)"
          sensorId="methane"
        />
        <SensorBar
          value={sensors.smoke}
          maxValue={150}
          label="Smoke (MQ-2)"
          sensorId="smoke"
        />
      </div>

      {warnings.length > 0 && (
        <div className="sensor-panel" style={{ marginTop: '10px' }}>
          <h3>Status</h3>
          {warnings.map((warning, i) => (
            <div key={i} className="warning-message">
              {warning}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
