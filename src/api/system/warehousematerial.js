import request from '@/utils/request'

// 查询仓库物料关联表列表
export function listWarehousematerial(query) {
    return request({
        url: '/system/sys/warehousematerial/list',
        method: 'get',
        params: query
    })
}

// 查询仓库物料关联表详细
export function getWarehousematerial(id) {
    return request({
        url: '/system/sys/warehousematerial/' + id,
        method: 'get'
    })
}

// 新增仓库物料关联表
export function addWarehousematerial(data) {
    return request({
        url: '/system/sys/warehousematerial',
        method: 'post',
        data: data
    })
}

// 修改仓库物料关联表
export function updateWarehousematerial(data) {
    return request({
        url: '/system/sys/warehousematerial',
        method: 'put',
        data: data
    })
}

// 删除仓库物料关联表
export function delWarehousematerial(data) {
    return request({
        url: '/system/sys/warehousematerial/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
