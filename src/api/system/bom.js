import request from '@/utils/request'

// 查询物料bom列表
export function listBom(query) {
    return request({
        url: '/system/sys/bom/list',
        method: 'get',
        params: query
    })
}

// 查询新增物料列表
export function listCode() {
    return request({
        url: '/system/sys/bom/listCode',
        method: 'get',
        
    })
}
// 查询物料bom详细
export function getBom(id) {
    return request({
        url: '/system/sys/bom/' + id,
        method: 'get'
    })
}

// 新增物料bom
export function addBom(data) {
    return request({
        url: '/system/sys/bom',
        method: 'post',
        data: data
    })
}

// 修改物料bom
export function updateBom(data) {
    return request({
        url: '/system/sys/bom',
        method: 'put',
        data: data
    })
}

// 删除物料bom
export function delBom(data) {
    return request({
        url: '/system/sys/bom/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
