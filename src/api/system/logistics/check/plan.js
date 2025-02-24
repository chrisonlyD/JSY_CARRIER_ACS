import request from '@/utils/request'

// 查询盘点计划列表
export function listPlan(query) {
    return request({
        url: '/system/check/plan/list',
        method: 'get',
        params: query
    })
}

// 查询盘点计划列表
export function getCheckStockMaterial(query) {
  return request({
    url: '/system/check/checkresult/getCheckStockMaterial',
    method: 'get',
    params: query
  })
}
// 查询盘点计划详细
export function getPlan(id) {
    return request({
        url: '/system/check/plan/' + id,
        method: 'get'
    })
}

// 修改盘点计划状态
export function updatePlanStatus(id) {
  return request({
    url: '/system/check/plan/s/' + id,
    method: 'get'
  })
}

// 查询盘点计划详细
export function getCheckResult(code) {
  return request({
    url: '/system/check/checkresult/s/' + code,
    method: 'get'
  })
}

// 查询盘点记录
export function getCheckRecord(code) {
  return request({
    url: '/system/check/checkrecord/s/' + code,
    method: 'get'
  })
}
// 新增盘点计划
export function addPlan(data) {
    return request({
        url: '/system/check/plan',
        method: 'post',
        data: data
    })
}

// 修改盘点计划
export function updatePlan(data) {
    return request({
        url: '/system/check/plan',
        method: 'put',
        data: data
    })
}
// 修改盘点计划
export function updatePlan2(data) {
  return request({
    url: '/system/check/plan/updateCheckStock',
    method: 'put',
    data: data
  })
}
// 删除盘点计划
export function delPlan(data) {
    return request({
        url: '/system/check/plan/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}

//新增页面预收货NO和制单人回显
export function getCheckPlanCodeAndCreate(query) {
  return request({
    url: '/system/check/plan/getCheckPlanCodeAndCreate',
    method: 'get',
    params: query
  })
}

//新增页面预收货NO和制单人回显
export function getStockMaterial(query) {
  return request({
    url: '/system/stock/getStockMaterial',
    method: 'get',
    params: query
  })
}
