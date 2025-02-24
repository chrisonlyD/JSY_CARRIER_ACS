import request from '@/utils/request'

// 查询采购申请列表
export function listApply(query) {
    return request({
        url: '/system/purchase/apply/list',
        method: 'get',
        params: query
    })
}

// 查询采购申请列表
export function listApply2(query) {
  return request({
    url: '/system/purchase/apply/list2',
    method: 'get',
    params: query
  })
}

// 查询采购申请详细
export function getApply(id) {
    return request({
        url: '/system/purchase/apply/' + id,
        method: 'get'
    })
}
export function getApply2(code) {
  return request({
    url: '/system/purchase/apply/s/' + code,
    method: 'get'
  })
}

export function getPurchaseApplyByCode(code) {
  return request({
    url: '/system/purchase/apply/getPurchaseApplyByCode/' + code,
    method: 'get'
  })
}


// 新增采购申请
export function addApply(data) {
    return request({
        url: '/system/purchase/apply',
        method: 'post',
        data: data
    })
}

// 修改采购申请
export function updateApply(data) {
    return request({
        url: '/system/purchase/apply',
        method: 'put',
        data: data
    })
}

// 删除采购申请
export function delApply(data) {
    return request({
        url: '/system/purchase/apply/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
//查询物料列表
export function SelectionChangeMaterial(query) {
  return request({
    url: '/system/sys/material/materialList',
    method: 'get',
    params: query
  })
}

/*
 *  @Deprecated 优化启用
 *  新增页面物料需求单NO和制单人回显
 *
*/
export function getPurchaseCodeAndName(query) {
  return request({
    url: '/system/purchase/apply/CodeAndName',
    method: 'get',
    params: query
  })
}


//查询物料列表  酒企签收过账使用
export function materialListWinery(query) {
  return request({
    url: '/system/sys/material/materialListWinery',
    method: 'get',
    params: query
  })
}
