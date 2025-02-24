import request from '@/utils/request'

// 查询子工厂建模列表
export function listCompany(query) {
    return request({
        url: '/system/sys/subfactory/list',
        method: 'get',
        params: query
    })
}

// 查询子工厂建模详细
export function getCompany(id) {
    return request({
        url: '/system/sys/subfactory/' + id,
        method: 'get'
    })
}

// 新增子工厂建模
export function addCompany(data) {
    return request({
        url: '/system/sys/subfactory',
        method: 'post',
        data: data
    })
}

// 修改子工厂建模
export function updateCompany(data) {
    return request({
        url: '/system/sys/subfactory',
        method: 'put',
        data: data
    })
}

// 删除子工厂建模
export function delCompany(data) {

    return request({
        url: '/system/sys/subfactory/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
