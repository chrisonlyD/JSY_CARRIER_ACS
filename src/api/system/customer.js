import request from '@/utils/request'

// 根据客户CODE查询客户
export function listCustomer2(query) {
    return request({
        url: '/system/sys/customer/queryByCustomerCode',
      method: 'get',
      params: query
    })
}
// 查询客户分页列表
export function listCustomer1(query) {
  return request({
    url: '/system/sys/customer/list',
    method: 'get',
    params: query
  })
}


// 查询客户列表
export function listCustomer(query) {
  return request({
    url: '/system/sys/customer/list2',
    method: 'get',
    params: query
  })
}

// 查询客户表详细
export function getCustomer(id) {
    return request({
        url: '/system/sys/customer/' + id,
        method: 'get'
    })
}

//  根据送货单ID查询单位联系人电话
export function selectDeliveryId(id){
  return request({
    url: '/system/sys/customer/selectDeliveryId/' + id,
    method: 'get'
  })
}

// 新增客户表
export function addCustomer(data) {
    return request({
        url: '/system/sys/customer',
        method: 'post',
        data: data
    })
}

// 修改客户表
export function updateCustomer(data) {
    return request({
        url: '/system/sys/customer',
        method: 'put',
        data: data
    })
}

// 删除客户表
export function delCustomer(data) {
    return request({
        url: '/system/sys/customer/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
// 不良品返回查询客服
export function listCustomerList(query) {
    return request({
        url: '/system/sys/customer/listCustomer',
        method: 'get',
        params: query
    })
  }
//新增页面预收货NO和制单人回显
export function getCustomerCode(query) {
  return request({
    url: '/system/sys/customer/getCustomerCode',
    method: 'get',
    params: query
  })
}
