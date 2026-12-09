/// <reference types="vite/client" />
import type { TurcopolesApi } from '../../shared/types'

declare global {
  interface Window { turcopoles: TurcopolesApi }
}
