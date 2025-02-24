import request from '@/utils/request'

// 查询物料类别属性表列表
export function listCategory(query) {
    return request({
        url: '/system/sys/category/list',
        method: 'get',
        params: query
    })
}

// 查询物料类别属性表详细
export function getCategory(id) {
    return request({
        url: '/system/sys/category/' + id,
        method: 'get'
    })
}

// 新增物料类别属性表
export function addCategory(data) {
    return request({
        url: '/system/sys/category',
        method: 'post',
        data: data
    })
}

// 修改物料类别属性表
export function updateCategory(data) {
    return request({
        url: '/system/sys/category',
        method: 'put',
        data: data
    })
}

// 删除物料类别属性表
export function delCategory(data) {
    return request({
        url: '/system/sys/category/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
