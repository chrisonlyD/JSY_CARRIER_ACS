import request from '@/utils/request'

// 查询其他入库列表
export function listStockin(query) {
    return request({
        url: '/system/logistics/stock/stockin/list',
        method: 'get',
        params: query
    })
}
// 查询其他入库列表
export function listStockin2(query) {
  return request({
    url: '/system/logistics/stock/stockin/s/list',
    method: 'get',
    params: query
  })
}

// 查询其他入库详细
export function getStockin(id) {
    return request({
        url: '/system/logistics/stock/stockin/' + id,
        method: 'get'
    })
}
// 通过其他入库CODE查询其他入库单详情物料
export function getStockinDetails(code) {
  return request({
    url: '/system/logistics/stock/stockindetail/s/' + code,
    method: 'get'
  })
}
// 新增其他入库
export function addStockin(data) {
    return request({
        url: '/system/logistics/stock/stockin',
        method: 'post',
        data: data
    })
}

// 修改其他入库
export function updateStockin(data) {
    return request({
        url: '/system/logistics/stock/stockin',
        method: 'put',
        data: data
    })
}

// 删除其他入库
export function delStockin(data) {
    return request({
        url: '/system/logistics/stock/stockin/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
//新增页面预收货NO和制单人回显
export function getStockinCodeAndCreate(query) {
  return request({
    url: '/system/logistics/stock/stockin/getStockinCodeAndCreate',
    method: 'get',
    params: query
  })
}

// 查询其他出入库载具编码和载具绑定列表
export function getBindList(str,number) {
  return request({
      url: '/system/logistics/stock/stockindetail/materialList/'+str+'/'+number,
      method: 'get'
  })
}

