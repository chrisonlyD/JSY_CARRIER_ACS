import request from '@/utils/request'

// 查询库存列表
export function listStock(query) {
    return request({
        url: '/system/stock/list',
        method: 'get',
        params: query
    })
}

// 查询库存详细
export function getStock(id) {
    return request({
        url: '/ccgoy/tb/stock/' + id,
        method: 'get'
    })
}

// 新增库存
export function addStock(data) {
    return request({
        url: '/ccgoy/tb/stock',
        method: 'post',
        data: data
    })
}

// 修改库存
export function updateStock(data) {
    return request({
        url: '/ccgoy/tb/stock',
        method: 'put',
        data: data
    })
}

// 删除库存
export function delStock(data) {
    return request({
        url: '/ccgoy/tb/stock/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
// 查询库存列表
export function listStock11(query) {
    return request({
        url: '/system/stock/list11',
        method: 'get',
        params: query
    })
}

// 查询库存列表
export function listStock12(query) {
    return request({
        url: '/system/stock/list12',
        method: 'get',
        params: query
    })
}

// 导入库存数据
export function importStock(query) {
    return request({
        url: '/system/stock/importStock',
        method: 'get',
        params: query
    })
}



/*
 * 查询表头,参数custType为jc,bcs,gf,all
 */
export function queryDynamicHeaders(data) {
  return request({
    url: '/system/stock/queryDynamicHeaders',
    method: 'post',
    data: data
  })
}
  /*
   * 查询动态结果集
   */
  export function queryDynamicTableData(data) {
    return request({
      url: '/system/stock/queryDynamicTableData',
      method: 'post',
      data: data
    })
}
