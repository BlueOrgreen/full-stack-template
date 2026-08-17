import type { HealthResponse, Result } from '@fsai/shared-types'
import { http } from './http'
import { unwrapResult } from './result'

export const healthApi = {
  health: async (): Promise<HealthResponse> => {
    const res = await http.get<HealthResponse>('/health')
    return unwrapResult(res.data as unknown as Result<HealthResponse>)
  },
}
