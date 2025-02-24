import request from '@/utils/request'

// 查询material列表
export function listMaterial(query) {
    return request({
        url: '/system/sys/material/list',
        method: 'get',
        params: query
    })
}

// 查询material详细
export function getMaterial(id) {
    return request({
        url: '/system/sys/material/' + id,
        method: 'get'
    })
}

// 新增material
export function addMaterial(data) {
    return request({
        url: '/system/sys/material',
        method: 'post',
        data: data
    })
}

// 修改material
export function updateMaterial(data) {
    return request({
        url: '/system/sys/material',
        method: 'put',
        data: data
    })
}

// 删除material
export function delMaterial(data) {
    return request({
        url: '/system/sys/material/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}

// 同步material
export function syncMaterial(data) {
    return request({
        url: '/system/sys/material/syncByIds',
        method: 'post',
        data: {ids: data}
    })
}

// 删除material
export function materialList(query) {
    return request({
        url: '/system/sys/material/materialList',
        method: 'get',
        params: query
    })
}


// 载具编码主数据查询material列表
export function vehicleGetMaterial() {
    return request({
        url: '/system/sys/material/vehicleGetMaterial',
        method: 'get'
    })
}
