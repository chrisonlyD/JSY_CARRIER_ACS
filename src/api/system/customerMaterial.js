import request from '@/utils/request'

// 查询客户表列表
export function listCustomerMaterial(query) {
    return request({
        url: '/system/customerMaterial/list',
        method: 'get',
        params: query
    })
}

// 新增客户物料关联表数据
export function addCustomerMaterial(data) {
    return request({
        url: '/system/customerMaterial',
        method: 'post',
        data: data
    })
}

// 删除客户表
export function delCustomerMaterial(data) {
    return request({
        url: '/system/customerMaterial/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
// 查询客户下拉框列表
export function getCustomerCodeSelect(query) {
    return request({
      url: '/system/customerMaterial/customerCodeName',
      method: 'get',
      params: query
    })
  }
  
  // 查询新增表格列表
export function SelectionChangeMaterial(query) {
    return request({
      url: '/system/customerMaterial/MaterialList',
      method: 'get',
      params: query
    })
  }
  