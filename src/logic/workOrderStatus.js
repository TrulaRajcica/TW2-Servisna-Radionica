export const WORK_ORDER_STATUS = {
  RECEIVED: 'received',
  IN_PROGRESS: 'in-progress',
  DONE: 'done',
  PICKED_UP: 'picked-up',
  CANCELLED: 'cancelled',
}

const TRANSITIONS = {
  [WORK_ORDER_STATUS.RECEIVED]: [WORK_ORDER_STATUS.IN_PROGRESS, WORK_ORDER_STATUS.CANCELLED],
  [WORK_ORDER_STATUS.IN_PROGRESS]: [WORK_ORDER_STATUS.DONE, WORK_ORDER_STATUS.CANCELLED],
  [WORK_ORDER_STATUS.DONE]: [WORK_ORDER_STATUS.PICKED_UP],
  [WORK_ORDER_STATUS.PICKED_UP]: [],
  [WORK_ORDER_STATUS.CANCELLED]: [],
}

const STATUS_LABELS = {
  [WORK_ORDER_STATUS.RECEIVED]: 'Zaprimljen',
  [WORK_ORDER_STATUS.IN_PROGRESS]: 'U radu',
  [WORK_ORDER_STATUS.DONE]: 'Gotov',
  [WORK_ORDER_STATUS.PICKED_UP]: 'Preuzet',
  [WORK_ORDER_STATUS.CANCELLED]: 'Otkazan',
}

const OPEN_STATUSES = [
  WORK_ORDER_STATUS.RECEIVED,
  WORK_ORDER_STATUS.IN_PROGRESS,
  WORK_ORDER_STATUS.DONE,
]

export const nextStatuses = (status) => TRANSITIONS[status] ?? []
export const canTransition = (from, to) => nextStatuses(from).includes(to)
export const statusLabel = (status) => STATUS_LABELS[status] ?? status
export const isOpen = (status) => OPEN_STATUSES.includes(status)