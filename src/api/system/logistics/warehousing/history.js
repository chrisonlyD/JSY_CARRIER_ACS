import request from '@/utils/request'

// 查询物料移动记录管理列表
export function listHistory(query) {
    return request({
        url: '/system/history/list',
        method: 'get',
        params: query
    })
}
// 查询物料移动记录管理列表
export function listHistory1(query) {
    return request({
        url: '/system/history/list1',
        method: 'get',
        params: query
    })
}
// 查询物料移动记录管理列表
export function listHistoryMoon(query) {
    return request({
        url: '/system/history/moon',
        method: 'get',
        params: query
    })
}
// 查询物料移动记录管理列表
export function listHistoryCollect(query) {
    return request({
        url: '/system/history/collect',
        method: 'get',
        params: query
    })
}

// 查询物料移动记录管理列表
export function listHistory2(query) {
    return request({
        url: '/system/history/list2',
        method: 'get',
        params: query
    })
}

// 查询物料移动记录管理列表
export function getHistorySaleList(query) {
  return request({
    url: '/system/history/getHistorySaleList',
    method: 'get',
    params: query
  })
}
// 查询物料移动记录管理列表
export function getHistorySaleList1(query) {
    return request({
      url: '/system/history/getHistorySaleList1',
      method: 'get',
      params: query
    })
  }
// 查询物料移动记录管理详细
export function getHistory(id) {
    return request({
        url: '/system/history/' + id,
        method: 'get'
    })
}

// 新增物料移动记录管理
export function addHistory(data) {
    return request({
        url: '/system/history',
        method: 'post',
        data: data
    })
}

// 修改物料移动记录管理
export function updateHistory(data) {
    return request({
        url: '/system/history',
        method: 'put',
        data: data
    })
}

// 删除物料移动记录管理
export function delHistory(data) {
    return request({
        url: '/system/history/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
