import { create } from 'zustand'

const useRoverStore = create((set) => ({
  // Rover state
  position: { x: 0, y: 2, z: 0 },
  rotation: 0,
  speed: 0,
  turnSpeed: 0,

  // Sensor readings
  sensors: {
    co: 0,
    methane: 0,
    smoke: 0
  },

  // Controls
  keys: {},

  // Actions
  setPosition: (position) => set({ position }),
  setRotation: (rotation) => set({ rotation }),
  setSpeed: (speed) => set({ speed }),
  setTurnSpeed: (turnSpeed) => set({ turnSpeed }),
  setSensorReadings: (sensors) => set({ sensors }),
  setKey: (key, value) => set((state) => ({
    keys: { ...state.keys, [key]: value }
  })),
  resetKeys: () => set({ keys: {} })
}))

export default useRoverStore
