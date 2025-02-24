import request from '@/utils/request'

// 查询价格管理列表
export function listPrice(query) {
    return request({
        url: '/system/sys/price/list',
        method: 'get',
        params: query
    })
}

// 查询供应商-价格
export function getCustomerPrice(query) {
  return request({
    url: '/system/sys/price/getCustomerPrice',
    method: 'get',
    params: query
  })
}
// 物料客户价格表
export function listCustomerAndPrice(query) {
  return request({
    url: '/system/sys/price/getCustomerAndPriceList',
    method: 'get',
    params: query
  })
}

// 查询价格管理详细
export function getPrice(id) {
    return request({
        url: '/system/sys/price/' + id,
        method: 'get'
    })
}

// 新增价格管理
export function addPrice(data) {
    return request({
        url: '/system/sys/price',
        method: 'post',
        data: data
    })
}

// 修改价格管理
export function updatePrice(data) {
    return request({
        url: '/system/sys/price',
        method: 'put',
        data: data
    })
}

// 删除价格管理
export function delPrice(data) {
    return request({
        url: '/system/sys/price/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
// 查询客户下拉框列表
export function getCustomerCodeSelect(query) {
  return request({
    url: '/system/sys/price/customerCodeName',
    method: 'get',
    params: query
  })
}

// 查询新增表格列表
export function SelectionChangeMaterial(query) {
  return request({
    url: '/system/sys/price/MaterialList',
    method: 'get',
    params: query
  })
}

