import request from '@/utils/request'

// 查询仓库列表
export function listWarehouse(query) {
    return request({
        url: '/system/warehouse/list',
        method: 'get',
        params: query
    })
}
// 查询树列表
export function handleTreeListWarehouse(query) {
    return request({
        url: '/system/warehouse/handleTreeList',
        method: 'get',
        params: query
    })
}
// 查询部门列表（排除节点）
export function listDeptExcludeChild(id) {
    return request({
      url: '/system/warehouse/list/exclude/' + id,
      method: 'get'
    })
  }

// 查询仓库详细
export function getWarehouse(id) {
    return request({
        url: '/system/warehouse/' + id,
        method: 'get'
    })
}

// 新增仓库
export function addWarehouse(data) {
    return request({
        url: '/system/warehouse',
        method: 'post',
        data: data
    })
}

// 修改仓库
export function updateWarehouse(data) {
    return request({
        url: '/system/warehouse',
        method: 'put',
        data: data
    })
}

// 删除仓库
export function delWarehouse(data) {
    return request({
        url: '/system/warehouse/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
// 查询库位列表
export function listWarehouse1(query) {
    return request({
        url: '/system/warehouse/list1',
        method: 'get',
        params: query
    })
}
// 查询库位列表不分页按照物料
export function listWarehouse2(query) {
    return request({
        url: '/system/warehouse/list2',
        method: 'get',
        params: query
    })
}

export function listWarehouseViewByType(data) {
  return request({
    url: '/system/warehouse/listWarehouseViewByType',
    method: 'post',
    data: data
  })
}

// 库存地点移库查询所有库房名称
export function listWarehouseNoPage(query) {
    return request({
        url: '/system/warehouse/list3',
        method: 'get',
        params: query
    })
}

// 查询所有仓库库位
export function listWarehouseLocation(query) {
  return request({
    url: '/system/warehouse/listWarehouseLocation',
    method: 'get',
    params: query
  })
}
// 查询库房库区条数
export function getWarehouse11() {
    return request({
        url: '/system/warehouse/list222',
        method: 'get'
    })
}


// 查询库存地点
export function getkc() {
    return request({
        url: '/system/warehouse/getkc',
        method: 'get'
    })
}
