import request from '@/utils/request'

// 累积订单量占比
export function accumulateOrderVolume(query) {
  return request({
    url: '/system/largeScreen/saleOrder/accumulateOrderVolume',
    method: 'get',
    params: query
  })
}

//累积完成情况
export function accumulatedCompletionStatus(query) {
  return request({
    url: '/system/largeScreen/saleOrder/accumulatedCompletionStatus',
    method: 'get',
    params: query
  })
}

//累积情况
export function accumulatedSituation(query) {
  return request({
    url: '/system/largeScreen/saleOrder/accumulatedSituation',
    method: 'get',
    params: query
  })
}
