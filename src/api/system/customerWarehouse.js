import request from '@/utils/request'

// 查询客户表列表
export function listCustomerWarehouse(query) {
    return request({
        url: '/system/customerWarehouse/list',
        method: 'get',
        params: query
    })
}

// 新增客户物料关联表数据
export function addCustomerWarehouse(data) {
    return request({
        url: '/system/customerWarehouse',
        method: 'post',
        data: data
    })
}

// 删除客户表
export function delCustomerWarehouse(data) {
    return request({
        url: '/system/customerWarehouse/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
// 查询客户下拉框列表
export function getCustomerWarehouse(query) {
    return request({
      url: '/system/customerWarehouse/customerCodeName',
      method: 'get',
      params: query
    })
  }
  
  // 查询新增表格列表
export function SelectionChangeMaterial(query) {
    return request({
      url: '/system/customerWarehouse/WarehouselList',
      method: 'get',
      params: query
    })
  }
  