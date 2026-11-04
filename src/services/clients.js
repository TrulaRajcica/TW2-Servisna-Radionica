import * as http from './http.js'

const RESOURCE = '/clients'

export const getAll = (params) => http.get(RESOURCE, params)

export const getOne = (id) => http.get(`${RESOURCE}/${id}`)