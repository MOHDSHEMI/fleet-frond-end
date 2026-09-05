import api from '../services/api'

// ── Parties ───────────────────────────────────────────
// GET /parties  or  GET /parties?search=keyword
export const getParties = (search) =>
  api.get('/parties', { params: search ? { search } : {} }).then(r => r.data)

export const getParty = (id) => api.get(`/parties/${id}`).then(r => r.data)
export const createParty = (dto) => api.post('/parties', dto).then(r => r.data)
export const updateParty = (id, dto) => api.patch(`/parties/${id}`, dto).then(r => r.data)
export const deleteParty = (id) => api.delete(`/parties/${id}`).then(r => r.data)
export const restoreParty = (id) => api.patch(`/parties/${id}/restore`).then(r => r.data)

export const getCommitments = (partyId) =>
  api.get(`/parties/${partyId}/commitments`).then(r => r.data)

export const getCommitmentSummary = (partyId) =>
  api.get(`/parties/${partyId}/commitments/summary`).then(r => r.data)

export const createCommitment = (partyId, dto) =>
  api.post(`/parties/${partyId}/commitments`, dto).then(r => r.data)

export const updateCommitment = (partyId, cid, dto) =>
  api.patch(`/parties/${partyId}/commitments/${cid}`, dto).then(r => r.data)

export const deleteCommitment = (partyId, cid) =>
  api.delete(`/parties/${partyId}/commitments/${cid}`).then(r => r.data)