import request from '@/utils/request'

// 查询【请填写功能名称】列表
export function listSynchronization(query) {
  return request({
    url: '/system/sale/synchronization/list',
    method: 'get',
    params: query
  })
}

// 查询【请填写功能名称】详细
export function getSynchronization(code) {
  return request({
    url: '/system/sale/synchronization/' + code,
    method: 'get'
  })
}

// 新增SRM同步采购订单生产销售订单
export function addSynchronization(data) {
  return request({
    url: '/system/sale/synchronization',
    method: 'post',
    data: data
  })
}
